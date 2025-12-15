import OpenAI from 'openai';
import logger from '../lib/logger.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface CopilotAnalysis {
  soap: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
  };
  diagnosis: Array<{ name: string; probability: number; reasoning: string }>;
  suggestions: string[];
}

export async function analyzeConsultation(messages: any[], patientInfo: any): Promise<CopilotAnalysis> {
  try {
    logger.info('🧠 Copilot analyzing consultation...');

    if (!messages || messages.length === 0) {
      return {
        soap: { subjective: '', objective: '', assessment: '', plan: '' },
        diagnosis: [],
        suggestions: []
      };
    }

    const systemPrompt = `
      You are an expert Clinical Copilot assisting a doctor in Mexico.
      Analyze the patient consultation and provide:
      1. A structured SOAP note (Subjective, Objective, Assessment, Plan).
      2. Top 3 differential diagnoses with probabilities.
      3. 3-4 smart quick reply suggestions for the doctor (brief, professional, Spanish).

      Patient: ${patientInfo?.name} (${patientInfo?.age}y, ${patientInfo?.gender})
      
      Format response as JSON.
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(messages) }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const responseContent = completion.choices[0].message.content;
    const analysis = JSON.parse(responseContent || '{}');

    return {
      soap: analysis.soap || {},
      diagnosis: analysis.diagnosis || [],
      suggestions: analysis.suggestions || []
    };

  } catch (error) {
    logger.error('❌ Copilot analysis failed:', error);
    throw error;
  }
}

