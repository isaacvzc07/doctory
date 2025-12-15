/**
 * Doctor Finder Service
 * Finds nearby doctors based on specialty and location
 * Uses Supabase for real doctor data, falls back to mock data
 */

import logger from '../lib/logger.js';
import { supabase } from '../lib/supabase.js';
import { MOCK_DOCTORS } from '../routes/doctors.js';

export interface DoctorResult {
  id: string;
  name: string;
  specialty: string;
  address: string;
  city: string;
  phone: string;
  rating: number;
  reviews: number;
  price: number;
  distance?: number;
  distanceText?: string;
  googleMapsLink?: string;
}

interface Location {
  lat: number;
  lng: number;
}

interface SupabaseDoctor {
  user_id: string;
  full_name: string;
  specialties: string[];
  clinic_address: string;
  location: {
    city?: string;
    state?: string;
    lat?: number;
    lng?: number;
  };
  phone?: string;
  rating_avg: number;
  total_reviews: number;
  consultation_fees: {
    base_fee?: number;
    telemedicine_fee?: number;
  };
  license_status: string;
  verification_status: string;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLng = toRad(loc2.lng - loc1.lng);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(loc1.lat)) * Math.cos(toRad(loc2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Map specialty keywords to doctor specialties
 */
const SPECIALTY_MAPPING: Record<string, string[]> = {
  // Cardiología
  'cardiólogo': ['Cardiología'],
  'cardiología': ['Cardiología'],
  'corazón': ['Cardiología'],
  'pecho': ['Cardiología', 'Medicina General'],
  'presión arterial': ['Cardiología'],
  'hipertensión': ['Cardiología'],
  'arritmia': ['Cardiología'],
  
  // Dermatología
  'dermatólogo': ['Dermatología'],
  'dermatología': ['Dermatología'],
  'piel': ['Dermatología'],
  'acné': ['Dermatología'],
  'erupción': ['Dermatología'],
  'sarpullido': ['Dermatología'],
  
  // Pediatría
  'pediatra': ['Pediatría'],
  'pediatría': ['Pediatría'],
  'niño': ['Pediatría'],
  'niños': ['Pediatría'],
  'bebé': ['Pediatría'],
  
  // Gastroenterología / Proctología
  'gastroenterólogo': ['Gastroenterología'],
  'gastroenterología': ['Gastroenterología'],
  'estómago': ['Gastroenterología'],
  'digestivo': ['Gastroenterología'],
  'gastritis': ['Gastroenterología'],
  'reflujo': ['Gastroenterología'],
  'colitis': ['Gastroenterología'],
  'proctólogo': ['Proctología'],
  'proctología': ['Proctología'],
  'hemorroides': ['Proctología', 'Cirugía General'],
  'ano': ['Proctología', 'Cirugía General'],
  'anal': ['Proctología', 'Cirugía General'],
  'recto': ['Proctología', 'Cirugía General'],
  
  // Ginecología
  'ginecólogo': ['Ginecología'],
  'ginecología': ['Ginecología'],
  'embarazo': ['Ginecología'],
  'menstruación': ['Ginecología'],
  'vaginal': ['Ginecología'],
  'útero': ['Ginecología'],
  
  // Urología
  'urólogo': ['Urología'],
  'urología': ['Urología'],
  'orina': ['Urología'],
  'próstata': ['Urología'],
  'riñón': ['Urología', 'Nefrología'],
  'vejiga': ['Urología'],
  
  // Traumatología
  'traumatólogo': ['Traumatología'],
  'traumatología': ['Traumatología'],
  'fractura': ['Traumatología'],
  'hueso': ['Traumatología'],
  'rodilla': ['Traumatología'],
  'espalda': ['Traumatología', 'Medicina General'],
  'columna': ['Traumatología'],
  
  // Neurología
  'neurólogo': ['Neurología'],
  'neurología': ['Neurología'],
  'migraña': ['Neurología'],
  'cabeza': ['Neurología', 'Medicina General'],
  'mareo': ['Neurología', 'Medicina General'],
  'convulsión': ['Neurología'],
  
  // Oftalmología
  'oftalmólogo': ['Oftalmología'],
  'oftalmología': ['Oftalmología'],
  'ojo': ['Oftalmología'],
  'ojos': ['Oftalmología'],
  'vista': ['Oftalmología'],
  'visión': ['Oftalmología'],
  
  // Otorrinolaringología
  'otorrino': ['Otorrinolaringología'],
  'oído': ['Otorrinolaringología'],
  'garganta': ['Otorrinolaringología'],
  'nariz': ['Otorrinolaringología'],
  'sinusitis': ['Otorrinolaringología'],
  
  // Psiquiatría / Psicología
  'psiquiatra': ['Psiquiatría'],
  'psicólogo': ['Psicología'],
  'ansiedad': ['Psiquiatría', 'Psicología'],
  'depresión': ['Psiquiatría', 'Psicología'],
  'insomnio': ['Psiquiatría', 'Medicina General'],
  
  // Medicina General (catch-all)
  'general': ['Medicina General'],
  'médico general': ['Medicina General'],
  'gripa': ['Medicina General'],
  'gripe': ['Medicina General'],
  'fiebre': ['Medicina General'],
  'tos': ['Medicina General'],
  'resfriado': ['Medicina General'],
};

/**
 * Detect recommended specialty from diagnosis text
 */
export function detectSpecialtyFromDiagnosis(text: string): string[] {
  const lowerText = text.toLowerCase();
  const foundSpecialties = new Set<string>();
  
  for (const [keyword, specialties] of Object.entries(SPECIALTY_MAPPING)) {
    if (lowerText.includes(keyword)) {
      specialties.forEach(s => foundSpecialties.add(s));
    }
  }
  
  // Default to general medicine if nothing found
  if (foundSpecialties.size === 0) {
    foundSpecialties.add('Medicina General');
  }
  
  return Array.from(foundSpecialties);
}

/**
 * Find doctors by specialty from Supabase, optionally sorted by distance
 * Falls back to mock data if no doctors found or database error
 */
export async function findDoctorsBySpecialty(
  specialties: string[],
  userLocation?: Location
): Promise<DoctorResult[]> {
  logger.info(`🔍 Finding doctors for specialties: ${specialties.join(', ')}`);
  
  try {
    // Query Supabase for verified doctors
    const { data: doctors, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('license_status', 'verified')
      .eq('verification_status', 'verified');
    
    if (error) {
      logger.error('Supabase error:', error);
      throw error;
    }
    
    if (doctors && doctors.length > 0) {
      logger.info(`📊 Found ${doctors.length} verified doctors in database`);
      
      // Filter by specialty
      let matchingDoctors = doctors.filter((doc: SupabaseDoctor) => 
        doc.specialties?.some(s => specialties.includes(s))
      );
      
      // If no specialty match, return all verified doctors
      if (matchingDoctors.length === 0) {
        matchingDoctors = doctors;
      }
      
      // Map to result format
      const results: DoctorResult[] = matchingDoctors.map((doc: SupabaseDoctor) => {
        const result: DoctorResult = {
          id: doc.user_id,
          name: doc.full_name || 'Doctor',
          specialty: doc.specialties?.[0] || 'Medicina General',
          address: doc.clinic_address || doc.location?.city || 'Dirección no disponible',
          city: doc.location?.city || '',
          phone: doc.phone || '',
          rating: doc.rating_avg || 4.5,
          reviews: doc.total_reviews || 0,
          price: doc.consultation_fees?.base_fee || 500,
        };
        
        // Calculate distance if user location and doctor location provided
        if (userLocation && doc.location?.lat && doc.location?.lng) {
          const distance = calculateDistance(userLocation, {
            lat: doc.location.lat,
            lng: doc.location.lng
          });
          result.distance = distance;
          result.distanceText = distance < 1 
            ? `${Math.round(distance * 1000)}m` 
            : `${distance.toFixed(1)}km`;
        }
        
        return result;
      });
      
      // Sort by distance if available, otherwise by rating
      if (userLocation) {
        results.sort((a, b) => (a.distance || 999) - (b.distance || 999));
      } else {
        results.sort((a, b) => b.rating - a.rating);
      }
      
      logger.info(`✅ Returning ${results.length} doctors from database`);
      return results;
    }
    
    // No doctors in database, fall back to mock + Google Maps suggestion
    logger.info('📭 No verified doctors in database, using fallback');
    return findDoctorsFromMockWithGoogleFallback(specialties, userLocation);
    
  } catch (error) {
    logger.error('Error fetching doctors from Supabase:', error);
    // Fall back to mock data on error
    return findDoctorsFromMockWithGoogleFallback(specialties, userLocation);
  }
}

/**
 * Fallback: Use mock doctors + suggest Google Maps search
 */
function findDoctorsFromMockWithGoogleFallback(
  specialties: string[],
  userLocation?: Location
): DoctorResult[] {
  // Filter mock doctors by specialty
  let matchingDoctors = MOCK_DOCTORS.filter(doc => 
    doc.specialties.some(s => specialties.includes(s))
  );
  
  // If no matches, return all mock doctors
  if (matchingDoctors.length === 0) {
    matchingDoctors = MOCK_DOCTORS;
  }
  
  // Map to result format
  const results: DoctorResult[] = matchingDoctors.map(doc => {
    const result: DoctorResult = {
      id: doc.user_id,
      name: doc.full_name,
      specialty: doc.specialties[0],
      address: doc.clinic_address,
      city: doc.location.city,
      phone: doc.phone,
      rating: doc.rating_avg,
      reviews: doc.total_reviews,
      price: doc.consultation_fees.base_fee,
    };
    
    // Calculate distance if user location provided
    if (userLocation && doc.location.lat && doc.location.lng) {
      const distance = calculateDistance(userLocation, {
        lat: doc.location.lat,
        lng: doc.location.lng
      });
      result.distance = distance;
      result.distanceText = distance < 1 
        ? `${Math.round(distance * 1000)}m` 
        : `${distance.toFixed(1)}km`;
    }
    
    return result;
  });
  
  // Sort by distance if available, otherwise by rating
  if (userLocation) {
    results.sort((a, b) => (a.distance || 999) - (b.distance || 999));
  } else {
    results.sort((a, b) => b.rating - a.rating);
  }
  
  logger.info(`✅ Found ${results.length} mock doctors as fallback`);
  return results;
}

/**
 * Generate Google Maps search link for a specialty
 */
export function generateGoogleMapsLink(specialty: string, userLocation?: Location): string {
  const searchTerm = encodeURIComponent(`${specialty} cerca de mi`);
  if (userLocation) {
    return `https://www.google.com/maps/search/${searchTerm}/@${userLocation.lat},${userLocation.lng},14z`;
  }
  return `https://www.google.com/maps/search/${searchTerm}`;
}

/**
 * Format doctor recommendation for WhatsApp message
 */
export function formatDoctorRecommendation(doctor: DoctorResult): string {
  let message = `👨‍⚕️ *${doctor.name}*\n`;
  message += `📋 ${doctor.specialty}\n`;
  message += `📍 ${doctor.address}\n`;
  
  if (doctor.distanceText) {
    message += `🚗 A ${doctor.distanceText} de ti\n`;
  }
  
  message += `⭐ ${doctor.rating} (${doctor.reviews} reseñas)\n`;
  message += `💰 $${doctor.price} consulta\n`;
  message += `📞 ${doctor.phone}`;
  
  return message;
}

/**
 * Generate doctor recommendation message for chatbot
 */
export async function generateDoctorRecommendationMessage(
  diagnosis: string,
  userLocation?: Location
): Promise<string> {
  const specialties = detectSpecialtyFromDiagnosis(diagnosis);
  const doctors = await findDoctorsBySpecialty(specialties, userLocation);
  
  if (doctors.length === 0) {
    const googleLink = generateGoogleMapsLink(specialties[0], userLocation);
    return `No tengo doctores registrados para esta especialidad.\n\n🔍 Busca en Google Maps: ${googleLink}`;
  }
  
  const topDoctor = doctors[0];
  const specialtyText = specialties[0];
  
  let message = `\n\n---\n🏥 *Te recomiendo consultar con un ${specialtyText}*\n\n`;
  message += formatDoctorRecommendation(topDoctor);
  
  if (doctors.length > 1) {
    message += `\n\n_Hay ${doctors.length - 1} doctor(es) más disponibles. Escribe "más doctores" para verlos._`;
  }
  
  return message;
}
