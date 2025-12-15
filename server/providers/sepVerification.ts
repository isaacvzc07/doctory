import logger from '../lib/logger.js';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export interface SEPVerificationResult {
  valid: boolean;
  data?: {
    cedula: string;
    name: string;
    specialty: string;
    institution: string;
    graduationYear: number;
    status: 'active' | 'expired' | 'suspended';
    verifiedAt: string;
  };
  error?: string;
}

/**
 * Searches for a professional cédula in the SEP database (Simulated)
 * Used for the "Magic Onboarding" flow to pre-fill doctor data
 */
export async function searchCedula(cedula: string): Promise<{ found: boolean; data?: any; error?: string }> {
  try {
    logger.info(`🔍 Searching cédula ${cedula}...`);
    
    // Simulate API delay (random between 800ms and 2000ms for realism)
    const delay = Math.floor(Math.random() * 1200) + 800;
    await new Promise(resolve => setTimeout(resolve, delay));

    const cleanCedula = cedula.replace(/\D/g, '');
    
    // Expanded mock database for "Magic" demo
    const mockDatabase = [
      {
        cedula: '12345678',
        name: 'Juan Carlos Pérez López',
        specialty: 'Medicina General',
        institution: 'Universidad Nacional Autónoma de México',
        graduationYear: 2015,
        status: 'active'
      },
      {
        cedula: '87654321',
        name: 'María Elena García Rodríguez',
        specialty: 'Pediatría',
        institution: 'Instituto Politécnico Nacional',
        graduationYear: 2018,
        status: 'active'
      },
      {
        cedula: '11223344',
        name: 'Carlos Alberto Martínez Silva',
        specialty: 'Cardiología',
        institution: 'Universidad Autónoma de Guadalajara',
        graduationYear: 2012,
        status: 'expired'
      },
      {
        cedula: '55667788',
        name: 'Ana Sofía Torres Méndez',
        specialty: 'Dermatología',
        institution: 'Tecnológico de Monterrey',
        graduationYear: 2019,
        status: 'active'
      },
      {
        cedula: '99887766',
        name: 'Luis Miguel Hernández Ruiz',
        specialty: 'Ginecología',
        institution: 'Universidad La Salle',
        graduationYear: 2014,
        status: 'active'
      }
    ];

    const foundRecord = mockDatabase.find(record => record.cedula === cleanCedula);

    if (!foundRecord) {
      // For demo purposes, if it's a valid looking cedula but not in mock, return a generated identity
      // This ensures the demo works for "random" valid inputs during testing
      if (cleanCedula.length >= 7 && cleanCedula.length <= 8) {
        return {
          found: true,
          data: {
            cedula: cleanCedula,
            name: 'Doctor Identificado (Demo)',
            specialty: 'Medicina General',
            institution: 'Universidad Nacional Autónoma de México',
            graduationYear: 2020,
            status: 'active'
          }
        };
      }

      return {
        found: false,
        error: 'Cédula no encontrada en el Registro Nacional de Profesionistas'
      };
    }

    return {
      found: true,
      data: foundRecord
    };

  } catch (error) {
    console.error('Error searching cédula:', error);
    return {
      found: false,
      error: 'Error de conexión con el servicio de la SEP'
    };
  }
}

/**
 * Verifies a professional cédula with SEP's database
 * @param cedula - The professional cédula number
 * @param name - The doctor's full name for verification
 * @returns Promise<SEPVerificationResult>
 */
export async function verifyCedulaSEP(cedula: string, name: string): Promise<SEPVerificationResult> {
  try {
    logger.info(`🔍 Verifying cédula ${cedula} for ${name}...`);

    // Clean and validate cédula format
    const cleanCedula = cedula.replace(/\D/g, '');
    if (cleanCedula.length < 6 || cleanCedula.length > 10) {
      return {
        valid: false,
        error: 'Formato de cédula inválido. Debe tener entre 6 y 10 dígitos.'
      };
    }

    // Clean and normalize name for comparison
    const normalizedName = normalizeName(name);

    // Simulate SEP API call (replace with actual implementation)
    const verificationResult = await simulateSEPVerification(cleanCedula, normalizedName);

    if (verificationResult.valid) {
      logger.info(`✅ Cédula ${cedula} verified successfully`);
      
      // Store verification result in database
      await storeVerificationResult(cedula, verificationResult.data!);
      
      return verificationResult;
    } else {
      logger.error(`❌ Cédula ${cedula} verification failed: ${verificationResult.error}`);
      return verificationResult;
    }

  } catch (error) {
    console.error('Error verifying cédula:', error);
    return {
      valid: false,
      error: 'Error interno del servidor durante la verificación'
    };
  }
}

/**
 * Simulates SEP verification (replace with actual API implementation)
 * In production, this would make actual HTTP requests to SEP's API
 */
async function simulateSEPVerification(cedula: string, name: string): Promise<SEPVerificationResult> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Mock verification logic (replace with actual SEP API)
  const mockDatabase = [
    {
      cedula: '12345678',
      name: 'Juan Carlos Pérez López',
      specialty: 'Medicina General',
      institution: 'Universidad Nacional Autónoma de México',
      graduationYear: 2015,
      status: 'active' as const
    },
    {
      cedula: '87654321',
      name: 'María Elena García Rodríguez',
      specialty: 'Pediatría',
      institution: 'Instituto Politécnico Nacional',
      graduationYear: 2018,
      status: 'active' as const
    },
    {
      cedula: '11223344',
      name: 'Carlos Alberto Martínez Silva',
      specialty: 'Cardiología',
      institution: 'Universidad Autónoma de Guadalajara',
      graduationYear: 2012,
      status: 'expired' as const
    }
  ];

  const foundRecord = mockDatabase.find(record => 
    record.cedula === cedula && 
    nameMatch(record.name, name)
  );

  if (!foundRecord) {
    return {
      valid: false,
      error: 'Cédula no encontrada en la base de datos de la SEP'
    };
  }

  if (foundRecord.status !== 'active') {
    return {
      valid: false,
      error: `Cédula ${foundRecord.status === 'expired' ? 'expirada' : 'suspendida'}`
    };
  }

  return {
    valid: true,
    data: {
      cedula: foundRecord.cedula,
      name: foundRecord.name,
      specialty: foundRecord.specialty,
      institution: foundRecord.institution,
      graduationYear: foundRecord.graduationYear,
      status: foundRecord.status,
      verifiedAt: new Date().toISOString()
    }
  };
}

/**
 * Normalizes a name for comparison
 */
function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/ñ/g, 'n');
}

/**
 * Checks if two names match (fuzzy matching)
 */
function nameMatch(recordName: string, inputName: string): boolean {
  const normalizedRecord = normalizeName(recordName);
  const normalizedInput = normalizeName(inputName);

  // Extract first and last names
  const recordParts = normalizedRecord.split(' ');
  const inputParts = normalizedInput.split(' ');

  // Check if at least first and last name match
  const recordFirst = recordParts[0];
  const recordLast = recordParts[recordParts.length - 1];
  const inputFirst = inputParts[0];
  const inputLast = inputParts[inputParts.length - 1];

  return recordFirst === inputFirst && recordLast === inputLast;
}

/**
 * Stores verification result in database
 */
async function storeVerificationResult(cedula: string, data: SEPVerificationResult['data']) {
  try {
    const { error } = await supabase
      .from('doctor_verifications')
      .upsert({
        cedula: cedula,
        sep_verified: true,
        verification_data: data,
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'cedula'
      });

    if (error) {
      console.error('Error storing verification result:', error);
    }
  } catch (error) {
    console.error('Error storing verification result:', error);
  }
}

/**
 * Updates doctor record with verification status
 */
export async function updateDoctorVerificationStatus(
  doctorId: string, 
  verified: boolean, 
  verificationData?: SEPVerificationResult['data']
) {
  try {
    const updateData: any = {
      sep_verified: verified,
      license_status: verified ? 'verified' : 'rejected',
      verification_date: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (verificationData) {
      updateData.verification_data = verificationData;
    }

    const { error } = await supabase
      .from('doctors')
      .update(updateData)
      .eq('user_id', doctorId);

    if (error) {
      console.error('Error updating doctor verification status:', error);
      throw error;
    }

    logger.info(`✅ Doctor ${doctorId} verification status updated: ${verified ? 'verified' : 'rejected'}`);
    
    // Track verification event
    await supabase
      .from('onboarding_analytics')
      .insert({
        doctor_id: doctorId,
        event_type: verified ? 'verification_completed' : 'verification_rejected',
        event_data: {
          verified: verified,
          verification_data: verificationData
        }
      });
    
    return true;
  } catch (error) {
    console.error('Error updating doctor verification status:', error);
    throw error;
  }
}

/**
 * Gets verification status for a doctor
 */
export async function getDoctorVerificationStatus(doctorId: string) {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .select('sep_verified, license_status, verification_date, verification_data')
      .eq('user_id', doctorId)
      .single();

    if (error) {
      console.error('Error fetching doctor verification status:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error fetching doctor verification status:', error);
    throw error;
  }
}

/**
 * Gets all pending verifications
 */
export async function getPendingVerifications() {
  try {
    const { data, error } = await supabase
      .from('doctors')
      .select(`
        user_id,
        cedula,
        verification_status,
        created_at,
        users!inner(name, email)
      `)
      .eq('verification_status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching pending verifications:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching pending verifications:', error);
    throw error;
  }
}