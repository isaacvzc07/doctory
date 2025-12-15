/**
 * REVIEW ROUTES
 * Doctor reviews and ratings
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import {
  submitDoctorReview,
  getDoctorReviews,
  updateDoctorStats,
  flagReviewForModeration,
  moderateReview,
  voteReviewHelpfulness,
  respondToReview,
  getReviewStatistics
} from '../providers/ratings.js';

const router = Router();

/**
 * POST /api/reviews/submit
 * Submit a new review
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const { 
      doctor_id, 
      patient_id, 
      consult_id, 
      rating, 
      review_text, 
      response_time_rating, 
      professionalism_rating, 
      clarity_rating, 
      is_anonymous 
    } = req.body;
    
    logger.info({ doctor_id, patient_id, rating }, 'Submitting doctor review');
    
    const review = await submitDoctorReview({
      doctor_id,
      consult_id,
      rating,
      review_text,
      response_time_rating,
      professionalism_rating,
      clarity_rating,
      is_anonymous
    }, patient_id);
    
    logger.info({ reviewId: review.id }, 'Doctor review submitted');
    res.json(review);
  } catch (error: any) {
    logger.error({ error }, 'Error submitting review');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/reviews/:reviewId/flag
 * Flag a review for moderation
 */
router.post('/:reviewId/flag', async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { reason, description } = req.body;
    const userId = req.headers['x-user-id'] as string;
    
    logger.info({ reviewId }, 'Flagging review');
    
    await flagReviewForModeration(reviewId, reason, description, userId);
    
    res.json({ success: true, message: 'Reseña reportada para moderación' });
  } catch (error: any) {
    logger.error({ error }, 'Error flagging review');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/reviews/:reviewId/vote
 * Vote on review helpfulness
 */
router.post('/:reviewId/vote', async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { is_helpful } = req.body;
    const userId = req.headers['x-user-id'] as string;
    
    logger.info({ reviewId, is_helpful }, 'Voting on review');
    
    await voteReviewHelpfulness(reviewId, userId, is_helpful);
    
    res.json({ success: true, message: 'Voto registrado' });
  } catch (error: any) {
    logger.error({ error }, 'Error voting on review');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/reviews/:reviewId/respond
 * Doctor responds to a review
 */
router.post('/:reviewId/respond', async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { response_text } = req.body;
    const doctorId = req.headers['x-user-id'] as string;
    
    logger.info({ reviewId }, 'Responding to review');
    
    await respondToReview(reviewId, doctorId, response_text);
    
    res.json({ success: true, message: 'Respuesta agregada' });
  } catch (error: any) {
    logger.error({ error }, 'Error responding to review');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/reviews/:reviewId/moderate
 * Moderate a review (admin)
 */
router.post('/:reviewId/moderate', async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { action, moderator_id, reason, notes } = req.body;
    
    logger.info({ reviewId, action }, 'Moderating review');
    
    const moderation = await moderateReview(reviewId, action, moderator_id, notes);
    
    res.json(moderation);
  } catch (error: any) {
    logger.error({ error }, 'Error moderating review');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/admin/review-statistics
 * Get review statistics (admin)
 */
router.get('/admin/review-statistics', async (req: Request, res: Response) => {
  try {
    logger.info('Getting review statistics');
    const statistics = await getReviewStatistics();
    res.json(statistics);
  } catch (error: any) {
    logger.error({ error }, 'Error getting review statistics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
