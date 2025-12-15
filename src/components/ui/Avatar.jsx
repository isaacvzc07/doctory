import React, { forwardRef, useState } from 'react';

/**
 * Premium Avatar Component - Doctoralia quality
 * Features:
 * - Online status indicator
 * - Fallback initials
 * - Multiple sizes
 * - Ring/border variants
 * - Group stacking
 */
const Avatar = forwardRef(({
  src,
  alt = '',
  name,
  size = 'md',
  status, // 'online' | 'offline' | 'busy' | 'away'
  ring = false,
  ringColor = 'white',
  className = '',
  ...props
}, ref) => {
  const [imageError, setImageError] = useState(false);
  
  // Size variants
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
    '3xl': 'w-24 h-24 text-3xl',
  };
  
  // Status indicator sizes
  const statusSizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
    '2xl': 'w-5 h-5',
    '3xl': 'w-6 h-6',
  };
  
  // Status colors
  const statusColors = {
    online: 'bg-success-500',
    offline: 'bg-neutral-400',
    busy: 'bg-error-500',
    away: 'bg-warning-500',
  };
  
  // Ring colors
  const ringColors = {
    white: 'ring-white',
    primary: 'ring-primary-500',
    neutral: 'ring-neutral-200',
  };
  
  // Get initials from name
  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };
  
  // Generate background color from name
  const getBackgroundColor = (name) => {
    if (!name) return 'bg-neutral-200';
    
    const colors = [
      'bg-primary-500',
      'bg-accent-500',
      'bg-success-500',
      'bg-warning-500',
      'bg-error-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };
  
  const sizeClasses = sizes[size] || sizes.md;
  const statusSizeClasses = statusSizes[size] || statusSizes.md;
  const ringClasses = ring ? `ring-2 ${ringColors[ringColor] || ringColors.white}` : '';
  
  const showFallback = !src || imageError;
  
  return (
    <div 
      ref={ref}
      className={`relative inline-flex ${className}`}
      {...props}
    >
      {/* Avatar Image or Fallback */}
      {showFallback ? (
        <div 
          className={`
            ${sizeClasses} ${ringClasses}
            rounded-full flex items-center justify-center
            font-medium text-white
            ${getBackgroundColor(name)}
          `.trim().replace(/\s+/g, ' ')}
          aria-label={alt || name}
        >
          {getInitials(name)}
        </div>
      ) : (
        <img
          src={src}
          alt={alt || name}
          onError={() => setImageError(true)}
          className={`
            ${sizeClasses} ${ringClasses}
            rounded-full object-cover
          `.trim().replace(/\s+/g, ' ')}
        />
      )}
      
      {/* Status Indicator */}
      {status && (
        <span 
          className={`
            absolute bottom-0 right-0
            ${statusSizeClasses}
            ${statusColors[status] || statusColors.offline}
            rounded-full ring-2 ring-white
          `.trim().replace(/\s+/g, ' ')}
          aria-label={`Estado: ${status}`}
        />
      )}
    </div>
  );
});

Avatar.displayName = 'Avatar';

/**
 * Avatar Group - Stack multiple avatars
 */
export const AvatarGroup = ({
  children,
  max = 4,
  size = 'md',
  className = '',
}) => {
  const avatars = React.Children.toArray(children);
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;
  
  // Overlap spacing based on size
  const overlaps = {
    xs: '-space-x-2',
    sm: '-space-x-2',
    md: '-space-x-3',
    lg: '-space-x-4',
    xl: '-space-x-5',
    '2xl': '-space-x-6',
    '3xl': '-space-x-8',
  };
  
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
    '3xl': 'w-24 h-24 text-3xl',
  };
  
  return (
    <div className={`flex items-center ${overlaps[size]} ${className}`}>
      {visibleAvatars.map((avatar, index) => (
        <div key={index} className="relative" style={{ zIndex: visibleAvatars.length - index }}>
          {React.cloneElement(avatar, { 
            size, 
            ring: true,
            ringColor: 'white',
          })}
        </div>
      ))}
      
      {remainingCount > 0 && (
        <div 
          className={`
            ${sizes[size]}
            rounded-full bg-neutral-200 text-neutral-600
            flex items-center justify-center
            font-medium ring-2 ring-white
          `.trim().replace(/\s+/g, ' ')}
          style={{ zIndex: 0 }}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
};

export default Avatar;
