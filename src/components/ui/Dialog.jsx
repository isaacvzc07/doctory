import React, { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';
import Button from './Button';

/**
 * Premium Dialog/Modal Component - Shopify/Doctoralia quality
 * Features:
 * - Backdrop blur + dark overlay
 * - Scale + fade entrance animation
 * - Focus trap
 * - Close on escape
 * - Close on backdrop click (optional)
 * - Swipe to close on mobile (optional)
 */
const Dialog = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  footer,
  className = '',
}) => {
  const dialogRef = useRef(null);
  const previousActiveElement = useRef(null);
  
  // Size variants
  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]',
  };
  
  // Handle escape key
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape' && closeOnEscape) {
      onClose();
    }
  }, [closeOnEscape, onClose]);
  
  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && closeOnBackdrop) {
      onClose();
    }
  };
  
  // Focus trap
  useEffect(() => {
    if (!isOpen) return;
    
    // Store previously focused element
    previousActiveElement.current = document.activeElement;
    
    // Focus the dialog
    dialogRef.current?.focus();
    
    // Add escape listener
    document.addEventListener('keydown', handleKeyDown);
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      
      // Restore focus
      previousActiveElement.current?.focus();
    };
  }, [isOpen, handleKeyDown]);
  
  // Focus trap - keep focus within dialog
  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;
    
    const focusableElements = dialogRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };
    
    document.addEventListener('keydown', handleTabKey);
    return () => document.removeEventListener('keydown', handleTabKey);
  }, [isOpen]);
  
  if (!isOpen) return null;
  
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'dialog-title' : undefined}
      aria-describedby={description ? 'dialog-description' : undefined}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        aria-hidden="true"
      />
      
      {/* Dialog Panel */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`
          relative w-full ${sizes[size]}
          bg-white rounded-2xl shadow-2xl
          overflow-hidden
          animate-modal-enter
          focus:outline-none
          ${className}
        `.trim().replace(/\s+/g, ' ')}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between p-6 pb-0">
            <div>
              {title && (
                <h2 
                  id="dialog-title" 
                  className="text-xl font-semibold text-neutral-900"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p 
                  id="dialog-description" 
                  className="mt-1 text-sm text-neutral-500"
                >
                  {description}
                </p>
              )}
            </div>
            
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-2 -mr-2 -mt-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
                aria-label="Cerrar"
              >
                <Icon name="x" size="md" />
              </button>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(100vh-12rem)]">
          {children}
        </div>
        
        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-6 pt-0 border-t border-neutral-100 mt-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

/**
 * Confirmation Dialog - Pre-built dialog for confirmations
 */
export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Estás seguro?',
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'primary', // 'primary' | 'danger'
  loading = false,
}) => {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button 
            variant={variant === 'danger' ? 'error' : 'primary'} 
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </>
      }
    />
  );
};

/**
 * Alert Dialog - Pre-built dialog for alerts/notifications
 */
export const AlertDialog = ({
  isOpen,
  onClose,
  title,
  description,
  type = 'info', // 'info' | 'success' | 'warning' | 'error'
  buttonText = 'Entendido',
}) => {
  const icons = {
    info: { name: 'info', color: 'text-primary-500', bg: 'bg-primary-100' },
    success: { name: 'check-circle', color: 'text-success-500', bg: 'bg-success-100' },
    warning: { name: 'alert-triangle', color: 'text-warning-500', bg: 'bg-warning-100' },
    error: { name: 'x-circle', color: 'text-error-500', bg: 'bg-error-100' },
  };
  
  const iconConfig = icons[type] || icons.info;
  
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      showCloseButton={false}
    >
      <div className="text-center">
        <div className={`mx-auto w-12 h-12 rounded-full ${iconConfig.bg} flex items-center justify-center mb-4`}>
          <Icon name={iconConfig.name} size="lg" className={iconConfig.color} />
        </div>
        
        {title && (
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            {title}
          </h3>
        )}
        
        {description && (
          <p className="text-sm text-neutral-500 mb-6">
            {description}
          </p>
        )}
        
        <Button onClick={onClose} fullWidth>
          {buttonText}
        </Button>
      </div>
    </Dialog>
  );
};

export default Dialog;
