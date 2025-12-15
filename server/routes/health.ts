/**
 * HEALTH CHECK ROUTES
 * System health and status endpoints
 */

import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import logger from '../lib/logger.js';
import { doctorReply } from '../providers/openai.js';

const router = Router();

/**
 * GET /api/health
 * Comprehensive health check for load balancers
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    // Check database connectivity
    const { error: dbError } = await supabase
      .from('users')
      .select('count(*)', { count: 'exact', head: true });
    
    const dbHealthy = !dbError;
    
    res.status(dbHealthy ? 200 : 503).json({
      status: dbHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      checks: {
        database: dbHealthy ? 'ok' : 'error',
        api: 'ok'
      },
      version: process.env.npm_package_version || '0.0.1',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    logger.error({ error }, 'Health check failed');
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'error',
        api: 'ok'
      }
    });
  }
});

/**
 * GET /api/test
 * Simple test endpoint
 */
router.get('/test', (req: Request, res: Response) => {
  res.json({ 
    message: 'Server is working!', 
    timestamp: new Date().toISOString() 
  });
});

/**
 * GET /api/ai/health
 * Test AI functionality
 */
router.get('/ai/health', async (req: Request, res: Response) => {
  try {
    logger.info('🤖 Testing AI health...');
    
    const testResponse = await doctorReply({
      history: [{ role: 'user', content: 'test' }],
      redFlags: { triggered: false, reasons: [] }
    });
    
    logger.info('✅ AI health check passed');
    res.json({
      status: 'healthy',
      ai: 'working',
      timestamp: new Date().toISOString(),
      testResponse: testResponse.substring(0, 100) + '...'
    });
  } catch (error: any) {
    logger.error({ error }, 'AI health check failed');
    res.status(500).json({
      status: 'unhealthy',
      ai: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
