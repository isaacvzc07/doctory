import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setSubscription(null);
      setDoctorProfile(null);
      setLoading(false);
      return;
    }

    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch doctor profile directly from Supabase
      const { data: doctor } = await supabase
        .from('doctors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setDoctorProfile(doctor);

      // Also try to get subscription from API
      try {
        const response = await fetch(`${API_URL}/api/subscription/status?userId=${user.id}`, {
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await response.json();
        setSubscription(data.hasSubscription ? data.subscription : null);
      } catch {
        // If API fails, use doctor profile subscription status
        if (doctor?.subscription_status === 'active') {
          setSubscription({ status: 'active', plan: doctor.subscription_plan });
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    if (user) {
      fetchData();
    }
  };

  // Check if doctor has completed their profile (has cedula and specialties)
  const hasCompletedProfile = !!(doctorProfile?.cedula && doctorProfile?.specialties?.length > 0);

  return {
    subscription,
    hasSubscription: !!subscription && subscription.status === 'active',
    hasProfile: hasCompletedProfile,
    doctorProfile,
    // Only show banner if user is a doctor (has profile) but hasn't completed required fields
    needsProfileCompletion: !!doctorProfile && !hasCompletedProfile,
    loading,
    error,
    refetch
  };
}

export function getPlanName(planId) {
  const plans = {
    basic: 'Básico',
    monthly: 'Básico',
    professional: 'Profesional',
    premium: 'Premium'
  };
  return plans[planId] || planId;
}

export function getPlanColor(planId) {
  const colors = {
    basic: 'bg-neutral-100 text-neutral-700',
    monthly: 'bg-neutral-100 text-neutral-700',
    professional: 'bg-blue-100 text-blue-700',
    premium: 'bg-purple-100 text-purple-700'
  };
  return colors[planId] || 'bg-neutral-100 text-neutral-700';
}
