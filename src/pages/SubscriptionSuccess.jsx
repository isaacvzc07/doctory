import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function SubscriptionSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [subscription, setSubscription] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setStatus('error');
      setError('No se encontró la sesión de pago');
      return;
    }

    verifySession(sessionId);
  }, [searchParams]);

  // Auto-redirect to dashboard after successful verification
  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  const verifySession = async (sessionId) => {
    try {
      const response = await fetch(`${API_URL}/api/checkout/verify-session/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setStatus('success');
        setSubscription(data.subscription);
      } else {
        setStatus('error');
        setError(data.error || 'Error al verificar el pago');
      }
    } catch (err) {
      console.error('Error verifying session:', err);
      setStatus('error');
      setError('Error de conexión al verificar el pago');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-medical flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-secondary-600">Verificando tu pago...</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-medical flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Error en el pago</h1>
          <p className="text-secondary-600 mb-6">{error}</p>
          <Link
            to="/pricing"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Volver a intentar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center">
        {/* Success Icon */}
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Pago exitoso</h1>
        <p className="text-neutral-500 mb-8">Redirigiendo al dashboard...</p>

        {subscription && (
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
            Plan {subscription.plan === 'basic' ? 'Básico' : subscription.plan}
          </div>
        )}

        <div className="space-y-3">
          <Link
            to="/dashboard"
            className="block w-full bg-neutral-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors"
          >
            Ir al dashboard
          </Link>
        </div>

        <p className="text-xs text-neutral-400 mt-8">
          Recibirás un correo de confirmación
        </p>
      </div>
    </div>
  );
}
