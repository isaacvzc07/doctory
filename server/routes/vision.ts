/**
 * VISION ROUTES
 * Medical image analysis
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import { analyzeMedicalImage, getSpecializedAnalysis, compareImages } from '../providers/vision.js';

const router = Router();

/**
 * POST /api/vision/analyze
 * Analyze a medical image
 */
router.post('/analyze', async (req: Request, res: Response) => {
  try {
    const { imageBase64, imageType, patientAge, patientGender, symptoms, medicalHistory } = req.body;
    
    logger.info({ imageType, hasImage: !!imageBase64 }, 'Analyzing medical image');
    
    if (!imageBase64) {
      return res.status(400).json({ error: 'Imagen requerida' });
    }
    
    const analysis = await analyzeMedicalImage({
      imageBase64,
      imageType: imageType || 'general',
      patientAge,
      patientGender,
      symptoms,
      medicalHistory
    });
    
    logger.info({ urgency: analysis.urgency, confidence: analysis.confidence }, 'Vision analysis completed');
    res.json(analysis);
  } catch (error: any) {
    logger.error({ error }, 'Error analyzing medical image');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/vision/specialized
 * Get specialized analysis for an image
 */
router.post('/specialized', async (req: Request, res: Response) => {
  try {
    const { imageBase64, imageType, specialty } = req.body;
    
    logger.info({ imageType, specialty }, 'Getting specialized analysis');
    
    if (!imageBase64 || !specialty) {
      return res.status(400).json({ error: 'Imagen y especialidad requeridas' });
    }
    
    const analysis = await getSpecializedAnalysis(imageBase64, imageType || 'general', specialty);
    
    logger.info({ specialty, urgency: analysis.urgency }, 'Specialized analysis completed');
    res.json(analysis);
  } catch (error: any) {
    logger.error({ error }, 'Error getting specialized analysis');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/vision/compare
 * Compare multiple images
 */
router.post('/compare', async (req: Request, res: Response) => {
  try {
    const { images, imageType } = req.body;
    
    logger.info({ imageType, count: images?.length }, 'Comparing images');
    
    if (!images || images.length < 2) {
      return res.status(400).json({ error: 'Se requieren al menos 2 imágenes para comparar' });
    }
    
    const comparison = await compareImages(images, imageType || 'general');
    
    logger.info({ urgency: comparison.urgency }, 'Image comparison completed');
    res.json(comparison);
  } catch (error: any) {
    logger.error({ error }, 'Error comparing images');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
