import { useEffect, useRef } from 'react';

/**
 * MobileOptimizer - Adds mobile-specific CSS optimizations
 * This component only runs once on mount and cleans up properly
 */
export default function MobileOptimizer() {
  const styleRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    // Only run once
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Add mobile-specific styles only once
    if (!styleRef.current) {
      const style = document.createElement('style');
      style.id = 'mobile-optimizer-styles';
      style.textContent = `
        @media (max-width: 768px) {
          /* Optimize form inputs - prevents zoom on iOS */
          input, select, textarea {
            font-size: 16px;
          }
          
          /* Improve scrolling */
          .overflow-auto, .overflow-y-auto, .overflow-x-auto {
            -webkit-overflow-scrolling: touch;
          }
        }
      `;
      
      // Check if style already exists (in case of HMR)
      const existingStyle = document.getElementById('mobile-optimizer-styles');
      if (!existingStyle) {
        document.head.appendChild(style);
        styleRef.current = style;
      }
    }

    // Cleanup on unmount
    return () => {
      if (styleRef.current && styleRef.current.parentNode) {
        styleRef.current.parentNode.removeChild(styleRef.current);
        styleRef.current = null;
      }
    };
  }, []);

  return null;
}
