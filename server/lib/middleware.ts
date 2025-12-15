import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import logger from './logger';
import { requestIdMiddleware, errorHandler, asyncHandler } from './errorHandler';

/**
 * Rate limiting middleware for API endpoints
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'development',
  handler: (req, res) => {
    logger.warn(
      { ip: req.ip, path: req.path },
      'Rate limit exceeded'
    );
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later',
        statusCode: 429,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * Stricter rate limiting for authentication endpoints
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'development',
  handler: (req, res) => {
    logger.warn(
      { ip: req.ip, email: req.body?.email },
      'Auth rate limit exceeded'
    );
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many login attempts, please try again later',
        statusCode: 429,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * Stricter rate limiting for payment endpoints
 */
export const paymentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 requests per minute
  message: 'Too many payment requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'development',
  handler: (req, res) => {
    logger.warn(
      { ip: req.ip, path: req.path },
      'Payment rate limit exceeded'
    );
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many payment requests, please try again later',
        statusCode: 429,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * Request logging middleware
 */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  const requestId = (req as any).id;

  // Log request
  logger.info(
    {
      requestId,
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('user-agent')
    },
    `${req.method} ${req.path}`
  );

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    const logData = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('content-length')
    };

    if (statusCode >= 500) {
      logger.error(logData, `${req.method} ${req.path} - ${statusCode}`);
    } else if (statusCode >= 400) {
      logger.warn(logData, `${req.method} ${req.path} - ${statusCode}`);
    } else {
      logger.info(logData, `${req.method} ${req.path} - ${statusCode}`);
    }
  });

  next();
}

/**
 * CORS headers middleware
 */
export function corsHeaders(req: Request, res: Response, next: NextFunction) {
  res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-ID');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
}

/**
 * Security headers middleware
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Content Security Policy
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  );

  // Referrer Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=()'
  );

  next();
}

/**
 * Request body size limit middleware
 */
export function bodySizeLimit(req: Request, res: Response, next: NextFunction) {
  const contentLength = parseInt(req.get('content-length') || '0', 10);
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body too large',
        statusCode: 413,
        timestamp: new Date().toISOString()
      }
    });
  }

  next();
}

/**
 * Health check middleware
 */
export function healthCheck(req: Request, res: Response, next: NextFunction) {
  if (req.path === '/api/health' || req.path === '/health') {
    return res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  }

  next();
}

/**
 * 404 handler middleware
 */
export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      statusCode: 404,
      timestamp: new Date().toISOString(),
      requestId: (req as any).id
    }
  });
}

/**
 * Setup all middleware
 */
export function setupMiddleware(app: any) {
  // Security and headers
  app.use(securityHeaders);
  app.use(corsHeaders);

  // Request tracking
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  // Body size limit
  app.use(bodySizeLimit);

  // Health check
  app.use(healthCheck);

  // Rate limiting
  app.use('/api/auth/', authLimiter);
  app.use('/api/payments/', paymentLimiter);
  app.use('/api/', apiLimiter);

  logger.info('✅ Middleware setup complete');
}

/**
 * Setup error handling (should be last)
 */
export function setupErrorHandling(app: any) {
  // 404 handler
  app.use(notFoundHandler);

  // Error handler (must be last)
  app.use(errorHandler);

  logger.info('✅ Error handling setup complete');
}

export { errorHandler, requestIdMiddleware, asyncHandler };
