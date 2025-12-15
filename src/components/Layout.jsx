import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSubscription, getPlanName } from '../hooks/useSubscription';
import Icon from './ui/Icon';
import SkipLink from './ui/SkipLink';
import Announcer from './ui/Announcer';
import PrivacyBanner from './PrivacyBanner';
import PerformanceOptimizer from './PerformanceOptimizer';
import Breadcrumb from './ui/Breadcrumb';
import MobileOptimizer from './MobileOptimizer';
import FocusTrap from './ui/FocusTrap';
import VoiceAIAssistant from './VoiceAIAssistant';

/**
 * Premium Logo Component
 */
function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <div className={`
        flex items-center justify-center 
        ${compact ? 'w-8 h-8' : 'w-9 h-9'}
        bg-gradient-to-br from-primary-500 to-primary-600 
        rounded-xl shadow-sm
        group-hover:shadow-primary-glow group-hover:scale-105
        transition-all duration-200
      `}>
        <Icon name="heart" size="sm" color="white" />
      </div>
      <span className={`
        font-bold text-neutral-900 
        group-hover:text-primary-600 
        transition-colors duration-200
        ${compact ? 'text-base' : 'text-lg'}
      `}>
        Doctor.mx
      </span>
    </Link>
  );
}

function MobileMenu({ isOpen, onClose }) {
  const { user, logout, isLoggingOut } = useAuth();
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación móvil"
    >
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" onClick={onClose}></div>
      <FocusTrap active={isOpen}>
        <div className={`fixed right-0 top-0 h-full w-80 bg-white shadow-xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <Logo />
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-100 transition-colors" aria-label="Cerrar menú">
            <Icon name="x-mark" size="sm" color="gray" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          {user ? (
            <div className="space-y-4">
              <div className="text-center py-4 border-b border-neutral-200 mb-4">
                <span className="text-sm text-secondary-600">
                  Hola, {user.user_metadata?.full_name || user.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="block w-full text-center text-secondary-600 hover:text-primary-600 transition-colors py-2.5 border border-neutral-300 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
              >
                {isLoggingOut ? (
                  <div className="flex items-center justify-center">
                    <Icon name="clock" size="sm" className="animate-spin -ml-1 mr-3" />
                    Cerrando sesión...
                  </div>
                ) : (
                  'Cerrar Sesión'
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-3" role="group" aria-label="Acciones de sesión">
              <Link to="/login" className="block text-center text-secondary-600 hover:text-primary-600 transition-colors py-2.5 font-medium text-sm">
                Iniciar Sesión
              </Link>
              <Link to="/register" className="block text-center text-white bg-primary-500 hover:bg-primary-600 transition-colors py-2.5 rounded-lg font-medium text-sm">
                Registrarse
              </Link>
            </div>
          )}

          <div className="pt-4 border-t border-neutral-200 space-y-3" role="navigation" aria-label="Acciones principales">
            <Link
              to="/doctor"
              className="flex items-center justify-center w-full rounded-lg bg-primary-500 hover:bg-primary-600 px-6 py-3 text-base font-semibold text-white transition-colors shadow-sm"
            >
              <Icon name="chat-bubble-left-right" size="sm" className="mr-2" />
              Consultar ahora
            </Link>
            {user && (
              <>
                <Link
                  to="/vision"
                  className="flex items-center justify-center w-full rounded-lg bg-accent-500 hover:bg-accent-600 px-6 py-3 text-base font-semibold text-white transition-colors shadow-sm"
                >
                  <Icon name="camera" size="sm" className="mr-2" />
                  Análisis de Imágenes
                </Link>
                {user.role === 'doctor' && (
                  <Link
                    to="/doctor-panel"
                    className="flex items-center justify-center w-full rounded-lg bg-primary-600 hover:bg-primary-700 px-6 py-3 text-base font-semibold text-white transition-colors shadow-sm"
                  >
                    <Icon name="clipboard-document-list" size="sm" className="mr-2" />
                    Panel Doctor
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
        {/* Close panel container */}
        </div>
      </FocusTrap>
    </div>
  );
}

function ScrollIndicator() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-0.5 bg-neutral-200 z-50">
      <div
        className="h-full bg-primary-500 transition-all duration-150 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  );
}

export default function Layout({ children, variant = 'app' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, logout, isLoggingOut } = useAuth();
  const { subscription, hasSubscription, needsProfileCompletion } = useSubscription();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  // Track scroll for header blur effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      const trigger = document.querySelector('[data-previously-focused="true"]');
      if (trigger && typeof trigger.focus === 'function') {
        trigger.focus();
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-neutral-50 overflow-x-hidden">
      <SkipLink />
      <ScrollIndicator />

      {/* Premium Navigation - Blur on scroll */}
      <header 
        className={`
          sticky top-0 z-40 
          transition-all duration-300 ease-out
          ${isScrolled 
            ? 'bg-white/95 backdrop-blur-xl shadow-sm border-b border-neutral-200/50' 
            : 'bg-white border-b border-neutral-200'
          }
        `.trim().replace(/\s+/g, ' ')}
        role="banner"
        data-scrolled={isScrolled}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Logo />

            {/* Desktop Navigation - Icon only on md, full on xl */}
            <nav className="hidden md:flex items-center ml-8 flex-1 min-w-0 overflow-hidden" role="navigation" aria-label="Navegación principal">
              {variant === 'marketing' ? (
                <div className="flex items-center gap-1">
                  <Link to="/doctors" className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Doctores">
                    Doctores
                  </Link>
                  <Link to="/doctor" className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Consultar IA">
                    Consultar IA
                  </Link>
                  <Link to="/blog" className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Blog">
                    Blog
                  </Link>
                  <Link to="/faq" className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="FAQ">
                    FAQ
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  {/* Primary Navigation */}
                  <Link to="/doctors" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Doctores">
                    <Icon name="user-group" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                    <span className="hidden xl:inline">Doctores</span>
                  </Link>
                  <Link to="/doctor" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Consultar IA">
                    <Icon name="chat-bubble-left-right" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                    <span className="hidden xl:inline">Consultar IA</span>
                  </Link>

                  {user && (
                    <>
                      {/* Divider */}
                      <div className="h-5 w-px bg-neutral-200 mx-2"></div>

                      {/* Services Menu */}
                      <Link to="/vision" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Imágenes">
                        <Icon name="camera" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                        <span className="hidden xl:inline">Imágenes</span>
                      </Link>

                      {/* Divider */}
                      <div className="h-5 w-px bg-neutral-200 mx-2"></div>

                      {/* Pricing */}
                      <Link to="/pricing" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Planes">
                        <Icon name="credit-card" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                        <span className="hidden xl:inline">Planes</span>
                      </Link>

                      {/* Divider */}
                      <div className="h-5 w-px bg-neutral-200 mx-2"></div>

                      {/* Community Menu */}
                      <Link to="/community" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Comunidad">
                        <Icon name="users" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                        <span className="hidden xl:inline">Comunidad</span>
                      </Link>

                      {user.role === 'doctor' && (
                        <>
                          <div className="h-5 w-px bg-neutral-200 mx-2"></div>
                          <Link to="/doctor-panel" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group" title="Panel Doctor">
                            <Icon name="clipboard-document-list" size="sm" className="text-neutral-400 group-hover:text-primary-600" />
                            <span className="hidden xl:inline">Panel Doctor</span>
                          </Link>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </nav>

            {/* Right side - Auth */}
            <div className="hidden md:flex items-center space-x-3 flex-shrink-0">
              {user ? (
                <>
                  <Link to="/dashboard" className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors shadow-sm" title="Dashboard">
                    Dashboard
                  </Link>
                  <div className="hidden lg:flex items-center space-x-3 pl-3 border-l border-gray-200">
                    {/* User name */}
                    <span className="text-sm font-medium text-gray-900">
                      {user.user_metadata?.full_name || user.email?.split('@')[0]}
                    </span>
                    
                    {/* Subscription Badge */}
                    {hasSubscription && (
                      <Link
                        to="/my-subscription"
                        className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium hover:bg-green-100 transition-colors"
                        title="Ver mi suscripción"
                      >
                        {getPlanName(subscription?.plan)}
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      </Link>
                    )}
                    
                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Cerrar Sesión"
                    >
                      {isLoggingOut ? (
                        <div className="flex items-center">
                          <svg className="animate-spin h-4 w-4 text-current xl:mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span className="hidden xl:inline">Cerrando...</span>
                        </div>
                      ) : (
                        <>
                          <Icon name="arrow-right-on-rectangle" size="sm" className="xl:mr-2" />
                          <span className="hidden xl:inline">Cerrar Sesión</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link to="/pricing" className="flex items-center px-3 py-2 text-sm font-medium text-neutral-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200" title="Soy Doctor">
                    <Icon name="academic-cap" size="sm" className="xl:mr-2" />
                    <span className="hidden xl:inline">Soy Doctor</span>
                  </Link>
                  <Link to="/login" className="flex items-center px-3 py-2 text-sm font-medium text-neutral-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all duration-200" title="Iniciar Sesión">
                    <Icon name="arrow-right-on-rectangle" size="sm" className="xl:mr-2" />
                    <span className="hidden xl:inline">Iniciar Sesión</span>
                  </Link>
                  <Link to="/register" className="inline-flex items-center px-3 xl:px-4 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md" title="Registrarse">
                    <Icon name="user-plus" size="sm" className="xl:mr-2" />
                    <span className="hidden xl:inline">Registrarse</span>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-md text-neutral-400 hover:text-neutral-500 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
              aria-label="Abrir menú de navegación"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              data-previously-focused="true"
            >
              <Icon name="bars-3" size="sm" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Profile Completion Banner */}
      {needsProfileCompletion && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name="exclamation-triangle" size="sm" className="text-amber-600" />
                </div>
                <p className="text-sm text-amber-800">
                  <span className="font-medium">Completa tu perfil</span> para aparecer en el directorio de doctores
                </p>
              </div>
              <Link
                to="/signup"
                className="flex-shrink-0 bg-amber-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
              >
                Completar ahora
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main id="main-content" className="flex-1 bg-gray-50" role="main">
        {/* Breadcrumb Navigation - Only show on non-marketing pages */}
        {variant !== 'marketing' && (
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <Breadcrumb />
            </div>
          </div>
        )}
        
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-neutral-900 text-neutral-300" role="contentinfo">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Icon name="heart" size="sm" color="white" className="text-accent-500" />
                <span className="font-bold text-white">Doctor.mx</span>
              </div>
              <p className="text-sm text-neutral-400">
                Atención médica accesible desde WhatsApp para todos los mexicanos.
              </p>
              <div className="flex items-center gap-2 mt-4 text-xs text-neutral-500">
                <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                <span>Sistema operativo</span>
              </div>
            </div>

            {/* For Patients */}
            <div>
              <h3 className="font-semibold text-white mb-4">Para Pacientes</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/doctor" className="text-neutral-400 hover:text-white transition-colors">
                    Consultar IA
                  </Link>
                </li>
                <li>
                  <Link to="/doctors" className="text-neutral-400 hover:text-white transition-colors">
                    Directorio Médico
                  </Link>
                </li>
                <li>
                  <Link to="/vision" className="text-neutral-400 hover:text-white transition-colors">
                    Análisis de Imágenes
                  </Link>
                </li>
                <li>
                  <Link to="/community" className="text-neutral-400 hover:text-white transition-colors">
                    Comunidad
                  </Link>
                </li>
              </ul>
            </div>

            {/* For Doctors */}
            <div>
              <h3 className="font-semibold text-white mb-4">Para Doctores</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/pricing" className="text-neutral-400 hover:text-white transition-colors">
                    Únete al Equipo
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="text-neutral-400 hover:text-white transition-colors">
                    Registrarse
                  </Link>
                </li>
                <li>
                  <a href="mailto:doctors@doctor.mx" className="text-neutral-400 hover:text-white transition-colors">
                    Contactar
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal & More */}
            <div>
              <h3 className="font-semibold text-white mb-4">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/privacy" className="text-neutral-400 hover:text-white transition-colors">
                    Privacidad
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-neutral-400 hover:text-white transition-colors">
                    Términos
                  </Link>
                </li>
                <li>
                  <a href="mailto:support@doctor.mx" className="text-neutral-400 hover:text-white transition-colors">
                    Soporte
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-neutral-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-xs text-neutral-500">
                © 2025 Doctor.mx. Todos los derechos reservados.
              </p>
              <p className="text-xs text-neutral-500">
                Cumplimiento: NOM-004, NOM-024, LFPDPPP, CFDI 4.0
              </p>
            </div>
          </div>
        </div>
      </footer>
      
      {/* Privacy Banner */}
      <PrivacyBanner />
      
      {/* Global Voice AI Assistant */}
      <VoiceAIAssistant />
    </div>
  );
}
