/**
 * DOCTOR ROUTES
 * Doctor directory, profiles, and management
 */

import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import { getDoctorAvailability } from '../providers/doctorReferral.js';
import { 
  getDoctorBadges, 
  createDoctorBadge, 
  updateDoctorBadge, 
  deactivateDoctorBadge,
  verifyDoctorBadges 
} from '../providers/trustBadges.js';
import {
  getDoctorReviews,
  updateDoctorStats
} from '../providers/ratings.js';

const router = Router();

// Mock doctors for fallback - with real coordinates
const MOCK_DOCTORS = [
  {
    user_id: 'mock-1',
    full_name: 'Dra. María González',
    license_status: 'verified',
    specialties: ['Medicina General'],
    consultation_fees: { base_fee: 800, telemedicine_fee: 640, follow_up_fee: 500 },
    location: { city: 'Ciudad de México', state: 'CDMX', lat: 19.3984, lng: -99.1711 },
    clinic_address: 'Av. Insurgentes Sur 123, CDMX',
    rating_avg: 4.8,
    total_reviews: 120,
    response_time_avg: 30,
    phone: '+525512345678',
  },
  {
    user_id: 'mock-2',
    full_name: 'Dr. Carlos Rodríguez',
    license_status: 'verified',
    specialties: ['Cardiología'],
    consultation_fees: { base_fee: 1500, telemedicine_fee: 1200, follow_up_fee: 900 },
    location: { city: 'Guadalajara', state: 'Jalisco', lat: 20.6767, lng: -103.3475 },
    clinic_address: 'Av. López Mateos 456, Guadalajara',
    rating_avg: 4.9,
    total_reviews: 98,
    response_time_avg: 25,
    phone: '+523312345678',
  },
  {
    user_id: 'mock-3',
    full_name: 'Dra. Ana Martínez',
    license_status: 'verified',
    specialties: ['Dermatología'],
    consultation_fees: { base_fee: 1100, telemedicine_fee: 900, follow_up_fee: 700 },
    location: { city: 'Monterrey', state: 'Nuevo León', lat: 25.6714, lng: -100.3089 },
    clinic_address: 'Calz. San Pedro 789, Monterrey',
    rating_avg: 4.7,
    total_reviews: 76,
    response_time_avg: 35,
    phone: '+528112345678',
  },
  {
    user_id: 'mock-4',
    full_name: 'Dr. Javier López',
    license_status: 'verified',
    specialties: ['Pediatría'],
    consultation_fees: { base_fee: 900, telemedicine_fee: 720, follow_up_fee: 600 },
    location: { city: 'Puebla', state: 'Puebla', lat: 19.0414, lng: -98.2063 },
    clinic_address: 'Av. Juárez 101, Puebla',
    rating_avg: 4.6,
    total_reviews: 64,
    response_time_avg: 28,
    phone: '+522221234567',
  },
];

// Export for use in other modules
export { MOCK_DOCTORS };

/**
 * GET /api/doctors
 * List doctors with filtering and pagination
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Check if database is configured
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
      // Return mock data
      const { specialty, search, location, sort = 'rating', limit = 20, offset = 0 } = req.query as any;
      
      let filtered = [...MOCK_DOCTORS];
      
      if (specialty && specialty !== 'Todas las especialidades') {
        filtered = filtered.filter(d => (d.specialties || []).includes(String(specialty)));
      }
      if (search) {
        const q = String(search).toLowerCase();
        filtered = filtered.filter(d =>
          d.full_name.toLowerCase().includes(q) ||
          (d.specialties || []).some(s => s.toLowerCase().includes(q)) ||
          (d.location?.city || '').toLowerCase().includes(q)
        );
      }
      if (location) {
        const loc = String(location).toLowerCase();
        filtered = filtered.filter(d => (d.location?.city || '').toLowerCase().includes(loc));
      }
      
      // Sort
      switch (String(sort)) {
        case 'price':
          filtered.sort((a, b) => (a.consultation_fees?.base_fee || 0) - (b.consultation_fees?.base_fee || 0));
          break;
        case 'availability':
          filtered.sort((a, b) => (a.response_time_avg || 0) - (b.response_time_avg || 0));
          break;
        default:
          filtered.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
      }
      
      const start = Number(offset) || 0;
      const end = start + (Number(limit) || 20);
      
      return res.json({ doctors: filtered.slice(start, end), totalCount: filtered.length });
    }

    // Database query
    const { specialty, search, location, sort = 'rating', limit = 1000, offset = 0 } = req.query;

    let query = supabase
      .from('doctors')
      .select('*')
      .eq('license_status', 'verified');
    
    // Apply sorting
    switch (sort) {
      case 'rating':
        query = query.order('rating_avg', { ascending: false });
        break;
      case 'price':
        query = query.order('consultation_fees->base_fee', { ascending: true });
        break;
      case 'availability':
        query = query.order('response_time_avg', { ascending: true });
        break;
      default:
        query = query.order('rating_avg', { ascending: false });
    }
    
    const offsetNum = parseInt(offset as string) || 0;
    const limitNum = parseInt(limit as string) || 1000;
    
    query = query.range(offsetNum, offsetNum + limitNum - 1);
    
    if (specialty && specialty !== 'Todas las especialidades') {
      query = query.contains('specialties', [specialty]);
    }
    
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,specialties.cs.{${search}}`);
    }
    
    if (location) {
      query = query.ilike('full_name', `%${location}%`);
    }
    
    // Get total count
    let countQuery = supabase
      .from('doctors')
      .select('*', { count: 'exact', head: true })
      .eq('license_status', 'verified');
    
    if (specialty && specialty !== 'Todas las especialidades') {
      countQuery = countQuery.contains('specialties', [specialty]);
    }
    if (search) {
      countQuery = countQuery.or(`full_name.ilike.%${search}%,specialties.cs.{${search}}`);
    }
    if (location) {
      countQuery = countQuery.ilike('full_name', `%${location}%`);
    }
    
    const countResult = await countQuery;
    const totalCount = countResult.count || 0;
    
    const { data: doctors, error } = await query.limit(limitNum);
    
    if (error) {
      logger.error({ error }, 'Error fetching doctors');
      return res.status(500).json({ 
        error: 'Error fetching doctors',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    res.json({ doctors: doctors || [], totalCount });
  } catch (error: any) {
    logger.error({ error }, 'Error in doctors endpoint');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/top-rated
 * Get top rated doctors
 */
router.get('/top-rated', async (req: Request, res: Response) => {
  try {
    const { limit = 10 } = req.query;
    
    const { data: doctors, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('license_status', 'verified')
      .order('rating_avg', { ascending: false })
      .limit(parseInt(limit as string));
    
    if (error) throw error;
    
    res.json(doctors || []);
  } catch (error: any) {
    logger.error({ error }, 'Error getting top rated doctors');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:id
 * Get single doctor by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const { data: doctor, error } = await supabase
      .from('doctors')
      .select(`
        *,
        users!inner(
          id,
          name,
          email,
          phone
        )
      `)
      .eq('id', id)
      .eq('license_status', 'verified')
      .single();
    
    if (doctor && !doctor.full_name && doctor.users?.name) {
      doctor.full_name = doctor.users.name;
    }
    
    if (error) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json({ doctor });
  } catch (error: any) {
    logger.error({ error }, 'Error in doctor endpoint');
    res.status(500).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
  }
});

/**
 * GET /api/doctors/:doctorId/availability
 * Get doctor availability
 */
router.get('/:doctorId/availability', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const availability = await getDoctorAvailability(doctorId);
    res.json(availability);
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor availability');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/badges
 * Get doctor badges
 */
router.get('/:doctorId/badges', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const badges = await getDoctorBadges(doctorId);
    res.json({ badges });
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor badges');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/:doctorId/badges
 * Create doctor badge
 */
router.post('/:doctorId/badges', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { 
      badge_type, 
      badge_title, 
      badge_description, 
      badge_icon, 
      badge_color, 
      criteria_met, 
      expires_at 
    } = req.body;
    
    const badge = await createDoctorBadge(
      doctorId,
      badge_type,
      badge_title,
      badge_description,
      badge_icon,
      badge_color,
      criteria_met,
      expires_at
    );
    
    res.json({ badge });
  } catch (error: any) {
    logger.error({ error }, 'Error creating doctor badge');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/doctors/:doctorId/verify-badges
 * Verify doctor badges
 */
router.post('/:doctorId/verify-badges', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const badges = await verifyDoctorBadges(doctorId);
    res.json({ badges });
  } catch (error: any) {
    logger.error({ error }, 'Error verifying doctor badges');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/doctors/:doctorId/reviews
 * Get doctor reviews
 */
router.get('/:doctorId/reviews', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { limit = 10, offset = 0, include_responses = true } = req.query;
    
    const result = await getDoctorReviews(
      doctorId, 
      parseInt(limit as string), 
      parseInt(offset as string),
      include_responses === 'true'
    );
    
    res.json(result);
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor reviews');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * PUT /api/doctors/:doctorId/stats/update
 * Update doctor stats
 */
router.put('/:doctorId/stats/update', async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const stats = await updateDoctorStats(doctorId);
    res.json(stats);
  } catch (error: any) {
    logger.error({ error }, 'Error updating doctor stats');
    res.status(500).json({ 
      error: ERROR_MESSAGES.INTERNAL_ERROR,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
