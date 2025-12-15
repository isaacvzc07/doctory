/**
 * CHAT ROUTES
 * AI chat and conversation endpoints
 */

import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import logger from '../lib/logger.js';
import { doctorReply } from '../providers/openai.js';
import { evaluateRedFlags } from '../triage.js';
import { checkFreeQuestionEligibility, useFreeQuestion } from '../providers/freeQuestions.js';
import { analyzeMedicalImage } from '../providers/vision.js';
import { orchestrateChatResponse } from '../providers/chatOrchestrator.js';
import { authMiddleware } from '../middleware/auth.js';
import { 
  SYMPTOM_PATTERNS, 
  SYMPTOM_TO_SPECIALTY,
  ERROR_MESSAGES 
} from '../../shared/constants/index.js';
import { getConversationStage } from '../../shared/utils/index.js';

const router = Router();

/**
 * Generate interactive response options based on conversation context
 */
function generateResponseOptions(reply: string, stage: string, message: string) {
  const replyLower = reply.toLowerCase();
  const messageLower = message.toLowerCase();
  
  // Detect symptoms for adaptive actions
  const detectedSymptoms = Object.keys(SYMPTOM_PATTERNS).filter(symptomType =>
    SYMPTOM_PATTERNS[symptomType].some(pattern => 
      messageLower.includes(pattern) || replyLower.includes(pattern)
    )
  );

  const suggestedSpecialty = detectedSymptoms.length > 0 
    ? SYMPTOM_TO_SPECIALTY[detectedSymptoms[0]] || 'Medicina General' 
    : 'Medicina General';

  const primary: any[] = [];
  const secondary: any[] = [];
  const overflow: any[] = [];

  // Baseline severity options
  if (stage === 'followup' || stage === 'detailed') {
    primary.push(
      { id: 'severity_mild', text: 'Leve', action: 'severity', value: 'mild', style: 'success', priority: 1 },
      { id: 'severity_moderate', text: 'Moderado', action: 'severity', value: 'moderate', style: 'warning', priority: 2 },
      { id: 'severity_severe', text: 'Severo', action: 'severity', value: 'severe', style: 'danger', priority: 3 }
    );
  }

  // Emergency options
  if (replyLower.includes('urgencia') || replyLower.includes('emergencia') || replyLower.includes('911')) {
    primary.unshift(
      { id: 'emergency_call', text: '🚨 Llamar 911', action: 'emergency_call', style: 'danger', priority: 0 },
      { id: 'find_hospital', text: '🏥 Buscar Hospital', action: 'find_hospital', style: 'danger', priority: 0 }
    );
  }

  // Specialist referral
  if (detectedSymptoms.length > 0 || replyLower.includes('especialista')) {
    primary.push({
      id: 'find_specialist',
      text: `🔍 Buscar ${suggestedSpecialty}`,
      action: 'find_specialist',
      value: suggestedSpecialty,
      style: 'primary',
      priority: 4
    });
  }

  // Follow-up questions
  if (stage === 'followup') {
    secondary.push(
      { id: 'duration', text: '¿Cuánto tiempo?', action: 'question', value: 'duration', style: 'secondary' },
      { id: 'frequency', text: '¿Con qué frecuencia?', action: 'question', value: 'frequency', style: 'secondary' },
      { id: 'triggers', text: '¿Qué lo empeora?', action: 'question', value: 'triggers', style: 'secondary' }
    );
  }

  // Treatment options
  if (replyLower.includes('medicamento') || replyLower.includes('tratamiento')) {
    secondary.push({
      id: 'prescription',
      text: '💊 Solicitar Receta',
      action: 'prescription',
      style: 'primary'
    });
  }

  if (stage === 'referral') {
    secondary.push({
      id: 'book_appointment',
      text: '📅 Agendar Cita',
      action: 'book_appointment',
      value: suggestedSpecialty,
      style: 'primary'
    });
  }

  // Image upload option
  if (messageLower.includes('imagen') || messageLower.includes('foto') || stage === 'followup') {
    secondary.push({
      id: 'upload_image',
      text: '📷 Subir Imagen',
      action: 'upload_image',
      style: 'secondary'
    });
  }

  // Overflow menu
  overflow.push(
    { id: 'second_opinion', text: 'Segunda Opinión', action: 'second_opinion', style: 'default' },
    { id: 'save_conversation', text: 'Guardar Conversación', action: 'save_conversation', style: 'default' },
    { id: 'share_with_doctor', text: 'Compartir con Doctor', action: 'share_with_doctor', style: 'default' }
  );

  // Sort and limit
  primary.sort((a, b) => (a.priority || 999) - (b.priority || 999));

  return {
    primary: primary.slice(0, 3),
    secondary: secondary.slice(0, 2),
    overflow
  };
}

/**
 * POST /api/chat
 * Main AI chat endpoint
 */
router.post('/chat', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    logger.info({ hasMessage: !!req.body?.message, userId, timestamp: new Date().toISOString() }, '📝 Chat request received');

    const { message, history = [], intake, images = [] } = req.body || {};
    
    // Validate input
    if ((!message || typeof message !== 'string' || message.trim() === '') && (!images || images.length === 0)) {
      return res.status(400).json({ error: 'message o imágenes requeridas' });
    }
    
    const processedMessage = message || 'Análisis de imágenes médicas';

    // Process images if provided
    let imageAnalysis = null;
    if (images && images.length > 0) {
      try {
        logger.info('👁️ Analyzing images...');
        let imageBase64 = images[0];
        if (imageBase64.startsWith('data:')) {
          imageBase64 = imageBase64.split(',')[1];
        }
        
        imageAnalysis = await analyzeMedicalImage({
          imageBase64,
          imageType: 'general',
          patientAge: intake?.age,
          patientGender: intake?.sex,
          symptoms: processedMessage,
          medicalHistory: intake?.medicalHistory
        });
        logger.info('✅ Image analysis completed');
      } catch (error) {
        logger.error({ error }, 'Error analyzing image');
      }
    }

    // Check free question eligibility
    if (userId) {
      try {
        const eligibility = await checkFreeQuestionEligibility(userId);
        if (!eligibility.eligible) {
          return res.status(402).json({ 
            error: 'Free questions exhausted',
            message: eligibility.message,
            careLevel: 'PAYMENT_REQUIRED'
          });
        }
      } catch (error) {
        logger.error({ error }, 'Error checking free question eligibility');
      }
    }

    // Evaluate red flags
    const red = evaluateRedFlags({ message, intake });
    
    if (red.triggered) {
      const msg = `Con tus datos hay señales de alarma. Motivo: ${red.reasons.join('; ')}. Te recomiendo acudir a urgencias ahora mismo.\n\nEsto no sustituye una evaluación médica profesional.`;
      
      // Use free question
      let freeQuestionUsed = false;
      let freeQuestionMessage = '';
      if (userId) {
        try {
          const result = await useFreeQuestion(userId);
          freeQuestionUsed = result.success;
          freeQuestionMessage = result.message;
        } catch (error) {
          logger.error({ error }, 'Error using free question');
        }
      }
      
      return res.json({ 
        careLevel: red.action || 'ER', 
        redFlags: red, 
        message: msg,
        freeQuestionUsed,
        freeQuestionMessage
      });
    }

    // Fetch user data
    let userData = null;
    if (userId) {
      try {
        const { data: user } = await supabase
          .from('users')
          .select('age, sex')
          .eq('id', userId)
          .single();
        if (user) userData = user;
      } catch (error) {
        logger.error({ error }, 'Error fetching user data');
      }
    }

    // Determine conversation stage
    const conversationStage = getConversationStage(history.length) as 'initial' | 'followup' | 'detailed' | 'referral';

    // Generate AI reply
    const reply = await doctorReply({ 
      history: [...history, { role: 'user', content: message }], 
      redFlags: red,
      patientData: {
        age: userData?.age,
        sex: userData?.sex,
        specialty: undefined
      },
      conversationStage,
      imageAnalysis
    });

    // Use free question
    let freeQuestionUsed = false;
    let freeQuestionMessage = '';
    if (userId) {
      try {
        const result = await useFreeQuestion(userId);
        freeQuestionUsed = result.success;
        freeQuestionMessage = result.message;
      } catch (error) {
        logger.error({ error }, 'Error using free question');
      }
    }

    const responseOptions = generateResponseOptions(reply, conversationStage, message);

    res.json({ 
      reply,
      freeQuestionUsed,
      remainingFreeQuestions: freeQuestionUsed ? 4 : 5,
      redFlagsTriggered: false,
      conversationStage,
      responseOptions,
      imageAnalysis
    });
  } catch (error: any) {
    logger.error({ error }, 'Chat endpoint error');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/free-questions/:userId/eligibility
 * Check free question eligibility
 */
router.get('/free-questions/:userId/eligibility', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const eligibility = await checkFreeQuestionEligibility(userId);
    res.json(eligibility);
  } catch (error: any) {
    logger.error({ error }, 'Error checking free question eligibility');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/chat/turn
 * Schema v2 chat endpoint
 */
router.post('/chat/turn', async (req: Request, res: Response) => {
  try {
    const { message, history = [], memory = {}, userId, patientData } = req.body || {};
    
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message requerido' });
    }

    const response = await orchestrateChatResponse({
      message,
      history,
      memory,
      patientData,
      userId
    });

    res.json(response);
  } catch (error: any) {
    logger.error({ error }, 'Schema v2 chat turn error');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/chat/save
 * Save conversation
 */
router.post('/chat/save', async (req: Request, res: Response) => {
  try {
    const { conversationId, messages, metadata } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }

    const { data, error } = await supabase
      .from('conversations')
      .upsert({
        id: conversationId,
        messages,
        metadata,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    res.json({ 
      success: true, 
      conversationId: data.id,
      savedAt: data.updated_at 
    });
  } catch (error: any) {
    logger.error({ error }, 'Save conversation error');
    res.status(500).json({ 
      error: 'Error saving conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/chat/share
 * Share conversation
 */
router.post('/chat/share', async (req: Request, res: Response) => {
  try {
    const { conversationId, shareWith, message } = req.body;
    
    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId required' });
    }

    const shareToken = Math.random().toString(36).substring(2, 15);
    const shareUrl = `${req.protocol}://${req.get('host')}/api/chat/shared/${shareToken}`;

    const { data, error } = await supabase
      .from('conversation_shares')
      .insert({
        conversation_id: conversationId,
        share_token: shareToken,
        shared_with: shareWith,
        message,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      })
      .select()
      .single();

    if (error) throw error;

    res.json({ 
      success: true, 
      shareUrl,
      shareToken: data.share_token,
      expiresAt: data.expires_at
    });
  } catch (error: any) {
    logger.error({ error }, 'Share conversation error');
    res.status(500).json({ 
      error: 'Error sharing conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/chat/shared/:token
 * Get shared conversation
 */
router.get('/chat/shared/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    
    const { data, error } = await supabase
      .from('conversation_shares')
      .select('*, conversations(*)')
      .eq('share_token', token)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Shared conversation not found or expired' });
    }

    res.json({
      conversation: data.conversations,
      sharedAt: data.created_at,
      sharedBy: data.shared_by,
      message: data.message
    });
  } catch (error: any) {
    logger.error({ error }, 'Get shared conversation error');
    res.status(500).json({ 
      error: 'Error retrieving shared conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
