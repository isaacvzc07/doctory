/**
 * SHARED TYPES - Single Source of Truth
 * These types are used by both client and server
 */

// ============================================
// USER & AUTH TYPES
// ============================================
export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  age?: number;
  sex?: 'male' | 'female' | 'other';
  created_at: string;
  updated_at: string;
}

// ============================================
// DOCTOR TYPES
// ============================================
export type LicenseStatus = 'pending' | 'verified' | 'rejected' | 'expired';
export type SubscriptionPlan = 'free' | 'basic' | 'premium' | 'enterprise';

export interface ConsultationFees {
  base_fee: number;
  telemedicine_fee: number;
  follow_up_fee: number;
}

export interface DoctorLocation {
  city: string;
  state: string;
  country?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Doctor {
  id: string;
  user_id: string;
  full_name: string;
  cedula: string;
  license_status: LicenseStatus;
  specialties: string[];
  consultation_fees: ConsultationFees;
  location: DoctorLocation;
  clinic_address?: string;
  rating_avg: number;
  total_reviews: number;
  response_time_avg: number;
  bio?: string;
  languages?: string[];
  education?: string[];
  experience_years?: number;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// CHAT & CONVERSATION TYPES
// ============================================
export type ConversationStage = 
  | 'intake'
  | 'clarify'
  | 'assess_severity'
  | 'recommendations'
  | 'actions'
  | 'wrap_up';

export type SeverityLevel = 'green' | 'yellow' | 'orange' | 'red';
export type CareLevel = 'SELF_CARE' | 'ROUTINE' | 'URGENT' | 'ER' | 'PAYMENT_REQUIRED';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
  images?: string[];
}

export interface RedFlagResult {
  triggered: boolean;
  reasons: string[];
  action?: CareLevel;
}

export interface Chip {
  id: string;
  label: string;
  action: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

export interface FormField {
  id: string;
  type: 'severity' | 'duration' | 'date' | 'location' | 'specialty' | 'text';
  label: string;
  required: boolean;
  options?: { value: string; label: string }[];
}

export interface Recommendation {
  prescription?: {
    available: boolean;
    items?: string[];
    note?: string;
  };
  lab_orders?: {
    available: boolean;
    tests?: string[];
    note?: string;
  };
}

export interface ChatResponse {
  reply: string;
  next_state?: ConversationStage;
  severity?: SeverityLevel;
  urgency_score?: number;
  followups?: string[];
  required_fields?: string[];
  recommendations?: Recommendation;
  recommended_specialty?: string;
  nearby_doctors?: {
    specialty: string;
    count: number;
    sample?: Array<{
      id: string;
      name: string;
      rating: number;
      distance: string;
    }>;
  };
  chips?: Chip[];
  forms?: FormField[];
  actions?: Array<{
    id: string;
    label: string;
    action: string;
    icon?: string;
  }>;
  freeQuestionUsed?: boolean;
  freeQuestionMessage?: string;
  conversationStage?: string;
  redFlagsTriggered?: boolean;
  imageAnalysis?: ImageAnalysisResult | null;
}

export interface ConversationMemory {
  stage: ConversationStage;
  collected_fields: Record<string, unknown>;
  symptoms: string[];
  severity_detected?: SeverityLevel;
  recommended_specialty?: string;
  conversation_id?: string;
}

// ============================================
// BOOKING & APPOINTMENT TYPES
// ============================================
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export type BookingType = 'consultation' | 'follow_up' | 'telemedicine' | 'emergency';

export interface Booking {
  id: string;
  doctor_id: string;
  patient_id: string;
  appointment_date: string;
  appointment_time: string;
  duration: number;
  type: BookingType;
  status: BookingStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

// ============================================
// PAYMENT TYPES
// ============================================
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  customer_email?: string;
  customer_name?: string;
  metadata?: Record<string, string>;
}

// ============================================
// REVIEW & RATING TYPES
// ============================================
export interface Review {
  id: string;
  doctor_id: string;
  patient_id: string;
  rating: number;
  review_text?: string;
  response_time_rating?: number;
  professionalism_rating?: number;
  clarity_rating?: number;
  is_anonymous: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// VERIFICATION TYPES
// ============================================
export interface CedulaVerificationResult {
  valid: boolean;
  data?: {
    cedula: string;
    nombre: string;
    institucion: string;
    carrera: string;
    tipo: string;
    anio_expedicion: string;
  };
  error?: string;
}

// ============================================
// GAMIFICATION TYPES
// ============================================
export interface HealthPoints {
  id: string;
  user_id: string;
  score: number;
  level: number;
  total_points_earned: number;
  streak_days?: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points_reward: number;
  category: string;
  requirements: Record<string, unknown>;
}

// ============================================
// VISION ANALYSIS TYPES
// ============================================
export type ImageType = 'general' | 'skin' | 'wound' | 'xray' | 'mri' | 'ct' | 'ultrasound';
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export interface ImageAnalysisResult {
  description: string;
  findings: string[];
  urgency: UrgencyLevel;
  confidence: number;
  recommendations: string[];
  specialty_referral?: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ============================================
// BADGE TYPES
// ============================================
export type BadgeType = 
  | 'sep_verified'
  | 'nom_004'
  | 'nom_024'
  | 'data_privacy'
  | 'top_rated'
  | 'fast_responder'
  | 'highly_experienced'
  | 'active_subscription'
  | 'specialty_expert'
  | 'patient_favorite'
  | 'compliance_champion'
  | 'early_adopter';

export interface DoctorBadge {
  id: string;
  doctor_id: string;
  badge_type: BadgeType;
  awarded_at: string;
  expires_at?: string;
  metadata?: Record<string, unknown>;
}
