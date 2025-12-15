import React, { forwardRef, useState, useId } from 'react';
import Icon from './Icon';

/**
 * Premium Input Component - Shopify/Doctoralia quality
 * Features:
 * - Floating labels
 * - Animated focus states
 * - Error shake animation
 * - Character count
 * - Clear button
 * - Prefix/suffix icons
 * - Helper text
 */
const Input = forwardRef(({
  label,
  type = 'text',
  placeholder,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  error,
  helperText,
  disabled = false,
  readOnly = false,
  required = false,
  maxLength,
  showCharCount = false,
  clearable = false,
  onClear,
  prefix,
  suffix,
  prefixIcon,
  suffixIcon,
  size = 'md',
  variant = 'default',
  className = '',
  inputClassName = '',
  id: providedId,
  ...props
}, ref) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [isFocused, setIsFocused] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  
  // Controlled vs uncontrolled
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const hasValue = currentValue && currentValue.length > 0;
  
  // Size variants
  const sizes = {
    sm: {
      input: 'h-9 text-sm px-3',
      label: 'text-xs',
      icon: 'w-4 h-4',
    },
    md: {
      input: 'h-11 text-base px-4',
      label: 'text-sm',
      icon: 'w-5 h-5',
    },
    lg: {
      input: 'h-14 text-lg px-5',
      label: 'text-base',
      icon: 'w-6 h-6',
    },
  };
  
  const sizeConfig = sizes[size] || sizes.md;
  
  // Variant styles
  const variants = {
    default: `
      bg-white border-2 border-neutral-200
      focus:border-primary-500 focus:ring-0
      hover:border-neutral-300
    `.trim().replace(/\s+/g, ' '),
    filled: `
      bg-neutral-100 border-2 border-transparent
      focus:bg-white focus:border-primary-500
      hover:bg-neutral-200
    `.trim().replace(/\s+/g, ' '),
    flushed: `
      bg-transparent border-0 border-b-2 border-neutral-200
      rounded-none px-0
      focus:border-primary-500
    `.trim().replace(/\s+/g, ' '),
  };
  
  const variantClasses = variants[variant] || variants.default;
  
  // Error state classes
  const errorClasses = error 
    ? 'border-error-500 focus:border-error-500 animate-shake' 
    : '';
  
  // Disabled state classes
  const disabledClasses = disabled 
    ? 'bg-neutral-50 text-neutral-400 cursor-not-allowed' 
    : '';
  
  // Handle change
  const handleChange = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    onChange?.(e);
  };
  
  // Handle focus
  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };
  
  // Handle blur
  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };
  
  // Handle clear
  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    onClear?.();
    // Create synthetic event for onChange
    const syntheticEvent = {
      target: { value: '' },
      currentTarget: { value: '' },
    };
    onChange?.(syntheticEvent);
  };
  
  // Calculate padding for prefix/suffix
  const paddingLeft = prefix || prefixIcon ? 'pl-10' : '';
  const paddingRight = (suffix || suffixIcon || clearable) ? 'pr-10' : '';
  
  return (
    <div className={`relative ${className}`}>
      {/* Floating Label */}
      {label && (
        <label
          htmlFor={id}
          className={`
            absolute left-4 transition-all duration-200 pointer-events-none z-10
            ${sizeConfig.label}
            ${(isFocused || hasValue)
              ? '-top-2 bg-white px-1 text-xs'
              : 'top-1/2 -translate-y-1/2'
            }
            ${isFocused
              ? 'text-primary-600'
              : error
                ? 'text-error-500'
                : 'text-neutral-500'
            }
            ${disabled ? 'text-neutral-400' : ''}
          `.trim().replace(/\s+/g, ' ')}
        >
          {label}
          {required && <span className="text-error-500 ml-0.5">*</span>}
        </label>
      )}
      
      {/* Input Container */}
      <div className="relative">
        {/* Prefix Icon */}
        {prefixIcon && (
          <span className={`absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 ${sizeConfig.icon}`}>
            <Icon name={prefixIcon} size={size === 'sm' ? 'sm' : 'md'} />
          </span>
        )}
        
        {/* Prefix Text */}
        {prefix && !prefixIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">
            {prefix}
          </span>
        )}
        
        {/* Input Element */}
        <input
          ref={ref}
          id={id}
          type={type}
          value={currentValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          maxLength={maxLength}
          placeholder={label ? '' : placeholder}
          className={`
            w-full rounded-xl
            transition-all duration-200
            focus:outline-none focus:shadow-focus-ring
            placeholder:text-neutral-400
            ${sizeConfig.input}
            ${variantClasses}
            ${errorClasses}
            ${disabledClasses}
            ${paddingLeft}
            ${paddingRight}
            ${inputClassName}
          `.trim().replace(/\s+/g, ' ')}
          {...props}
        />
        
        {/* Suffix Icon */}
        {suffixIcon && !clearable && (
          <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 ${sizeConfig.icon}`}>
            <Icon name={suffixIcon} size={size === 'sm' ? 'sm' : 'md'} />
          </span>
        )}
        
        {/* Suffix Text */}
        {suffix && !suffixIcon && !clearable && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">
            {suffix}
          </span>
        )}
        
        {/* Clear Button */}
        {clearable && hasValue && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors p-1 rounded-full hover:bg-neutral-100"
            tabIndex={-1}
          >
            <Icon name="x" size="sm" />
          </button>
        )}
      </div>
      
      {/* Helper Text / Error Message / Character Count */}
      {(helperText || error || (showCharCount && maxLength)) && (
        <div className="flex justify-between items-start gap-2 mt-1 min-h-[1.25rem]">
          {(helperText || error) && (
            <p className={`text-xs leading-tight ${error ? 'text-error-500' : 'text-neutral-500'}`}>
              {error || helperText}
            </p>
          )}

          {showCharCount && maxLength && (
            <p className={`text-xs shrink-0 ${
              currentValue.length >= maxLength ? 'text-error-500' : 'text-neutral-400'
            }`}>
              {currentValue.length}/{maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

/**
 * Textarea variant with same premium styling
 */
export const Textarea = forwardRef(({
  label,
  placeholder,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  error,
  helperText,
  disabled = false,
  readOnly = false,
  required = false,
  maxLength,
  showCharCount = false,
  rows = 4,
  resize = 'vertical',
  className = '',
  id: providedId,
  ...props
}, ref) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [isFocused, setIsFocused] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const hasValue = currentValue && currentValue.length > 0;
  
  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize',
  };
  
  const handleChange = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    onChange?.(e);
  };
  
  return (
    <div className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className={`
            absolute left-4 transition-all duration-200 pointer-events-none text-sm
            ${(isFocused || hasValue) 
              ? '-top-2.5 bg-white px-1 text-xs' 
              : 'top-3'
            }
            ${isFocused 
              ? 'text-primary-600' 
              : error 
                ? 'text-error-500' 
                : 'text-neutral-500'
            }
          `.trim().replace(/\s+/g, ' ')}
        >
          {label}
          {required && <span className="text-error-500 ml-0.5">*</span>}
        </label>
      )}
      
      <textarea
        ref={ref}
        id={id}
        value={currentValue}
        onChange={handleChange}
        onFocus={(e) => { setIsFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setIsFocused(false); onBlur?.(e); }}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        maxLength={maxLength}
        rows={rows}
        placeholder={label ? '' : placeholder}
        className={`
          w-full px-4 py-3 rounded-xl
          bg-white border-2 border-neutral-200
          transition-all duration-200
          focus:outline-none focus:border-primary-500 focus:shadow-focus-ring
          hover:border-neutral-300
          placeholder:text-neutral-400
          ${error ? 'border-error-500 focus:border-error-500 animate-shake' : ''}
          ${disabled ? 'bg-neutral-50 text-neutral-400 cursor-not-allowed' : ''}
          ${resizeClasses[resize]}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      />
      
      <div className="flex justify-between mt-1.5 px-1">
        {(helperText || error) && (
          <p className={`text-xs ${error ? 'text-error-500' : 'text-neutral-500'}`}>
            {error || helperText}
          </p>
        )}
        
        {showCharCount && maxLength && (
          <p className={`text-xs ml-auto ${
            currentValue.length >= maxLength ? 'text-error-500' : 'text-neutral-400'
          }`}>
            {currentValue.length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Input;
