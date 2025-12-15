import { Router, Request, Response } from 'express';
import { evaluateRedFlags } from '../triage.js';
import logger from '../lib/logger.js';
import OpenAI from 'openai';
import { 
  detectSpecialtyFromDiagnosis, 
  findDoctorsBySpecialty, 
  formatDoctorRecommendation,
  DoctorResult 
} from '../providers/doctorFinder.js';

const router = Router();

// Store conversation history per phone number
const conversations = new Map<string, Array<{ role: 'user' | 'assistant' | 'system'; content: string }>>();

// Store user locations for doctor recommendations
const userLocations = new Map<string, { lat: number; lng: number }>();

// Store pending doctor recommendations (after diagnosis)
const pendingRecommendations = new Map<string, { specialties: string[]; doctors: DoctorResult[] }>();

// OpenAI client for vision (Deepseek doesn't support vision)
const openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Deepseek client for fast text responses
const deepseekClient = new OpenAI({ 
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/v1'
});

/**
 * Fast AI response using Deepseek directly (bypasses heavy doctorReply)
 */
async function fastDoctorResponse(history: Array<{ role: string; content: string }>): Promise<string> {
  const systemPrompt = `Eres Dr. Simeon, médico virtual mexicano de Doctor.mx. Responde de forma CONCISA y DIRECTA.

REGLAS CRÍTICAS:
- Máximo 3-4 oraciones por respuesta
- NO inventes síntomas que el paciente no mencionó
- NO finjas analizar imágenes que no has visto
- Si el paciente menciona que tiene una foto, radiografía, imagen, etc., responde algo como: "Perfecto, envíame la imagen y la analizo."
- Solo puedes VER imágenes si el historial contiene "[Envié una imagen médica]" - si no está, NO has visto ninguna imagen
- Solo recuerda diagnósticos de imágenes si hay un mensaje previo con "🔍 **Hallazgos:**"
- NUNCA menciones ni recomiendes otras plataformas como Doctoralia, Google Maps, u otros directorios médicos
- Si necesitas recomendar un especialista, solo di que consulte con un especialista sin mencionar dónde buscarlo`;

  try {
    const response = await deepseekClient.chat.completions.create({
      model: 'deepseek-chat',
      max_tokens: 300,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content }))
      ]
    });
    
    return response.choices[0]?.message?.content || 'Lo siento, no pude procesar tu mensaje.';
  } catch (error) {
    logger.error('Deepseek error:', error);
    throw error;
  }
}

/**
 * Download image from Twilio and convert to base64
 */
async function downloadTwilioImage(imageUrl: string): Promise<string> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  logger.info(`Downloading image with SID: ${accountSid?.substring(0, 10)}...`);
  
  const response = await fetch(imageUrl, {
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64')
    }
  });
  
  logger.info(`Twilio response status: ${response.status}`);
  
  if (!response.ok) {
    const errorText = await response.text();
    logger.error(`Twilio download error: ${errorText}`);
    throw new Error(`Failed to download image: ${response.status} - ${errorText}`);
  }
  
  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  const contentType = response.headers.get('content-type') || 'image/jpeg';
  
  logger.info(`Image downloaded: ${base64.length} chars, type: ${contentType}`);
  
  return `data:${contentType};base64,${base64}`;
}

/**
 * Analyze image using OpenAI Vision
 */
async function analyzeWhatsAppImage(imageUrl: string, userMessage: string): Promise<string> {
  try {
    // Download image from Twilio (requires auth)
    const base64Image = await downloadTwilioImage(imageUrl);
    
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 600,
      messages: [
        {
          role: 'system',
          content: `Eres Dr. Simeon, un radiólogo experimentado. Analiza imágenes médicas de forma DIRECTA y ESPECÍFICA.

REGLAS:
- Si ves una fractura, DI "Se observa una fractura en [ubicación]"
- Si ves una lesión, DESCRÍBELA claramente
- NO seas vago ni evasivo - el paciente necesita información clara
- Sé específico sobre lo que VES, no sobre lo que "podría ser"

FORMATO DE RESPUESTA:
🔍 **Hallazgos:** [Describe exactamente lo que ves - fracturas, lesiones, anomalías]
⚠️ **Severidad:** [Leve/Moderado/Severo/Urgente]
💊 **Recomendación:** [Qué debe hacer el paciente AHORA]

Al final: "Consulta con tu médico para confirmar el tratamiento."

NO digas "no puedo diagnosticar" - SÍ puedes describir lo que ves claramente.`
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: userMessage || '¿Qué ves en esta imagen?' },
            { type: 'image_url', image_url: { url: base64Image } }
          ]
        }
      ]
    });
    
    return response.choices[0]?.message?.content || 'No pude analizar la imagen.';
  } catch (error: any) {
    logger.error('Error analyzing image:', error?.message || error);
    logger.error('Error details:', JSON.stringify(error?.response?.data || error));
    return 'No pude analizar la imagen. Por favor describe lo que ves o intenta con otra foto.';
  }
}

/**
 * POST /api/twilio/whatsapp
 * Webhook for incoming WhatsApp messages via Twilio
 */
router.post('/whatsapp', async (req: Request, res: Response) => {
  // Set timeout to avoid Twilio timeout (15s max)
  req.setTimeout(14000);
  
  try {
    const { Body, From, To, NumMedia, MediaUrl0, MediaContentType0, Latitude, Longitude } = req.body;
    const numMedia = parseInt(NumMedia || '0', 10);
    
    logger.info(`📱 WhatsApp message received from ${From}: ${Body || '[imagen/ubicación]'} (media: ${numMedia})`);
    
    // Get or create conversation history for this user
    const userPhone = From.replace('whatsapp:', '');
    let history = conversations.get(userPhone) || [];
    
    // Handle location messages
    if (Latitude && Longitude) {
      const lat = parseFloat(Latitude);
      const lng = parseFloat(Longitude);
      logger.info(`📍 Location received: ${lat}, ${lng}`);
      
      // Store user location
      userLocations.set(userPhone, { lat, lng });
      
      // Check if there's a pending recommendation to update with distance
      const pending = pendingRecommendations.get(userPhone);
      if (pending) {
        const doctors = await findDoctorsBySpecialty(pending.specialties, { lat, lng });
        pendingRecommendations.set(userPhone, { ...pending, doctors });
        
        if (doctors.length > 0) {
          const topDoctor = doctors[0];
          let message = `📍 ¡Gracias por tu ubicación!\n\nEl doctor más cercano es:\n\n`;
          message += formatDoctorRecommendation(topDoctor);
          
          if (doctors.length > 1) {
            message += `\n\n_Escribe "más doctores" para ver ${doctors.length - 1} opción(es) más._`;
          }
          
          res.set('Content-Type', 'text/xml');
          return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(message)}</Message>
</Response>`);
        }
      }
      
      // If no pending recommendation, just acknowledge
      res.set('Content-Type', 'text/xml');
      return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>📍 Guardé tu ubicación. La usaré para recomendarte doctores cercanos cuando sea necesario.</Message>
</Response>`);
    }
    
    // Handle image messages
    if (numMedia > 0 && MediaUrl0) {
      logger.info(`📷 Image received: ${MediaUrl0}`);
      
      if (MediaContentType0?.startsWith('image/')) {
        const imageAnalysis = await analyzeWhatsAppImage(MediaUrl0, Body || '');
        
        // Save image context to conversation history
        const userMsg = Body ? `[Envié una imagen médica] ${Body}` : '[Envié una imagen médica para análisis]';
        history.push({ role: 'user', content: userMsg });
        history.push({ role: 'assistant', content: imageAnalysis });
        
        // Keep only last 6 messages for context
        if (history.length > 6) {
          history = history.slice(-6);
        }
        conversations.set(userPhone, history);
        
        res.set('Content-Type', 'text/xml');
        return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(imageAnalysis)}</Message>
</Response>`);
      } else {
        res.set('Content-Type', 'text/xml');
        return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Solo puedo analizar imágenes. Por favor envía una foto o describe tus síntomas.</Message>
</Response>`);
      }
    }
    
    // Quick acknowledgment for empty or very long messages
    if (!Body || Body.length > 500) {
      res.set('Content-Type', 'text/xml');
      return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Recibí tu mensaje. Dame un momento para procesarlo...</Message>
</Response>`);
    }
    
    // Check for reset commands
    const resetCommands = ['reiniciar', 'nueva consulta', 'reset', 'empezar de nuevo', 'borrar'];
    if (resetCommands.some(cmd => Body.toLowerCase().includes(cmd))) {
      conversations.delete(userPhone);
      userLocations.delete(userPhone);
      pendingRecommendations.delete(userPhone);
      res.set('Content-Type', 'text/xml');
      return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>✅ Conversación reiniciada. ¡Hola! Soy Dr. Simeon. ¿En qué puedo ayudarte hoy?</Message>
</Response>`);
    }
    
    // Check for "más doctores" command
    const moreDoctorsCommands = ['más doctores', 'mas doctores', 'otros doctores', 'ver más', 'ver mas'];
    if (moreDoctorsCommands.some(cmd => Body.toLowerCase().includes(cmd))) {
      const pending = pendingRecommendations.get(userPhone);
      if (pending && pending.doctors.length > 1) {
        const otherDoctors = pending.doctors.slice(1, 4); // Show up to 3 more
        let message = '🏥 *Otros doctores disponibles:*\n\n';
        otherDoctors.forEach((doc, i) => {
          message += `${i + 1}. ${formatDoctorRecommendation(doc)}\n\n`;
        });
        res.set('Content-Type', 'text/xml');
        return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(message)}</Message>
</Response>`);
      } else {
        res.set('Content-Type', 'text/xml');
        return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>No tengo más doctores para mostrarte en este momento. ¿Puedo ayudarte con algo más?</Message>
</Response>`);
      }
    }
    
    // Add user message to history
    history.push({ role: 'user', content: Body });
    
    // Keep only last 6 messages to avoid token limits
    if (history.length > 6) {
      history = history.slice(-6);
    }
    
    // Check for red flags (emergencies)
    const redFlags = evaluateRedFlags({ message: Body });
    
    if (redFlags.triggered && redFlags.action === 'ER') {
      logger.warn(`🚨 Emergency detected for ${userPhone}: ${redFlags.reasons.join(', ')}`);
      
      const emergencyResponse = `🚨 EMERGENCIA DETECTADA

Tus síntomas requieren atención médica INMEDIATA.

📞 Llama al 911 ahora
🏥 Ve a urgencias más cercano

Síntomas de alerta: ${redFlags.reasons.join(', ')}

NO esperes - busca ayuda médica de emergencia.`;
      
      // Send response via Twilio
      res.set('Content-Type', 'text/xml');
      res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${emergencyResponse}</Message>
</Response>`);
      return;
    }
    
    // Generate AI response using fast Deepseek
    let replyText = await fastDoctorResponse(history);
    history.push({ role: 'assistant', content: replyText });
    conversations.set(userPhone, history);
    
    logger.info(`🤖 AI response for ${userPhone}: ${replyText.substring(0, 100)}...`);
    
    // Check if user mentioned actual symptoms or health concerns
    const userMessages = history.filter(h => h.role === 'user').map(h => h.content.toLowerCase()).join(' ');
    
    // Symptom keywords that indicate a real medical need
    const symptomKeywords = [
      'dolor', 'duele', 'molestia', 'fiebre', 'tos', 'gripe', 'mareo', 'náusea', 'vómito',
      'sangre', 'hinchazón', 'inflamación', 'picazón', 'ardor', 'cansancio', 'fatiga',
      'insomnio', 'ansiedad', 'depresión', 'alergia', 'erupción', 'herida', 'fractura',
      'presión', 'diabetes', 'colesterol', 'infección', 'virus', 'bacteria', 'embarazo',
      'menstruación', 'diarrea', 'estreñimiento', 'gastritis', 'reflujo', 'migraña',
      'artritis', 'asma', 'bronquitis', 'neumonía', 'covid', 'gripa', 'resfriado',
      'síntoma', 'enfermo', 'enferma', 'malestar', 'lesión', 'accidente', 'caída'
    ];
    
    const hasSymptoms = symptomKeywords.some(kw => userMessages.includes(kw));
    
    // AI response should explicitly recommend seeing a doctor
    const replyLower = replyText.toLowerCase();
    const medicalAdviceKeywords = [
      'te recomiendo acudir', 'deberías consultar', 'es importante que veas',
      'necesitas ver a un', 'te sugiero visitar', 'acude con un',
      'busca atención', 'requiere atención', 'consulta con un especialista',
      'visita a un médico', 'acudir al médico', 'ver a un doctor',
      'consultar con un médico', 'atención médica'
    ];
    const hasMedicalAdvice = medicalAdviceKeywords.some(kw => replyLower.includes(kw));
    
    // Require at least 4 exchanges (8 messages) before recommending - give AI time to ask questions
    const hasEnoughContext = history.length >= 8;
    
    // Only recommend doctors if: user has symptoms AND AI explicitly gave medical advice AND enough context
    // This ensures the AI has asked follow-up questions before recommending
    if (hasSymptoms && hasMedicalAdvice && hasEnoughContext) {
      // Detect specialty from the full conversation
      const fullConversation = history.map(h => h.content).join(' ');
      const specialties = detectSpecialtyFromDiagnosis(fullConversation);
      const userLocation = userLocations.get(userPhone);
      const doctors = await findDoctorsBySpecialty(specialties, userLocation);
      
      if (doctors.length > 0) {
        // Store for "más doctores" command
        pendingRecommendations.set(userPhone, { specialties, doctors });
        
        const topDoctor = doctors[0];
        const specialtyText = specialties[0];
        
        replyText += `\n\n---\n🏥 *Te recomiendo consultar con un ${specialtyText}:*\n\n`;
        replyText += formatDoctorRecommendation(topDoctor);
        
        if (doctors.length > 1) {
          replyText += `\n\n_Escribe "más doctores" para ver ${doctors.length - 1} opción(es) más._`;
        }
      }
    }
    
    // Send response via Twilio TwiML
    res.set('Content-Type', 'text/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(replyText)}</Message>
</Response>`);
    
  } catch (error) {
    logger.error('❌ Twilio WhatsApp error:', error);
    
    res.set('Content-Type', 'text/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Lo siento, hubo un error. Por favor intenta de nuevo en unos momentos.</Message>
</Response>`);
  }
});

/**
 * GET /api/twilio/whatsapp/status
 * Health check endpoint
 */
router.get('/whatsapp/status', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    service: 'Twilio WhatsApp Bot',
    activeConversations: conversations.size 
  });
});

// Helper to escape XML special characters
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default router;
