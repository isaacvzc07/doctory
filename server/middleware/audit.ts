import { supabase } from '../lib/supabase.js';
import logger from '../lib/logger.js';

export interface AuditLog {
  actor_user_id: string;
  entity: string;
  entity_id: string;
  action: string;
  diff?: Record<string, any>;
  ip?: string;
  user_agent?: string;
  metadata?: Record<string, any>;
}

/**
 * Logs an audit event to the database
 * This is critical for medical compliance and security
 */
export async function logAuditEvent(log: AuditLog): Promise<void> {
  try {
    const { error } = await supabase
      .from('audit_trail')
      .insert({
        actor_user_id: log.actor_user_id,
        entity: log.entity,
        entity_id: log.entity_id,
        action: log.action,
        diff: log.diff || {},
        ip: log.ip,
        user_agent: log.user_agent,
        metadata: log.metadata || {},
        created_at: new Date().toISOString()
      });

    if (error) {
      logger.error('Failed to log audit event:', error);
      // Don't throw - audit logging should not break the main flow
    } else {
      logger.debug(`Audit logged: ${log.action} on ${log.entity}/${log.entity_id}`);
    }
  } catch (error) {
    logger.error('Exception in audit logging:', error);
    // Silently fail - audit is important but shouldn't break functionality
  }
}

/**
 * Express middleware to automatically log requests
 */
export function auditMiddleware(req: any, res: any, next: any) {
  // Store original end function
  const originalEnd = res.end;
  
  // Override end to log after response
  res.end = function(chunk: any, encoding: any) {
    res.end = originalEnd;
    res.end(chunk, encoding);
    
    // Log if user is authenticated and action is significant
    if (req.user && req.method !== 'GET') {
      const entity = req.path.split('/').filter(Boolean).pop() || 'unknown';
      const action = `${req.method.toLowerCase()}_${entity}`;
      
      logAuditEvent({
        actor_user_id: req.user.id,
        entity: entity,
        entity_id: req.params.id || req.body.id || 'unknown',
        action: action,
        ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
        user_agent: req.headers['user-agent'],
        metadata: {
          path: req.path,
          method: req.method,
          statusCode: res.statusCode
        }
      }).catch(err => {
        logger.error('Audit middleware error:', err);
      });
    }
  };
  
  next();
}

/**
 * Helper to log clinical actions (viewing records, sending messages, prescribing)
 */
export async function logClinicalAction(
  userId: string,
  action: 'view_record' | 'send_message' | 'prescribe' | 'resolve_consult' | 'view_image',
  entityId: string,
  metadata?: Record<string, any>
): Promise<void> {
  await logAuditEvent({
    actor_user_id: userId,
    entity: 'clinical_action',
    entity_id: entityId,
    action: action,
    metadata: {
      ...metadata,
      clinical: true,
      timestamp: new Date().toISOString()
    }
  });
}
