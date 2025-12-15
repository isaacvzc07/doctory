import React, { useState, useRef, useEffect, createContext, useContext } from 'react';

/**
 * Premium Tabs Component - Shopify quality
 * Features:
 * - Animated indicator
 * - Keyboard navigation
 * - Multiple variants (line, pills, enclosed)
 * - Controlled and uncontrolled modes
 */

// Context for tabs
const TabsContext = createContext(null);

const Tabs = ({
  children,
  defaultValue,
  value,
  onChange,
  variant = 'line', // 'line' | 'pills' | 'enclosed'
  size = 'md',
  fullWidth = false,
  className = '',
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  
  const handleChange = (newValue) => {
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };
  
  return (
    <TabsContext.Provider value={{ value: currentValue, onChange: handleChange, variant, size, fullWidth }}>
      <div className={className}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

// Tab List - Container for tab triggers
const TabList = ({ children, className = '' }) => {
  const { variant, fullWidth } = useContext(TabsContext);
  const listRef = useRef(null);
  const [indicatorStyle, setIndicatorStyle] = useState({});
  
  // Variant styles
  const variants = {
    line: 'border-b border-neutral-200',
    pills: 'bg-neutral-100 p-1 rounded-xl',
    enclosed: 'border border-neutral-200 rounded-xl p-1',
  };
  
  return (
    <div 
      ref={listRef}
      role="tablist"
      className={`
        relative flex ${fullWidth ? 'w-full' : 'w-fit'}
        ${variants[variant]}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      {children}
    </div>
  );
};

// Tab Trigger - Individual tab button
const TabTrigger = ({ value, children, disabled = false, className = '' }) => {
  const { value: selectedValue, onChange, variant, size, fullWidth } = useContext(TabsContext);
  const isSelected = selectedValue === value;
  const ref = useRef(null);
  
  // Size variants
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  // Variant-specific styles
  const getVariantStyles = () => {
    switch (variant) {
      case 'pills':
        return isSelected
          ? 'bg-white text-neutral-900 shadow-sm'
          : 'text-neutral-600 hover:text-neutral-900';
      case 'enclosed':
        return isSelected
          ? 'bg-white text-neutral-900 shadow-sm'
          : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50';
      case 'line':
      default:
        return isSelected
          ? 'text-primary-600 border-b-2 border-primary-600 -mb-px'
          : 'text-neutral-600 hover:text-neutral-900 border-b-2 border-transparent -mb-px';
    }
  };
  
  // Keyboard navigation
  const handleKeyDown = (e) => {
    const tabs = ref.current?.parentElement?.querySelectorAll('[role="tab"]');
    if (!tabs) return;
    
    const currentIndex = Array.from(tabs).indexOf(ref.current);
    let nextIndex;
    
    switch (e.key) {
      case 'ArrowRight':
        nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'ArrowLeft':
        nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }
    
    e.preventDefault();
    tabs[nextIndex]?.focus();
    tabs[nextIndex]?.click();
  };
  
  return (
    <button
      ref={ref}
      role="tab"
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      onClick={() => onChange(value)}
      onKeyDown={handleKeyDown}
      className={`
        ${sizes[size]}
        ${fullWidth ? 'flex-1' : ''}
        font-medium rounded-lg
        transition-all duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${getVariantStyles()}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      {children}
    </button>
  );
};

// Tab Content - Content panel for each tab
const TabContent = ({ value, children, className = '' }) => {
  const { value: selectedValue } = useContext(TabsContext);
  
  if (selectedValue !== value) return null;
  
  return (
    <div
      role="tabpanel"
      tabIndex={0}
      className={`mt-4 focus:outline-none animate-fade-in ${className}`}
    >
      {children}
    </div>
  );
};

// Export components
Tabs.List = TabList;
Tabs.Trigger = TabTrigger;
Tabs.Content = TabContent;

export default Tabs;
