/**
 * PAYMENT ROUTES
 * Stripe payments and checkout
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import { 
  createCheckoutSession, 
  createPaymentIntent, 
  getCheckoutSession, 
  getPaymentIntent, 
  handleWebhookEvent, 
  validateWebhookSignature, 
  convertToCentavos 
} from '../providers/payments.js';

const router = Router();

/**
 * POST /api/payments/checkout
 * Create Stripe checkout session
 */
router.post('/checkout', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { amount, description, customerEmail, customerName, metadata, successUrl, cancelUrl } = req.body;
    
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
    
    logger.info({ sessionId: checkoutSession.id }, 'Checkout session created');
    res.json(checkoutSession);
  } catch (error: any) {
    logger.error({ error }, 'Error creating checkout session');
    res.status(500).json({ 
      error: 'Error creating checkout session',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/payments/intent
 * Create payment intent
 */
router.post('/intent', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { amount, description, customerEmail, customerName, metadata } = req.body;
    
    const paymentIntent = await createPaymentIntent({
      amount: convertToCentavos(amount),
      currency: 'MXN',
      description,
      customerEmail,
      customerName,
      metadata
    });
    
    logger.info({ paymentIntentId: paymentIntent.id }, 'Payment intent created');
    res.json(paymentIntent);
  } catch (error: any) {
    logger.error({ error }, 'Error creating payment intent');
    res.status(500).json({ 
      error: 'Error creating payment intent',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/payments/session/:sessionId
 * Get checkout session
 */
router.get('/session/:sessionId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = await getCheckoutSession(sessionId);
    res.json(session);
  } catch (error: any) {
    logger.error({ error }, 'Error retrieving checkout session');
    res.status(500).json({ 
      error: 'Error retrieving checkout session',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/payments/intent/:paymentIntentId
 * Get payment intent
 */
router.get('/intent/:paymentIntentId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { paymentIntentId } = req.params;
    const paymentIntent = await getPaymentIntent(paymentIntentId);
    res.json(paymentIntent);
  } catch (error: any) {
    logger.error({ error }, 'Error retrieving payment intent');
    res.status(500).json({ 
      error: 'Error retrieving payment intent',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/payments/webhook
 * Stripe webhook handler
 */
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    const signature = req.headers['stripe-signature'] as string;
    const payload = JSON.stringify(req.body);
    
    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      logger.error('Missing STRIPE_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }
    
    if (!validateWebhookSignature(payload, signature, webhookSecret)) {
      logger.error('Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }
    
    logger.info({ eventType: req.body.type }, 'Processing webhook event');
    await handleWebhookEvent(req.body);
    
    res.json({ received: true });
  } catch (error: any) {
    logger.error({ error }, 'Error processing webhook');
    res.status(500).json({ 
      error: 'Error processing webhook',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
