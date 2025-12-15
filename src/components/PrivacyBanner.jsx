import { useState, useEffect } from 'react';
import Icon from './ui/Icon';

export default function PrivacyBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Check if user has already consented
    const hasConsented = localStorage.getItem('privacy-consent');
    if (!hasConsented) {
      // Delay showing banner to not interrupt initial page load
      const timer = setTimeout(() => {
        setIsVisible(true);
        setIsAnimating(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('privacy-consent', 'accepted');
    setIsAnimating(false);
    setTimeout(() => setIsVisible(false), 300);
  };

  const handleDecline = () => {
    localStorage.setItem('privacy-consent', 'declined');
    setIsAnimating(false);
    setTimeout(() => setIsVisible(false), 300);
  };

  if (!isVisible) return null;

  return (
    <div 
      className={`
        fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50 
        bg-white/95 backdrop-blur-sm border border-neutral-200 rounded-xl shadow-lg
        transition-all duration-300 ease-out
        ${isAnimating ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
      `}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
            <Icon name="shield-check" size="sm" className="text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-neutral-700 leading-relaxed">
              Usamos cookies para mejorar tu experiencia.{' '}
              <a href="/privacy" className="text-primary-600 hover:text-primary-700 underline">
                Más info
              </a>
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleDecline}
                className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                Rechazar
              </button>
              <button
                onClick={handleAccept}
                className="px-3 py-1.5 text-xs font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors shadow-sm"
              >
                Aceptar
              </button>
            </div>
          </div>
          <button
            onClick={handleDecline}
            className="flex-shrink-0 p-1 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Cerrar"
          >
            <Icon name="x-mark" size="xs" />
          </button>
        </div>
      </div>
    </div>
  );
}
