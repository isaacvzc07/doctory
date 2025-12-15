import dotenv from 'dotenv';

// IMPORTANTE: Configurar dotenv ANTES de cualquier otra importación
// Usar override: true para asegurar que .env tenga prioridad
dotenv.config({ override: true });

import logger from './lib/logger.js';

// Log startup without exposing sensitive data
logger.info('Server starting up');
logger.debug('Environment variables configured');
logger.debug({ 
  hasSupabaseUrl: !!process.env.SUPABASE_URL,
  hasSupabaseAnonKey: !!process.env.SUPABASE_ANON_KEY,
  hasOpenAIKey: !!process.env.OPENAI_API_KEY,
  nodeEnv: process.env.NODE_ENV
}, 'Environment configuration');

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

// Note: Express Request.user type is declared in middleware/auth.ts
import { supabase } from './lib/supabase.js';
import { doctorReply } from './providers/openai.ts';
import { evaluateRedFlags } from './triage.ts';
import { getUserFreeQuestions, useFreeQuestion, checkFreeQuestionEligibility } from './providers/freeQuestions.ts';
import { createBooking, getAvailableSlots, getDoctorBookings, cancelBooking, getPatientBookings } from './providers/booking.ts';
import { createCheckoutSession, createPaymentIntent, getCheckoutSession, getPaymentIntent, handleWebhookEvent, validateWebhookSignature, convertToCentavos, formatCurrency } from './providers/payments.ts';
import { getQuestions, getQuestionWithAnswers, createQuestion, createAnswer, likeItem, rateAnswerHelpful, incrementQuestionViews, getCategories, getPopularTags, moderateQuestion, moderateAnswer } from './providers/qaBoard.ts';
import { trackAffiliateEvent, getAffiliatePerformance, getAffiliateCommissions, getAffiliateMarketingMaterials, createAffiliateCommission, getAffiliateAnalytics, generateAffiliateLink, trackAffiliateClick, trackAffiliateConversion } from './providers/affiliateTracking.ts';
import { analyzeMedicalImage, getSpecializedAnalysis, compareImages } from './providers/vision.ts';
import { 
  getDoctorSubscriptionPlans, 
  getDoctorSubscription, 
  createDoctorSubscription, 
  createDoctorCheckoutSession,
  cancelDoctorSubscription, 
  updateDoctorPaymentMethod, 
  hasActiveSubscription 
} from './providers/doctorSubscriptions.ts';
import {
  verifyCedulaSEP,
  getDoctorVerificationStatus,
  updateDoctorVerificationStatus,
  getPendingVerifications,
  searchCedula
} from './providers/sepVerification.ts';
import {
  submitDoctorReview,
  getDoctorReviews,
  updateDoctorStats,
  flagReviewForModeration,
  moderateReview,
  voteReviewHelpfulness,
  respondToReview,
  getReviewStatistics
} from './providers/ratings.ts';
import { findRelevantDoctors, getDoctorAvailability, createReferralRequest, getSpecialtyRecommendations } from './providers/doctorReferral.ts';
import { orchestrateChatResponse } from './providers/chatOrchestrator.ts';
import {
  trackOnboardingEvent,
  getOnboardingFunnelMetrics,
  getDoctorAcquisitionStats,
  identifyDropoffPoints,
  getDoctorOnboardingEvents,
  getOnboardingSession,
  recordConversion,
  getConversionStatistics,
  getRealTimeOnboardingMetrics,
  exportOnboardingAnalytics
} from './providers/analytics.ts';
import { 
  initializeMedicalKnowledgeBase,
  retrieveMedicalContext,
  searchMedicalKnowledge,
  getMedicalKnowledgeStats,
  updateMedicalKnowledge,
  getDocumentsBySpecialty
} from './providers/medicalKnowledgeBase.ts';
import {
  getDoctorBadges,
  createDoctorBadge,
  updateDoctorBadge,
  deactivateDoctorBadge,
  getBadgeStatistics,
  verifyDoctorBadges
} from './providers/trustBadges.ts';
import { supabaseAdmin } from './lib/supabase.js';

// Alias for backward compatibility
const verifyCedulaProfesional = verifyCedulaSEP;

// Stub functions for missing implementations
async function getDoctorSubscriptionEvents(doctorId: string, limit: number) {
  logger.warn('getDoctorSubscriptionEvents not implemented');
  return [];
}

async function handleSubscriptionWebhook(event: any) {
  logger.warn('handleSubscriptionWebhook not implemented');
}

async function getCedulaDetails(cedulaNumber: string) {
  const result = await searchCedula(cedulaNumber);
  return result.data || null;
}

async function checkCedulaStatus(cedulaNumber: string) {
  const result = await searchCedula(cedulaNumber);
  return result.found ? 'verified' : 'not_found';
}

async function getVerificationStats() {
  return { data: { total: 0, verified: 0, pending: 0 }, error: null };
}

async function getVerificationStatistics() {
  return { total: 0, verified: 0, pending: 0, rejected: 0 };
}

async function clearExpiredCache() {
  logger.info('Cache cleared');
  return { error: null };
}

async function getDoctorRating(doctorId: string) {
  const { data } = await supabase
    .from('doctors')
    .select('rating_avg, total_reviews')
    .eq('user_id', doctorId)
    .single();
  return data || { rating_avg: 0, total_reviews: 0 };
}

async function getTopRatedDoctors(limit: number) {
  const { data } = await supabase
    .from('doctors')
    .select('*')
    .eq('license_status', 'verified')
    .order('rating_avg', { ascending: false })
    .limit(limit);
  return data || [];
}

const app = express();

// Rate limiting middleware
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Demasiadas solicitudes desde esta IP, por favor intenta más tarde.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Apply rate limiting to /api routes
app.use('/api/', apiLimiter);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For Twilio webhooks

// Import Twilio WhatsApp routes
import twilioWhatsappRouter from './routes/twilio-whatsapp.js';
app.use('/api/twilio', twilioWhatsappRouter);

// Audit middleware (after auth middleware is applied to routes)
// Note: Audit middleware will be applied per-route for authenticated endpoints

// Authentication middleware - required auth
const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autorización requerido' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Optional authentication middleware - allows anonymous users
const optionalAuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No token provided - continue as anonymous user
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user } } = await supabase.auth.getUser(token);
    if (user) {
      req.user = user;
    }
  } catch (error) {
    // Ignore auth errors for optional auth - continue as anonymous
    logger.debug('Optional auth failed, continuing as anonymous');
  }
  next();
};

// Comprehensive health check for load balancers
app.get('/api/health', async (req, res) => {
  try {
    // Check database connectivity - simple query to doctors table
    const { data: dbCheck, error: dbError } = await supabase
      .from('doctors')
      .select('user_id')
      .limit(1);
    
    const dbHealthy = !dbError && dbCheck !== null;
    
    res.status(dbHealthy ? 200 : 503).json({
      status: dbHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      checks: {
        database: dbHealthy ? 'ok' : 'error',
        api: 'ok'
      },
      version: process.env.npm_package_version || '0.0.1',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    logger.error({ error }, 'Health check failed');
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'error',
        api: 'ok'
      }
    });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!', timestamp: new Date().toISOString() });
});

// AI Health endpoint for testing AI functionality
app.get('/api/ai/health', async (req, res) => {
  try {
    logger.info('🤖 Testing AI health...');
    
    // Test OpenAI connection with minimal request
    const testResponse = await doctorReply({
      history: [{ role: 'user', content: 'test' }],
      redFlags: { triggered: false, reasons: [] }
    });
    
    logger.info('✅ AI health check passed');
    res.json({
      status: 'healthy',
      ai: 'working',
      timestamp: new Date().toISOString(),
      testResponse: testResponse.substring(0, 100) + '...'
    });
  } catch (error) {
    console.error('❌ AI health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      ai: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Full AI chat endpoint - supports both authenticated and anonymous users
// Anonymous users get 5 free questions tracked by IP/fingerprint
app.post('/api/chat', optionalAuthMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const fingerprint = req.headers['x-client-fingerprint'] || clientIp;
    
    logger.info('📝 Chat request received:', { 
      hasMessage: !!req.body?.message, 
      userId: userId || 'anonymous',
      fingerprint: typeof fingerprint === 'string' ? fingerprint.substring(0, 20) : 'unknown',
      timestamp: new Date().toISOString() 
    });

    const { message, history = [], intake, images = [] } = req.body || {};
    
    // Handle empty message if images are provided
    if ((!message || typeof message !== 'string' || message.trim() === '') && (!images || images.length === 0)) {
      logger.info('❌ Invalid message:', { message, type: typeof message, hasImages: !!images?.length });
      return res.status(400).json({ error: 'message o imágenes requeridas' });
    }
    
    const processedMessage = message || 'Análisis de imágenes médicas';
    logger.info('🔍 Processing message:', processedMessage.substring(0, 100) + '...');
    logger.info('📷 Images received:', images.length);

    // Process images if provided
    let imageAnalysis = null;
    if (images && images.length > 0) {
      try {
        logger.info('👁️ Analyzing images...');
        let imageBase64 = images[0]; // Use first image for now
        
        // Remove data URL prefix if present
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
        logger.info('✅ Image analysis completed:', { urgency: imageAnalysis.urgency, confidence: imageAnalysis.confidence });
      } catch (error) {
        console.error('❌ Error analyzing image:', error);
        // Continue without image analysis if it fails
      }
    }

    // Check free question eligibility if userId is provided
    let freeQuestionUsed = false;
    let freeQuestionMessage = '';
    
    if (userId) {
      try {
        logger.info('🎯 Checking free question eligibility for user:', userId);
        const eligibility = await checkFreeQuestionEligibility(userId);
        logger.info('✅ Free question eligibility:', eligibility);
        
        if (!eligibility.eligible) {
          logger.info('💳 Free questions exhausted for user:', userId);
          return res.status(402).json({ 
            error: 'Free questions exhausted',
            message: eligibility.message,
            careLevel: 'PAYMENT_REQUIRED'
          });
        }
      } catch (error) {
        console.error('❌ Error checking free question eligibility:', error);
        // Continue without free question check if there's an error
      }
    }

    logger.info('🚨 Evaluating red flags...');
    const red = evaluateRedFlags({ message, intake });
    logger.info('🚨 Red flags result:', { triggered: red.triggered, reasons: red.reasons });
    
    if (red.triggered) {
      const msg = `Con tus datos hay señales de alarma. Motivo: ${red.reasons.join('; ')}. Te recomiendo acudir a urgencias ahora mismo.\n\nEsto no sustituye una evaluación médica profesional.`;
      
      // Use free question if available
      if (userId) {
        try {
          logger.info('💳 Using free question for red flag response...');
          const result = await useFreeQuestion(userId);
          freeQuestionUsed = result.success;
          freeQuestionMessage = result.message;
          logger.info('✅ Free question used:', result);
        } catch (error) {
          console.error('❌ Error using free question:', error);
        }
      }
      
      logger.info('🚨 Returning red flag response');
      return res.json({ 
        careLevel: red.action || 'ER', 
        redFlags: red, 
        message: msg,
        freeQuestionUsed,
        freeQuestionMessage
      });
    }

    // Fetch user data if userId is provided
    let userData = null;
    if (userId) {
      try {
        const { data: user, error: userError } = await supabase
          .from('users')
          .select('age, sex')
          .eq('id', userId)
          .single();
        
        if (!userError && user) {
          userData = user;
        }
      } catch (error) {
        console.error('❌ Error fetching user data:', error);
      }
    }

    // Determine conversation stage based on history length and content
    const conversationStage = history.length === 0 ? 'initial' : 
                            history.length < 3 ? 'followup' : 
                            history.length < 6 ? 'detailed' : 'referral';

    logger.info('🤖 Generating AI reply...');
    const reply = await doctorReply({ 
      history: [...history, { role: 'user', content: message }], 
      redFlags: red,
      patientData: {
        age: userData?.age,
        sex: userData?.sex,
        specialty: undefined // Could be determined from symptoms or user preferences
      },
      conversationStage,
      imageAnalysis
    });
    logger.info('✅ AI reply generated:', reply.substring(0, 100) + '...');
    
    // Use free question if available
    if (userId) {
      try {
        logger.info('💳 Using free question for AI reply...');
        const result = await useFreeQuestion(userId);
        freeQuestionUsed = result.success;
        freeQuestionMessage = result.message;
        logger.info('✅ Free question used:', result);
      } catch (error) {
        console.error('❌ Error using free question:', error);
      }
    }
    
    // Generate interactive response options based on conversation stage and content
    const generateResponseOptions = (reply, stage, message) => {
      const replyLower = reply.toLowerCase();
      const messageLower = message.toLowerCase();
      
      // Detect symptoms for adaptive actions
      const symptomPatterns = {
        respiratory: ['tos', 'respirar', 'falta de aire', 'asma', 'bronquitis', 'neumonía'],
        cardiovascular: ['corazón', 'pecho', 'palpitaciones', 'presión', 'hipertensión'],
        gastrointestinal: ['estómago', 'abdomen', 'nausea', 'vómito', 'diarrea', 'digestión'],
        neurological: ['cabeza', 'migraña', 'mareo', 'convulsión', 'desmayo'],
        dermatological: ['piel', 'erupción', 'sarpullido', 'picazón', 'manchas'],
        musculoskeletal: ['dolor', 'articulación', 'músculo', 'hueso', 'espalda', 'cuello']
      };

      const detectedSymptoms = Object.keys(symptomPatterns).filter(symptomType =>
        symptomPatterns[symptomType].some(pattern => 
          messageLower.includes(pattern) || replyLower.includes(pattern)
        )
      );

      // Map symptoms to specialties
      const specialtyMap = {
        respiratory: 'Neumología',
        cardiovascular: 'Cardiología',
        gastrointestinal: 'Gastroenterología',
        neurological: 'Neurología',
        dermatological: 'Dermatología',
        musculoskeletal: 'Ortopedia'
      };

      const suggestedSpecialty = detectedSymptoms.length > 0 ? 
        specialtyMap[detectedSymptoms[0]] || 'Medicina General' : 'Medicina General';

      // Build structured options
      const primary = [];
      const secondary = [];
      const overflow = [];

      // Baseline severity options (always available during exploration/analysis)
      if (stage === 'followup' || stage === 'detailed') {
        primary.push(
          { id: 'severity_mild', text: 'Leve', action: 'severity', value: 'mild', style: 'success', priority: 1 },
          { id: 'severity_moderate', text: 'Moderado', action: 'severity', value: 'moderate', style: 'warning', priority: 2 },
          { id: 'severity_severe', text: 'Severo', action: 'severity', value: 'severe', style: 'danger', priority: 3 }
        );
      }

      // Emergency options (highest priority)
      if (replyLower.includes('urgencia') || replyLower.includes('emergencia') || replyLower.includes('911')) {
        primary.unshift({
          id: 'emergency_call',
          text: '🚨 Llamar 911',
          action: 'emergency_call',
          style: 'danger',
          priority: 0
        });
        primary.unshift({
          id: 'find_hospital',
          text: '🏥 Buscar Hospital',
          action: 'find_hospital',
          style: 'danger',
          priority: 0
        });
      }

      // Specialist referral (adaptive based on symptoms)
      if (detectedSymptoms.length > 0 || replyLower.includes('especialista') || replyLower.includes('derivar') || replyLower.includes('especialidad')) {
        primary.push({
          id: 'find_specialist',
          text: `🔍 Buscar ${suggestedSpecialty}`,
          action: 'find_specialist',
          value: suggestedSpecialty,
          style: 'primary',
          priority: 4
        });
      }

      // Follow-up questions for followup stage
      if (stage === 'followup') {
        secondary.push(
          { id: 'duration', text: '¿Cuánto tiempo?', action: 'question', value: 'duration', style: 'secondary' },
          { id: 'frequency', text: '¿Con qué frecuencia?', action: 'question', value: 'frequency', style: 'secondary' },
          { id: 'triggers', text: '¿Qué lo empeora?', action: 'question', value: 'triggers', style: 'secondary' }
        );
      }

      // Treatment and appointment options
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

      // Image analysis option
      if (messageLower.includes('imagen') || messageLower.includes('foto') || stage === 'followup') {
        secondary.push({
          id: 'upload_image',
          text: '📷 Subir Imagen',
          action: 'upload_image',
          style: 'secondary'
        });
      }

      // Overflow menu options (always available)
      overflow.push(
        { id: 'second_opinion', text: 'Segunda Opinión', action: 'second_opinion', style: 'default' },
        { id: 'save_conversation', text: 'Guardar Conversación', action: 'save_conversation', style: 'default' },
        { id: 'share_with_doctor', text: 'Compartir con Doctor', action: 'share_with_doctor', style: 'default' }
      );

      // Sort primary options by priority
      primary.sort((a, b) => (a.priority || 999) - (b.priority || 999));

      // Limit primary to 3 options, secondary to 2, overflow unlimited
      return {
        primary: primary.slice(0, 3),
        secondary: secondary.slice(0, 2),
        overflow: overflow
      };
    };

    const responseOptions = generateResponseOptions(reply, conversationStage, message);

    logger.info('✅ Returning successful response');
    res.json({ 
      reply: reply,
      freeQuestionUsed,
      remainingFreeQuestions: freeQuestionUsed ? 4 : 5, // This should be calculated properly
      redFlagsTriggered: false,
      conversationStage: conversationStage,
      responseOptions: responseOptions,
      imageAnalysis: imageAnalysis
    });
  } catch (e) {
    console.error('❌ Chat endpoint error:', e);
    console.error('❌ Error stack:', e.stack);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? e.message : undefined
    });
  }
});

// Free questions eligibility endpoint
app.get('/api/free-questions/:userId/eligibility', async (req, res) => {
  try {
    const { userId } = req.params;
    logger.info('🎯 Checking free question eligibility for user:', userId);
    
    const eligibility = await checkFreeQuestionEligibility(userId);
    logger.info('✅ Free question eligibility:', eligibility);
    
    res.json(eligibility);
  } catch (error) {
    console.error('❌ Error checking free question eligibility:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Voice AI - Text to Speech with ElevenLabs
app.post('/api/voice/speak', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
    
    if (!ELEVENLABS_API_KEY) {
      logger.warn('ElevenLabs API key not configured');
      return res.status(503).json({ error: 'Voice service not configured' });
    }

    // Use a natural Spanish voice - "Rachel" or similar
    const voiceId = 'EXAVITQu4vr4xnSDxMaL'; // Sarah - clear female voice
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY
        },
        body: JSON.stringify({
          text: text.substring(0, 5000), // Limit text length
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.5,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('ElevenLabs API error:', { status: response.status, error: errorText });
      return res.status(response.status).json({ error: 'Voice synthesis failed' });
    }

    // Stream the audio response
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Transfer-Encoding', 'chunked');
    
    const reader = response.body?.getReader();
    if (!reader) {
      return res.status(500).json({ error: 'Failed to read audio stream' });
    }

    const pump = async () => {
      const { done, value } = await reader.read();
      if (done) {
        res.end();
        return;
      }
      res.write(Buffer.from(value));
      return pump();
    };

    await pump();
    
  } catch (error) {
    logger.error('Voice synthesis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Deepgram token endpoint for client-side speech recognition
app.get('/api/voice/deepgram-token', async (req, res) => {
  try {
    const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
    
    if (!DEEPGRAM_API_KEY) {
      return res.status(503).json({ error: 'Speech service not configured' });
    }

    // Return the API key for client-side WebSocket connection
    // In production, you might want to create temporary tokens
    res.json({ token: DEEPGRAM_API_KEY });
    
  } catch (error) {
    logger.error('Deepgram token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});



// Doctor Subscription endpoints
app.post('/api/doctors/:doctorId/subscribe', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { planId, paymentMethodId } = req.body;
    logger.info('💳 Creating doctor subscription:', { doctorId, planId });
    
    const subscription = await createDoctorSubscription(doctorId, planId, paymentMethodId);
    logger.info('✅ Doctor subscription created:', subscription.subscriptionId);
    
    res.json(subscription);
  } catch (error) {
    console.error('❌ Error creating doctor subscription:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/subscription-plans', async (req, res) => {
  try {
    logger.info('💳 Getting doctor subscription plans');
    
    const plans = await getDoctorSubscriptionPlans();
    logger.info('✅ Doctor subscription plans retrieved:', plans.length);
    
    res.json(plans);
  } catch (error) {
    console.error('❌ Error getting subscription plans:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/availability', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('📅 Getting doctor availability:', doctorId);
    
    const availability = await getDoctorAvailability(doctorId);
    logger.info('✅ Doctor availability retrieved');
    
    res.json(availability);
  } catch (error) {
    console.error('❌ Error getting doctor availability:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Booking System endpoints
app.post('/api/bookings', authMiddleware, async (req, res) => {
  try {
    const { referralId, doctorId, patientId, appointmentTime, appointmentDate, duration, type, notes, patientInfo } = req.body;
    logger.info('📅 Creating appointment booking:', { referralId, doctorId, appointmentTime, appointmentDate });
    
    const booking = await createBooking({
      referralId,
      doctorId,
      patientId,
      appointmentTime,
      appointmentDate,
      duration: duration || 30,
      type: type || 'consultation',
      notes,
      patientInfo
    });
    
    logger.info('✅ Appointment booking created:', booking.id);
    res.json(booking);
  } catch (error) {
    console.error('❌ Error creating appointment booking:', error);
    res.status(500).json({ 
      error: 'Error creating appointment',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/slots/:date', authMiddleware, async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    logger.info('📅 Getting available slots:', { doctorId, date });
    
    const slots = await getAvailableSlots(doctorId, date);
    logger.info('✅ Available slots retrieved:', slots.length);
    
    res.json(slots);
  } catch (error) {
    console.error('❌ Error getting available slots:', error);
    res.status(500).json({ 
      error: 'Error retrieving available slots',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/bookings', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { startDate, endDate } = req.query;
    logger.info('📅 Getting doctor bookings:', { doctorId, startDate, endDate });
    
    const bookings = await getDoctorBookings(
      doctorId, 
      startDate as string || new Date().toISOString().split('T')[0],
      endDate as string || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    
    logger.info('✅ Doctor bookings retrieved:', bookings.length);
    res.json(bookings);
  } catch (error) {
    console.error('❌ Error getting doctor bookings:', error);
    res.status(500).json({ 
      error: 'Error retrieving doctor bookings',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/patients/:patientId/bookings', authMiddleware, async (req, res) => {
  try {
    const { patientId } = req.params;
    const { upcoming } = req.query;
    logger.info('📅 Getting patient bookings:', { patientId, upcoming });
    
    const bookings = await getPatientBookings(patientId, upcoming === 'true');
    logger.info('✅ Patient bookings retrieved:', bookings.length);
    
    res.json(bookings);
  } catch (error) {
    console.error('❌ Error getting patient bookings:', error);
    res.status(500).json({ 
      error: 'Error retrieving patient bookings',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.put('/api/bookings/:bookingId/cancel', authMiddleware, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    logger.info('📅 Cancelling booking:', { bookingId, reason });
    
    await cancelBooking(bookingId, reason);
    logger.info('✅ Booking cancelled successfully');
    
    res.json({ success: true, message: 'Cita cancelada exitosamente' });
  } catch (error) {
    console.error('❌ Error cancelling booking:', error);
    res.status(500).json({ 
      error: 'Error cancelling booking',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Payment System endpoints
app.post('/api/payments/checkout', authMiddleware, async (req, res) => {
  try {
    const { amount, description, customerEmail, customerName, metadata, successUrl, cancelUrl } = req.body;
    logger.info('💳 Creating checkout session:', { amount, description, customerEmail });
    
    const checkoutSession = await createCheckoutSession({
      amount: convertToCentavos(amount),
      currency: 'MXN',
      description,
      customerEmail,
      customerName,
      metadata,
      successUrl,
      cancelUrl
    });
    
    logger.info('✅ Checkout session created:', checkoutSession.id);
    res.json(checkoutSession);
  } catch (error) {
    console.error('❌ Error creating checkout session:', error);
    res.status(500).json({ 
      error: 'Error creating checkout session',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/payments/intent', authMiddleware, async (req, res) => {
  try {
    const { amount, description, customerEmail, customerName, metadata } = req.body;
    logger.info('💳 Creating payment intent:', { amount, description, customerEmail });
    
    const paymentIntent = await createPaymentIntent({
      amount: convertToCentavos(amount),
      currency: 'MXN',
      description,
      customerEmail,
      customerName,
      metadata
    });
    
    logger.info('✅ Payment intent created:', paymentIntent.id);
    res.json(paymentIntent);
  } catch (error) {
    console.error('❌ Error creating payment intent:', error);
    res.status(500).json({ 
      error: 'Error creating payment intent',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/payments/session/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    logger.info('💳 Retrieving checkout session:', sessionId);
    
    const session = await getCheckoutSession(sessionId);
    logger.info('✅ Checkout session retrieved');
    
    res.json(session);
  } catch (error) {
    console.error('❌ Error retrieving checkout session:', error);
    res.status(500).json({ 
      error: 'Error retrieving checkout session',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/payments/intent/:paymentIntentId', authMiddleware, async (req, res) => {
  try {
    const { paymentIntentId } = req.params;
    logger.info('💳 Retrieving payment intent:', paymentIntentId);
    
    const paymentIntent = await getPaymentIntent(paymentIntentId);
    logger.info('✅ Payment intent retrieved');
    
    res.json(paymentIntent);
  } catch (error) {
    console.error('❌ Error retrieving payment intent:', error);
    res.status(500).json({ 
      error: 'Error retrieving payment intent',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/payments/webhook', async (req, res) => {
  try {
    const signature = req.headers['stripe-signature'] as string;
    const payload = JSON.stringify(req.body);
    
    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('❌ Missing STRIPE_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }
    
    // Validate webhook signature
    if (!validateWebhookSignature(payload, signature, webhookSecret)) {
      console.error('❌ Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }
    
    logger.info('💳 Processing webhook event:', req.body.type);
    
    await handleWebhookEvent(req.body);
    
    res.json({ received: true });
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({ 
      error: 'Error processing webhook',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Doctor Directory endpoints
app.get('/api/doctors', async (req, res) => {
  try {
    console.log('🔍 Doctors endpoint called');
    console.log('🔍 ENV CHECK - SUPABASE_URL:', !!process.env.SUPABASE_URL);
    console.log('🔍 ENV CHECK - SUPABASE_ANON_KEY:', !!process.env.SUPABASE_ANON_KEY);
    
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
      console.log('🔍 Using MOCK data path');
      const { specialty, search, location, sort = 'rating', limit = 20, offset = 0 } = req.query as any;
      const MOCK_DOCTORS = [
        {
          user_id: 'mock-1',
          full_name: 'Dra. María González',
          license_status: 'verified',
          specialties: ['Medicina General'],
          consultation_fees: { base_fee: 800, telemedicine_fee: 640, follow_up_fee: 500 },
          location: { city: 'Ciudad de México', state: 'CDMX' },
          clinic_address: 'Av. Insurgentes Sur 123, CDMX',
          rating_avg: 4.8,
          total_reviews: 120,
          response_time_avg: 30,
        },
        {
          user_id: 'mock-2',
          full_name: 'Dr. Carlos Rodríguez',
          license_status: 'verified',
          specialties: ['Cardiología'],
          consultation_fees: { base_fee: 1500, telemedicine_fee: 1200, follow_up_fee: 900 },
          location: { city: 'Guadalajara', state: 'Jalisco' },
          clinic_address: 'Av. López Mateos 456, Guadalajara',
          rating_avg: 4.9,
          total_reviews: 98,
          response_time_avg: 25,
        },
        {
          user_id: 'mock-3',
          full_name: 'Dra. Ana Martínez',
          license_status: 'verified',
          specialties: ['Dermatología'],
          consultation_fees: { base_fee: 1100, telemedicine_fee: 900, follow_up_fee: 700 },
          location: { city: 'Monterrey', state: 'Nuevo León' },
          clinic_address: 'Calz. San Pedro 789, Monterrey',
          rating_avg: 4.7,
          total_reviews: 76,
          response_time_avg: 35,
        },
        {
          user_id: 'mock-4',
          full_name: 'Dr. Javier López',
          license_status: 'verified',
          specialties: ['Pediatría'],
          consultation_fees: { base_fee: 900, telemedicine_fee: 720, follow_up_fee: 600 },
          location: { city: 'Puebla', state: 'Puebla' },
          clinic_address: 'Av. Juárez 101, Puebla',
          rating_avg: 4.6,
          total_reviews: 64,
          response_time_avg: 28,
        },
      ];

      let filtered = MOCK_DOCTORS;
      if (specialty && specialty !== 'Todas las especialidades') {
        filtered = filtered.filter(d => (d.specialties || []).includes(String(specialty)));
      }
      if (search) {
        const q = String(search).toLowerCase();
        filtered = filtered.filter(d =>
          d.full_name.toLowerCase().includes(q) ||
          (d.specialties || []).some(s => s.toLowerCase().includes(q)) ||
          (d.location?.city || '').toLowerCase().includes(q)
        );
      }
      if (location) {
        const loc = String(location).toLowerCase();
        filtered = filtered.filter(d => (d.location?.city || '').toLowerCase().includes(loc));
      }
      switch (String(sort)) {
        case 'price':
          filtered = filtered.sort((a, b) => (a.consultation_fees?.base_fee || 0) - (b.consultation_fees?.base_fee || 0));
          break;
        case 'availability':
          filtered = filtered.sort((a, b) => (a.response_time_avg || 0) - (b.response_time_avg || 0));
          break;
        case 'rating':
        default:
          filtered = filtered.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
          break;
      }
      const start = Number(offset) || 0;
      const end = start + (Number(limit) || 20);
      const page = filtered.slice(start, end);
      return res.json({ doctors: page, totalCount: filtered.length });
    }
    console.log('🔍 Using DATABASE path');
    
    const { specialty, search, available, location, sort = 'rating', limit = 1000, offset = 0 } = req.query;

    console.log('🔍 Query params received:', { specialty, search, location, sort, limit, offset });
    console.log('🔍 About to build query...');
    
    let query = supabase
      .from('doctors')
      .select('*')
      .eq('license_status', 'verified');
    
    console.log('🔍 Query built successfully');
    
    // Apply sorting
    switch (sort) {
      case 'rating':
        query = query.order('rating_avg', { ascending: false });
        break;
      case 'price':
        query = query.order('consultation_fees->base_fee', { ascending: true });
        break;
      case 'availability':
        query = query.order('response_time_avg', { ascending: true });
        break;
      case 'distance':
        query = query.order('created_at', { ascending: false });
        break;
      default:
        query = query.order('rating_avg', { ascending: false });
    }
    
    const offsetNum = parseInt(offset as string) || 0;
    const limitNum = parseInt(limit as string) || 1000;
    
    query = query.range(offsetNum, offsetNum + limitNum - 1);
    
    if (specialty && specialty !== 'Todas las especialidades') {
      query = query.contains('specialties', [specialty]);
    }
    
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,specialties.cs.{${search}}`);
    }
    
    if (location) {
      query = query.ilike('full_name', `%${location}%`);
    }
    
    // Get total count for pagination
    let countQuery = supabase
      .from('doctors')
      .select('*', { count: 'exact', head: true })
      .eq('license_status', 'verified');
    
    console.log('🔍 About to execute count query...');
    
    if (specialty && specialty !== 'Todas las especialidades') {
      countQuery = countQuery.contains('specialties', [specialty]);
    }
    
    if (search) {
      countQuery = countQuery.or(`full_name.ilike.%${search}%,specialties.cs.{${search}}`);
    }
    
    if (location) {
      countQuery = countQuery.ilike('full_name', `%${location}%`);
    }
    
    let totalCount = 0;
    try {
      const countResult = await countQuery;
      totalCount = countResult.count;
      console.log('🔍 COUNT QUERY RESULT:', totalCount);
    } catch (countError) {
      console.error('🔍 COUNT QUERY ERROR:', countError);
      throw countError;
    }
    
    console.log('🔍 COUNT QUERY RESULT:', totalCount);
    
    const { data: doctors, error } = await query.limit(limitNum);
    
    console.log('🔍 QUERY RESULT DEBUG:');
    console.log('  - doctors length:', doctors?.length || 0);
    console.log('  - error:', error);
    console.log('  - query built:', !!query);
    console.log('  - limitNum:', limitNum);
    console.log('  - offsetNum:', offsetNum);
    
    if (error) {
      console.error('Error fetching doctors:', error);
      return res.status(500).json({ 
        error: 'Error fetching doctors',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    res.json({ 
      doctors: doctors || [], 
      totalCount: totalCount || 0 
    });
  } catch (error: any) {
    console.error('Error in doctors endpoint:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get top-rated doctors (must be before /:id route)
app.get('/api/doctors/top-rated', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    const { data: doctors, error } = await supabase
      .from('doctors')
      .select(`
        *,
        users!inner(id, name, email, phone)
      `)
      .eq('license_status', 'verified')
      .order('rating_avg', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('Error fetching top-rated doctors:', error);
      return res.status(500).json({ error: 'Error fetching top-rated doctors' });
    }
    
    res.json({ doctors: doctors || [] });
  } catch (error) {
    console.error('Error in top-rated doctors endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single doctor by ID
app.get('/api/doctors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data: doctor, error } = await supabase
      .from('doctors')
      .select(`
        *,
        users!inner(
          id,
          name,
          email,
          phone
        )
      `)
      .eq('user_id', id)
      .eq('license_status', 'verified')
      .single();
    
    // Ensure the doctor has a proper name
    if (doctor && !doctor.full_name && doctor.users?.name) {
      doctor.full_name = doctor.users.name;
    }
    
    if (error) {
      console.error('Error fetching doctor:', error);
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json({ doctor });
  } catch (error) {
    console.error('Error in doctor endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Doctor Subscription endpoints
app.get('/api/doctors/:doctorId/subscription', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('💳 Getting doctor subscription:', doctorId);
    
    const subscription = await getDoctorSubscription(doctorId);
    logger.info('✅ Doctor subscription retrieved');
    
    res.json(subscription);
  } catch (error) {
    console.error('❌ Error getting doctor subscription:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/subscribe', authMiddleware, async (req, res) => {
  try {
    const { doctorId, subscriptionPlan, verificationToken } = req.body;
    logger.info('💳 Creating doctor subscription checkout:', { doctorId, subscriptionPlan });
    
    const checkoutSession = await createDoctorCheckoutSession(doctorId, subscriptionPlan, verificationToken);
    logger.info('✅ Doctor checkout session created:', checkoutSession.sessionId);
    
    res.json({
      success: true,
      checkoutUrl: checkoutSession.checkoutUrl,
      sessionId: checkoutSession.sessionId,
      expiresAt: checkoutSession.expiresAt
    });
  } catch (error) {
    console.error('❌ Error creating doctor subscription checkout:', error);
    res.status(500).json({ 
      error: error.message || 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/:doctorId/subscription/cancel', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { reason } = req.body;
    logger.info('💳 Canceling doctor subscription:', { doctorId, reason });
    
    const success = await cancelDoctorSubscription(doctorId, reason);
    logger.info('✅ Doctor subscription canceled');
    
    res.json({ success, message: 'Suscripción cancelada exitosamente' });
  } catch (error) {
    console.error('❌ Error canceling doctor subscription:', error);
    res.status(500).json({ 
      error: 'Error cancelling doctor subscription',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.put('/api/doctors/:doctorId/subscription/update-payment', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { paymentMethodId } = req.body;
    logger.info('💳 Updating doctor payment method:', { doctorId });
    
    const success = await updateDoctorPaymentMethod(doctorId, paymentMethodId);
    logger.info('✅ Doctor payment method updated');
    
    res.json({ success, message: 'Método de pago actualizado exitosamente' });
  } catch (error) {
    console.error('❌ Error updating payment method:', error);
    res.status(500).json({ 
      error: 'Error updating payment method',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/subscription/events', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { limit = 50 } = req.query;
    logger.info('💳 Getting doctor subscription events:', { doctorId, limit });
    
    const events = await getDoctorSubscriptionEvents(doctorId, parseInt(limit as string));
    logger.info('✅ Doctor subscription events retrieved:', events.length);
    
    res.json(events);
  } catch (error) {
    console.error('❌ Error getting subscription events:', error);
    res.status(500).json({ 
      error: 'Error getting subscription events',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/subscription/status', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('💳 Checking doctor subscription status:', doctorId);
    
    const hasActive = await hasActiveSubscription(doctorId);
    logger.info('✅ Doctor subscription status checked:', hasActive);
    
    res.json({ hasActiveSubscription: hasActive });
  } catch (error) {
    console.error('❌ Error checking subscription status:', error);
    res.status(500).json({ 
      error: 'Error checking subscription status',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Public checkout endpoint for doctor plans (no auth required)
app.post('/api/checkout/doctor-plan', async (req, res) => {
  try {
    const { planId, interval = 'monthly', email, userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'Usuario no autenticado' });
    }
    
    // Price IDs for each plan
    const PRICE_IDS: Record<string, { monthly: string; annual: string }> = {
      basic: {
        monthly: process.env.STRIPE_BASIC_MONTHLY_PRICE_ID || 'price_1Sah1Z2MlpP6rXQvRb790ccX',
        annual: process.env.STRIPE_BASIC_ANNUAL_PRICE_ID || 'price_1Sah1Z2MlpP6rXQvRb790ccX'
      },
      professional: {
        monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || '',
        annual: process.env.STRIPE_PRO_ANNUAL_PRICE_ID || ''
      },
      premium: {
        monthly: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '',
        annual: process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID || ''
      }
    };
    
    const priceId = PRICE_IDS[planId]?.[interval as 'monthly' | 'annual'];
    
    if (!priceId) {
      return res.status(400).json({ error: 'Plan no válido o no configurado' });
    }
    
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5177';
    
    const sessionConfig: any = {
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing?canceled=true`,
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      metadata: { planId, interval, userId },
      subscription_data: {
        metadata: { planId, interval, userId }
      }
    };
    
    if (email) {
      sessionConfig.customer_email = email;
    }
    
    const session = await stripe.checkout.sessions.create(sessionConfig);
    
    logger.info({ sessionId: session.id, planId, userId }, 'Checkout session created');
    
    res.json({ url: session.url, sessionId: session.id });
  } catch (error: any) {
    logger.error({ error }, 'Error creating checkout session');
    res.status(500).json({ 
      error: 'Error al crear sesión de pago',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Verify checkout session and activate subscription
app.get('/api/checkout/verify-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription', 'customer']
    });
    
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Pago no completado', status: session.payment_status });
    }
    
    const userId = session.metadata?.userId;
    const planId = session.metadata?.planId;
    const subscriptionId = typeof session.subscription === 'string' 
      ? session.subscription 
      : session.subscription?.id;
    const customerId = typeof session.customer === 'string'
      ? session.customer
      : session.customer?.id;
    
    if (!userId) {
      return res.status(400).json({ error: 'Usuario no encontrado en la sesión' });
    }
    
    // Save subscription to user_subscriptions table
    const { error: upsertError } = await supabase
      .from('user_subscriptions')
      .upsert({
        user_id: userId,
        plan_id: planId,
        status: 'active',
        start_date: new Date().toISOString(),
        payment_method: `stripe:${subscriptionId}`,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
    
    if (upsertError) {
      logger.error({ error: upsertError }, 'Error saving subscription');
      throw upsertError;
    }
    
    // Also update doctors table if user exists there
    await supabase
      .from('doctors')
      .update({
        subscription_status: 'active',
        subscription_id: subscriptionId,
        subscription_plan: planId === 'basic' ? 'monthly' : planId,
        stripe_customer_id: customerId,
        subscription_start_date: new Date().toISOString(),
        payment_provider: 'stripe'
      })
      .eq('user_id', userId);
    
    logger.info({ userId, subscriptionId, planId }, 'Subscription activated');
    
    res.json({ 
      success: true, 
      subscription: {
        id: subscriptionId,
        plan: planId,
        status: 'active'
      }
    });
  } catch (error: any) {
    logger.error({ error }, 'Error verifying checkout session');
    res.status(500).json({ 
      error: 'Error al verificar la sesión',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user subscription status
app.get('/api/subscription/status', async (req, res) => {
  try {
    // Get user from auth header or query param
    const authHeader = req.headers.authorization;
    let userId = req.query.userId as string;
    
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) userId = user.id;
    }
    
    if (!userId) {
      return res.json({ hasSubscription: false });
    }
    
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    // Check if user has a doctor profile
    const { data: doctor } = await supabase
      .from('doctors')
      .select('user_id, cedula, verification_status')
      .eq('user_id', userId)
      .single();
    
    const hasProfile = !!doctor && !!doctor.cedula;
    
    if (!subscription) {
      return res.json({ hasSubscription: false, hasProfile });
    }
    
    res.json({
      hasSubscription: subscription.status === 'active',
      hasProfile,
      subscription: {
        status: subscription.status,
        plan: subscription.plan_id,
        startDate: subscription.start_date,
        endDate: subscription.end_date
      }
    });
  } catch (error: any) {
    logger.error({ error }, 'Error getting subscription status');
    res.json({ hasSubscription: false });
  }
});

// Doctor subscription webhook endpoint
app.post('/api/webhooks/doctor-subscriptions', async (req, res) => {
  try {
    const signature = req.headers['stripe-signature'] as string;
    const payload = JSON.stringify(req.body);
    
    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    
    const webhookSecret = process.env.STRIPE_DOCTOR_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('❌ Missing STRIPE_DOCTOR_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }
    
    // Validate webhook signature
    if (!validateWebhookSignature(payload, signature, webhookSecret)) {
      console.error('❌ Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }
    
    logger.info('💳 Processing doctor subscription webhook event:', req.body.type);
    
    await handleSubscriptionWebhook(req.body);
    
    res.json({ received: true });
  } catch (error) {
    console.error('❌ Error processing doctor subscription webhook:', error);
    res.status(500).json({ 
      error: 'Error processing doctor subscription webhook',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// SEP Verification endpoints
app.post('/api/doctors/search-cedula', async (req, res) => {
  try {
    const { cedula } = req.body;
    logger.info('🔍 Searching cédula:', cedula);
    
    if (!cedula) {
      return res.status(400).json({ error: 'Cédula requerida' });
    }
    
    const result = await searchCedula(cedula);
    
    if (result.found) {
      logger.info('✅ Cédula found:', result.data.cedula);
      res.json({ found: true, data: result.data });
    } else {
      logger.info('❌ Cédula not found');
      res.json({ found: false, error: result.error });
    }
  } catch (error) {
    console.error('❌ Error searching cédula:', error);
    res.status(500).json({ 
      error: 'Error searching cédula',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/verify-cedula', async (req, res) => {
  try {
    const { cedula, doctorName } = req.body;
    logger.info('🔍 Verifying cédula profesional:', { cedula, doctorName });
    
    if (!cedula || !doctorName) {
      return res.status(400).json({ error: 'Cédula y nombre del doctor son requeridos' });
    }
    
    const result = await verifyCedulaProfesional(cedula, doctorName);
    logger.info('✅ Cédula verification completed:', result.status);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error verifying cédula:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/verification-status/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('🔍 Getting verification status for doctor:', doctorId);
    
    const { data: doctor, error } = await supabase
      .from('doctors')
      .select('cedula, license_status, users!inner(name)')
      .eq('user_id', doctorId)
      .single();
    
    if (error) throw error;
    
    let verificationResult = null;
    if (doctor.cedula) {
      verificationResult = await verifyCedulaProfesional(doctor.cedula, doctor.users.name);
    }
    
    const status = {
      doctorId,
      cedula: doctor.cedula,
      licenseStatus: doctor.license_status,
      verificationResult,
      lastChecked: new Date().toISOString()
    };
    
    logger.info('✅ Verification status retrieved');
    res.json(status);
  } catch (error) {
    console.error('❌ Error getting verification status:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/cedula/:cedulaNumber/details', async (req, res) => {
  try {
    const { cedulaNumber } = req.params;
    logger.info('🔍 Getting cédula details:', cedulaNumber);
    
    const details = await getCedulaDetails(cedulaNumber);
    logger.info('✅ Cédula details retrieved');
    
    res.json(details);
  } catch (error) {
    console.error('❌ Error getting cédula details:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Clinical Copilot Endpoint
app.post('/api/copilot/analyze', authMiddleware, async (req, res) => {
  try {
    const { messages, patientInfo } = req.body;
    
    // Dynamic import to avoid potential circular dependencies
    const { analyzeConsultation } = await import('./providers/clinicalCopilot.ts');
    
    const analysis = await analyzeConsultation(messages, patientInfo);
    res.json(analysis);
  } catch (error) {
    console.error('❌ Copilot analysis error:', error);
    res.status(500).json({ 
      error: 'Error analyzing consultation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/cedula/:cedulaNumber/status', async (req, res) => {
  try {
    const { cedulaNumber } = req.params;
    logger.info('🔍 Checking cédula status:', cedulaNumber);
    
    const status = await checkCedulaStatus(cedulaNumber);
    logger.info('✅ Cédula status checked:', status);
    
    res.json({ cedula: cedulaNumber, status });
  } catch (error) {
    console.error('❌ Error checking cédula status:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Admin endpoints with audit logging
app.get('/api/admin/verification-stats', authMiddleware, async (req, res) => {
  try {
    // Log audit
    await supabaseAdmin.from('audit_logs').insert({
      user_id: req.user.id,
      action: 'get_verification_stats',
      ip: req.ip,
      details: { endpoint: '/api/admin/verification-stats' }
    });

    const { data, error } = await getVerificationStats();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error getting verification stats:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.post('/api/admin/clear-verification-cache', authMiddleware, async (req, res) => {
  try {
    // Log audit
    await supabaseAdmin.from('audit_logs').insert({
      user_id: req.user.id,
      action: 'clear_verification_cache',
      ip: req.ip,
      details: { endpoint: '/api/admin/clear-verification-cache' }
    });

    const { error } = await clearExpiredCache();
    if (error) throw error;
    res.json({ success: true, message: 'Cache limpiado exitosamente' });
  } catch (error) {
    console.error('Error clearing cache:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Medical Knowledge Base endpoints
app.post('/api/admin/medical-knowledge/initialize', authMiddleware, async (req, res) => {
  try {
    // Log audit
    await supabaseAdmin.from('audit_logs').insert({
      user_id: req.user.id,
      action: 'initialize_medical_knowledge',
      ip: req.ip,
      details: { endpoint: '/api/admin/medical-knowledge/initialize' }
    });

    await initializeMedicalKnowledgeBase();
    res.json({ success: true, message: 'Base de conocimiento inicializada' });
  } catch (error) {
    console.error('Error initializing medical knowledge:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.post('/api/admin/medical-knowledge/update', authMiddleware, async (req, res) => {
  try {
    const { documentId, updates } = req.body;
    // Log audit
    await supabaseAdmin.from('audit_logs').insert({
      user_id: req.user.id,
      action: 'update_medical_knowledge',
      ip: req.ip,
      details: { endpoint: '/api/admin/medical-knowledge/update', document_id: documentId, updates }
    });

    await updateMedicalKnowledge(documentId, updates);
    res.json({ success: true, message: 'Documento actualizado' });
  } catch (error) {
    console.error('Error updating medical knowledge:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.get('/api/admin/review-statistics', authMiddleware, async (req, res) => {
  try {
    // Log audit
    await supabaseAdmin.from('audit_logs').insert({
      user_id: req.user.id,
      action: 'get_review_statistics',
      ip: req.ip,
      details: { endpoint: '/api/admin/review-statistics' }
    });

    const { data, error } = await getReviewStatistics();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error getting review statistics:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Ratings and Reviews endpoints
app.post('/api/reviews/submit', async (req, res) => {
  try {
    const { doctor_id, patient_id, consult_id, rating, review_text, response_time_rating, professionalism_rating, clarity_rating, is_anonymous } = req.body;
    logger.info('⭐ Submitting doctor review:', { doctor_id, patient_id, rating });
    
    const review = await submitDoctorReview({
      doctor_id,
      patient_id,
      consult_id,
      rating,
      review_text,
      response_time_rating,
      professionalism_rating,
      clarity_rating,
      is_anonymous
    });
    
    logger.info('✅ Doctor review submitted:', review.id);
    res.json(review);
  } catch (error) {
    console.error('❌ Error submitting review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/rating', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('⭐ Getting doctor rating:', doctorId);
    
    const rating = await getDoctorRating(doctorId);
    logger.info('✅ Doctor rating retrieved');
    
    res.json(rating);
  } catch (error) {
    console.error('❌ Error getting doctor rating:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// SEP Verification endpoints
app.post('/api/doctors/verify-cedula', async (req, res) => {
  try {
    const { cedulaNumber, doctorName } = req.body;
    logger.info('🔍 Verifying cédula:', cedulaNumber);
    
    const verificationResult = await verifyCedulaProfesional(cedulaNumber, doctorName);
    logger.info('✅ Cédula verification completed:', verificationResult.status);
    
    res.json(verificationResult);
  } catch (error) {
    console.error('❌ Error verifying cédula:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/verification-status', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('🔍 Getting doctor verification status:', doctorId);
    
    const verificationStatus = await getDoctorVerificationStatus(doctorId);
    logger.info('✅ Doctor verification status retrieved');
    
    res.json({ verificationStatus });
  } catch (error) {
    console.error('❌ Error getting verification status:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/:doctorId/verify-cedula', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('🔍 Starting verification for doctor:', doctorId);
    
    // Get doctor data
    const { data: doctor, error: doctorError } = await supabase
      .from('doctors')
      .select('cedula, users!inner(name)')
      .eq('user_id', doctorId)
      .single();

    if (doctorError || !doctor) {
      return res.status(404).json({ error: 'Doctor no encontrado' });
    }

    const doctorName = doctor.users?.name || '';
    
    // Verify cédula using new SEP provider
    const verificationResult = await verifyCedulaSEP(doctor.cedula, doctorName);
    
    // Update doctor verification status
    await updateDoctorVerificationStatus(doctorId, verificationResult.valid, verificationResult.data);
    
    logger.info('✅ Doctor verification completed:', verificationResult.valid ? 'verified' : 'rejected');
    
    res.json({
      success: true,
      verified: verificationResult.valid,
      data: verificationResult.data,
      error: verificationResult.error,
      message: verificationResult.valid 
        ? 'Verificación exitosa' 
        : verificationResult.error || 'Verificación fallida'
    });
  } catch (error) {
    console.error('❌ Error verifying doctor:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/admin/pending-verifications', async (req, res) => {
  try {
    logger.info('📋 Getting pending verifications');
    
    const pendingVerifications = await getPendingVerifications();
    
    res.json({
      success: true,
      data: pendingVerifications
    });
  } catch (error) {
    console.error('❌ Error fetching pending verifications:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/admin/verification-statistics', async (req, res) => {
  try {
    logger.info('📊 Getting verification statistics');
    
    const statistics = await getVerificationStatistics();
    logger.info('✅ Verification statistics retrieved');
    
    res.json(statistics);
  } catch (error) {
    console.error('❌ Error getting verification statistics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/admin/clean-verification-cache', async (req, res) => {
  try {
    logger.info('🧹 Clearing expired verification cache');
    
    await clearExpiredCache();
    logger.info('✅ Verification cache cleared');
    
    res.json({ success: true, message: 'Cache de verificación limpiado exitosamente' });
  } catch (error) {
    console.error('❌ Error clearing verification cache:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Doctor Ratings and Reviews endpoints
app.post('/api/doctors/:doctorId/reviews', authMiddleware, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const reviewData = req.body;
    logger.info('⭐ Submitting doctor review:', doctorId);
    
    // Get patient ID from auth (in a real app, this would come from JWT)
    const patientId = req.headers['x-user-id'] as string;
    if (!patientId) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }
    
    const review = await submitDoctorReview(reviewData, patientId);
    logger.info('✅ Doctor review submitted:', review.id);
    
    res.json({ review });
  } catch (error) {
    console.error('❌ Error submitting doctor review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/rating', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('⭐ Getting doctor rating:', doctorId);
    
    const rating = await getDoctorRating(doctorId);
    logger.info('✅ Doctor rating retrieved');
    
    res.json({ rating });
  } catch (error) {
    console.error('❌ Error getting doctor rating:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/reviews', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { limit = 10, offset = 0, include_responses = true } = req.query;
    logger.info('⭐ Getting doctor reviews:', { doctorId, limit, offset });
    
    const result = await getDoctorReviews(
      doctorId, 
      parseInt(limit as string), 
      parseInt(offset as string),
      include_responses === 'true'
    );
    logger.info('✅ Doctor reviews retrieved:', result.reviews.length);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error getting doctor reviews:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/reviews/:reviewId/flag', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { reason, description } = req.body;
    const userId = req.headers['x-user-id'] as string;
    logger.info('🚩 Flagging review:', reviewId);
    
    await flagReviewForModeration(reviewId, reason, description, userId);
    logger.info('✅ Review flagged');
    
    res.json({ success: true, message: 'Reseña reportada para moderación' });
  } catch (error) {
    console.error('❌ Error flagging review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/reviews/:reviewId/vote', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { is_helpful } = req.body;
    const userId = req.headers['x-user-id'] as string;
    logger.info('👍 Voting on review:', reviewId, is_helpful);
    
    await voteReviewHelpfulness(reviewId, userId, is_helpful);
    logger.info('✅ Review vote recorded');
    
    res.json({ success: true, message: 'Voto registrado' });
  } catch (error) {
    console.error('❌ Error voting on review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/reviews/:reviewId/respond', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { response_text } = req.body;
    const doctorId = req.headers['x-user-id'] as string;
    logger.info('💬 Responding to review:', reviewId);
    
    await respondToReview(reviewId, doctorId, response_text);
    logger.info('✅ Doctor response added');
    
    res.json({ success: true, message: 'Respuesta agregada' });
  } catch (error) {
    console.error('❌ Error responding to review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/admin/review-statistics', async (req, res) => {
  try {
    logger.info('📊 Getting review statistics');
    
    const statistics = await getReviewStatistics();
    logger.info('✅ Review statistics retrieved');
    
    res.json(statistics);
  } catch (error) {
    console.error('❌ Error getting review statistics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Onboarding Analytics endpoints
app.post('/api/analytics/track-event', async (req, res) => {
  try {
    const {
      doctorId,
      email,
      eventName,
      eventData,
      sessionId,
      userAgent,
      ipAddress,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent
    } = req.body;
    
    logger.info('📊 Tracking onboarding event:', eventName);
    
    const eventId = await trackOnboardingEvent(
      doctorId,
      email,
      eventName,
      eventData,
      sessionId,
      userAgent,
      ipAddress,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent
    );
    
    logger.info('✅ Onboarding event tracked:', eventId);
    
    res.json({ eventId, success: true });
  } catch (error) {
    console.error('❌ Error tracking onboarding event:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/funnel-metrics', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('📊 Getting onboarding funnel metrics');
    
    const metrics = await getOnboardingFunnelMetrics(
      start_date as string,
      end_date as string
    );
    
    logger.info('✅ Funnel metrics retrieved');
    
    res.json({ metrics });
  } catch (error) {
    console.error('❌ Error getting funnel metrics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/acquisition-stats', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('📊 Getting doctor acquisition stats');
    
    const stats = await getDoctorAcquisitionStats(
      start_date as string,
      end_date as string
    );
    
    logger.info('✅ Acquisition stats retrieved');
    
    res.json({ stats });
  } catch (error) {
    console.error('❌ Error getting acquisition stats:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/dropoff-points', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('📊 Identifying dropoff points');
    
    const dropoffPoints = await identifyDropoffPoints(
      start_date as string,
      end_date as string
    );
    
    logger.info('✅ Dropoff points identified');
    
    res.json({ dropoffPoints });
  } catch (error) {
    console.error('❌ Error identifying dropoff points:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/real-time-metrics', async (req, res) => {
  try {
    logger.info('📊 Getting real-time onboarding metrics');
    
    const metrics = await getRealTimeOnboardingMetrics();
    
    logger.info('✅ Real-time metrics retrieved');
    
    res.json(metrics);
  } catch (error) {
    console.error('❌ Error getting real-time metrics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/analytics/record-conversion', async (req, res) => {
  try {
    const {
      doctorId,
      conversionType,
      conversionSource,
      conversionValue,
      timeToConvertMinutes,
      metadata
    } = req.body;
    
    logger.info('📊 Recording conversion:', conversionType);
    
    const conversion = await recordConversion(
      doctorId,
      conversionType,
      conversionSource,
      conversionValue,
      timeToConvertMinutes,
      metadata
    );
    
    logger.info('✅ Conversion recorded:', conversion.id);
    
    res.json({ conversion, success: true });
  } catch (error) {
    console.error('❌ Error recording conversion:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/conversion-statistics', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('📊 Getting conversion statistics');
    
    const statistics = await getConversionStatistics(
      start_date as string,
      end_date as string
    );
    
    logger.info('✅ Conversion statistics retrieved');
    
    res.json(statistics);
  } catch (error) {
    console.error('❌ Error getting conversion statistics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/analytics/export', async (req, res) => {
  try {
    const { start_date, end_date, format = 'json' } = req.query;
    logger.info('📊 Exporting onboarding analytics');
    
    const exportData = await exportOnboardingAnalytics(
      start_date as string,
      end_date as string,
      format as 'csv' | 'json'
    );
    
    logger.info('✅ Analytics exported');
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="onboarding-analytics.csv"');
      res.send(exportData);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="onboarding-analytics.json"');
      res.send(exportData);
    }
  } catch (error) {
    console.error('❌ Error exporting analytics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/onboarding-events', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { limit = 50 } = req.query;
    logger.info('📊 Getting doctor onboarding events:', doctorId);
    
    const events = await getDoctorOnboardingEvents(doctorId, parseInt(limit as string));
    
    logger.info('✅ Doctor onboarding events retrieved');
    
    res.json({ events });
  } catch (error) {
    console.error('❌ Error getting doctor onboarding events:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Trust Badges endpoints
app.get('/api/doctors/:doctorId/badges', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('🏆 Getting doctor badges:', doctorId);
    
    const badges = await getDoctorBadges(doctorId);
    logger.info('✅ Doctor badges retrieved:', badges.length);
    
    res.json({ badges });
  } catch (error) {
    console.error('❌ Error getting doctor badges:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/:doctorId/badges', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const badgeData = req.body;
    logger.info('🏆 Creating doctor badge:', doctorId);
    
    const badge = await createDoctorBadge({
      doctor_id: doctorId,
      ...badgeData
    });
    logger.info('✅ Doctor badge created');
    
    res.json({ badge });
  } catch (error) {
    console.error('❌ Error creating doctor badge:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.put('/api/badges/:badgeId', async (req, res) => {
  try {
    const { badgeId } = req.params;
    const updates = req.body;
    logger.info('🏆 Updating badge:', badgeId);
    
    const badge = await updateDoctorBadge(badgeId, updates);
    logger.info('✅ Badge updated');
    
    res.json({ badge });
  } catch (error) {
    console.error('❌ Error updating badge:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.delete('/api/badges/:badgeId', async (req, res) => {
  try {
    const { badgeId } = req.params;
    logger.info('🏆 Deactivating badge:', badgeId);
    
    await deactivateDoctorBadge(badgeId);
    logger.info('✅ Badge deactivated');
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Error deactivating badge:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/badges/types', async (req, res) => {
  try {
    logger.info('🏆 Getting badge types');
    
    // Return available badge types
    const types = ['sep_verified', 'nom_004', 'nom_024', 'data_privacy', 'top_rated', 'fast_responder', 'highly_experienced', 'active_subscription', 'specialty_expert', 'patient_favorite', 'compliance_champion', 'early_adopter'];
    logger.info('✅ Badge types retrieved:', types.length);
    
    res.json({ types });
  } catch (error) {
    console.error('❌ Error getting badge types:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/badges/statistics', async (req, res) => {
  try {
    logger.info('🏆 Getting badge statistics');
    
    const stats = await getBadgeStatistics();
    logger.info('✅ Badge statistics retrieved');
    
    res.json(stats);
  } catch (error) {
    console.error('❌ Error getting badge statistics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/doctors/:doctorId/verify-badges', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('🏆 Verifying doctor badges:', doctorId);
    
    const badges = await verifyDoctorBadges(doctorId);
    logger.info('✅ Doctor badges verified:', badges.length);
    
    res.json({ badges });
  } catch (error) {
    console.error('❌ Error verifying doctor badges:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/reviews', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { limit = 10, offset = 0 } = req.query;
    logger.info('⭐ Getting doctor reviews:', { doctorId, limit, offset });
    
    const result = await getDoctorReviews(doctorId, parseInt(limit as string), parseInt(offset as string));
    logger.info('✅ Doctor reviews retrieved:', result.reviews.length);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error getting doctor reviews:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.put('/api/doctors/:doctorId/stats/update', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('⭐ Updating doctor stats:', doctorId);
    
    const stats = await updateDoctorStats(doctorId);
    logger.info('✅ Doctor stats updated');
    
    res.json(stats);
  } catch (error) {
    console.error('❌ Error updating doctor stats:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/reviews/:reviewId/flag', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { flagged_by, reason, description } = req.body;
    logger.info('🚩 Flagging review:', { reviewId, reason });
    
    const flag = await flagReviewForModeration(reviewId, flagged_by, reason, description);
    logger.info('✅ Review flagged');
    
    res.json(flag);
  } catch (error) {
    console.error('❌ Error flagging review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/reviews/:reviewId/moderate', async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { action, moderator_id, reason, notes } = req.body;
    logger.info('🔧 Moderating review:', { reviewId, action });
    
    const moderation = await moderateReview(reviewId, action, moderator_id, reason, notes);
    logger.info('✅ Review moderated');
    
    res.json(moderation);
  } catch (error) {
    console.error('❌ Error moderating review:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/top-rated', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    logger.info('⭐ Getting top rated doctors:', { limit });
    
    const doctors = await getTopRatedDoctors(parseInt(limit as string));
    logger.info('✅ Top rated doctors retrieved:', doctors.length);
    
    res.json(doctors);
  } catch (error) {
    console.error('❌ Error getting top rated doctors:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/admin/reviews/statistics', async (req, res) => {
  try {
    logger.info('📊 Getting review statistics');
    
    const stats = await getReviewStatistics();
    logger.info('✅ Review statistics retrieved');
    
    res.json(stats);
  } catch (error) {
    console.error('❌ Error getting review statistics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Q&A Board endpoints
app.get('/api/qa/questions', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;
    logger.info('❓ Getting Q&A questions:', { page, limit, category, search });
    
    const result = await getQuestions(
      parseInt(page as string),
      parseInt(limit as string),
      category as string,
      search as string
    );
    
    logger.info('✅ Q&A questions retrieved:', result.questions.length);
    res.json(result);
  } catch (error) {
    console.error('❌ Error getting Q&A questions:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/qa/questions/:questionId', async (req, res) => {
  try {
    const { questionId } = req.params;
    logger.info('❓ Getting Q&A question with answers:', questionId);
    
    const question = await getQuestionWithAnswers(questionId);
    
    if (!question) {
      return res.status(404).json({ error: 'Pregunta no encontrada' });
    }
    
    // Increment view count
    await incrementQuestionViews(questionId);
    
    logger.info('✅ Q&A question retrieved with', question.answers.length, 'answers');
    res.json(question);
  } catch (error) {
    console.error('❌ Error getting Q&A question:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/qa/questions', async (req, res) => {
  try {
    const { title, content, category, tags, author_name, author_email, is_anonymous } = req.body;
    logger.info('❓ Creating Q&A question:', { title, category });
    
    const question = await createQuestion({
      title,
      content,
      category,
      tags,
      author_name,
      author_email,
      is_anonymous
    });
    
    logger.info('✅ Q&A question created:', question.id);
    res.json(question);
  } catch (error) {
    console.error('❌ Error creating Q&A question:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/qa/answers', async (req, res) => {
  try {
    const { question_id, content, author_name, author_email, is_anonymous, is_verified_doctor, doctor_id } = req.body;
    logger.info('❓ Creating Q&A answer:', { question_id });
    
    const answer = await createAnswer({
      question_id,
      content,
      author_name,
      author_email,
      is_anonymous,
      is_verified_doctor,
      doctor_id
    });
    
    logger.info('✅ Q&A answer created:', answer.id);
    res.json(answer);
  } catch (error) {
    console.error('❌ Error creating Q&A answer:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/qa/like', async (req, res) => {
  try {
    const { question_id, answer_id, user_ip, user_agent } = req.body;
    logger.info('❓ Liking Q&A item:', { question_id, answer_id });
    
    const result = await likeItem({
      question_id,
      answer_id,
      user_ip,
      user_agent
    });
    
    logger.info('✅ Q&A like result:', result.success);
    res.json(result);
  } catch (error) {
    console.error('❌ Error liking Q&A item:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/qa/helpful', async (req, res) => {
  try {
    const { answer_id, helpful, user_ip, user_agent } = req.body;
    logger.info('❓ Rating Q&A answer helpful:', { answer_id, helpful });
    
    const result = await rateAnswerHelpful({
      answer_id,
      helpful,
      user_ip,
      user_agent
    });
    
    logger.info('✅ Q&A helpful rating result:', result.success);
    res.json(result);
  } catch (error) {
    console.error('❌ Error rating Q&A answer helpful:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/qa/categories', async (req, res) => {
  try {
    logger.info('❓ Getting Q&A categories');
    
    const categories = await getCategories();
    logger.info('✅ Q&A categories retrieved:', categories.length);
    
    res.json(categories);
  } catch (error) {
    console.error('❌ Error getting Q&A categories:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/qa/tags', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    logger.info('❓ Getting Q&A popular tags');
    
    const tags = await getPopularTags(parseInt(limit as string));
    logger.info('✅ Q&A tags retrieved:', tags.length);
    
    res.json(tags);
  } catch (error) {
    console.error('❌ Error getting Q&A tags:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Admin/Moderator endpoints
app.put('/api/qa/questions/:questionId/moderate', async (req, res) => {
  try {
    const { questionId } = req.params;
    const { status, notes, moderator_id } = req.body;
    logger.info('❓ Moderating Q&A question:', { questionId, status });
    
    await moderateQuestion(questionId, status, notes, moderator_id);
    logger.info('✅ Q&A question moderated');
    
    res.json({ success: true, message: 'Pregunta moderada exitosamente' });
  } catch (error) {
    console.error('❌ Error moderating Q&A question:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.put('/api/qa/answers/:answerId/moderate', async (req, res) => {
  try {
    const { answerId } = req.params;
    const { status, notes, moderator_id } = req.body;
    logger.info('❓ Moderating Q&A answer:', { answerId, status });
    
    await moderateAnswer(answerId, status, notes, moderator_id);
    logger.info('✅ Q&A answer moderated');
    
    res.json({ success: true, message: 'Respuesta moderada exitosamente' });
  } catch (error) {
    console.error('❌ Error moderating Q&A answer:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Affiliate Tracking endpoints
app.post('/api/affiliate/track', async (req, res) => {
  try {
    const { affiliate_id, event_type, event_data, user_ip, user_agent, referrer_url, utm_source, utm_medium, utm_campaign, utm_term, utm_content, conversion_value } = req.body;
    logger.info('🔗 Tracking affiliate event:', { affiliate_id, event_type });
    
    const trackingId = await trackAffiliateEvent({
      affiliate_id,
      event_type,
      event_data,
      user_ip,
      user_agent,
      referrer_url,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
      conversion_value
    });
    
    logger.info('✅ Affiliate event tracked:', trackingId);
    res.json({ success: true, tracking_id: trackingId });
  } catch (error) {
    console.error('❌ Error tracking affiliate event:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/affiliate/:affiliateId/performance', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { start_date, end_date } = req.query;
    logger.info('📊 Getting affiliate performance:', { affiliateId, start_date, end_date });
    
    const performance = await getAffiliatePerformance(
      affiliateId,
      start_date as string,
      end_date as string
    );
    
    logger.info('✅ Affiliate performance retrieved:', performance.length, 'records');
    res.json(performance);
  } catch (error) {
    console.error('❌ Error getting affiliate performance:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/affiliate/:affiliateId/commissions', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { status } = req.query;
    logger.info('💰 Getting affiliate commissions:', { affiliateId, status });
    
    const commissions = await getAffiliateCommissions(affiliateId, status as string);
    logger.info('✅ Affiliate commissions retrieved:', commissions.length);
    
    res.json(commissions);
  } catch (error) {
    console.error('❌ Error getting affiliate commissions:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/affiliate/:affiliateId/materials', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    logger.info('📋 Getting affiliate marketing materials:', affiliateId);
    
    const materials = await getAffiliateMarketingMaterials(affiliateId);
    logger.info('✅ Affiliate materials retrieved:', materials.length);
    
    res.json(materials);
  } catch (error) {
    console.error('❌ Error getting affiliate materials:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/affiliate/:affiliateId/analytics', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    logger.info('📈 Getting affiliate analytics:', affiliateId);
    
    const analytics = await getAffiliateAnalytics(affiliateId);
    logger.info('✅ Affiliate analytics retrieved');
    
    res.json(analytics);
  } catch (error) {
    console.error('❌ Error getting affiliate analytics:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/affiliate/:affiliateId/commission', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { referral_id, commission_type, amount } = req.body;
    logger.info('💰 Creating affiliate commission:', { affiliateId, commission_type, amount });
    
    const commissionId = await createAffiliateCommission(affiliateId, referral_id, commission_type, amount);
    logger.info('✅ Affiliate commission created:', commissionId);
    
    res.json({ success: true, commission_id: commissionId });
  } catch (error) {
    console.error('❌ Error creating affiliate commission:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/affiliate/:affiliateId/link', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { base_url, utm_source, utm_medium, utm_campaign } = req.body;
    logger.info('🔗 Generating affiliate link:', { affiliateId, utm_source });
    
    const link = await generateAffiliateLink(affiliateId, base_url, utm_source, utm_medium, utm_campaign);
    logger.info('✅ Affiliate link generated');
    
    res.json({ success: true, link });
  } catch (error) {
    console.error('❌ Error generating affiliate link:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/affiliate/:affiliateId/click', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { user_ip, user_agent, referrer_url, utm_params } = req.body;
    logger.info('👆 Tracking affiliate click:', { affiliateId });
    
    await trackAffiliateClick(affiliateId, user_ip, user_agent, referrer_url, utm_params);
    logger.info('✅ Affiliate click tracked');
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Error tracking affiliate click:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/affiliate/:affiliateId/conversion', async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { event_type, conversion_value, event_data } = req.body;
    logger.info('🎯 Tracking affiliate conversion:', { affiliateId, event_type, conversion_value });
    
    await trackAffiliateConversion(affiliateId, event_type, conversion_value, event_data);
    logger.info('✅ Affiliate conversion tracked');
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Error tracking affiliate conversion:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


// Vision Analysis endpoints
app.post('/api/vision/analyze', async (req, res) => {
  try {
    const { imageBase64, imageType, patientAge, patientGender, symptoms, medicalHistory } = req.body;
    logger.info('👁️ Analyzing medical image:', { imageType, hasImage: !!imageBase64 });
    
    if (!imageBase64) {
      return res.status(400).json({ error: 'Imagen requerida' });
    }
    
    const analysis = await analyzeMedicalImage({
      imageBase64,
      imageType: imageType || 'general',
      patientAge,
      patientGender,
      symptoms,
      medicalHistory
    });
    
    logger.info('✅ Vision analysis completed:', { urgency: analysis.urgency, confidence: analysis.confidence });
    res.json(analysis);
  } catch (error) {
    console.error('❌ Error analyzing medical image:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/vision/specialized', async (req, res) => {
  try {
    const { imageBase64, imageType, specialty } = req.body;
    logger.info('👁️ Getting specialized analysis:', { imageType, specialty });
    
    if (!imageBase64 || !specialty) {
      return res.status(400).json({ error: 'Imagen y especialidad requeridas' });
    }
    
    const analysis = await getSpecializedAnalysis(imageBase64, imageType || 'general', specialty);
    logger.info('✅ Specialized analysis completed:', { specialty, urgency: analysis.urgency });
    
    res.json(analysis);
  } catch (error) {
    console.error('❌ Error getting specialized analysis:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.post('/api/vision/compare', async (req, res) => {
  try {
    const { images, imageType } = req.body;
    logger.info('👁️ Comparing images:', { imageType, count: images?.length });
    
    if (!images || images.length < 2) {
      return res.status(400).json({ error: 'Se requieren al menos 2 imágenes para comparar' });
    }
    
    const comparison = await compareImages(images, imageType || 'general');
    logger.info('✅ Image comparison completed:', { urgency: comparison.urgency });
    
    res.json(comparison);
  } catch (error) {
    console.error('❌ Error comparing images:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Doctor Referral System endpoints
app.post('/api/doctors/find-relevant', async (req, res) => {
  try {
    const { symptoms, urgency, location, maxFee, languages, verifiedOnly } = req.body;
    logger.info('🔍 Finding relevant doctors:', { symptoms, urgency, location });

    if (!symptoms || !urgency) {
      return res.status(400).json({ error: 'Síntomas y urgencia son requeridos' });
    }

    const criteria = {
      specialty: undefined, // Will be determined from symptoms
      urgency: urgency as 'emergency' | 'urgent' | 'routine',
      location,
      maxFee,
      languages,
      verifiedOnly
    };

    // Get specialty recommendations based on symptoms
    const specialtyRecommendations = await getSpecialtyRecommendations(symptoms);
    logger.info('🎯 Specialty recommendations:', specialtyRecommendations);

    // Find doctors for each recommended specialty, or all doctors if no specific specialty
    const allDoctors = [];
    if (specialtyRecommendations.length > 0) {
      for (const specialty of specialtyRecommendations) {
        const doctors = await findRelevantDoctors({ ...criteria, specialty });
        allDoctors.push(...doctors);
      }
    } else {
      // If no specific specialty recommendations, get all verified doctors
      const doctors = await findRelevantDoctors(criteria);
      allDoctors.push(...doctors);
    }

    // Remove duplicates and sort by relevance
    const uniqueDoctors = allDoctors.filter((doctor, index, self) => 
      index === self.findIndex(d => d.id === doctor.id)
    );

    logger.info(`✅ Found ${uniqueDoctors.length} relevant doctors`);
    res.json({ doctors: uniqueDoctors, specialtyRecommendations });

  } catch (error) {
    console.error('❌ Error finding relevant doctors:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

app.get('/api/doctors/:doctorId/availability', async (req, res) => {
  try {
    const { doctorId } = req.params;
    logger.info('📅 Getting doctor availability:', doctorId);

    const availability = await getDoctorAvailability(doctorId);
    logger.info('✅ Doctor availability retrieved:', availability);

    res.json(availability);

  } catch (error) {
    console.error('❌ Error getting doctor availability:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


// Create appointment endpoint
app.post('/api/appointments/create', async (req, res) => {
  try {
    const {
      doctorId,
      patientId,
      dateTime,
      duration,
      type,
      notes,
      userId
    } = req.body;

    if (!doctorId || !patientId || !dateTime) {
      return res.status(400).json({ error: 'doctorId, patientId, and dateTime required' });
    }

    const appointment = await createBooking({
      doctorId,
      patientId,
      dateTime: new Date(dateTime),
      duration: duration || 30,
      type: type || 'consultation',
      notes: notes || '',
      userId
    });

    res.json({
      success: true,
      appointmentId: appointment.id,
      appointment
    });
  } catch (error) {
    console.error('❌ Create appointment error:', error);
    res.status(500).json({ 
      error: 'Error creating appointment',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get available appointment slots
app.get('/api/appointments/available', async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ error: 'doctorId and date required' });
    }

    const slots = await getAvailableSlots(doctorId, date);
    
    res.json({
      success: true,
      slots,
      doctorId,
      date
    });
  } catch (error) {
    console.error('❌ Get available slots error:', error);
    res.status(500).json({ 
      error: 'Error retrieving available slots',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Schema v2 Chat endpoints
app.post('/api/chat/turn', async (req, res) => {
  try {
    logger.info('📝 Schema v2 chat turn received:', { 
      hasMessage: !!req.body?.message, 
      hasUserId: !!req.body?.userId,
      timestamp: new Date().toISOString() 
    });

    const { message, history = [], memory = {}, userId, patientData } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message requerido' });
    }

    // Use the new orchestrator for Schema v2 responses
    const response = await orchestrateChatResponse({
      message,
      history,
      memory,
      patientData,
      userId
    });

    res.json(response);
  } catch (error) {
    console.error('❌ Schema v2 chat turn error:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Save conversation endpoint
app.post('/api/chat/save', async (req, res) => {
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
  } catch (error) {
    console.error('❌ Save conversation error:', error);
    res.status(500).json({ 
      error: 'Error saving conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Share conversation endpoint
app.post('/api/chat/share', async (req, res) => {
  try {
    const { conversationId, shareWith, message } = req.body;
    
    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId required' });
    }

    // Generate shareable link
    const shareToken = Math.random().toString(36).substring(2, 15);
    const shareUrl = `${req.protocol}://${req.get('host')}/api/chat/shared/${shareToken}`;

    const { data, error } = await supabase
      .from('conversation_shares')
      .insert({
        conversation_id: conversationId,
        share_token: shareToken,
        shared_with: shareWith,
        message: message,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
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
  } catch (error) {
    console.error('❌ Share conversation error:', error);
    res.status(500).json({ 
      error: 'Error sharing conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get shared conversation
app.get('/api/chat/shared/:token', async (req, res) => {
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
  } catch (error) {
    console.error('❌ Get shared conversation error:', error);
    res.status(500).json({ 
      error: 'Error retrieving shared conversation',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

const PORT = process.env.PORT || 3001;
const HOST = '0.0.0.0'; // Listen on all interfaces for Fly.io
// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(Number(PORT), HOST, () => {
    logger.info(`🚀 Doctor.mx API running on http://${HOST}:${PORT}`);
  });
}

export default app;
