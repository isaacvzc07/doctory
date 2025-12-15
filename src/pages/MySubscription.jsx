import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubscription, getPlanName } from '../hooks/useSubscription';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function MySubscription() {
  const { user } = useAuth();
  const { subscription, hasSubscription, loading } = useSubscription();
  const [canceling, setCanceling] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!hasSubscription) {
    return (
      <div className="min-h-screen bg-neutral-50 py-12 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Sin suscripción activa</h1>
          <p className="text-neutral-500 mb-8">Elige un plan para comenzar a recibir pacientes</p>
          <Link
            to="/pricing"
            className="inline-block bg-neutral-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors"
          >
            Ver planes
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold text-neutral-900 mb-8">Mi suscripción</h1>

        {/* Current Plan Card */}
        <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-sm text-neutral-500 mb-1">Plan actual</p>
              <h2 className="text-xl font-semibold text-neutral-900">
                {getPlanName(subscription.plan)}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
              Activo
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-t border-neutral-100">
            <div>
              <p className="text-sm text-neutral-500 mb-1">Fecha de inicio</p>
              <p className="font-medium text-neutral-900">{formatDate(subscription.startDate)}</p>
            </div>
            <div>
              <p className="text-sm text-neutral-500 mb-1">Próxima renovación</p>
              <p className="font-medium text-neutral-900">{formatDate(subscription.endDate) || 'Automática'}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-xl border border-neutral-200 p-6">
          <h3 className="font-medium text-neutral-900 mb-4">Acciones</h3>
          
          <div className="space-y-3">
            <Link
              to="/pricing"
              className="flex items-center justify-between w-full p-4 rounded-lg border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Cambiar plan</p>
                  <p className="text-sm text-neutral-500">Actualiza a un plan superior</p>
                </div>
              </div>
              <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </Link>

            <Link
              to="/signup"
              className="flex items-center justify-between w-full p-4 rounded-lg border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-accent-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Completar perfil</p>
                  <p className="text-sm text-neutral-500">Verifica tu cédula profesional</p>
                </div>
              </div>
              <svg className="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Help */}
        <p className="text-center text-sm text-neutral-500 mt-8">
          ¿Necesitas ayuda?{' '}
          <a href="mailto:soporte@doctor.mx" className="text-primary-600 hover:underline">
            Contáctanos
          </a>
        </p>
      </div>
    </div>
  );
}
