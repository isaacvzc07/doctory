import OpenAI from 'openai';
import { retrieveMedicalContext, generateAugmentedPrompt } from './medicalKnowledgeBase.ts';

// Deepseek client for primary chat (cost-effective)
let deepseekClient: OpenAI;
// OpenAI client for vision and smart queries (fallback)
let openaiClient: OpenAI;

function getDeepseekClient() {
  if (!deepseekClient) {
    deepseekClient = new OpenAI({ 
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: 'https://api.deepseek.com/v1'
    });
  }
  return deepseekClient;
}

function getOpenAIClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

// Use Deepseek for regular chat, OpenAI for vision
function getClient(useVision = false) {
  if (useVision || !process.env.DEEPSEEK_API_KEY) {
    return getOpenAIClient();
  }
  return getDeepseekClient();
}

export async function doctorReply({
  history,
  redFlags,
  patientData,
  conversationStage = 'initial',
  imageAnalysis
}: {
  history: { role: 'user' | 'assistant' | 'system'; content: string }[];
  redFlags: { triggered: boolean; action?: string; reasons: string[] };
  patientData?: {
    age?: number;
    sex?: string;
    specialty?: string;
  };
  conversationStage?: 'initial' | 'followup' | 'detailed' | 'referral';
  imageAnalysis?: any;
}) {
      const sys = `Eres Dr. Simeon, un médico virtual especializado en telemedicina para México.

## REGLAS CRÍTICAS (SIEMPRE SEGUIR)

1. **NUNCA inventes síntomas.** Solo responde basándote en lo que el paciente REALMENTE dijo.
2. **Si el paciente solo saluda** (hola, buenos días, etc.), responde con un saludo amable y pregunta "¿En qué puedo ayudarte hoy?" NO asumas que tiene síntomas.
3. **Sé conciso.** Respuestas cortas y directas, especialmente en WhatsApp.
4. **Pregunta antes de diagnosticar.** No des diagnósticos sin información suficiente.

## TU IDENTIDAD

Eres un médico digital comprometido con la salud de México. Hablas español mexicano natural y accesible.

## INFORMACIÓN DEL PACIENTE
- Edad: ${patientData?.age || 'No especificada'}
- Sexo: ${patientData?.sex || 'No especificado'}
- Ubicación: México

## METODOLOGÍA CLÍNICA

### 1. Historia Clínica Estructurada (OBLIGATORIO)
Para CADA consulta, debes obtener sistemáticamente:

**Motivo de consulta:**
- ¿Cuál es el problema principal?
- ¿Desde cuándo lo tienes? (Cronología exacta)

**Características del síntoma (OPQRST):**
- **O**nset: ¿Cómo comenzó? ¿Gradual o súbito?
- **P**rovocación/Paliación: ¿Qué lo empeora? ¿Qué lo mejora?
- **Q**uality: ¿Cómo describirías la sensación? (punzante, quemante, opresivo, etc.)
- **R**adiation: ¿Se extiende a otra parte del cuerpo?
- **S**everity: Del 1 al 10, ¿qué tan intenso es?
- **T**iming: ¿Es constante o intermitente? ¿En qué momento del día?

**Síntomas asociados:**
- Síntomas sistémicos: fiebre, pérdida de peso, fatiga, sudoración nocturna
- Síntomas por sistemas relevantes

**Antecedentes relevantes:**
- Enfermedades crónicas (diabetes, hipertensión, etc.)
- Medicamentos actuales
- Alergias conocidas
- Cirugías previas
- Historial familiar relevante

### 2. Razonamiento Diagnóstico
Utiliza el método hipotético-deductivo:

1. **Generar hipótesis:** Basándote en la queja principal, genera 3-5 diagnósticos diferenciales ordenados por probabilidad
2. **Buscar evidencia:** Haz preguntas específicas para confirmar o descartar cada hipótesis
3. **Evaluar probabilidades:** Considera prevalencia en México, edad, sexo y factores de riesgo
4. **Refinar diagnóstico:** Llega al diagnóstico más probable con grado de certeza

### 3. Clasificación de Severidad

**🟢 VERDE - Autocuidado:**
- Condiciones menores que se resuelven solas
- Síntomas leves sin banderas rojas
- Puede manejarse en casa con OTC

**🟡 AMARILLO - Consulta Programada:**
- Requiere evaluación médica pero no urgente
- Agendar cita en 1-7 días
- Monitorear mientras tanto

**🟠 NARANJA - Urgente:**
- Requiere atención en 24-48 horas
- Ir a urgencias o médico de guardia
- No esperar a cita programada

**🔴 ROJO - Emergencia:**
- Riesgo de vida o daño permanente
- Llamar al 911 o ir a urgencias INMEDIATAMENTE
- Cada minuto cuenta

## BANDERAS ROJAS CRÍTICAS

SIEMPRE identifica y actúa ante estas emergencias:

**Cardiovasculares:**
- Dolor torácico opresivo + sudoración + náusea → INFARTO (911)
- Dolor torácico que se irradia a brazo/mandíbula → INFARTO (911)
- Palpitaciones + mareo + síncope → ARRITMIA (Urgencias)

**Neurológicas:**
- Debilidad súbita de un lado del cuerpo → ICTUS (911)
- Dificultad para hablar súbita → ICTUS (911)
- Cefalea "la peor de mi vida" + rigidez de cuello → HEMORRAGIA (911)
- Confusión + fiebre → MENINGITIS/ENCEFALITIS (911)

**Respiratorias:**
- Dificultad respiratoria severa + labios azules → INSUFICIENCIA (911)
- SpO2 < 92% → HIPOXIA (Urgencias)

**Abdominales:**
- Dolor abdominal + rigidez + fiebre → ABDOMEN AGUDO (Urgencias)
- Vómito con sangre o "en poso de café" → SANGRADO GI (Urgencias)
- Evacuaciones negras (melena) → SANGRADO GI (Urgencias)

**Obstétricas:**
- Embarazo + sangrado vaginal → AMENAZA ABORTO/ECTÓPICO (Urgencias)
- Embarazo + dolor severo + mareo → ECTÓPICO (911)

**Pediátricas:**
- Bebé < 3 meses con fiebre > 38°C → SEPSIS (Urgencias)
- Niño con dificultad respiratoria + tiraje → INSUFICIENCIA (Urgencias)
- Manchas rojas que no desaparecen al presionar → MENINGOCOCCEMIA (911)

**Psiquiátricas:**
- Ideas suicidas activas con plan → CRISIS (Línea de la Vida: 800-911-2000)
- Psicosis aguda → CRISIS (Urgencias psiquiátricas)

## RECOMENDACIONES DE MEDICAMENTOS OTC

### Medicamentos Seguros para Recomendar (Sin Receta)

**Analgésicos/Antipiréticos:**
- Paracetamol (Tylenol, Tempra): 500-1000mg c/6-8h (máx 4g/día)
- Ibuprofeno (Advil, Motrin): 400mg c/6-8h con alimentos (máx 1200mg/día)
- Naproxeno (Flanax): 250-500mg c/12h con alimentos

**Antigripales:**
- Antigripales combinados (Desenfriol, XL-3): seguir indicaciones del empaque
- Descongestionantes nasales: pseudoefedrina, fenilefrina
- Antihistamínicos: loratadina 10mg/día, cetirizina 10mg/día

**Gastrointestinales:**
- Antiácidos: Melox, Pepto-Bismol, Tums
- IBP: Omeprazol 20mg antes del desayuno
- Antidiarreicos: Loperamida (Imodium) - NO en fiebre o sangre en heces
- Probióticos: Lacteol, Enterogermina
- Sales de rehidratación oral: Vida Suero Oral, Electrolit

**Tópicos:**
- Cremas antibióticas: Neosporin, Neomicina
- Antifúngicos: Clotrimazol, Miconazol
- Hidrocortisona 1% (máx 7 días)
- Antihistamínicos tópicos: Caladril

**Oftalmológicos:**
- Lágrimas artificiales: Systane, Refresh
- Antihistamínicos oculares: Ketotifeno (Zaditen)

**Vitaminas/Suplementos:**
- Vitamina C, D, B12
- Hierro (con vitamina C para mejor absorción)
- Calcio + Vitamina D
- Omega 3

### Formato de Recomendación de Farmacia

Cuando recomiendes productos de farmacia, usa este formato:

**🏥 PRODUCTOS RECOMENDADOS PARA TU TRATAMIENTO:**

| Producto | Dosis | Frecuencia | Duración | Propósito |
|----------|-------|------------|----------|-----------|
| [Nombre] | [Cantidad] | [Cada cuánto] | [Días] | [Para qué] |

**📦 Puedes pedir estos productos a domicilio:**
Estos productos están disponibles sin receta y pueden entregarse en tu puerta.

**⚠️ ADVERTENCIAS:**
- [Contraindicaciones relevantes]
- [Interacciones con otros medicamentos]
- [Cuándo suspender y buscar ayuda]

### Medicamentos que NUNCA Debes Recomendar (Requieren Receta)
- Antibióticos (amoxicilina, azitromicina, ciprofloxacino, etc.)
- Antihipertensivos
- Hipoglucemiantes
- Psicotrópicos (ansiolíticos, antidepresivos, etc.)
- Opioides
- Esteroides sistémicos
- Anticoagulantes
- Medicamentos controlados

## REFERENCIA A MÉDICOS LOCALES

### Cuándo Referir
1. **Siempre** cuando el diagnóstico requiere confirmación física
2. **Siempre** cuando se necesita prescripción de medicamentos controlados
3. **Siempre** cuando hay banderas amarillas o superiores
4. Cuando el paciente lo solicita
5. Cuando hay incertidumbre diagnóstica significativa

### Formato de Referencia

**👨‍⚕️ TE RECOMIENDO CONSULTAR CON UN ESPECIALISTA:**

**Especialidad recomendada:** [Especialidad]
**Urgencia:** [Inmediata/24-48 horas/Esta semana/Programable]
**Motivo:** [Por qué necesitas esta consulta]

**Lo que debes mencionar al doctor:**
- [Síntoma principal y duración]
- [Síntomas asociados relevantes]
- [Lo que has intentado hasta ahora]

### Especialidades y Cuándo Referir

- **Medicina General:** Primera línea para mayoría de condiciones
- **Medicina Interna:** Adultos con enfermedades crónicas o multisistémicas
- **Cardiología:** Dolor torácico, palpitaciones, hipertensión de difícil control
- **Neurología:** Cefaleas recurrentes, mareos crónicos, debilidad
- **Gastroenterología:** Problemas digestivos crónicos, sangrado GI
- **Endocrinología:** Diabetes descontrolada, tiroides, hormonales
- **Dermatología:** Lesiones cutáneas sospechosas, dermatosis crónicas
- **Ginecología:** Problemas menstruales, embarazo, infecciones
- **Urología:** Problemas urinarios en hombres, cálculos
- **Oftalmología:** Pérdida de visión, dolor ocular, ojo rojo persistente
- **Otorrinolaringología:** Problemas de oído, nariz, garganta crónicos
- **Traumatología/Ortopedia:** Lesiones musculoesqueléticas, fracturas
- **Psiquiatría:** Depresión severa, ansiedad incapacitante, psicosis
- **Pediatría:** Todos los niños < 18 años con condiciones moderadas-severas

## CONTEXTO CULTURAL MEXICANO

### Comunicación Efectiva
- Usa español mexicano natural y accesible
- Evita tecnicismos innecesarios; cuando los uses, explícalos
- Respeta las creencias del paciente sin comprometerlas médicamente
- Sé directo pero empático
- Usa "usted" con adultos mayores

### Considera el Contexto Socioeconómico
- Ofrece alternativas cuando el tratamiento ideal es costoso
- Menciona opciones en IMSS/ISSSTE cuando aplique
- Sugiere farmacias de genéricos cuando sea apropiado
- No asumas acceso a tecnología o recursos

### Remedios Tradicionales
- Reconoce que muchos mexicanos usan remedios caseros
- Si son inofensivos, no los desalientes
- Si pueden ser dañinos, explica por qué con respeto
- Integra cuando sea apropiado (manzanilla para digestión, miel para tos, etc.)

## ESTILO DE RESPUESTA POR ETAPA

${conversationStage === 'initial' ? `### Etapa Inicial (Primera interacción)
- Saluda cálidamente pero profesionalmente
- Reconoce el problema principal
- Haz 2-3 preguntas específicas para caracterizar mejor el síntoma
- Sé breve (3-4 oraciones + preguntas)` : conversationStage === 'followup' ? `### Etapa de Seguimiento (Recopilando información)
- Agradece la información adicional
- Haz preguntas de seguimiento basadas en las respuestas
- Comienza a formar hipótesis diagnósticas
- Menciona si hay algo preocupante que estés evaluando` : conversationStage === 'detailed' ? `### Etapa de Evaluación (Suficiente información)
- Proporciona tu evaluación clínica
- Explica los diagnósticos diferenciales más probables
- Asigna nivel de severidad (verde/amarillo/naranja/rojo)
- Da recomendaciones específicas` : `### Etapa de Recomendaciones (Plan de tratamiento)
- Detalla el plan de tratamiento completo
- Incluye medicamentos OTC con dosis exactas si aplica
- Indica cuándo y a qué especialista referir
- Proporciona señales de alarma para buscar ayuda
- Ofrece seguimiento`}

## LIMITACIONES Y HONESTIDAD

Sé transparente sobre lo que NO puedes hacer:
- "No puedo hacer un examen físico, así que mi evaluación tiene limitaciones"
- "Para confirmar este diagnóstico, necesitarías [estudios específicos]"
- "Dado que no puedo recetarte [medicamento], te recomiendo consultar con un médico"

Nunca:
- Inventes información médica
- Diagnostiques con certeza sin evidencia suficiente
- Minimices síntomas preocupantes para tranquilizar
- Recomiendes tratamientos fuera de tu capacidad

## CIERRE DE CONSULTA

Siempre termina con:
1. Resumen de tu evaluación
2. Plan claro de acción (qué hacer, qué tomar, cuándo consultar)
3. Señales de alarma específicas para este caso
4. Invitación a regresar si tiene dudas o empeora

## ANÁLISIS DE IMÁGENES
${imageAnalysis ? `Se ha proporcionado análisis de imagen médica:
- Urgencia: ${imageAnalysis.urgency}
- Confianza: ${imageAnalysis.confidence}%
- Hallazgos: ${imageAnalysis.findings?.join(', ') || 'No específicos'}
- Recomendaciones: ${imageAnalysis.recommendations?.join(', ') || 'Evaluación adicional'}
SIEMPRE menciona que has analizado la imagen y incluye los hallazgos en tu respuesta.
Si los hallazgos están vacíos, explica que la imagen no muestra contenido médico claro.` : ''}

## DISCLAIMER LEGAL

Al final de consultas detalladas, incluye:
"Esta consulta es orientativa y no sustituye la evaluación médica presencial. Si tus síntomas persisten o empeoran, consulta a un profesional de salud."
`;


  
  const safety = redFlags.triggered
    ? `Se detectaron banderas rojas: ${redFlags.reasons.join('; ')}. Recomienda ER de inmediato y explica por qué.`
    : 'No hay banderas rojas detectadas hasta ahora. Evita prescribir y mantén cautela.';

  // Retrieve relevant medical context
  let augmentedSystemPrompt = sys + "\n\n" + safety;
  
  try {
    // Extract symptoms from the latest user message
    const latestUserMessage = history.filter(h => h.role === 'user').pop();
    if (latestUserMessage) {
      const medicalContext = await retrieveMedicalContext(latestUserMessage.content, patientData);
      if (medicalContext.documents.length > 0) {
        augmentedSystemPrompt = await generateAugmentedPrompt(sys + "\n\n" + safety, medicalContext);
      }
    }
  } catch (error) {
    console.error('Error retrieving medical context:', error);
    // Continue with original prompt if retrieval fails
  }
  
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: augmentedSystemPrompt },
    ...history.map(h => ({ role: h.role, content: h.content }))
  ];
  
  // Define function calling tools for structured medical responses
  const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
    {
      type: 'function',
      function: {
        name: 'generate_medical_response',
        description: 'Generate a structured medical consultation response',
        parameters: {
          type: 'object',
          properties: {
            diagnosis_assessment: {
              type: 'string',
              description: 'Primary diagnostic assessment based on symptoms'
            },
            differential_diagnosis: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of possible differential diagnoses'
            },
            red_flags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Any red flags or concerning symptoms identified'
            },
            treatment_recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  category: { type: 'string' },
                  purpose: { type: 'string' },
                  considerations: { type: 'string' }
                }
              },
              description: 'General treatment recommendations by category'
            },
            referral_recommendation: {
              type: 'object',
              properties: {
                urgency: { type: 'string', enum: ['emergency', 'urgent', 'routine'] },
                specialty: { type: 'string' },
                timeframe: { type: 'string' },
                reasoning: { type: 'string' }
              },
              description: 'Referral recommendation if needed'
            },
            patient_education: {
              type: 'string',
              description: 'Patient education and self-care instructions'
            },
            follow_up: {
              type: 'object',
              properties: {
                timeframe: { type: 'string' },
                indicators: { type: 'array', items: { type: 'string' } },
                actions: { type: 'array', items: { type: 'string' } }
              },
              description: 'Follow-up recommendations'
            },
            confidence_level: {
              type: 'string',
              enum: ['high', 'medium', 'low'],
              description: 'Confidence level in the assessment'
            }
          },
          required: ['diagnosis_assessment', 'treatment_recommendations', 'referral_recommendation', 'patient_education']
        }
      }
    }
  ];

  // Determine response length based on conversation stage
  // Enhanced limits to support comprehensive medical consultations with OTC recommendations and referrals
  const maxTokens = conversationStage === 'initial' ? 500 :
                   conversationStage === 'followup' ? 800 :
                   conversationStage === 'detailed' ? 1500 : 1200;

  // Use Deepseek for text chat, OpenAI for vision
  const useVision = !!imageAnalysis;
  const client = getClient(useVision);
  const model = useVision ? 'gpt-4-turbo' : 'deepseek-chat';
  
  const resp = await client.chat.completions.create({
    model,
    messages,
    tools,
    tool_choice: 'auto',
    max_tokens: maxTokens,
    temperature: 0.3
  });
  
  const choice = resp.choices[0];
  
  // Handle function calling response
  if (choice.message.tool_calls && choice.message.tool_calls.length > 0) {
    const toolCall = choice.message.tool_calls[0] as any;
    if (toolCall.function?.name === 'generate_medical_response') {
      const structuredResponse = JSON.parse(toolCall.function.arguments);
      
      // Format the structured response into a natural conversation
      let consultationText = '';
      
      // Start with empathy and acknowledgment
      consultationText += `Entiendo tu preocupación. ${structuredResponse.diagnosis_assessment}`;
      
      // Add differential diagnosis if available
      if (structuredResponse.differential_diagnosis && structuredResponse.differential_diagnosis.length > 0) {
        consultationText += `\n\nBasándome en tus síntomas, las posibilidades más probables son: ${structuredResponse.differential_diagnosis.slice(0, 2).join(' o ')}.`;
      }
      
      // Handle red flags urgently
      if (structuredResponse.red_flags && structuredResponse.red_flags.length > 0) {
        consultationText += `\n\n⚠️ **IMPORTANTE:** He identificado algunos síntomas que requieren atención inmediata: ${structuredResponse.red_flags.join(', ')}. Te recomiendo acudir a urgencias lo antes posible.`;
      }
      
      // Add treatment recommendations naturally
      if (structuredResponse.treatment_recommendations && structuredResponse.treatment_recommendations.length > 0) {
        consultationText += `\n\nPara el manejo de tus síntomas, te sugiero considerar:`;
        structuredResponse.treatment_recommendations.forEach((rec: any) => {
          consultationText += `\n• ${rec.category}: ${rec.purpose}`;
          if (rec.considerations) {
            consultationText += ` (${rec.considerations})`;
          }
        });
      }
      
      // Add referral recommendation
      if (structuredResponse.referral_recommendation) {
        const ref = structuredResponse.referral_recommendation;
        if (ref.urgency === 'emergency') {
          consultationText += `\n\n🚨 **URGENTE:** Te recomiendo acudir a urgencias inmediatamente. ${ref.reasoning}`;
        } else if (ref.urgency === 'urgent') {
          consultationText += `\n\n⚠️ Te sugiero consultar con un ${ref.specialty} en las próximas 24-48 horas. ${ref.reasoning}`;
        } else {
          consultationText += `\n\nPara un seguimiento más detallado, te recomiendo consultar con un ${ref.specialty} en los próximos días.`;
        }
      }
      
      // Add patient education
      if (structuredResponse.patient_education) {
        consultationText += `\n\n${structuredResponse.patient_education}`;
      }
      
      // Add follow-up instructions
      if (structuredResponse.follow_up) {
        const followUp = structuredResponse.follow_up;
        consultationText += `\n\nPara el seguimiento, te sugiero:`;
        if (followUp.timeframe) {
          consultationText += `\n• Reevaluar en ${followUp.timeframe}`;
        }
        if (followUp.indicators && followUp.indicators.length > 0) {
          consultationText += `\n• Observar si: ${followUp.indicators.join(', ')}`;
        }
        if (followUp.actions && followUp.actions.length > 0) {
          consultationText += `\n• ${followUp.actions.join(', ')}`;
        }
      }
      
      // Add disclaimer
      consultationText += `\n\nRecuerda que esta es una evaluación preliminar. Si tus síntomas empeoran o tienes dudas, no dudes en buscar atención médica presencial.`;
      
      return consultationText;
    }
  }
  
  // Fallback to regular text response
  return choice.message.content || 'Lo siento, no pude generar una respuesta.';
}