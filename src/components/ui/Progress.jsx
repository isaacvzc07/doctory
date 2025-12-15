import React, { forwardRef } from 'react';

/**
 * Premium Progress Component - Shopify quality
 * Features:
 * - Animated fill
 * - Multiple variants (bar, circle)
 * - Size variants
 * - Label support
 * - Indeterminate state
 */
const Progress = forwardRef(({
  value = 0,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = false,
  labelPosition = 'right', // 'right' | 'inside' | 'top'
  indeterminate = false,
  className = '',
  ...props
}, ref) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  // Size variants
  const sizes = {
    xs: 'h-1',
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4',
  };
  
  // Color variants
  const variants = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    neutral: 'bg-neutral-500',
  };
  
  const sizeClasses = sizes[size] || sizes.md;
  const variantClasses = variants[variant] || variants.primary;
  
  return (
    <div 
      ref={ref}
      className={`flex items-center gap-3 ${className}`}
      {...props}
    >
      {/* Label on top */}
      {showLabel && labelPosition === 'top' && (
        <div className="w-full flex justify-between mb-1">
          <span className="text-sm text-neutral-600">Progreso</span>
          <span className="text-sm font-medium text-neutral-900">{Math.round(percentage)}%</span>
        </div>
      )}
      
      {/* Progress bar container */}
      <div 
        className={`
          flex-1 ${sizeClasses} 
          bg-neutral-200 rounded-full overflow-hidden
        `.trim().replace(/\s+/g, ' ')}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        {/* Progress fill */}
        <div
          className={`
            ${sizeClasses} ${variantClasses}
            rounded-full
            transition-all duration-500 ease-out
            ${indeterminate ? 'animate-indeterminate' : ''}
          `.trim().replace(/\s+/g, ' ')}
          style={{ 
            width: indeterminate ? '50%' : `${percentage}%`,
          }}
        >
          {/* Label inside */}
          {showLabel && labelPosition === 'inside' && size !== 'xs' && size !== 'sm' && (
            <span className="text-xs text-white font-medium px-2">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      </div>
      
      {/* Label on right */}
      {showLabel && labelPosition === 'right' && (
        <span className="text-sm font-medium text-neutral-700 min-w-[3rem] text-right">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
});

Progress.displayName = 'Progress';

/**
 * Circular Progress - Ring style progress indicator
 */
export const CircularProgress = forwardRef(({
  value = 0,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = true,
  strokeWidth,
  className = '',
  ...props
}, ref) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  // Size variants
  const sizes = {
    sm: { size: 40, stroke: 4, fontSize: 'text-xs' },
    md: { size: 64, stroke: 6, fontSize: 'text-sm' },
    lg: { size: 96, stroke: 8, fontSize: 'text-lg' },
    xl: { size: 128, stroke: 10, fontSize: 'text-xl' },
  };
  
  // Color variants
  const variants = {
    primary: 'text-primary-500',
    success: 'text-success-500',
    warning: 'text-warning-500',
    error: 'text-error-500',
    neutral: 'text-neutral-500',
  };
  
  const config = sizes[size] || sizes.md;
  const actualStrokeWidth = strokeWidth || config.stroke;
  const radius = (config.size - actualStrokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;
  
  return (
    <div 
      ref={ref}
      className={`relative inline-flex items-center justify-center ${className}`}
      {...props}
    >
      <svg
        width={config.size}
        height={config.size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={actualStrokeWidth}
          className="text-neutral-200"
        />
        
        {/* Progress circle */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={actualStrokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${variants[variant]} transition-all duration-500 ease-out`}
        />
      </svg>
      
      {/* Center label */}
      {showLabel && (
        <span className={`absolute ${config.fontSize} font-semibold text-neutral-900`}>
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
});

CircularProgress.displayName = 'CircularProgress';

/**
 * Steps Progress - Multi-step progress indicator
 */
export const StepsProgress = ({
  steps = [],
  currentStep = 0,
  variant = 'primary',
  className = '',
}) => {
  const variants = {
    primary: {
      active: 'bg-primary-500 text-white',
      completed: 'bg-primary-500 text-white',
      upcoming: 'bg-neutral-200 text-neutral-500',
      line: 'bg-primary-500',
      lineInactive: 'bg-neutral-200',
    },
    success: {
      active: 'bg-success-500 text-white',
      completed: 'bg-success-500 text-white',
      upcoming: 'bg-neutral-200 text-neutral-500',
      line: 'bg-success-500',
      lineInactive: 'bg-neutral-200',
    },
  };
  
  const colors = variants[variant] || variants.primary;
  
  return (
    <div className={`flex items-center ${className}`}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isLast = index === steps.length - 1;
        
        return (
          <React.Fragment key={index}>
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  font-medium text-sm transition-all duration-300
                  ${isCompleted ? colors.completed : isActive ? colors.active : colors.upcoming}
                `.trim().replace(/\s+/g, ' ')}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4\" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              
              {/* Step label */}
              {step.label && (
                <span className={`
                  mt-2 text-xs font-medium
                  ${isActive ? 'text-neutral-900' : 'text-neutral-500'}
                `}>
                  {step.label}
                </span>
              )}
            </div>
            
            {/* Connector line */}
            {!isLast && (
              <div 
                className={`
                  flex-1 h-0.5 mx-2
                  ${isCompleted ? colors.line : colors.lineInactive}
                  transition-all duration-300
                `.trim().replace(/\s+/g, ' ')}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Progress;
