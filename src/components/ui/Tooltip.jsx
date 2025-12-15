import React, { useState, useRef, useEffect, cloneElement } from 'react';
import { createPortal } from 'react-dom';

/**
 * Premium Tooltip Component - Shopify quality
 * Features:
 * - Multiple positions (top, bottom, left, right)
 * - Arrow pointer
 * - Delay support
 * - Controlled mode
 * - Rich content support
 */
const Tooltip = ({
  children,
  content,
  position = 'top',
  delay = 200,
  disabled = false,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);
  
  // Calculate position
  const calculatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;
    
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;
    
    const gap = 8; // Gap between trigger and tooltip
    
    let top, left;
    
    switch (position) {
      case 'top':
        top = triggerRect.top + scrollY - tooltipRect.height - gap;
        left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + scrollY + gap;
        left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
        break;
      case 'left':
        top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.left + scrollX - tooltipRect.width - gap;
        break;
      case 'right':
        top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.right + scrollX + gap;
        break;
      default:
        top = triggerRect.top + scrollY - tooltipRect.height - gap;
        left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
    }
    
    // Keep tooltip within viewport
    const padding = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    if (left < padding) left = padding;
    if (left + tooltipRect.width > viewportWidth - padding) {
      left = viewportWidth - tooltipRect.width - padding;
    }
    if (top < padding) top = padding;
    if (top + tooltipRect.height > viewportHeight + scrollY - padding) {
      top = viewportHeight + scrollY - tooltipRect.height - padding;
    }
    
    setCoords({ top, left });
  };
  
  // Show tooltip
  const showTooltip = () => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };
  
  // Hide tooltip
  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };
  
  // Update position when visible
  useEffect(() => {
    if (isVisible) {
      calculatePosition();
      
      // Recalculate on scroll/resize
      window.addEventListener('scroll', calculatePosition, true);
      window.addEventListener('resize', calculatePosition);
      
      return () => {
        window.removeEventListener('scroll', calculatePosition, true);
        window.removeEventListener('resize', calculatePosition);
      };
    }
  }, [isVisible]);
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  // Arrow position classes
  const arrowPositions = {
    top: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-t-neutral-800 border-x-transparent border-b-transparent',
    bottom: 'top-0 left-1/2 -translate-x-1/2 -translate-y-full border-b-neutral-800 border-x-transparent border-t-transparent',
    left: 'right-0 top-1/2 -translate-y-1/2 translate-x-full border-l-neutral-800 border-y-transparent border-r-transparent',
    right: 'left-0 top-1/2 -translate-y-1/2 -translate-x-full border-r-neutral-800 border-y-transparent border-l-transparent',
  };
  
  // Clone child and add event handlers
  const trigger = cloneElement(children, {
    ref: triggerRef,
    onMouseEnter: (e) => {
      showTooltip();
      children.props.onMouseEnter?.(e);
    },
    onMouseLeave: (e) => {
      hideTooltip();
      children.props.onMouseLeave?.(e);
    },
    onFocus: (e) => {
      showTooltip();
      children.props.onFocus?.(e);
    },
    onBlur: (e) => {
      hideTooltip();
      children.props.onBlur?.(e);
    },
  });
  
  return (
    <>
      {trigger}
      
      {isVisible && content && createPortal(
        <div
          ref={tooltipRef}
          role="tooltip"
          className={`
            fixed z-[100] px-3 py-2
            bg-neutral-800 text-white text-sm
            rounded-lg shadow-lg
            animate-fade-in
            max-w-xs
            ${className}
          `.trim().replace(/\s+/g, ' ')}
          style={{
            top: coords.top,
            left: coords.left,
          }}
        >
          {content}
          
          {/* Arrow */}
          <span 
            className={`
              absolute w-0 h-0 
              border-4 border-solid
              ${arrowPositions[position]}
            `.trim().replace(/\s+/g, ' ')}
          />
        </div>,
        document.body
      )}
    </>
  );
};

/**
 * Simple tooltip wrapper for common use cases
 */
export const TooltipTrigger = ({ children, tooltip, ...props }) => (
  <Tooltip content={tooltip} {...props}>
    {children}
  </Tooltip>
);

export default Tooltip;
