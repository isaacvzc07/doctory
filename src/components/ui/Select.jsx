import React, { forwardRef, useState, useRef, useEffect, useId } from 'react';
import Icon from './Icon';

/**
 * Premium Select Component - Shopify/Doctoralia quality
 * Features:
 * - Custom dropdown with animations
 * - Search/filter functionality
 * - Multi-select support
 * - Keyboard navigation
 * - Floating labels
 */
const Select = forwardRef(({
  label,
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder = 'Seleccionar...',
  disabled = false,
  error,
  helperText,
  required = false,
  searchable = false,
  clearable = false,
  multiple = false,
  size = 'md',
  className = '',
  id: providedId,
  ...props
}, ref) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [internalValue, setInternalValue] = useState(defaultValue || (multiple ? [] : ''));
  
  // Controlled vs uncontrolled
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  
  // Size variants
  const sizes = {
    sm: 'h-9 text-sm px-3',
    md: 'h-11 text-base px-4',
    lg: 'h-14 text-lg px-5',
  };
  
  // Filter options based on search
  const filteredOptions = searchable && searchQuery
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;
  
  // Get display value
  const getDisplayValue = () => {
    if (multiple && Array.isArray(currentValue)) {
      if (currentValue.length === 0) return '';
      const selectedLabels = currentValue.map(v => 
        options.find(opt => opt.value === v)?.label
      ).filter(Boolean);
      return selectedLabels.join(', ');
    }
    
    const selectedOption = options.find(opt => opt.value === currentValue);
    return selectedOption?.label || '';
  };
  
  const displayValue = getDisplayValue();
  const hasValue = multiple ? currentValue.length > 0 : !!currentValue;
  
  // Handle selection
  const handleSelect = (optionValue) => {
    let newValue;
    
    if (multiple) {
      const currentArray = Array.isArray(currentValue) ? currentValue : [];
      if (currentArray.includes(optionValue)) {
        newValue = currentArray.filter(v => v !== optionValue);
      } else {
        newValue = [...currentArray, optionValue];
      }
    } else {
      newValue = optionValue;
      setIsOpen(false);
    }
    
    if (!isControlled) {
      setInternalValue(newValue);
    }
    
    onChange?.({ target: { value: newValue } });
    setSearchQuery('');
  };
  
  // Handle clear
  const handleClear = (e) => {
    e.stopPropagation();
    const newValue = multiple ? [] : '';
    
    if (!isControlled) {
      setInternalValue(newValue);
    }
    
    onChange?.({ target: { value: newValue } });
  };
  
  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex].value);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };
  
  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Reset highlighted index when options change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery]);
  
  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Floating Label */}
      {label && (
        <label
          htmlFor={id}
          className={`
            absolute left-4 transition-all duration-200 pointer-events-none text-sm z-10
            ${(isOpen || hasValue) 
              ? '-top-2.5 bg-white px-1 text-xs' 
              : 'top-1/2 -translate-y-1/2'
            }
            ${isOpen 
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
      
      {/* Select Trigger */}
      <button
        ref={ref}
        type="button"
        id={id}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={`
          w-full rounded-xl text-left
          bg-white border-2 border-neutral-200
          transition-all duration-200
          focus:outline-none focus:border-primary-500 focus:shadow-focus-ring
          hover:border-neutral-300
          flex items-center justify-between gap-2
          ${sizes[size]}
          ${error ? 'border-error-500 focus:border-error-500' : ''}
          ${disabled ? 'bg-neutral-50 text-neutral-400 cursor-not-allowed' : 'cursor-pointer'}
          ${isOpen ? 'border-primary-500 shadow-focus-ring' : ''}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        <span className={`truncate ${!hasValue ? 'text-neutral-400' : 'text-neutral-900'}`}>
          {displayValue || placeholder}
        </span>
        
        <div className="flex items-center gap-1">
          {clearable && hasValue && !disabled && (
            <span
              onClick={handleClear}
              className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600"
            >
              <Icon name="x" size="sm" />
            </span>
          )}
          
          <Icon 
            name="chevron-down" 
            size="sm" 
            className={`text-neutral-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      
      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden animate-scale-in">
          {/* Search Input */}
          {searchable && (
            <div className="p-2 border-b border-neutral-100">
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-primary-500"
                autoFocus
              />
            </div>
          )}
          
          {/* Options List */}
          <ul className="max-h-60 overflow-auto py-1">
            {filteredOptions.length === 0 ? (
              <li className="px-4 py-3 text-sm text-neutral-500 text-center">
                No hay opciones
              </li>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = multiple 
                  ? currentValue.includes(option.value)
                  : currentValue === option.value;
                const isHighlighted = index === highlightedIndex;
                
                return (
                  <li
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`
                      px-4 py-2.5 text-sm cursor-pointer
                      flex items-center justify-between gap-2
                      transition-colors duration-100
                      ${isHighlighted ? 'bg-primary-50' : ''}
                      ${isSelected ? 'text-primary-600 font-medium' : 'text-neutral-700'}
                      hover:bg-primary-50
                    `.trim().replace(/\s+/g, ' ')}
                  >
                    <span className="truncate">{option.label}</span>
                    
                    {isSelected && (
                      <Icon name="check" size="sm" className="text-primary-600 flex-shrink-0" />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
      
      {/* Helper Text / Error */}
      {(helperText || error) && (
        <p className={`mt-1.5 px-1 text-xs ${error ? 'text-error-500' : 'text-neutral-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
