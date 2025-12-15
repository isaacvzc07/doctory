/**
 * Example: How to use the centralized error handling in your routes
 * 
 * This file demonstrates best practices for using the error handling system
 * in your Express routes and middleware.
 */

import { Request, Response, NextFunction } from 'express';
import {
  asyncHandler,
  createError,
  formatSuccessResponse,
  APIError
} from './errorHandler';
import { validateRequest } from './validation';
import { CreateBookingSchema } from './validation';

// ============================================================================
// EXAMPLE 1: Simple async route with error handling
// ============================================================================

export const exampleSimpleRoute = asyncHandler(async (req: Request, res: Response) => {
  // Your async code here
  const data = { message: 'Success' };
  
  // Return formatted success response
  res.json(formatSuccessResponse(data, (req as any).id));
});

// ============================================================================
// EXAMPLE 2: Route with validation and error handling
// ============================================================================

export const exampleValidatedRoute = [
  validateRequest(CreateBookingSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const validatedData = (req as any).validatedBody;
    
    // Process the validated data
    const result = await processBooking(validatedData);
    
    res.json(formatSuccessResponse(result, (req as any).id));
  })
];

// ============================================================================
// EXAMPLE 3: Route with custom error handling
// ============================================================================

export const exampleCustomErrorRoute = asyncHandler(async (req: Request, res: Response) => {
  const { bookingId } = req.params;
  
  // Validate input
  if (!bookingId) {
    throw createError.badRequest('Booking ID is required');
  }
  
  // Fetch booking
  const booking = await getBooking(bookingId);
  
  if (!booking) {
    throw createError.notFound('Booking');
  }
  
  // Check authorization
  if (booking.userId !== (req as any).user?.id) {
    throw createError.forbidden('You do not have permission to access this booking');
  }
  
  res.json(formatSuccessResponse(booking, (req as any).id));
});

// ============================================================================
// EXAMPLE 4: Route with database error handling
// ============================================================================

export const exampleDatabaseRoute = asyncHandler(async (req: Request, res: Response) => {
  try {
    const result = await performDatabaseOperation();
    res.json(formatSuccessResponse(result, (req as any).id));
  } catch (error: any) {
    if (error?.message?.includes('constraint')) {
      throw createError.conflict('This resource already exists', { 
        originalError: error.message 
      });
    }
    throw createError.databaseError('Failed to perform database operation', {
      originalError: error?.message
    });
  }
});

// ============================================================================
// EXAMPLE 5: Route with external service error handling
// ============================================================================

export const exampleExternalServiceRoute = asyncHandler(async (req: Request, res: Response) => {
  try {
    const result = await callExternalAPI();
    res.json(formatSuccessResponse(result, (req as any).id));
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw createError.serviceUnavailable('External service is currently unavailable');
    }
    throw createError.externalServiceError('Payment Gateway', {
      originalError: error.message
    });
  }
});

// ============================================================================
// EXAMPLE 6: Route with payment error handling
// ============================================================================

export const examplePaymentRoute = asyncHandler(async (req: Request, res: Response) => {
  const { amount, paymentMethodId } = req.validatedBody;
  
  try {
    const result = await processPayment(amount, paymentMethodId);
    res.json(formatSuccessResponse(result, (req as any).id));
  } catch (error) {
    if (error.code === 'card_declined') {
      throw createError.paymentFailed('Your card was declined. Please try another payment method.');
    }
    if (error.code === 'insufficient_funds') {
      throw createError.paymentFailed('Insufficient funds. Please check your account balance.');
    }
    throw createError.paymentFailed('Payment processing failed', {
      code: error.code,
      originalError: error.message
    });
  }
});

// ============================================================================
// EXAMPLE 7: Route with authentication error handling
// ============================================================================

export const exampleAuthRoute = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    throw createError.badRequest('Email and password are required');
  }
  
  const user = await findUserByEmail(email);
  
  if (!user) {
    throw createError.authenticationFailed('Invalid email or password');
  }
  
  const isPasswordValid = await verifyPassword(password, user.passwordHash);
  
  if (!isPasswordValid) {
    throw createError.authenticationFailed('Invalid email or password');
  }
  
  const token = generateToken(user);
  res.json(formatSuccessResponse({ token, user }, (req as any).id));
});

// ============================================================================
// EXAMPLE 8: Route with subscription error handling
// ============================================================================

export const exampleSubscriptionRoute = asyncHandler(async (req: Request, res: Response) => {
  const { planId } = req.body;
  const userId = (req as any).user?.id;
  
  // Check if user already has active subscription
  const existingSubscription = await getActiveSubscription(userId);
  
  if (existingSubscription) {
    throw createError.subscriptionError(
      'You already have an active subscription. Cancel it first to subscribe to a different plan.',
      { existingPlan: existingSubscription.planId }
    );
  }
  
  // Create new subscription
  const subscription = await createSubscription(userId, planId);
  
  res.json(formatSuccessResponse(subscription, (req as any).id));
});

// ============================================================================
// EXAMPLE 9: Route with booking error handling
// ============================================================================

export const exampleBookingRoute = asyncHandler(async (req: Request, res: Response) => {
  const { doctorId, appointmentDate, appointmentTime } = req.validatedBody;
  
  // Check if doctor exists
  const doctor = await getDoctor(doctorId);
  
  if (!doctor) {
    throw createError.notFound('Doctor');
  }
  
  // Check if slot is available
  const isAvailable = await checkSlotAvailability(doctorId, appointmentDate, appointmentTime);
  
  if (!isAvailable) {
    throw createError.bookingError('The selected time slot is not available');
  }
  
  // Create booking
  const booking = await createBooking({
    doctorId,
    appointmentDate,
    appointmentTime
  });
  
  res.json(formatSuccessResponse(booking, (req as any).id));
});

// ============================================================================
// EXAMPLE 10: Route with verification error handling
// ============================================================================

export const exampleVerificationRoute = asyncHandler(async (req: Request, res: Response) => {
  const { cedulaNumber, doctorName } = req.body;
  
  try {
    const result = await verifyCedula(cedulaNumber, doctorName);
    
    if (!result.isValid) {
      throw createError.verificationError(
        'Cédula verification failed',
        { reason: result.reason }
      );
    }
    
    res.json(formatSuccessResponse(result, (req as any).id));
  } catch (error) {
    throw createError.verificationError(
      'Failed to verify cédula',
      { originalError: error.message }
    );
  }
});

// ============================================================================
// EXAMPLE 11: Middleware with error handling
// ============================================================================

export const exampleMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Perform middleware logic
    const isValid = validateRequest(req);
    
    if (!isValid) {
      throw createError.badRequest('Invalid request');
    }
    
    next();
  } catch (error) {
    next(error); // Pass to error handler
  }
};

// ============================================================================
// EXAMPLE 12: Custom error class usage
// ============================================================================

export const exampleCustomErrorRoute2 = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  
  // Create custom error with details
  const error = new APIError(
    400,
    'Custom error message',
    'CUSTOM_ERROR_CODE',
    {
      field: 'id',
      value: id,
      reason: 'Invalid format'
    }
  );
  
  throw error;
});

// ============================================================================
// Dummy functions for examples (replace with real implementations)
// ============================================================================

async function processBooking(data: any) {
  return { id: '123', ...data };
}

async function getBooking(id: string) {
  return { id, userId: 'user123' };
}

async function performDatabaseOperation() {
  return { success: true };
}

async function callExternalAPI() {
  return { data: 'external' };
}

async function processPayment(amount: number, methodId: string) {
  return { transactionId: 'tx123', amount };
}

async function findUserByEmail(email: string) {
  return { id: 'user123', email };
}

async function verifyPassword(password: string, hash: string) {
  return true;
}

function generateToken(user: any) {
  return 'token123';
}

async function getActiveSubscription(userId: string) {
  return null;
}

async function createSubscription(userId: string, planId: string) {
  return { id: 'sub123', userId, planId };
}

async function getDoctor(id: string) {
  return { id, name: 'Dr. Smith' };
}

async function checkSlotAvailability(doctorId: string, date: string, time: string) {
  return true;
}

async function createBooking(data: any) {
  return { id: 'booking123', ...data };
}

async function verifyCedula(number: string, name: string) {
  return { isValid: true };
}
