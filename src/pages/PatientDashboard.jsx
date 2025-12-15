import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Icon from '../components/ui/Icon';
import DashboardBanner from '../components/DashboardBanner';

// Hook para obtener el tipo de cuenta del paciente
function usePatientSubscription(userId) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchSubscription() {
      try {
        // Buscar si el paciente tiene una suscripción activa
        const { data, error } = await supabase
          .from('patient_subscriptions')
          .select('*')
          .eq('user_id', userId)
          .eq('status', 'active')
          .single();

        if (error && error.code !== 'PGRST116') {
          // PGRST116 = no rows returned, which is fine
          console.error('Error fetching patient subscription:', error);
        }
        
        setSubscription(data || null);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchSubscription();
  }, [userId]);

  return {
    subscription,
    isPremium: !!subscription,
    loading
  };
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isPremium, loading: subscriptionLoading } = usePatientSubscription(user?.id);
  const [activeTab, setActiveTab] = useState('consultations');
  const [consultations, setConsultations] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, activeTab]);

  async function fetchData() {
    try {
      setLoading(true);

      if (activeTab === 'consultations') {
        const { data, error } = await supabase
          .from('consults')
          .select(`
            *,
            doctors (full_name, specialty)
          `)
          .eq('patient_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setConsultations(data || []);
      } else if (activeTab === 'prescriptions') {
        const { data, error } = await supabase
          .from('erx')
          .select(`
            *,
            doctors (full_name, specialty),
            consults (created_at)
          `)
          .eq('patient_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setPrescriptions(data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    active: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  return (
    <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-neutral-900">
                    <span className="gradient-text">Mi Dashboard</span>
                  </h1>
                  {/* Badge de tipo de cuenta */}
                  {!subscriptionLoading && (
                    isPremium ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-900 shadow-sm">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Premium
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Básico
                      </span>
                    )
                  )}
                </div>
                <p className="text-neutral-600">
                  Gestiona tus consultas y recetas médicas
                </p>
              </div>
              
            </div>
          </div>
        </header>

        {/* Add banner here */}
        <DashboardBanner />

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="glass-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Icon name="chat-bubble-left-right" size="md" className="text-primary-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-neutral-900">{consultations.length}</p>
                  <p className="text-sm text-neutral-600">Consultas totales</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
                  <Icon name="document-text" size="md" className="text-accent-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-neutral-900">{prescriptions.length}</p>
                  <p className="text-sm text-neutral-600">Recetas emitidas</p>
                </div>
              </div>
            </div>

            {/* Tarjeta de tipo de cuenta */}
            <div className={`glass-card p-6 ${isPremium ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200' : ''}`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isPremium ? 'bg-gradient-to-br from-amber-400 to-yellow-500' : 'bg-neutral-100'}`}>
                  {isPremium ? (
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ) : (
                    <Icon name="user" size="md" className="text-neutral-500" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-2xl font-bold ${isPremium ? 'text-amber-700' : 'text-neutral-900'}`}>
                    {isPremium ? 'Premium' : 'Básico'}
                  </p>
                  <p className="text-sm text-neutral-600">Tipo de cuenta</p>
                </div>
              </div>
            </div>

          </div>

          {/* Tabs */}
          <div className="glass-card">
            <div className="border-b border-neutral-200">
              <nav className="flex space-x-8 px-6">
                {['consultations', 'prescriptions'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab === 'consultations' && 'Consultas'}
                    {tab === 'prescriptions' && 'Recetas'}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="border border-gray-200 rounded-lg p-4 animate-pulse">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* Consultations Tab */}
                  {activeTab === 'consultations' && (
                    <div className="space-y-4">
                      {consultations.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">No tienes consultas</h3>
                          <p className="text-gray-600 mb-4">Comienza tu primera consulta médica</p>
                          <button
                            onClick={() => navigate('/doctor')}
                            className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Consultar ahora
                          </button>
                        </div>
                      ) : (
                        consultations.map((consult) => (
                          <div key={consult.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-gray-900">
                                    {consult.doctors?.full_name ? `Dr. ${consult.doctors.full_name}` : 'Doctor IA'}
                                  </h3>
                                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[consult.status] || 'bg-gray-100 text-gray-800'}`}>
                                    {consult.status}
                                  </span>
                                </div>
                                <p className="text-sm text-blue-600 mb-1">{consult.doctors?.specialty || 'Consulta IA'}</p>
                                <p className="text-sm text-gray-600">
                                  {new Date(consult.created_at).toLocaleDateString('es-MX', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                              <button
                                onClick={() => navigate(`/consultations/${consult.id}`)}
                                className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                Ver detalles
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Prescriptions Tab */}
                  {activeTab === 'prescriptions' && (
                    <div className="space-y-4">
                      {prescriptions.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">No tienes recetas</h3>
                          <p className="text-gray-600">Las recetas de tus consultas aparecerán aquí</p>
                        </div>
                      ) : (
                        prescriptions.map((rx) => (
                          <div key={rx.id} className="border border-gray-200 rounded-lg p-4 hover:border-teal-300 transition-colors">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-gray-900">Receta médica</h3>
                                  <span className="px-2 py-0.5 bg-teal-100 text-teal-800 rounded-full text-xs font-medium">
                                    {rx.status || 'Activa'}
                                  </span>
                                </div>
                                <p className="text-sm text-teal-600 mb-1">
                                  Dr. {rx.doctors?.full_name}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Emitida: {new Date(rx.created_at).toLocaleDateString('es-MX')}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500 mb-2">Código QR</p>
                                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                                  <svg className="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zm-2 12h8v-8H3v8zm2-6h4v4H5v-4zm8-10v8h8V3h-8zm6 6h-4V5h4v4zm-6 4h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm0 4h2v2h-2v-2zm2-2h2v2h-2v-2z"/>
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="border-t border-gray-200 pt-3 mt-3">
                              <p className="text-sm font-medium text-gray-900 mb-2">Medicamentos:</p>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {rx.medications?.map((med, idx) => (
                                  <li key={idx}>- {med.name} - {med.dosage}</li>
                                )) || <li>No especificado</li>}
                              </ul>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                </>
              )}
            </div>
          </div>
        </main>
    </div>
  );
}
