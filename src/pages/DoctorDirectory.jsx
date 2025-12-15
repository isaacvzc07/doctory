import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import GoogleMaps from '../components/GoogleMaps';
import DoctorImage from '../components/DoctorImage';

export default function DoctorDirectory() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map' | 'list'
  
  const [filters, setFilters] = useState({
    specialty: 'Todas las especialidades',
    search: '',
    location: '',
    priceRange: '',
    gender: '',
    availability: 'all'
  });

  const specialties = [
    'Todas las especialidades',
    'Medicina General', 'Cardiología', 'Dermatología', 'Ginecología', 
    'Pediatría', 'Psiquiatría', 'Nutrición', 'Psicología', 'Dentista',
    'Oftalmología', 'Traumatología', 'Urología'
  ];

  useEffect(() => {
    fetchDoctors();
  }, [filters]);

  async function fetchDoctors() {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      if (filters.specialty !== 'Todas las especialidades') params.append('specialty', filters.specialty);
      if (filters.search) params.append('search', filters.search);
      if (filters.location) params.append('location', filters.location);
      if (filters.priceRange) params.append('priceRange', filters.priceRange);
      
      // Mock switch for local dev vs prod
      const endpoint = '/api/doctors?' + params.toString();
      const response = await fetch(endpoint);
      const data = await response.json();
      
      if (data.doctors) {
        setDoctors(data.doctors);
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setError('No pudimos cargar la lista de doctores.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Top Search Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Search Inputs */}
            <div className="flex-1 flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Icon name="magnifying-glass" className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="¿Qué especialista buscas?"
                  className="w-full pl-10 pr-4 py-2.5 border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
              <div className="relative md:w-1/3">
                <Icon name="map-pin" className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Ciudad o CP"
                  className="w-full pl-10 pr-4 py-2.5 border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
                  value={filters.location}
                  onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <select
                className="px-4 py-2.5 border-neutral-200 rounded-xl bg-white text-sm font-medium text-neutral-700 focus:ring-2 focus:ring-primary-500 cursor-pointer hover:bg-neutral-50 transition-colors"
                value={filters.specialty}
                onChange={(e) => setFilters(prev => ({ ...prev, specialty: e.target.value }))}
              >
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              
              <div className="h-8 w-px bg-neutral-200 mx-1 hidden md:block"></div>
              
              <div className="flex bg-neutral-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary-600' : 'text-neutral-500 hover:text-neutral-700'}`}
                >
                  <Icon name="squares-2x2" size="sm" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary-600' : 'text-neutral-500 hover:text-neutral-700'}`}
                >
                  <Icon name="list-bullet" size="sm" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`p-2 rounded-md transition-all ${viewMode === 'map' ? 'bg-white shadow-sm text-primary-600' : 'text-neutral-500 hover:text-neutral-700'}`}
                >
                  <Icon name="map" size="sm" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoadingSpinner size="sm" />
            <p className="mt-4 text-neutral-500 font-medium">Buscando a los mejores especialistas...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <Icon name="exclamation-triangle" className="text-red-500" size="sm" />
            </div>
            <h3 className="text-lg font-bold text-neutral-900">Algo salió mal</h3>
            <p className="text-neutral-600 mb-6">{error}</p>
            <Button variant="outline" onClick={fetchDoctors}>Reintentar</Button>
          </div>
        ) : (
          <div className="flex gap-6">
            {/* Results Grid */}
            <div className={`flex-1 ${viewMode === 'map' ? 'hidden md:block md:w-1/2 lg:w-2/3' : 'w-full'}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-neutral-900">
                  {doctors.length} resultados encontrados
                </h2>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Icon name="check-badge" className="text-accent-500" />
                  <span>Todos verificados por COFEPRIS</span>
                </div>
              </div>

              {doctors.length === 0 ? (
                <EmptyState 
                  title="No encontramos doctores" 
                  description="Intenta ajustar tus filtros de búsqueda."
                  icon="user-group"
                />
              ) : (
                <div className={`grid gap-6 ${
                  viewMode === 'list' 
                    ? 'grid-cols-1' 
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                }`}>
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.user_id} doctor={doctor} viewMode={viewMode} />
                  ))}
                </div>
              )}
            </div>

            {/* Map View (Sidebar) */}
            {(viewMode === 'map') && (
              <div className="hidden md:block md:w-1/2 lg:w-1/3 relative">
                <div className="sticky top-24 h-[calc(100vh-120px)] rounded-2xl overflow-hidden border border-gray-200 shadow-lg">
                  <GoogleMaps 
                    doctors={doctors}
                    center={{ lat: 19.4326, lng: -99.1332 }}
                    zoom={11}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function DoctorCard({ doctor, viewMode }) {
  const navigate = useNavigate();
  const avatarUrl = doctor.profiles?.avatar_url || doctor.avatar_url;
  const displayName = doctor.full_name || doctor.users?.name || 'Doctor';
  const specialties = doctor.specialties || [];
  const price = doctor.consultation_fees?.base_fee || '---';
  const rating = doctor.rating_avg || 5.0;
  const reviews = doctor.total_reviews || 0;

  if (viewMode === 'list') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all cursor-pointer flex gap-4 items-start group"
        onClick={() => navigate(`/doctors/${doctor.user_id}`)}
      >
        <div className="w-24 h-24 flex-shrink-0 relative">
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover rounded-lg" />
          ) : (
            <DoctorImage doctorName={displayName} doctorLocation={doctor.location} size="sm" className="rounded-lg" />
          )}
          {doctor.license_status === 'verified' && (
            <div className="absolute -bottom-2 -right-2 bg-white p-1 rounded-full shadow-sm">
              <Icon name="check-badge" className="text-blue-500 w-5 h-5" />
            </div>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">{displayName}</h3>
              <p className="text-sm text-blue-600 font-medium mb-1">{specialties.join(', ')}</p>
              <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                <Icon name="map-pin" size="xs" />
                {doctor.location?.city || 'Ciudad de México'}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-lg text-gray-900">${price}</div>
              <div className="text-xs text-gray-500">Consulta</div>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
            <div className="flex items-center gap-1">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Icon key={i} name="star" size="xs" className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-200"} />
                ))}
              </div>
              <span className="text-sm font-bold text-gray-700">{rating}</span>
              <span className="text-xs text-gray-400">({reviews} reseñas)</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="success" size="sm" className="hidden sm:flex">
                <Icon name="video-camera" size="xs" className="mr-1" /> Online
              </Badge>
              <Button size="sm" variant="outline" className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
                Ver Perfil
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all cursor-pointer overflow-hidden group flex flex-col h-full"
      onClick={() => navigate(`/doctors/${doctor.user_id}`)}
    >
      {/* Header / Image */}
      <div className="relative h-48 bg-gradient-to-b from-gray-50 to-white p-4 flex justify-center items-end">
        <div className="absolute top-3 right-3 z-10">
          <button className="p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white text-gray-400 hover:text-red-500 transition-colors shadow-sm">
            <Icon name="heart" size="sm" />
          </button>
        </div>
        
        <div className="relative w-32 h-32 rounded-full p-1 bg-white shadow-lg ring-1 ring-gray-100">
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover rounded-full" />
          ) : (
            <DoctorImage doctorName={displayName} doctorLocation={doctor.location} size="md" />
          )}
          <div className="absolute bottom-1 right-1 bg-green-500 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center shadow-sm" title="Verificado">
            <Icon name="check" className="text-white w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 pt-2 flex-1 flex flex-col">
        <div className="text-center mb-4">
          <h3 className="font-bold text-gray-900 text-lg mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {displayName}
          </h3>
          <p className="text-blue-600 text-sm font-medium mb-2">{specialties[0] || 'General'}</p>
          
          <div className="flex justify-center items-center gap-2 text-sm text-gray-500">
            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
              <Icon name="star" className="text-yellow-400 w-4 h-4" />
              <span className="font-bold text-gray-900">{rating}</span>
              <span className="text-xs">({reviews})</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 mb-4 flex-1">
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <Icon name="map-pin" className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" />
            <span className="line-clamp-1">{doctor.clinic_address || doctor.location?.city || 'Consultorio Privado'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Icon name="calendar-days" className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-green-600 font-medium">Disponible Hoy</span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 pt-4 mt-auto">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-500 font-medium uppercase">Consulta</span>
            <span className="text-lg font-bold text-gray-900">${price}</span>
          </div>
          <Button className="w-full justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
            Agendar Cita
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
