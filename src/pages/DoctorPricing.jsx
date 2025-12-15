import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const PLANS = [
  {
    id: 'basic',
    name: 'Básico',
    description: 'Ideal para empezar a recibir pacientes',
    price: { monthly: 499, annual: 399 },
    popular: false,
    features: [
      'Perfil en directorio de doctores',
      'Hasta 20 referencias de pacientes/mes',
      'Verificación de cédula profesional',
      'Soporte por email',
      'Estadísticas básicas'
    ],
    cta: 'Comenzar'
  },
  {
    id: 'professional',
    name: 'Profesional',
    description: 'Para doctores que buscan crecer',
    price: { monthly: 999, annual: 799 },
    popular: true,
    features: [
      'Todo lo del plan Básico',
      'Referencias ilimitadas de pacientes',
      'Posición destacada en búsquedas',
      'Badge de "Doctor Verificado"',
      'Agenda integrada con recordatorios',
      'Soporte prioritario 24/7',
      'Estadísticas avanzadas',
      'Perfil con fotos y video'
    ],
    cta: 'Elegir Profesional'
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Máxima visibilidad y herramientas',
    price: { monthly: 1999, annual: 1599 },
    popular: false,
    features: [
      'Todo lo del plan Profesional',
      'Aparece primero en recomendaciones IA',
      'Publicidad en la plataforma',
      'Consultas de telemedicina integradas',
      'CRM de pacientes',
      'Facturación automática',
      'API para integración',
      'Account manager dedicado'
    ],
    cta: 'Elegir Premium'
  }
];

const TESTIMONIALS = [
  { name: 'Dr. Carlos Mendoza', specialty: 'Dermatología', quote: 'En mi primer mes recibí 15 pacientes nuevos. La inversión se paga sola.', rating: 5 },
  { name: 'Dra. María González', specialty: 'Pediatría', quote: 'La verificación de cédula me da credibilidad. Los pacientes confían más.', rating: 5 },
  { name: 'Dr. Roberto Sánchez', specialty: 'Cardiología', quote: 'El sistema de IA refiere pacientes que realmente necesitan mi especialidad.', rating: 5 }
];

const FAQS = [
  { question: '¿Cómo funciona el sistema de referencias?', answer: 'Nuestro chatbot de IA analiza los síntomas de los pacientes y los refiere automáticamente a doctores verificados según su especialidad.' },
  { question: '¿Qué necesito para registrarme?', answer: 'Solo necesitas tu cédula profesional y completar tu perfil. Verificamos tu cédula con la SEP en menos de 24 horas.' },
  { question: '¿Puedo cancelar en cualquier momento?', answer: 'Sí, no hay contratos de permanencia. Puedes cancelar tu suscripción cuando quieras.' },
  { question: '¿Cómo recibo los pagos de los pacientes?', answer: 'Tú manejas directamente los pagos con tus pacientes. No tomamos comisión de tus consultas.' }
];

export default function DoctorPricing() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loading, setLoading] = useState(null);
  const [showCanceledMessage, setShowCanceledMessage] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(false);

  // Check if user already has subscription
  useEffect(() => {
    if (user) {
      checkSubscriptionStatus();
    }
  }, [user]);

  const checkSubscriptionStatus = async () => {
    setCheckingSubscription(true);
    try {
      const response = await fetch(`${API_URL}/api/subscription/status?userId=${user.id}`);
      const data = await response.json();
      setHasSubscription(data.hasSubscription);
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setCheckingSubscription(false);
    }
  };

  // Handle canceled checkout
  useEffect(() => {
    if (searchParams.get('canceled') === 'true') {
      setShowCanceledMessage(true);
      setTimeout(() => {
        setSearchParams({});
      }, 100);
    }
  }, [searchParams, setSearchParams]);

  // Auto-checkout after login if plan was selected
  useEffect(() => {
    const selectedPlan = location.state?.selectedPlan;
    if (user && selectedPlan && !hasSubscription) {
      // Clear the state to prevent re-triggering
      window.history.replaceState({}, document.title);
      handleSelectPlan(selectedPlan);
    }
  }, [user, location.state, hasSubscription]);

  const handleSelectPlan = async (planId) => {
    // Require login before checkout
    if (!user) {
      navigate('/login', { state: { redirectTo: '/pricing', selectedPlan: planId } });
      return;
    }

    // Block if already has subscription
    if (hasSubscription) {
      navigate('/my-subscription');
      return;
    }

    setLoading(planId);
    
    try {
      const response = await fetch(`${API_URL}/api/checkout/doctor-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          interval: billingCycle === 'annual' ? 'annual' : 'monthly',
          email: user.email,
          userId: user.id
        })
      });
      
      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Error al crear sesión de pago');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Error al conectar con el servidor de pagos');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-medical">
      {/* Already Subscribed Banner */}
      {hasSubscription && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 shadow-lg flex items-center gap-3">
            <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm text-green-800">
              Ya tienes una suscripción activa.{' '}
              <Link to="/dashboard" className="font-semibold underline">
                Ir al dashboard
              </Link>
            </p>
          </div>
        </div>
      )}

      {/* Canceled Message Banner */}
      {showCanceledMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-2">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 shadow-lg flex items-center gap-3">
            <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm text-amber-800">
              Pago cancelado. Puedes intentarlo de nuevo cuando quieras.
            </p>
            <button 
              onClick={() => setShowCanceledMessage(false)}
              className="text-amber-500 hover:text-amber-700 ml-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background elements matching App.jsx */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-primary-200/30 via-accent-100/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] bg-gradient-to-tr from-accent-100/25 via-primary-100/15 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f10a_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e90a_1px,transparent_1px)] bg-[size:20px_20px]"></div>
        </div>
        
        <div className="relative max-w-container mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-primary-700 shadow-sm ring-1 ring-primary-200/50 mb-6">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-500"></span>
              </span>
              +500 doctores verificados
            </span>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 mb-6 leading-[1.1]">
              Recibe pacientes que{' '}
              <span className="relative inline-block">
                <span className="relative z-10 gradient-text">realmente necesitan</span>
                <span className="absolute bottom-1 left-0 w-full h-2 bg-gradient-to-r from-primary-200/50 to-accent-200/50 -rotate-1"></span>
              </span>
              {' '}tu especialidad
            </h1>
            
            <p className="text-base md:text-lg text-secondary-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              Nuestro chatbot de IA analiza síntomas y refiere pacientes directamente a tu consultorio. 
              <span className="block mt-2 text-neutral-800 font-semibold">Sin intermediarios · Sin comisiones por consulta</span>
            </p>

            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <div className="flex items-center gap-2 text-neutral-600">
                <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Verificación de cédula incluida</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-600">
                <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Sin comisión por consulta</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-600">
                <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Cancela cuando quieras</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-12 md:py-20 bg-gradient-to-b from-white via-primary-50/30 to-accent-50/20">
        <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
              ¿Cómo funciona?
            </h2>
            <p className="text-base md:text-lg text-secondary-600 max-w-2xl mx-auto leading-relaxed">
              Un sistema simple que conecta pacientes con el especialista correcto
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                ),
                title: 'Paciente describe síntomas',
                description: 'El paciente usa nuestro chatbot de IA para describir sus síntomas y recibir orientación médica inicial.'
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: 'IA identifica especialidad',
                description: 'Nuestro sistema analiza los síntomas y determina qué tipo de especialista necesita el paciente.'
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
                title: 'Te referimos al paciente',
                description: 'Si coincide con tu especialidad, el paciente recibe tu información y puede agendar contigo directamente.'
              }
            ].map((step, i) => (
              <div key={i} className="relative group">
                <div className="glass-card rounded-xl p-6 h-full border border-white/20 hover:shadow-card-hover hover:scale-105 transition-all duration-200">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-primary-600 mb-4 transition-transform group-hover:scale-110">
                    {step.icon}
                  </div>
                  <div className="absolute -top-2 -left-2 w-7 h-7 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-full flex items-center justify-center font-bold text-xs shadow-sm">
                    {i + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-secondary-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
              Planes para Doctores
            </h2>
            <p className="text-base md:text-lg text-secondary-600 max-w-2xl mx-auto leading-relaxed mb-8">
              Elige el plan que mejor se adapte a tu práctica médica
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center p-1 bg-neutral-100 rounded-lg">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  billingCycle === 'monthly' 
                    ? 'bg-white text-neutral-900 shadow-sm' 
                    : 'text-secondary-600 hover:text-neutral-900'
                }`}
              >
                Mensual
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  billingCycle === 'annual' 
                    ? 'bg-white text-neutral-900 shadow-sm' 
                    : 'text-secondary-600 hover:text-neutral-900'
                }`}
              >
                Anual <span className="text-accent-600 font-semibold">-20%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 lg:gap-6 max-w-5xl mx-auto">
            {PLANS.map((plan, index) => (
              <div
                key={plan.id}
                className={`relative rounded-xl p-5 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 ${
                  index === 0 
                    ? 'bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200' 
                    : index === 1 
                      ? 'bg-gradient-to-br from-primary-50 to-primary-100 border-2 border-primary-500' 
                      : 'bg-gradient-to-br from-violet-50 to-purple-100 border border-violet-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      Popular
                    </span>
                  </div>
                )}
                
                <div className={plan.popular ? 'pt-2' : ''}>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">{plan.name}</h3>
                  <p className="text-sm text-secondary-600 mb-4">{plan.description}</p>
                  
                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-neutral-900">
                        ${plan.price[billingCycle].toLocaleString()}
                      </span>
                      <span className="text-secondary-600 text-xs">MXN/mes</span>
                    </div>
                    {billingCycle === 'annual' && (
                      <div className="text-xs text-accent-600 mt-1">
                        Ahorras ${((plan.price.monthly - plan.price.annual) * 12).toLocaleString()} al año
                      </div>
                    )}
                  </div>

                  {hasSubscription && plan.id === 'basic' ? (
                    <Link
                      to="/my-subscription"
                      className="block w-full text-center py-2 rounded-lg font-semibold transition-colors text-sm bg-green-100 text-green-700 border border-green-200"
                    >
                      <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Plan actual
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleSelectPlan(plan.id)}
                      disabled={loading === plan.id || (hasSubscription && plan.id === 'basic')}
                      className={`block w-full text-center py-2 rounded-lg font-semibold transition-colors text-sm disabled:opacity-50 disabled:cursor-wait ${
                        plan.popular
                          ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-sm'
                          : 'border border-white/30 text-neutral-900 hover:bg-primary-50/50'
                      }`}
                    >
                      {loading === plan.id ? (
                        <>
                          <svg className="w-4 h-4 inline mr-1 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Procesando...
                        </>
                      ) : (
                        <>
                          {plan.cta}
                          <svg className="w-4 h-4 inline ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </>
                      )}
                    </button>
                  )}

                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2 text-xs text-secondary-600">
                        <svg className={`h-4 w-4 shrink-0 mt-0.5 ${plan.popular ? 'text-primary-500' : 'text-accent-500'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-secondary-600 mt-8">
            Acepta SPEI, OXXO, tarjeta. CFDI disponible.
          </p>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-20 bg-gradient-to-b from-white via-neutral-50/50 to-white">
        <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
              ¿Por qué unirte a doctor.mx?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ),
                title: 'Más Pacientes',
                description: 'Recibe pacientes pre-calificados que realmente necesitan tu especialidad',
                color: 'primary'
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: 'Credibilidad',
                description: 'Badge de verificación que genera confianza en los pacientes',
                color: 'accent'
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
                title: 'Ahorra Tiempo',
                description: 'Sin llamadas de filtrado. Los pacientes llegan informados',
                color: 'success'
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
                title: 'Sin Comisiones',
                description: 'Solo pagas tu suscripción. Tus consultas son 100% tuyas',
                color: 'warning'
              }
            ].map((benefit, i) => (
              <div key={i} className="text-center group">
                <div className={`w-12 h-12 bg-${benefit.color}-100 rounded-lg flex items-center justify-center mx-auto mb-4 text-${benefit.color}-600 transition-transform group-hover:scale-110`}>
                  {benefit.icon}
                </div>
                <h3 className="text-base font-semibold text-neutral-900 mb-2">{benefit.title}</h3>
                <p className="text-sm text-secondary-600 leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-primary-50/80 via-white to-accent-50/60">
        <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
              Lo que dicen nuestros doctores
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, i) => (
              <div key={i} className="glass-card rounded-xl p-6 border border-white/20 hover:shadow-card-hover transition-all">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-warning-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-secondary-600 mb-4 italic leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-lg">👨‍⚕️</span>
                  </div>
                  <div>
                    <div className="font-semibold text-neutral-900 text-sm">{testimonial.name}</div>
                    <div className="text-xs text-secondary-600">{testimonial.specialty}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
              Preguntas Frecuentes
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="glass-card rounded-xl p-5 border border-white/20">
                <h3 className="text-base font-semibold text-neutral-900 mb-2">{faq.question}</h3>
                <p className="text-sm text-secondary-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-primary-500 to-primary-600">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
            Comienza a recibir pacientes hoy
          </h2>
          <p className="text-base md:text-lg text-white/90 mb-8">
            Únete a la red de doctores verificados más grande de México
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-base font-semibold text-primary-600 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-105"
          >
            Registrarme Ahora
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <p className="mt-6 text-white/80 text-sm">
            ✓ Registro gratuito · ✓ Sin permanencia · ✓ Verificación en 24h
          </p>
        </div>
      </section>
    </div>
  );
}
