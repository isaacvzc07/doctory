import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from '../lib/toast';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Icon from './ui/Icon';

export default function EnhancedDoctorPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [doctorData, setDoctorData] = useState(null);
  const [stats, setStats] = useState({
    total_consultations: 0,
    pending_consultations: 0,
    total_earnings: 0,
    avg_rating: 0
  });

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'profile', label: 'Mi Perfil', icon: 'user' },
    { id: 'availability', label: 'Disponibilidad', icon: 'calendar' },
    { id: 'settings', label: 'Configuración', icon: 'cog-6-tooth' }
  ];

  useEffect(() => {
    if (user?.id) {
      loadDoctorData();
    }
  }, [user?.id]);

  const loadDoctorData = async () => {
    try {
      setLoading(true);
      
      // Load doctor profile from database
      const { data: doctor, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading doctor:', error);
      }

      if (doctor) {
        setDoctorData(doctor);
      } else {
        // No doctor profile yet - show setup prompt
        setDoctorData(null);
      }

    } catch (error) {
      console.error('Error loading doctor data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-24 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  // No doctor profile - show setup prompt
  if (!doctorData) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="user-plus" size="md" className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Completa tu perfil de doctor
          </h2>
          <p className="text-gray-600 mb-6">
            Para empezar a recibir pacientes, necesitas completar tu perfil profesional.
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Completar perfil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Icon name="user" size="lg" className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {user?.user_metadata?.name || user?.email}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  doctorData.verification_status === 'verified' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {doctorData.verification_status === 'verified' ? '✓ Verificado' : 'Pendiente verificación'}
                </span>
                {doctorData.specialties?.length > 0 && (
                  <span className="text-sm text-gray-600">
                    {doctorData.specialties.join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon name={tab.icon} size="sm" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Stats Cards */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="text-sm text-blue-600 font-medium">Consultas</div>
                  <div className="text-2xl font-bold text-blue-900">{stats.total_consultations}</div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="text-sm text-yellow-600 font-medium">Pendientes</div>
                  <div className="text-2xl font-bold text-yellow-900">{stats.pending_consultations}</div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="text-sm text-green-600 font-medium">Ganancias</div>
                  <div className="text-2xl font-bold text-green-900">${stats.total_earnings.toLocaleString()}</div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                  <div className="text-sm text-purple-600 font-medium">Rating</div>
                  <div className="text-2xl font-bold text-purple-900">{stats.avg_rating || '-'} ⭐</div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Información del perfil</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Cédula:</span>
                    <span className="ml-2 font-medium">{doctorData.cedula || 'No registrada'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Plan:</span>
                    <span className="ml-2 font-medium">{doctorData.subscription_plan || 'Sin plan'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Estado de suscripción:</span>
                    <span className="ml-2 font-medium">{doctorData.subscription_status || 'Pendiente'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Verificación:</span>
                    <span className="ml-2 font-medium">{doctorData.license_status || 'Pendiente'}</span>
                  </div>
                </div>
              </div>

              {/* Empty state for new doctors */}
              <div className="text-center py-8 bg-blue-50 rounded-xl">
                <Icon name="sparkles" size="lg" className="text-blue-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">¡Bienvenido a Doctor.mx!</h3>
                <p className="text-gray-600 text-sm max-w-md mx-auto">
                  Tu perfil está configurado. Pronto empezarás a recibir consultas de pacientes 
                  que necesiten tu especialidad.
                </p>
              </div>
            </motion.div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Datos profesionales</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Especialidades</label>
                    <div className="flex flex-wrap gap-2">
                      {doctorData.specialties?.map((spec, i) => (
                        <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {spec}
                        </span>
                      )) || <span className="text-gray-400">Sin especialidades</span>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Cédula profesional</label>
                    <p className="font-medium">{doctorData.cedula || 'No registrada'}</p>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Institución</label>
                    <p className="font-medium">{doctorData.verification_data?.institution || 'No registrada'}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Availability Tab */}
          {activeTab === 'availability' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <Icon name="calendar" size="lg" className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Configurar disponibilidad</h3>
              <p className="text-gray-600 mb-4">
                Próximamente podrás configurar tus horarios de atención.
              </p>
            </motion.div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <Icon name="cog-6-tooth" size="lg" className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Configuración</h3>
              <p className="text-gray-600 mb-4">
                Próximamente: tarifas, notificaciones y preferencias.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

