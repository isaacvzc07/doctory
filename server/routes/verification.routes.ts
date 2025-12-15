/**
 * VERIFICATION ROUTES
 * Cédula verification and doctor validation
 */

import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import {
  verifyCedulaSEP,
  getDoctorVerificationStatus,
  updateDoctorVerificationStatus,
  getPendingVerifications,
  searchCedula
} from '../providers/sepVerification.js';

const router = Router();

/**
 * POST /api/doctors/search-cedula
 * Search for a cédula in the SEP database
 */
router.post('/doctors/search-cedula', async (req: Request, res: Response) => {
  try {
    const { cedula } = req.body;
    logger.info({ cedula }, 'Searching cédula');
    
    if (!cedula) {
      return res.status(400).json({ error: 'Cédula requerida' });
    }
    
    const result = await searchCedula(cedula);
    
    if (result.found) {
      logger.info({ cedula: result.data?.cedula }, 'Cédula found');
      res.json({ found: true, data: result.data });
    } else {
      logger.info('Cédula not found');
      res.json({ found: false, error: result.error });
    }
  } catch (error: any) {
    logger.error({ error }, 'Error searching cédula');
    res.status(500).json({ 
      error: 'Error searching cédula',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/verify-cedula
 * Verify a cédula against SEP database
 */
router.post('/doctors/verify-cedula', async (req: Request, res: Response) => {
  try {
    const { cedula, doctorName } = req.body;
    logger.info({ cedula, doctorName }, 'Verifying cédula profesional');
    
    if (!cedula || !doctorName) {
      return res.status(400).json({ error: 'Cédula y nombre del doctor son requeridos' });
    }
    
    const result = await verifyCedulaSEP(cedula, doctorName);
    logger.info({ valid: result.valid }, 'Cédula verification completed');
    
    res.json(result);
  } catch (error: any) {
    logger.error({ error }, 'Error verifying cédula');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/verification-status/:doctorId
 * Get verification status for a doctor
 */
router.get('/doctors/verification-status/:doctorId', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    logger.info({ doctorId }, 'Getting verification status');
    
    const { data: doctor, error } = await supabase
      .from('doctors')
      .select('cedula, license_status, users!inner(name)')
      .eq('user_id', doctorId)
      .single();
    
    if (error) throw error;
    
    let verificationResult = null;
    if (doctor.cedula) {
      verificationResult = await verifyCedulaSEP(doctor.cedula, doctor.users.name);
    }
    
    const status = {
      doctorId,
      cedula: doctor.cedula,
      licenseStatus: doctor.license_status,
      verificationResult,
      lastChecked: new Date().toISOString()
    };
    
    res.json(status);
  } catch (error: any) {
    logger.error({ error }, 'Error getting verification status');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/verification-status
 * Alternative endpoint for verification status
 */
router.get('/doctors/:doctorId/verification-status', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const verificationStatus = await getDoctorVerificationStatus(doctorId);
    res.json({ verificationStatus });
  } catch (error: any) {
    logger.error({ error }, 'Error getting verification status');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/:doctorId/verify-cedula
 * Start verification process for a doctor
 */
router.post('/doctors/:doctorId/verify-cedula', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    logger.info({ doctorId }, 'Starting verification for doctor');
    
    // Get doctor data
    const { data: doctor, error: doctorError } = await supabase
      .from('doctors')
      .select('cedula, users!inner(name)')
      .eq('user_id', doctorId)
      .single();

    if (doctorError || !doctor) {
      return res.status(404).json({ error: 'Doctor no encontrado' });
    }

    const doctorName = doctor.users?.name || '';
    
    // Verify cédula
    const verificationResult = await verifyCedulaSEP(doctor.cedula, doctorName);
    
    // Update doctor verification status
    await updateDoctorVerificationStatus(doctorId, verificationResult.valid, verificationResult.data);
    
    logger.info({ verified: verificationResult.valid }, 'Doctor verification completed');
    
    res.json({
      success: true,
      verified: verificationResult.valid,
      data: verificationResult.data,
      error: verificationResult.error,
      message: verificationResult.valid 
        ? 'Verificación exitosa' 
        : verificationResult.error || 'Verificación fallida'
    });
  } catch (error: any) {
    logger.error({ error }, 'Error verifying doctor');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/cedula/:cedulaNumber/details
 * Get details for a specific cédula
 */
router.get('/cedula/:cedulaNumber/details', async (req: Request, res: Response) => {
  try {
    const { cedulaNumber } = req.params;
    logger.info({ cedulaNumber }, 'Getting cédula details');
    
    const result = await searchCedula(cedulaNumber);
    res.json(result.data || null);
  } catch (error: any) {
    logger.error({ error }, 'Error getting cédula details');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/cedula/:cedulaNumber/status
 * Check status of a cédula
 */
router.get('/cedula/:cedulaNumber/status', async (req: Request, res: Response) => {
  try {
    const { cedulaNumber } = req.params;
    logger.info({ cedulaNumber }, 'Checking cédula status');
    
    const result = await searchCedula(cedulaNumber);
    const status = result.found ? 'verified' : 'not_found';
    
    res.json({ cedula: cedulaNumber, status });
  } catch (error: any) {
    logger.error({ error }, 'Error checking cédula status');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/admin/pending-verifications
 * Get all pending verifications (admin)
 */
router.get('/admin/pending-verifications', async (req: Request, res: Response) => {
  try {
    logger.info('Getting pending verifications');
    const pendingVerifications = await getPendingVerifications();
    res.json({ success: true, data: pendingVerifications });
  } catch (error: any) {
    logger.error({ error }, 'Error fetching pending verifications');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/admin/verification-statistics
 * Get verification statistics (admin)
 */
router.get('/admin/verification-statistics', async (req: Request, res: Response) => {
  try {
    logger.info('Getting verification statistics');
    
    // Get counts from database
    const { data: stats, error } = await supabase
      .from('doctors')
      .select('license_status');
    
    if (error) throw error;
    
    const statistics = {
      total: stats?.length || 0,
      verified: stats?.filter(d => d.license_status === 'verified').length || 0,
      pending: stats?.filter(d => d.license_status === 'pending').length || 0,
      rejected: stats?.filter(d => d.license_status === 'rejected').length || 0
    };
    
    res.json(statistics);
  } catch (error: any) {
    logger.error({ error }, 'Error getting verification statistics');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
