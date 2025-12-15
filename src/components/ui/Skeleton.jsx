import React from 'react';

/**
 * Premium Skeleton Component - Shopify quality
 * Features:
 * - Shimmer animation (left to right gradient sweep)
 * - Proper border radius matching actual content
 * - Multiple variants for common patterns
 */
const Skeleton = ({
  variant = 'text',
  width,
  height,
  shimmer = true,
  className = '',
  ...props
}) => {
  // Base classes with shimmer effect
  const baseClasses = shimmer 
    ? 'relative overflow-hidden bg-neutral-200 rounded before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent before:animate-shimmer before:-translate-x-full'
    : 'animate-pulse bg-neutral-200 rounded';
  
  const variants = {
    text: 'h-4 rounded',
    title: 'h-6 rounded',
    heading: 'h-8 rounded',
    avatar: 'rounded-full',
    'avatar-sm': 'w-8 h-8 rounded-full',
    'avatar-md': 'w-10 h-10 rounded-full',
    'avatar-lg': 'w-12 h-12 rounded-full',
    button: 'h-10 rounded-xl',
    card: 'h-32 rounded-xl',
    image: 'h-48 rounded-xl',
    thumbnail: 'h-24 rounded-lg',
    line: 'h-1 rounded-full',
    badge: 'h-6 w-16 rounded-full',
    input: 'h-11 rounded-xl',
  };
  
  const variantClasses = variants[variant] || variants.text;
  
  const style = {};
  if (width) style.width = width;
  if (height) style.height = height;
  
  return (
    <div
      className={`${baseClasses} ${variantClasses} ${className}`}
      style={style}
      aria-hidden="true"
      {...props}
    />
  );
};

// Convenience components for common skeleton patterns
export const TextSkeleton = ({ lines = 1, className = '', ...props }) => (
  <div className={`space-y-2 ${className}`} {...props}>
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton key={index} variant="text" />
    ))}
  </div>
);

export const CardSkeleton = ({ className = '', ...props }) => (
  <div className={`p-6 bg-white border border-neutral-200/60 rounded-xl shadow-card ${className}`} {...props}>
    <div className="flex items-center space-x-4 mb-4">
      <Skeleton variant="avatar-lg" />
      <div className="space-y-2 flex-1">
        <Skeleton variant="title" width="60%" />
        <Skeleton variant="text" width="40%" />
      </div>
    </div>
    <div className="space-y-2">
      <Skeleton variant="text" />
      <Skeleton variant="text" width="80%" />
    </div>
  </div>
);

// Doctor card skeleton - Doctoralia style
export const DoctorCardSkeleton = ({ className = '', ...props }) => (
  <div className={`p-6 bg-white border border-neutral-200/60 rounded-2xl shadow-card ${className}`} {...props}>
    <div className="flex gap-4">
      {/* Avatar */}
      <Skeleton variant="avatar" width="80px" height="80px" className="flex-shrink-0" />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Name and verified badge */}
        <div className="flex items-center gap-2 mb-2">
          <Skeleton variant="title" width="70%" />
          <Skeleton variant="badge" />
        </div>
        
        {/* Specialty */}
        <Skeleton variant="text" width="50%" className="mb-3" />
        
        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <Skeleton width="80px" height="20px" className="rounded" />
          <Skeleton variant="text" width="60px" />
        </div>
        
        {/* Location */}
        <Skeleton variant="text" width="60%" className="mb-4" />
        
        {/* Action buttons */}
        <div className="flex gap-2">
          <Skeleton variant="button" width="120px" />
          <Skeleton variant="button" width="100px" />
        </div>
      </div>
    </div>
  </div>
);

// Chat message skeleton
export const MessageSkeleton = ({ isUser = false, className = '', ...props }) => (
  <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} ${className}`} {...props}>
    <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
      <Skeleton 
        width={isUser ? "200px" : "280px"} 
        height="60px" 
        className={`rounded-2xl ${isUser ? 'rounded-br-md' : 'rounded-bl-md'}`}
      />
      <Skeleton variant="text" width="60px" className="mt-1" />
    </div>
  </div>
);

// Chat skeleton with multiple messages
export const ChatSkeleton = ({ messages = 4, className = '', ...props }) => (
  <div className={`space-y-4 ${className}`} {...props}>
    {Array.from({ length: messages }).map((_, index) => (
      <MessageSkeleton key={index} isUser={index % 2 === 1} />
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5, columns = 4, className = '', ...props }) => (
  <div className={`space-y-3 ${className}`} {...props}>
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="flex space-x-4">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={colIndex} variant="text" className="flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export const ListSkeleton = ({ items = 5, className = '', ...props }) => (
  <div className={`space-y-4 ${className}`} {...props}>
    {Array.from({ length: items }).map((_, index) => (
      <div key={index} className="flex items-center space-x-4">
        <Skeleton variant="avatar" width="40px" height="40px" />
        <div className="space-y-2 flex-1">
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="50%" />
        </div>
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = ({ className = '', ...props }) => (
  <div className={`space-y-6 ${className}`} {...props}>
    {/* Header */}
    <div className="flex items-center justify-between">
      <Skeleton variant="title" width="200px" />
      <Skeleton variant="button" width="120px" />
    </div>
    
    {/* Stats Grid */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="p-4 border border-gray-200 rounded-lg">
          <Skeleton variant="text" width="60%" className="mb-2" />
          <Skeleton variant="title" width="40%" />
        </div>
      ))}
    </div>
    
    {/* Content Cards */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  </div>
);

export default Skeleton;

