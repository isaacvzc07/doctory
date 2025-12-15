/**
 * ENVIRONMENT VALIDATION - Fail Fast Pattern
 * Validates all required environment variables on startup
 */

import { z } from 'zod';

const envSchema = z.object({
  // Required
  SUPABASE_URL: z.string().url('SUPABASE_URL must be a valid URL'),
  SUPABASE_ANON_KEY: z.string().min(1, 'SUPABASE_ANON_KEY is required'),
  
  // Aliases (Vite compatibility)
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().optional(),
  
  // Optional but recommended
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_DOCTOR_WEBHOOK_SECRET: z.string().optional(),
  GOOGLE_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  VAPI_API_KEY: z.string().optional(),
  
  // Server config
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Feature flags
  SHOW_ONLY_LOCAL: z.string().optional(),
  MIN_RESULTS: z.string().optional(),
  DEFAULT_RADIUS: z.string().optional(),
});

type Env = z.infer<typeof envSchema>;

let validatedEnv: Env | null = null;

/**
 * Validate environment variables on startup
 * Throws if required variables are missing
 */
export function validateEnv(): Env {
  if (validatedEnv) return validatedEnv;

  // Handle Vite prefix aliases
  const rawEnv = {
    ...process.env,
    SUPABASE_URL: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY,
  };

  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const errors = result.error.errors
      .map(e => `  - ${e.path.join('.')}: ${e.message}`)
      .join('\n');
    
    console.error('❌ Environment validation failed:\n' + errors);
    
    // In production, fail fast
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Environment validation failed. Check server logs.');
    }
    
    // In development, warn but continue with partial config
    console.warn('⚠️ Continuing with partial environment configuration...');
  }

  validatedEnv = (result.success ? result.data : rawEnv) as Env;
  return validatedEnv;
}

/**
 * Get validated environment config
 */
export function getEnv(): Env {
  if (!validatedEnv) {
    return validateEnv();
  }
  return validatedEnv;
}

/**
 * Check if a specific feature is configured
 */
export const featureFlags = {
  hasOpenAI: () => !!getEnv().OPENAI_API_KEY,
  hasStripe: () => !!getEnv().STRIPE_SECRET_KEY,
  hasGooglePlaces: () => !!getEnv().GOOGLE_API_KEY,
  hasResend: () => !!getEnv().RESEND_API_KEY,
  hasVapi: () => !!getEnv().VAPI_API_KEY,
  hasServiceRole: () => !!getEnv().SUPABASE_SERVICE_ROLE_KEY,
  isProduction: () => getEnv().NODE_ENV === 'production',
  isDevelopment: () => getEnv().NODE_ENV === 'development',
  isTest: () => getEnv().NODE_ENV === 'test',
};

/**
 * Log environment status (safe, no secrets)
 */
export function logEnvStatus(): void {
  const env = getEnv();
  console.log('📋 Environment Status:');
  console.log(`  - NODE_ENV: ${env.NODE_ENV}`);
  console.log(`  - PORT: ${env.PORT}`);
  console.log(`  - Supabase: ${env.SUPABASE_URL ? '✅' : '❌'}`);
  console.log(`  - OpenAI: ${featureFlags.hasOpenAI() ? '✅' : '❌'}`);
  console.log(`  - Stripe: ${featureFlags.hasStripe() ? '✅' : '❌'}`);
  console.log(`  - Google Places: ${featureFlags.hasGooglePlaces() ? '✅' : '❌'}`);
  console.log(`  - Resend: ${featureFlags.hasResend() ? '✅' : '❌'}`);
  console.log(`  - Vapi: ${featureFlags.hasVapi() ? '✅' : '❌'}`);
}
