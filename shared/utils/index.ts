/**
 * SHARED UTILITIES - Single Source of Truth
 * Pure functions used by both client and server
 */

import { SYMPTOM_PATTERNS, SYMPTOM_TO_SPECIALTY } from '../constants/index.js';

// ============================================
// STRING UTILITIES
// ============================================

/**
 * Normalize a string for comparison (lowercase, trim, remove accents)
 */
export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Truncate a string to a maximum length with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// ============================================
// DATE UTILITIES
// ============================================

/**
 * Format a date to ISO string (YYYY-MM-DD)
 */
export function formatDateISO(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Format a date for display in Spanish locale
 */
export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format time for display (HH:MM)
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get relative time string (e.g., "hace 2 horas")
 */
export function getRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'ahora mismo';
  if (diffMins < 60) return `hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 7) return `hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  return formatDateDisplay(d);
}

// ============================================
// CURRENCY UTILITIES
// ============================================

/**
 * Convert pesos to centavos (for Stripe)
 */
export function convertToCentavos(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert centavos to pesos
 */
export function convertToPesos(centavos: number): number {
  return centavos / 100;
}

/**
 * Format currency for display in MXN
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

// ============================================
// VALIDATION UTILITIES
// ============================================

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate Mexican phone number
 */
export function isValidMexicanPhone(phone: string): boolean {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  // Mexican numbers: 10 digits, or 12 with country code (52)
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('52'));
}

/**
 * Validate cédula profesional format (7-8 digits)
 */
export function isValidCedula(cedula: string): boolean {
  const digits = cedula.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 8;
}

/**
 * Check if a string is empty or only whitespace
 */
export function isEmpty(str: string | null | undefined): boolean {
  return !str || str.trim().length === 0;
}

// ============================================
// MEDICAL UTILITIES
// ============================================

/**
 * Detect symptom categories from text
 */
export function detectSymptomCategories(text: string): string[] {
  const normalizedText = normalizeString(text);
  const detectedCategories: string[] = [];

  for (const [category, patterns] of Object.entries(SYMPTOM_PATTERNS)) {
    if (patterns.some(pattern => normalizedText.includes(normalizeString(pattern)))) {
      detectedCategories.push(category);
    }
  }

  return detectedCategories;
}

/**
 * Get recommended specialty based on symptoms
 */
export function getRecommendedSpecialty(symptoms: string): string {
  const categories = detectSymptomCategories(symptoms);
  if (categories.length === 0) return 'Medicina General';
  return SYMPTOM_TO_SPECIALTY[categories[0]] || 'Medicina General';
}

/**
 * Calculate conversation stage based on history length
 */
export function getConversationStage(historyLength: number): string {
  if (historyLength === 0) return 'initial';
  if (historyLength < 3) return 'followup';
  if (historyLength < 6) return 'detailed';
  return 'referral';
}

// ============================================
// ARRAY UTILITIES
// ============================================

/**
 * Remove duplicates from array by key
 */
export function uniqueBy<T>(array: T[], key: keyof T): T[] {
  const seen = new Set();
  return array.filter(item => {
    const k = item[key];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * Chunk array into smaller arrays
 */
export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

// ============================================
// OBJECT UTILITIES
// ============================================

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Pick specific keys from an object
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Omit specific keys from an object
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result as Omit<T, K>;
}

// ============================================
// ID GENERATION
// ============================================

/**
 * Generate a simple unique ID
 */
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

/**
 * Generate a referral ID
 */
export function generateReferralId(): string {
  return generateId('ref');
}

/**
 * Generate a booking ID
 */
export function generateBookingId(): string {
  return generateId('book');
}
