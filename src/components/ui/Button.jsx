import React, { forwardRef } from 'react';
import Icon from './Icon';

/**
 * Premium Button Component - Shopify/Doctoralia quality
 * Features:
 * - Gradient overlays for depth
 * - Press animation (scale 0.98)
 * - Shadow transitions on hover
 * - Loading spinner with smooth transition
 * - Icon animations on hover
 */
const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  ...props
}, ref) => {
  // Base classes with premium transitions
  const baseClasses = `
    inline-flex items-center justify-center gap-2 
    whitespace-nowrap font-medium rounded-xl
    transition-all duration-150 ease-out
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    select-none
  `.trim().replace(/\s+/g, ' ');
  
  // Premium variant styles - Doctoralia-inspired clean design
  const variants = {
    primary: `
      bg-primary-500 hover:bg-primary-600
      text-white font-medium
      shadow-sm hover:shadow-md
      active:bg-primary-700 active:scale-[0.98]
      focus-visible:ring-primary-500
    `.trim().replace(/\s+/g, ' '),
    secondary: `
      bg-white border border-neutral-200
      text-neutral-700 font-medium
      shadow-sm hover:shadow-md
      hover:bg-neutral-50 hover:border-neutral-300 hover:text-neutral-900
      active:bg-neutral-100 active:scale-[0.98]
      focus-visible:ring-neutral-400
    `.trim().replace(/\s+/g, ' '),
    success: `
      bg-success-500 hover:bg-success-600
      text-white font-medium
      shadow-sm hover:shadow-md
      active:bg-success-700 active:scale-[0.98]
      focus-visible:ring-success-500
    `.trim().replace(/\s+/g, ' '),
    warning: `
      bg-warning-500 hover:bg-warning-600
      text-white font-medium
      shadow-sm hover:shadow-md
      active:bg-warning-700 active:scale-[0.98]
      focus-visible:ring-warning-500
    `.trim().replace(/\s+/g, ' '),
    error: `
      bg-error-500 hover:bg-error-600
      text-white font-medium
      shadow-sm hover:shadow-md
      active:bg-error-700 active:scale-[0.98]
      focus-visible:ring-error-500
    `.trim().replace(/\s+/g, ' '),
    outline: `
      border-2 border-primary-500 bg-transparent
      text-primary-600 font-medium
      hover:bg-primary-50 hover:border-primary-600
      active:bg-primary-100 active:scale-[0.98]
      focus-visible:ring-primary-500
    `.trim().replace(/\s+/g, ' '),
    ghost: `
      bg-transparent text-neutral-600
      hover:bg-neutral-100 hover:text-neutral-900
      active:bg-neutral-200 active:scale-[0.98]
      focus-visible:ring-neutral-400
    `.trim().replace(/\s+/g, ' '),
    link: `
      bg-transparent text-primary-600 px-0
      hover:text-primary-700 hover:underline
      underline-offset-4
      focus-visible:ring-primary-500
    `.trim().replace(/\s+/g, ' '),
    // Premium gradient button
    premium: `
      bg-gradient-to-r from-primary-500 to-teal-500
      text-white font-semibold
      shadow-md hover:shadow-lg
      hover:from-primary-600 hover:to-teal-600
      active:scale-[0.98]
      focus-visible:ring-primary-500
    `.trim().replace(/\s+/g, ' '),
    // Teal accent button
    teal: `
      bg-teal-500 hover:bg-teal-600
      text-white font-medium
      shadow-sm hover:shadow-md
      active:bg-teal-700 active:scale-[0.98]
      focus-visible:ring-teal-500
    `.trim().replace(/\s+/g, ' '),
    glass: `
      bg-white/80 backdrop-blur-xl
      border border-white/30
      text-neutral-900 font-medium
      shadow-sm hover:bg-white/90 hover:shadow-md
      active:scale-[0.98]
      focus-visible:ring-white/50
    `.trim().replace(/\s+/g, ' '),
  };
  
  // Size variants with proper touch targets (min 44px on mobile)
  // Doctoralia-style proportions: generous padding, comfortable height
  const sizes = {
    xs: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
    sm: 'h-9 px-4 text-sm gap-1.5 rounded-lg',
    md: 'h-11 px-5 text-sm gap-2 rounded-xl',
    lg: 'h-12 px-6 text-base gap-2.5 rounded-xl',
    xl: 'h-14 px-8 text-base gap-3 rounded-xl font-semibold',
  };
  
  const iconSizes = {
    xs: 'xs',
    sm: 'sm',
    md: 'sm',
    lg: 'md',
    xl: 'lg',
  };
  
  const variantClasses = variants[variant] || variants.primary;
  const sizeClasses = sizes[size] || sizes.md;
  const widthClasses = fullWidth ? 'w-full' : '';
  
  const iconSize = iconSizes[size] || 'sm';
  
  // Loading spinner component
  const LoadingSpinner = () => (
    <svg 
      className="animate-spin" 
      width={size === 'xs' || size === 'sm' ? 14 : 16} 
      height={size === 'xs' || size === 'sm' ? 14 : 16} 
      viewBox="0 0 24 24" 
      fill="none"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="3"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
  
  const renderIcon = () => {
    if (loading) {
      return <LoadingSpinner />;
    }
    
    if (icon) {
      return (
        <span className="transition-transform duration-150 group-hover:scale-110">
          <Icon name={icon} size={iconSize} />
        </span>
      );
    }
    
    return null;
  };
  
  const iconElement = renderIcon();
  
  return (
    <button
      ref={ref}
      className={`group ${baseClasses} ${variantClasses} ${sizeClasses} ${widthClasses} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {iconElement && iconPosition === 'left' && iconElement}
      
      {children && (
        <span className={loading ? 'opacity-0' : 'opacity-100 transition-opacity'}>
          {children}
        </span>
      )}
      
      {/* Centered loading text */}
      {loading && children && (
        <span className="absolute inset-0 flex items-center justify-center">
          <LoadingSpinner />
        </span>
      )}
      
      {iconElement && iconPosition === 'right' && iconElement}
    </button>
  );
});

Button.displayName = 'Button';

// Convenience components for common button variants
export const PrimaryButton = forwardRef((props, ref) => <Button ref={ref} variant="primary" {...props} />);
export const SecondaryButton = forwardRef((props, ref) => <Button ref={ref} variant="secondary" {...props} />);
export const SuccessButton = forwardRef((props, ref) => <Button ref={ref} variant="success" {...props} />);
export const WarningButton = forwardRef((props, ref) => <Button ref={ref} variant="warning" {...props} />);
export const ErrorButton = forwardRef((props, ref) => <Button ref={ref} variant="error" {...props} />);
export const OutlineButton = forwardRef((props, ref) => <Button ref={ref} variant="outline" {...props} />);
export const GhostButton = forwardRef((props, ref) => <Button ref={ref} variant="ghost" {...props} />);
export const LinkButton = forwardRef((props, ref) => <Button ref={ref} variant="link" {...props} />);
export const PremiumButton = forwardRef((props, ref) => <Button ref={ref} variant="premium" {...props} />);
export const TealButton = forwardRef((props, ref) => <Button ref={ref} variant="teal" {...props} />);
export const GlassButton = forwardRef((props, ref) => <Button ref={ref} variant="glass" {...props} />);

// Add display names
PrimaryButton.displayName = 'PrimaryButton';
SecondaryButton.displayName = 'SecondaryButton';
SuccessButton.displayName = 'SuccessButton';
WarningButton.displayName = 'WarningButton';
ErrorButton.displayName = 'ErrorButton';
OutlineButton.displayName = 'OutlineButton';
GhostButton.displayName = 'GhostButton';
LinkButton.displayName = 'LinkButton';
PremiumButton.displayName = 'PremiumButton';
TealButton.displayName = 'TealButton';
GlassButton.displayName = 'GlassButton';

export default Button;
