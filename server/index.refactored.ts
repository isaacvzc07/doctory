/**
 * DOCTOR.MX API SERVER - Refactored Architecture
 * 
 * This is the new modular server entry point.
 * Routes are organized by domain in /server/routes/
 * 
 * Architecture:
 * - /shared/types     - Shared TypeScript types (client + server)
 * - /shared/constants - Shared constants and enums
 * - /shared/utils     - Shared utility functions
 * - /server/routes    - Express route handlers by domain
 * - /server/providers - Business logic and external service integrations
 * - /server/lib       - Core libraries (supabase, logger, env)
 * - /server/middleware - Express middleware (auth, audit, rate-limit)
 */

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

// Core libraries
import logger from './lib/logger.js';
import { validateEnv, logEnvStatus } from './lib/env.js';

// Route modules
import routes from './routes/index.js';

// Validate environment on startup
validateEnv();
logEnvStatus();

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    error: 'Demasiadas solicitudes desde esta IP, por favor intenta más tarde.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logging in development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    logger.debug({ method: req.method, path: req.path }, 'Incoming request');
    next();
  });
}

// ============================================
// ROUTES
// ============================================

// Mount all API routes under /api
app.use('/api', routes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.path 
  });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error({ err, path: req.path }, 'Unhandled error');
  
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Error interno del servidor' 
      : err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// SERVER STARTUP
// ============================================

const PORT = process.env.PORT || 3001;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Doctor.mx API running on http://localhost:${PORT}`);
    logger.info(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

export default app;
