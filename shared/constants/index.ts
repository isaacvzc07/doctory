/**
 * SHARED CONSTANTS - Single Source of Truth
 * All magic strings, enums, and configuration values
 */

// ============================================
// SPECIALTIES
// ============================================
export const SPECIALTIES = [
  'Medicina General',
  'Cardiología',
  'Dermatología',
  'Gastroenterología',
  'Ginecología',
  'Neurología',
  'Oftalmología',
  'Ortopedia',
  'Otorrinolaringología',
  'Pediatría',
  'Psiquiatría',
  'Neumología',
  'Urología',
  'Endocrinología',
  'Reumatología',
  'Nefrología',
  'Oncología',
  'Cirugía General',
] as const;

export type Specialty = typeof SPECIALTIES[number];

export const SPECIALTY_MAPPING: Record<string, string> = {
  'médico general': 'general practitioner',
  'medicina general': 'general practitioner',
  'internista': 'internal medicine',
  'medicina interna': 'internal medicine',
  'cardiólogo': 'cardiologist',
  'cardiología': 'cardiology',
  'dermatólogo': 'dermatologist',
  'dermatología': 'dermatology',
  'ginecólogo': 'gynecologist',
  'ginecología': 'gynecology',
  'pediatra': 'pediatrician',
  'pediatría': 'pediatrics',
  'neurólogo': 'neurologist',
  'neurología': 'neurology',
  'psiquiatra': 'psychiatrist',
  'psiquiatría': 'psychiatry',
  'oftalmólogo': 'ophthalmologist',
  'oftalmología': 'ophthalmology',
  'otorrinolaringólogo': 'otolaryngologist',
  'otorrinolaringología': 'otolaryngology',
  'traumatólogo': 'orthopedist',
  'traumatología': 'orthopedics',
  'urólogo': 'urologist',
  'urología': 'urology',
  'endocrinólogo': 'endocrinologist',
  'endocrinología': 'endocrinology',
  'gastroenterólogo': 'gastroenterologist',
  'gastroenterología': 'gastroenterology',
  'neumólogo': 'pulmonologist',
  'neumología': 'pulmonology',
};

// ============================================
// SYMPTOM PATTERNS FOR AI ROUTING
// ============================================
export const SYMPTOM_PATTERNS: Record<string, string[]> = {
  respiratory: ['tos', 'respirar', 'falta de aire', 'asma', 'bronquitis', 'neumonía'],
  cardiovascular: ['corazón', 'pecho', 'palpitaciones', 'presión', 'hipertensión'],
  gastrointestinal: ['estómago', 'abdomen', 'nausea', 'vómito', 'diarrea', 'digestión'],
  neurological: ['cabeza', 'migraña', 'mareo', 'convulsión', 'desmayo'],
  dermatological: ['piel', 'erupción', 'sarpullido', 'picazón', 'manchas'],
  musculoskeletal: ['dolor', 'articulación', 'músculo', 'hueso', 'espalda', 'cuello'],
};

export const SYMPTOM_TO_SPECIALTY: Record<string, string> = {
  respiratory: 'Neumología',
  cardiovascular: 'Cardiología',
  gastrointestinal: 'Gastroenterología',
  neurological: 'Neurología',
  dermatological: 'Dermatología',
  musculoskeletal: 'Ortopedia',
};

// ============================================
// LOCATIONS (MEXICO)
// ============================================
export const MEXICAN_STATES = [
  'Aguascalientes',
  'Baja California',
  'Baja California Sur',
  'Campeche',
  'Chiapas',
  'Chihuahua',
  'Ciudad de México',
  'Coahuila',
  'Colima',
  'Durango',
  'Estado de México',
  'Guanajuato',
  'Guerrero',
  'Hidalgo',
  'Jalisco',
  'Michoacán',
  'Morelos',
  'Nayarit',
  'Nuevo León',
  'Oaxaca',
  'Puebla',
  'Querétaro',
  'Quintana Roo',
  'San Luis Potosí',
  'Sinaloa',
  'Sonora',
  'Tabasco',
  'Tamaulipas',
  'Tlaxcala',
  'Veracruz',
  'Yucatán',
  'Zacatecas',
] as const;

export const MAJOR_CITIES = [
  'Ciudad de México',
  'Guadalajara',
  'Monterrey',
  'Puebla',
  'Tijuana',
  'León',
  'Juárez',
  'Zapopan',
  'Mérida',
  'Querétaro',
] as const;

// ============================================
// BADGE TYPES
// ============================================
export const BADGE_TYPES = [
  'sep_verified',
  'nom_004',
  'nom_024',
  'data_privacy',
  'top_rated',
  'fast_responder',
  'highly_experienced',
  'active_subscription',
  'specialty_expert',
  'patient_favorite',
  'compliance_champion',
  'early_adopter',
] as const;

// ============================================
// SUBSCRIPTION PLANS
// ============================================
export const SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    name: 'Gratis',
    price: 0,
    features: ['Perfil básico', '5 consultas/mes'],
  },
  basic: {
    id: 'basic',
    name: 'Básico',
    price: 299,
    features: ['Perfil destacado', '20 consultas/mes', 'Estadísticas básicas'],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 799,
    features: ['Perfil premium', 'Consultas ilimitadas', 'Estadísticas avanzadas', 'Soporte prioritario'],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 1999,
    features: ['Todo en Premium', 'API access', 'Multi-ubicación', 'Account manager'],
  },
} as const;

// ============================================
// API RATE LIMITS
// ============================================
export const RATE_LIMITS = {
  default: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
  },
  auth: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
  },
  chat: {
    windowMs: 60 * 1000, // 1 minute
    max: 20,
  },
} as const;

// ============================================
// FREE QUESTIONS CONFIG
// ============================================
export const FREE_QUESTIONS_CONFIG = {
  maxFreeQuestions: 5,
  resetPeriodDays: 30,
} as const;

// ============================================
// PAGINATION DEFAULTS
// ============================================
export const PAGINATION = {
  defaultLimit: 20,
  maxLimit: 100,
  defaultOffset: 0,
} as const;

// ============================================
// ERROR MESSAGES (Spanish)
// ============================================
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Token de autorización requerido',
  INVALID_TOKEN: 'Token inválido o expirado',
  INTERNAL_ERROR: 'Error interno del servidor',
  NOT_FOUND: 'Recurso no encontrado',
  VALIDATION_ERROR: 'Error de validación',
  RATE_LIMIT: 'Demasiadas solicitudes desde esta IP, por favor intenta más tarde.',
  FREE_QUESTIONS_EXHAUSTED: 'Preguntas gratuitas agotadas',
  MISSING_REQUIRED_FIELD: 'Campo requerido faltante',
} as const;

// ============================================
// SUCCESS MESSAGES (Spanish)
// ============================================
export const SUCCESS_MESSAGES = {
  CREATED: 'Creado exitosamente',
  UPDATED: 'Actualizado exitosamente',
  DELETED: 'Eliminado exitosamente',
  VERIFIED: 'Verificación exitosa',
  BOOKING_CONFIRMED: 'Cita confirmada exitosamente',
  BOOKING_CANCELLED: 'Cita cancelada exitosamente',
  REVIEW_SUBMITTED: 'Reseña enviada exitosamente',
  PAYMENT_SUCCESSFUL: 'Pago procesado exitosamente',
} as const;

// ============================================
// CONVERSATION STAGES
// ============================================
export const CONVERSATION_STAGES = [
  'intake',
  'clarify',
  'assess_severity',
  'recommendations',
  'actions',
  'wrap_up',
] as const;

// ============================================
// SEVERITY LEVELS
// ============================================
export const SEVERITY_LEVELS = {
  green: { label: 'Leve', color: '#22c55e', priority: 1 },
  yellow: { label: 'Moderado', color: '#eab308', priority: 2 },
  orange: { label: 'Urgente', color: '#f97316', priority: 3 },
  red: { label: 'Emergencia', color: '#ef4444', priority: 4 },
} as const;

// ============================================
// URGENCY LEVELS
// ============================================
export const URGENCY_LEVELS = {
  low: { label: 'Baja', maxWaitDays: 30 },
  medium: { label: 'Media', maxWaitDays: 7 },
  high: { label: 'Alta', maxWaitDays: 2 },
  critical: { label: 'Crítica', maxWaitDays: 0 },
} as const;
