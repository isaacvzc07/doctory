import { z } from 'zod';

// Common schemas
export const UUIDSchema = z.string().uuid();
export const EmailSchema = z.string().email();
export const PhoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/);

// Referral System
export const CreateReferralSchema = z.object({
  patientId: z.string().optional(),
  symptoms: z.string().min(10, 'Síntomas deben tener al menos 10 caracteres'),
  additionalInfo: z.string().optional(),
  imageData: z.string().optional(),
  imageType: z.enum(['xray', 'ultrasound', 'mri', 'ct', 'other']).optional()
});

export const UpdateReferralStatusSchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'completed']),
  doctorId: z.string().uuid(),
  notes: z.string().optional()
});

// Booking System
export const CreateBookingSchema = z.object({
  referralId: z.string().optional(),
  doctorId: z.string().uuid(),
  patientId: z.string().uuid(),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}$/),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  duration: z.number().int().min(15).max(480).optional(),
  type: z.enum(['consultation', 'follow-up', 'procedure']).optional(),
  notes: z.string().optional(),
  patientInfo: z.object({
    name: z.string().optional(),
    email: EmailSchema.optional(),
    phone: PhoneSchema.optional()
  }).optional()
});

export const CancelBookingSchema = z.object({
  reason: z.string().min(5, 'Razón debe tener al menos 5 caracteres')
});

// Payment System
export const CreateCheckoutSessionSchema = z.object({
  amount: z.number().positive('Monto debe ser positivo'),
  description: z.string().min(3),
  customerEmail: EmailSchema,
  customerName: z.string().min(2),
  metadata: z.record(z.string()).optional(),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional()
});

export const CreatePaymentIntentSchema = z.object({
  amount: z.number().positive('Monto debe ser positivo'),
  description: z.string().min(3),
  customerEmail: EmailSchema,
  customerName: z.string().min(2),
  metadata: z.record(z.string()).optional()
});

// Doctor Subscription
export const CreateDoctorSubscriptionSchema = z.object({
  planId: z.enum(['basic', 'professional', 'premium']),
  paymentMethodId: z.string().optional(),
  verificationToken: z.string().optional()
});

export const CancelDoctorSubscriptionSchema = z.object({
  reason: z.string().min(5)
});

export const UpdatePaymentMethodSchema = z.object({
  paymentMethodId: z.string()
});

// Reviews
export const SubmitReviewSchema = z.object({
  doctor_id: z.string().uuid(),
  patient_id: z.string().uuid().optional(),
  consult_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().min(10).max(1000),
  response_time_rating: z.number().int().min(1).max(5).optional(),
  professionalism_rating: z.number().int().min(1).max(5).optional(),
  clarity_rating: z.number().int().min(1).max(5).optional(),
  is_anonymous: z.boolean().optional()
});

export const FlagReviewSchema = z.object({
  reason: z.enum(['inappropriate', 'spam', 'fake', 'other']),
  description: z.string().min(5).max(500)
});

export const VoteReviewSchema = z.object({
  is_helpful: z.boolean()
});

export const RespondToReviewSchema = z.object({
  response_text: z.string().min(10).max(1000)
});

// Q&A System
export const CreateQuestionSchema = z.object({
  title: z.string().min(5).max(200),
  content: z.string().min(20).max(5000),
  category: z.string().min(2),
  tags: z.array(z.string()).max(5).optional(),
  author_name: z.string().min(2),
  author_email: EmailSchema,
  is_anonymous: z.boolean().optional()
});

export const CreateAnswerSchema = z.object({
  question_id: z.string().uuid(),
  content: z.string().min(20).max(5000),
  author_name: z.string().min(2),
  author_email: EmailSchema,
  is_anonymous: z.boolean().optional(),
  is_verified_doctor: z.boolean().optional(),
  doctor_id: z.string().uuid().optional()
});

export const LikeItemSchema = z.object({
  question_id: z.string().uuid().optional(),
  answer_id: z.string().uuid().optional(),
  user_ip: z.string().ip().optional(),
  user_agent: z.string().optional()
}).refine(
  (data) => data.question_id || data.answer_id,
  { message: 'Either question_id or answer_id must be provided' }
);

export const RateAnswerHelpfulSchema = z.object({
  answer_id: z.string().uuid(),
  helpful: z.boolean(),
  user_ip: z.string().ip().optional(),
  user_agent: z.string().optional()
});

export const ModerateQuestionSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']),
  notes: z.string().optional(),
  moderator_id: z.string().uuid()
});

export const ModerateAnswerSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']),
  notes: z.string().optional(),
  moderator_id: z.string().uuid()
});

// Verification
export const VerifyCedulaSchema = z.object({
  cedulaNumber: z.string().regex(/^\d{6,8}$/, 'Cédula debe tener 6-8 dígitos'),
  doctorName: z.string().min(2)
});

// Analytics
export const TrackEventSchema = z.object({
  doctorId: z.string().uuid().optional(),
  email: EmailSchema.optional(),
  eventName: z.string().min(2),
  eventData: z.record(z.any()).optional(),
  sessionId: z.string().optional(),
  userAgent: z.string().optional(),
  ipAddress: z.string().ip().optional(),
  referrer: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional()
});

// Affiliate Tracking
export const TrackAffiliateEventSchema = z.object({
  affiliate_id: z.string().uuid(),
  event_type: z.enum(['click', 'conversion', 'signup', 'purchase']),
  event_data: z.record(z.any()).optional(),
  user_ip: z.string().ip().optional(),
  user_agent: z.string().optional(),
  referrer_url: z.string().url().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional(),
  conversion_value: z.number().optional()
});

// Validation middleware
export const validateRequest = (schema: z.ZodSchema) => {
  return (req: any, res: any, next: any) => {
    try {
      const validated = schema.parse(req.body);
      req.validatedBody = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validación fallida',
          details: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        });
      }
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  };
};
