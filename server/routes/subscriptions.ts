/**
 * SUBSCRIPTION ROUTES
 * Doctor subscription management
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import { 
  getDoctorSubscriptionPlans, 
  getDoctorSubscription, 
  createDoctorSubscription, 
  createDoctorCheckoutSession,
  cancelDoctorSubscription, 
  updateDoctorPaymentMethod, 
  hasActiveSubscription 
} from '../providers/doctorSubscriptions.js';

const router = Router();

/**
 * GET /api/subscription-plans
 * Get available subscription plans
 */
router.get('/subscription-plans', async (req: Request, res: Response) => {
  try {
    logger.info('Getting doctor subscription plans');
    const plans = await getDoctorSubscriptionPlans();
    res.json(plans);
  } catch (error: any) {
    logger.error({ error }, 'Error getting subscription plans');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/subscription
 * Get doctor's current subscription
 */
router.get('/doctors/:doctorId/subscription', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    logger.info({ doctorId }, 'Getting doctor subscription');
    
    const subscription = await getDoctorSubscription(doctorId);
    res.json(subscription);
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor subscription');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/:doctorId/subscribe
 * Create a new subscription
 */
router.post('/doctors/:doctorId/subscribe', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { planId, paymentMethodId } = req.body;
    
    logger.info({ doctorId, planId }, 'Creating doctor subscription');
    
    const subscription = await createDoctorSubscription(doctorId, planId, paymentMethodId);
    
    logger.info({ subscriptionId: subscription.subscriptionId }, 'Doctor subscription created');
    res.json(subscription);
  } catch (error: any) {
    logger.error({ error }, 'Error creating doctor subscription');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/subscribe
 * Create subscription checkout session
 */
router.post('/doctors/subscribe', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId, subscriptionPlan, verificationToken } = req.body;
    
    logger.info({ doctorId, subscriptionPlan }, 'Creating doctor subscription checkout');
    
    const checkoutSession = await createDoctorCheckoutSession(doctorId, subscriptionPlan, verificationToken);
    
    logger.info({ sessionId: checkoutSession.sessionId }, 'Doctor checkout session created');
    
    res.json({
      success: true,
      checkoutUrl: checkoutSession.checkoutUrl,
      sessionId: checkoutSession.sessionId,
      expiresAt: checkoutSession.expiresAt
    });
  } catch (error: any) {
    logger.error({ error }, 'Error creating doctor subscription checkout');
    res.status(500).json({ 
      error: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/:doctorId/subscription/cancel
 * Cancel subscription
 */
router.post('/doctors/:doctorId/subscription/cancel', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { reason } = req.body;
    
    logger.info({ doctorId, reason }, 'Canceling doctor subscription');
    
    const success = await cancelDoctorSubscription(doctorId, reason);
    
    res.json({ success, message: 'Suscripción cancelada exitosamente' });
  } catch (error: any) {
    logger.error({ error }, 'Error canceling doctor subscription');
    res.status(500).json({ 
      error: 'Error cancelling doctor subscription',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * PUT /api/doctors/:doctorId/subscription/update-payment
 * Update payment method
 */
router.put('/doctors/:doctorId/subscription/update-payment', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { paymentMethodId } = req.body;
    
    logger.info({ doctorId }, 'Updating doctor payment method');
    
    const success = await updateDoctorPaymentMethod(doctorId, paymentMethodId);
    
    res.json({ success, message: 'Método de pago actualizado exitosamente' });
  } catch (error: any) {
    logger.error({ error }, 'Error updating payment method');
    res.status(500).json({ 
      error: 'Error updating payment method',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/subscription/status
 * Check if doctor has active subscription
 */
router.get('/doctors/:doctorId/subscription/status', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    logger.info({ doctorId }, 'Checking doctor subscription status');
    
    const hasActive = await hasActiveSubscription(doctorId);
    
    res.json({ hasActiveSubscription: hasActive });
  } catch (error: any) {
    logger.error({ error }, 'Error checking subscription status');
    res.status(500).json({ 
      error: 'Error checking subscription status',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/checkout/doctor-plan
 * Create Stripe checkout session for doctor plans (public endpoint)
 */
router.post('/checkout/doctor-plan', async (req: Request, res: Response) => {
  try {
    const { planId, interval = 'month', email } = req.body;
    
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
    
    // Dynamic import of Stripe
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    
    const sessionConfig: any = {
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/connect/signup?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing?canceled=true`,
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      metadata: { planId, interval }
    };
    
    // Add customer email if provided
    if (email) {
      sessionConfig.customer_email = email;
    }
    
    const session = await stripe.checkout.sessions.create(sessionConfig);
    
    logger.info({ sessionId: session.id, planId }, 'Checkout session created');
    
    res.json({ url: session.url, sessionId: session.id });
  } catch (error: any) {
    logger.error({ error }, 'Error creating checkout session');
    res.status(500).json({ 
      error: 'Error al crear sesión de pago',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
