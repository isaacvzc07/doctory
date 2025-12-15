import { Request, Response, NextFunction } from 'express';
import logger from './logger';

/**
 * Custom Error Class for API errors
 */
export class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

/**
 * Standardized error response format
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    statusCode: number;
    timestamp: string;
    requestId?: string;
    details?: any;
  };
}

/**
 * Success response format (for consistency)
 */
export interface SuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
  requestId?: string;
}

/**
 * Error codes for different error types
 */
export const ErrorCodes = {
  // Client errors (4xx)
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',

  // Server errors (5xx)
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',

  // Business logic errors
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  SUBSCRIPTION_ERROR: 'SUBSCRIPTION_ERROR',
  BOOKING_ERROR: 'BOOKING_ERROR',
  VERIFICATION_ERROR: 'VERIFICATION_ERROR'
};

/**
 * Map error codes to HTTP status codes
 */
const errorCodeToStatus: Record<string, number> = {
  [ErrorCodes.BAD_REQUEST]: 400,
  [ErrorCodes.UNAUTHORIZED]: 401,
  [ErrorCodes.FORBIDDEN]: 403,
  [ErrorCodes.NOT_FOUND]: 404,
  [ErrorCodes.CONFLICT]: 409,
  [ErrorCodes.VALIDATION_ERROR]: 422,
  [ErrorCodes.RATE_LIMITED]: 429,
  [ErrorCodes.INTERNAL_SERVER_ERROR]: 500,
  [ErrorCodes.NOT_IMPLEMENTED]: 501,
  [ErrorCodes.SERVICE_UNAVAILABLE]: 503,
  [ErrorCodes.DATABASE_ERROR]: 500,
  [ErrorCodes.EXTERNAL_SERVICE_ERROR]: 502,
  [ErrorCodes.AUTHENTICATION_FAILED]: 401,
  [ErrorCodes.PAYMENT_FAILED]: 402,
  [ErrorCodes.SUBSCRIPTION_ERROR]: 400,
  [ErrorCodes.BOOKING_ERROR]: 400,
  [ErrorCodes.VERIFICATION_ERROR]: 400
};

/**
 * Generate unique request ID for tracking
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Centralized error response formatter
 */
export function formatErrorResponse(
  error: Error | APIError,
  statusCode: number = 500,
  code: string = ErrorCodes.INTERNAL_SERVER_ERROR,
  requestId?: string
): ErrorResponse {
  const isAPIError = error instanceof APIError;
  
  return {
    success: false,
    error: {
      code: isAPIError ? error.code || code : code,
      message: error.message || 'An unexpected error occurred',
      statusCode,
      timestamp: new Date().toISOString(),
      requestId,
      ...(process.env.NODE_ENV === 'development' && {
        details: isAPIError ? error.details : error.stack
      })
    }
  };
}

/**
 * Centralized success response formatter
 */
export function formatSuccessResponse<T>(
  data: T,
  requestId?: string
): SuccessResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
    requestId
  };
}

/**
 * Request ID middleware - adds unique ID to each request
 */
export function requestIdMiddleware(req: any, res: Response, next: NextFunction) {
  const requestId = generateRequestId();
  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}

/**
 * Error handling middleware
 * Should be the last middleware in the chain
 */
export function errorHandler(
  err: Error | APIError,
  req: any,
  res: Response,
  next: NextFunction
) {
  const requestId = req.id || generateRequestId();
  
  let statusCode = 500;
  let code = ErrorCodes.INTERNAL_SERVER_ERROR;
  let message = 'An unexpected error occurred';

  // Handle APIError
  if (err instanceof APIError) {
    statusCode = err.statusCode;
    code = err.code || ErrorCodes.INTERNAL_SERVER_ERROR;
    message = err.message;
  }
  // Handle Zod validation errors
  else if (err.name === 'ZodError') {
    statusCode = 422;
    code = ErrorCodes.VALIDATION_ERROR;
    message = 'Validation failed';
  }
  // Handle database errors
  else if (err.message?.includes('database') || err.message?.includes('Database')) {
    statusCode = 500;
    code = ErrorCodes.DATABASE_ERROR;
    message = 'Database operation failed';
  }
  // Handle authentication errors
  else if (err.message?.includes('unauthorized') || err.message?.includes('Unauthorized')) {
    statusCode = 401;
    code = ErrorCodes.UNAUTHORIZED;
    message = 'Authentication required';
  }
  // Handle payment errors
  else if (err.message?.includes('payment') || err.message?.includes('Payment')) {
    statusCode = 402;
    code = ErrorCodes.PAYMENT_FAILED;
    message = 'Payment processing failed';
  }

  // Log error with appropriate level
  const logData = {
    requestId,
    statusCode,
    code,
    message,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: err instanceof APIError ? err.details : undefined
    })
  };

  if (statusCode >= 500) {
    logger.error(logData, `Server error: ${message}`);
  } else if (statusCode >= 400) {
    logger.warn(logData, `Client error: ${message}`);
  }

  // Send error response
  const errorResponse = formatErrorResponse(err, statusCode, code, requestId);
  res.status(statusCode).json(errorResponse);
}

/**
 * Async route wrapper to catch errors
 */
export function asyncHandler(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Common error creators
 */
export const createError = {
  badRequest: (message: string, details?: any) =>
    new APIError(400, message, ErrorCodes.BAD_REQUEST, details),

  unauthorized: (message: string = 'Unauthorized', details?: any) =>
    new APIError(401, message, ErrorCodes.UNAUTHORIZED, details),

  forbidden: (message: string = 'Forbidden', details?: any) =>
    new APIError(403, message, ErrorCodes.FORBIDDEN, details),

  notFound: (resource: string = 'Resource') =>
    new APIError(404, `${resource} not found`, ErrorCodes.NOT_FOUND),

  conflict: (message: string, details?: any) =>
    new APIError(409, message, ErrorCodes.CONFLICT, details),

  validationError: (message: string, details?: any) =>
    new APIError(422, message, ErrorCodes.VALIDATION_ERROR, details),

  rateLimited: (message: string = 'Too many requests', details?: any) =>
    new APIError(429, message, ErrorCodes.RATE_LIMITED, details),

  internalServer: (message: string = 'Internal server error', details?: any) =>
    new APIError(500, message, ErrorCodes.INTERNAL_SERVER_ERROR, details),

  notImplemented: (message: string = 'Not implemented', details?: any) =>
    new APIError(501, message, ErrorCodes.NOT_IMPLEMENTED, details),

  serviceUnavailable: (message: string = 'Service unavailable', details?: any) =>
    new APIError(503, message, ErrorCodes.SERVICE_UNAVAILABLE, details),

  databaseError: (message: string = 'Database operation failed', details?: any) =>
    new APIError(500, message, ErrorCodes.DATABASE_ERROR, details),

  externalServiceError: (service: string, details?: any) =>
    new APIError(502, `${service} service error`, ErrorCodes.EXTERNAL_SERVICE_ERROR, details),

  authenticationFailed: (message: string = 'Authentication failed', details?: any) =>
    new APIError(401, message, ErrorCodes.AUTHENTICATION_FAILED, details),

  paymentFailed: (message: string = 'Payment failed', details?: any) =>
    new APIError(402, message, ErrorCodes.PAYMENT_FAILED, details),

  subscriptionError: (message: string, details?: any) =>
    new APIError(400, message, ErrorCodes.SUBSCRIPTION_ERROR, details),

  bookingError: (message: string, details?: any) =>
    new APIError(400, message, ErrorCodes.BOOKING_ERROR, details),

  verificationError: (message: string, details?: any) =>
    new APIError(400, message, ErrorCodes.VERIFICATION_ERROR, details)
};

/**
 * Validation error handler
 */
export function handleValidationError(errors: any[]) {
  const formattedErrors = errors.map(error => ({
    field: error.path?.join('.') || 'unknown',
    message: error.message,
    code: error.code
  }));

  return createError.validationError(
    'Validation failed',
    { errors: formattedErrors }
  );
}
