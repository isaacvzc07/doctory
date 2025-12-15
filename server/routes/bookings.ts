/**
 * BOOKING ROUTES
 * Appointment scheduling and management
 */

import { Router, Request, Response } from 'express';
import logger from '../lib/logger.js';
import { authMiddleware } from '../middleware/auth.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';
import { 
  createBooking, 
  getAvailableSlots, 
  getDoctorBookings, 
  cancelBooking, 
  getPatientBookings 
} from '../providers/booking.js';

const router = Router();

/**
 * POST /api/bookings
 * Create a new booking
 */
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { 
      referralId, 
      doctorId, 
      patientId, 
      appointmentTime, 
      appointmentDate, 
      duration, 
      type, 
      notes, 
      patientInfo 
    } = req.body;
    
    logger.info({ referralId, doctorId, appointmentTime, appointmentDate }, 'Creating appointment booking');
    
    const booking = await createBooking({
      referralId,
      doctorId,
      patientId,
      appointmentTime,
      appointmentDate,
      duration: duration || 30,
      type: type || 'consultation',
      notes,
      patientInfo
    });
    
    logger.info({ bookingId: booking.id }, 'Appointment booking created');
    res.json(booking);
  } catch (error: any) {
    logger.error({ error }, 'Error creating appointment booking');
    res.status(500).json({ 
      error: 'Error creating appointment',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/bookings/available
 * Get available appointment slots
 */
router.get('/available', async (req: Request, res: Response) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ error: 'doctorId and date required' });
    }

    const slots = await getAvailableSlots(doctorId as string, date as string);
    
    res.json({
      success: true,
      slots,
      doctorId,
      date
    });
  } catch (error: any) {
    logger.error({ error }, 'Get available slots error');
    res.status(500).json({ 
      error: 'Error retrieving available slots',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/bookings/doctor/:doctorId
 * Get doctor's bookings
 */
router.get('/doctor/:doctorId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { startDate, endDate } = req.query;
    
    const bookings = await getDoctorBookings(
      doctorId, 
      startDate as string || new Date().toISOString().split('T')[0],
      endDate as string || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    
    res.json(bookings);
  } catch (error: any) {
    logger.error({ error }, 'Error getting doctor bookings');
    res.status(500).json({ 
      error: 'Error retrieving doctor bookings',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * GET /api/bookings/patient/:patientId
 * Get patient's bookings
 */
router.get('/patient/:patientId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { patientId } = req.params;
    const { upcoming } = req.query;
    
    const bookings = await getPatientBookings(patientId, upcoming === 'true');
    res.json(bookings);
  } catch (error: any) {
    logger.error({ error }, 'Error getting patient bookings');
    res.status(500).json({ 
      error: 'Error retrieving patient bookings',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * PUT /api/bookings/:bookingId/cancel
 * Cancel a booking
 */
router.put('/:bookingId/cancel', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    
    await cancelBooking(bookingId, reason);
    res.json({ success: true, message: 'Cita cancelada exitosamente' });
  } catch (error: any) {
    logger.error({ error }, 'Error cancelling booking');
    res.status(500).json({ 
      error: 'Error cancelling booking',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * POST /api/appointments/create
 * Create appointment (alternative endpoint)
 */
router.post('/appointments/create', async (req: Request, res: Response) => {
  try {
    const {
      doctorId,
      patientId,
      dateTime,
      duration,
      type,
      notes
    } = req.body;

    if (!doctorId || !patientId || !dateTime) {
      return res.status(400).json({ error: 'doctorId, patientId, and dateTime required' });
    }

    // Parse dateTime into date and time components
    const dt = new Date(dateTime);
    const appointmentDate = dt.toISOString().split('T')[0];
    const appointmentTime = dt.toTimeString().split(' ')[0].substring(0, 5);

    const appointment = await createBooking({
      doctorId,
      patientId,
      appointmentDate,
      appointmentTime,
      duration: duration || 30,
      type: type || 'consultation',
      notes: notes || ''
    });

    res.json({
      success: true,
      appointmentId: appointment.id,
      appointment
    });
  } catch (error: any) {
    logger.error({ error }, 'Create appointment error');
    res.status(500).json({ 
      error: 'Error creating appointment',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
