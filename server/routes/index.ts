/**
 * ROUTE INDEX - Central Router Configuration
 * All routes are registered here for clean separation of concerns
 */

import { Router } from 'express';

// Import route modules
import healthRoutes from './health.js';
import chatRoutes from './chat.js';
import doctorRoutes from './doctors.js';
import bookingRoutes from './bookings.js';
import paymentRoutes from './payments.js';
import verificationRoutes from './verification.routes.js';
import reviewRoutes from './reviews.js';
import subscriptionRoutes from './subscriptions.js';
import analyticsRoutes from './analytics.js';
import visionRoutes from './vision.js';

const router = Router();

/**
 * Mount all route modules
 * Each module handles its own sub-routes
 */

// Health & Status
router.use('/', healthRoutes);

// Chat & AI
router.use('/', chatRoutes);

// Doctors
router.use('/doctors', doctorRoutes);

// Bookings & Appointments
router.use('/bookings', bookingRoutes);
router.use('/', bookingRoutes);

// Payments
router.use('/payments', paymentRoutes);

// Verification
router.use('/', verificationRoutes);

// Reviews
router.use('/reviews', reviewRoutes);

// Subscriptions
router.use('/', subscriptionRoutes);


// Analytics
router.use('/analytics', analyticsRoutes);


// Vision
router.use('/vision', visionRoutes);

export default router;

/**
 * MIGRATION CHECKLIST:
 * 
 * ✅ Health routes (/api/health, /api/test, /api/ai/health)
 * ✅ Chat routes (/api/chat, /api/chat/turn, /api/chat/save, /api/chat/share)
 * ✅ Doctor routes (/api/doctors, /api/doctors/:id, /api/doctors/:id/badges, etc.)
 * ✅ Booking routes (/api/bookings, /api/appointments)
 * ✅ Payment routes (/api/payments/*)
 * 
 * 🔄 TODO - Migrate remaining routes:
 * - Verification routes (/api/doctors/verify-cedula, /api/cedula/*)
 * - Review routes (/api/reviews/*, /api/doctors/:id/reviews)
 * - Subscription routes (/api/subscription-plans, /api/doctors/:id/subscription)
 * - Referral routes (/api/referrals/*)
 * - Analytics routes (/api/analytics/*)
 * - Gamification routes (/api/gamification/*)
 * - Q&A routes (/api/qa/*)
 * - Affiliate routes (/api/affiliate/*)
 * - Vision routes (/api/vision/*)
 * - Admin routes (/api/admin/*)
 */
