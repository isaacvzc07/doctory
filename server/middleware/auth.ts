/**
 * AUTHENTICATION MIDDLEWARE
 * JWT validation and user context
 */

import { Request, Response, NextFunction } from 'express';
import { supabase } from '../lib/supabase.js';
import { ERROR_MESSAGES } from '../../shared/constants/index.js';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        role?: string;
        [key: string]: any;
      };
    }
  }
}

/**
 * Middleware to validate JWT token and attach user to request
 */
export async function authMiddleware(
  req: Request, 
  res: Response, 
  next: NextFunction
): Promise<void | Response> {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: ERROR_MESSAGES.UNAUTHORIZED });
  }

  const token = authHeader.split(' ')[1];
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({ error: ERROR_MESSAGES.INVALID_TOKEN });
    }
    
    req.user = user;
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    return res.status(500).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
  }
}

/**
 * Optional auth middleware - doesn't fail if no token
 */
export async function optionalAuthMiddleware(
  req: Request, 
  res: Response, 
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  
  try {
    const { data: { user } } = await supabase.auth.getUser(token);
    if (user) {
      req.user = user;
    }
  } catch (error) {
    // Ignore auth errors for optional auth
  }
  
  next();
}

/**
 * Middleware to require specific role
 */
export function requireRole(...roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
    if (!req.user) {
      return res.status(401).json({ error: ERROR_MESSAGES.UNAUTHORIZED });
    }

    // Fetch user role from database
    const { data: userData, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', req.user.id)
      .single();

    if (error || !userData) {
      return res.status(401).json({ error: ERROR_MESSAGES.UNAUTHORIZED });
    }

    if (!roles.includes(userData.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    req.user.role = userData.role;
    next();
  };
}

/**
 * Middleware to require doctor role
 */
export const requireDoctor = requireRole('doctor', 'admin');

/**
 * Middleware to require admin role
 */
export const requireAdmin = requireRole('admin');
