/**
 * ANALYTICS ROUTES
 * Onboarding analytics and conversion tracking
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import {
  trackOnboardingEvent,
  getOnboardingFunnelMetrics,
  getDoctorAcquisitionStats,
  identifyDropoffPoints,
  getDoctorOnboardingEvents,
  recordConversion,
  getConversionStatistics,
  getRealTimeOnboardingMetrics,
  exportOnboardingAnalytics
} from '../providers/analytics.js';

const router = Router();

/**
 * POST /api/analytics/track-event
 * Track an onboarding event
 */
router.post('/track-event', async (req: Request, res: Response) => {
  try {
    const {
      doctorId,
      email,
      eventName,
      eventData,
      sessionId,
      userAgent,
      ipAddress,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent
    } = req.body;
    
    logger.info({ eventName }, 'Tracking onboarding event');
    
    const eventId = await trackOnboardingEvent(
      doctorId,
      email,
      eventName,
      eventData,
      sessionId,
      userAgent,
      ipAddress,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent
    );
    
    logger.info({ eventId }, 'Onboarding event tracked');
    res.json({ eventId, success: true });
  } catch (error: any) {
    logger.error({ error }, 'Error tracking onboarding event');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/funnel-metrics
 * Get onboarding funnel metrics
 */
router.get('/funnel-metrics', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('Getting onboarding funnel metrics');
    
    const metrics = await getOnboardingFunnelMetrics(
      start_date as string,
      end_date as string
    );
    
    res.json({ metrics });
  } catch (error: any) {
    logger.error({ error }, 'Error getting funnel metrics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/acquisition-stats
 * Get doctor acquisition statistics
 */
router.get('/acquisition-stats', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('Getting doctor acquisition stats');
    
    const stats = await getDoctorAcquisitionStats(
      start_date as string,
      end_date as string
    );
    
    res.json({ stats });
  } catch (error: any) {
    logger.error({ error }, 'Error getting acquisition stats');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/dropoff-points
 * Identify dropoff points in onboarding
 */
router.get('/dropoff-points', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('Identifying dropoff points');
    
    const dropoffPoints = await identifyDropoffPoints(
      start_date as string,
      end_date as string
    );
    
    res.json({ dropoffPoints });
  } catch (error: any) {
    logger.error({ error }, 'Error identifying dropoff points');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/real-time-metrics
 * Get real-time onboarding metrics
 */
router.get('/real-time-metrics', async (req: Request, res: Response) => {
  try {
    logger.info('Getting real-time onboarding metrics');
    const metrics = await getRealTimeOnboardingMetrics();
    res.json(metrics);
  } catch (error: any) {
    logger.error({ error }, 'Error getting real-time metrics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/analytics/record-conversion
 * Record a conversion event
 */
router.post('/record-conversion', async (req: Request, res: Response) => {
  try {
    const {
      doctorId,
      conversionType,
      conversionSource,
      conversionValue,
      timeToConvertMinutes,
      metadata
    } = req.body;
    
    logger.info({ conversionType }, 'Recording conversion');
    
    const conversion = await recordConversion(
      doctorId,
      conversionType,
      conversionSource,
      conversionValue,
      timeToConvertMinutes,
      metadata
    );
    
    logger.info({ conversionId: conversion.id }, 'Conversion recorded');
    res.json({ conversion, success: true });
  } catch (error: any) {
    logger.error({ error }, 'Error recording conversion');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/conversion-statistics
 * Get conversion statistics
 */
router.get('/conversion-statistics', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    logger.info('Getting conversion statistics');
    
    const statistics = await getConversionStatistics(
      start_date as string,
      end_date as string
    );
    
    res.json(statistics);
  } catch (error: any) {
    logger.error({ error }, 'Error getting conversion statistics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/analytics/export
 * Export onboarding analytics
 */
router.get('/export', async (req: Request, res: Response) => {
  try {
    const { start_date, end_date, format = 'json' } = req.query;
    logger.info('Exporting onboarding analytics');
    
    const exportData = await exportOnboardingAnalytics(
      start_date as string,
      end_date as string,
      format as 'csv' | 'json'
    );
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="onboarding-analytics.csv"');
      res.send(exportData);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="onboarding-analytics.json"');
      res.send(exportData);
    }
  } catch (error: any) {
    logger.error({ error }, 'Error exporting analytics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/onboarding-events
 * Get onboarding events for a doctor
 */
router.get('/doctors/:doctorId/onboarding-events', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { limit = 50 } = req.query;
    
    logger.info({ doctorId }, 'Getting doctor onboarding events');
    
    const events = await getDoctorOnboardingEvents(doctorId, parseInt(limit as string));
    
    res.json({ events });
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor onboarding events');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
