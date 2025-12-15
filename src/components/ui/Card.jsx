import React, { forwardRef } from 'react';

/**
 * Premium Card Component - Doctoralia/Shopify quality
 * Features:
 * - Subtle border + shadow combination
 * - Hover lift effect with shadow expansion
 * - Optional colored left border for status
 * - Smooth transitions on all properties
 * - Interactive variant for clickable cards
 */
const Card = forwardRef(({
  children,
  variant = 'default',
  padding = 'md',
  hover = false,
  interactive = false,
  status = null, // 'success' | 'warning' | 'error' | 'info'
  className = '',
  onClick,
  ...props
}, ref) => {
  // Base classes with premium styling
  const baseClasses = 'bg-white rounded-xl transition-all duration-200';
  
  // Premium variant styles
  const variants = {
    default: 'border border-neutral-200/60 shadow-card',
    elevated: 'shadow-lg border-0',
    outlined: 'border-2 border-neutral-200 shadow-none',
    filled: 'bg-neutral-50 border border-neutral-100',
    glass: 'bg-white/80 backdrop-blur-xl border border-white/20 shadow-glass',
    interactive: `
      border border-neutral-200/60 shadow-card-interactive
      hover:shadow-card-hover hover:border-primary-200
      hover:-translate-y-0.5
      cursor-pointer
    `.trim().replace(/\s+/g, ' '),
    // Flat variant for nested cards
    flat: 'bg-neutral-50 border-0 shadow-none',
  };
  
  // Padding scale (8px grid)
  const paddings = {
    none: '',
    xs: 'p-2',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };
  
  // Status border colors (left border indicator)
  const statusColors = {
    success: 'border-l-4 border-l-success-500',
    warning: 'border-l-4 border-l-warning-500',
    error: 'border-l-4 border-l-error-500',
    info: 'border-l-4 border-l-primary-500',
  };
  
  // Determine variant - interactive prop overrides variant
  const effectiveVariant = interactive ? 'interactive' : variant;
  const variantClasses = variants[effectiveVariant] || variants.default;
  const paddingClasses = paddings[padding] || paddings.md;
  const statusClasses = status ? statusColors[status] : '';
  
  // Hover effect classes (only if hover prop is true and not already interactive)
  const hoverClasses = hover && !interactive 
    ? 'hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer' 
    : '';
  
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      ref={ref}
      className={`${baseClasses} ${variantClasses} ${paddingClasses} ${statusClasses} ${hoverClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </Component>
  );
});

Card.displayName = 'Card';

// Card sub-components with premium styling
const CardHeader = forwardRef(({ children, className = '', ...props }, ref) => (
  <div ref={ref} className={`mb-4 ${className}`} {...props}>
    {children}
  </div>
));
CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef(({ children, as: Component = 'h3', className = '', ...props }, ref) => (
  <Component 
    ref={ref} 
    className={`text-lg font-semibold text-neutral-900 ${className}`} 
    {...props}
  >
    {children}
  </Component>
));
CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef(({ children, className = '', ...props }, ref) => (
  <p ref={ref} className={`text-sm text-neutral-600 mt-1 ${className}`} {...props}>
    {children}
  </p>
));
CardDescription.displayName = 'CardDescription';

const CardContent = forwardRef(({ children, className = '', ...props }, ref) => (
  <div ref={ref} className={className} {...props}>
    {children}
  </div>
));
CardContent.displayName = 'CardContent';

const CardFooter = forwardRef(({ children, className = '', bordered = true, ...props }, ref) => (
  <div 
    ref={ref} 
    className={`mt-4 pt-4 ${bordered ? 'border-t border-neutral-200' : ''} ${className}`} 
    {...props}
  >
    {children}
  </div>
));
CardFooter.displayName = 'CardFooter';

// New: Card Image component for media
const CardImage = forwardRef(({ src, alt = '', className = '', aspectRatio = 'video', ...props }, ref) => {
  const aspectRatios = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    wide: 'aspect-[2/1]',
  };
  
  return (
    <div ref={ref} className={`-mx-6 -mt-6 mb-4 overflow-hidden rounded-t-xl ${className}`} {...props}>
      <img 
        src={src} 
        alt={alt} 
        className={`w-full object-cover ${aspectRatios[aspectRatio] || aspectRatios.video}`}
      />
    </div>
  );
});
CardImage.displayName = 'CardImage';

// New: Card Badge for status indicators
const CardBadge = forwardRef(({ children, variant = 'default', className = '', ...props }, ref) => {
  const badgeVariants = {
    default: 'bg-neutral-100 text-neutral-700',
    primary: 'bg-primary-100 text-primary-700',
    success: 'bg-success-100 text-success-700',
    warning: 'bg-warning-100 text-warning-700',
    error: 'bg-error-100 text-error-700',
  };
  
  return (
    <span 
      ref={ref}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeVariants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
});
CardBadge.displayName = 'CardBadge';

// Export sub-components
Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Content = CardContent;
Card.Footer = CardFooter;
Card.Image = CardImage;
Card.Badge = CardBadge;

export default Card;

