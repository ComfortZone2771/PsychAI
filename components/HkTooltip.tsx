import React, { useState, useRef, useEffect } from 'react';

interface HkTooltipProps {
  children: React.ReactNode;
  id?: string;
  placement?: 'top' | 'right' | 'bottom' | 'left';
  title?: React.ReactNode;
  show?: boolean;
  className?: string;
}

const HkTooltip: React.FC<HkTooltipProps> = ({ 
  children, 
  id,
  placement = 'top', 
  title, 
  show: controlledShow,
  className = '',
}) => {
  const [show, setShow] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const isControlled = controlledShow !== undefined;

  // Handle mouse events
  const handleMouseEnter = () => {
    if (!isControlled) setShow(true);
  };

  const handleMouseLeave = () => {
    if (!isControlled) setShow(false);
  };

  // Handle focus events
  const handleFocus = () => {
    if (!isControlled) setShow(true);
  };

  const handleBlur = () => {
    if (!isControlled) setShow(false);
  };

  // Calculate tooltip position
  useEffect(() => {
    if ((isControlled ? controlledShow : show) && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      
      let top = 0;
      let left = 0;
      
      switch (placement) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'right':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + 8;
          break;
        case 'bottom':
          top = triggerRect.bottom + 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left - tooltipRect.width - 8;
          break;
      }
      
      // Adjust if tooltip goes off screen
      if (left < 0) left = 8;
      if (left + tooltipRect.width > window.innerWidth) left = window.innerWidth - tooltipRect.width - 8;
      if (top < 0) top = 8;
      if (top + tooltipRect.height > window.innerHeight) top = window.innerHeight - tooltipRect.height - 8;
      
      setTooltipPosition({ top, left });
    }
  }, [show, controlledShow, placement, isControlled]);

  // Handle scroll and resize events
  useEffect(() => {
    if ((isControlled ? controlledShow : show)) {
      const handleScrollResize = () => {
        if (triggerRef.current && tooltipRef.current) {
          const triggerRect = triggerRef.current.getBoundingClientRect();
          const tooltipRect = tooltipRef.current.getBoundingClientRect();
          
          let top = 0;
          let left = 0;
          
          switch (placement) {
            case 'top':
              top = triggerRect.top - tooltipRect.height - 8;
              left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
              break;
            case 'right':
              top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
              left = triggerRect.right + 8;
              break;
            case 'bottom':
              top = triggerRect.bottom + 8;
              left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
              break;
            case 'left':
              top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
              left = triggerRect.left - tooltipRect.width - 8;
              break;
          }
          
          // Adjust if tooltip goes off screen
          if (left < 0) left = 8;
          if (left + tooltipRect.width > window.innerWidth) left = window.innerWidth - tooltipRect.width - 8;
          if (top < 0) top = 8;
          if (top + tooltipRect.height > window.innerHeight) top = window.innerHeight - tooltipRect.height - 8;
          
          setTooltipPosition({ top, left });
        }
      };
      
      window.addEventListener('scroll', handleScrollResize);
      window.addEventListener('resize', handleScrollResize);
      
      return () => {
        window.removeEventListener('scroll', handleScrollResize);
        window.removeEventListener('resize', handleScrollResize);
      };
    }
  }, [show, controlledShow, placement, isControlled]);

  const displayShow = isControlled ? controlledShow : show;
  const tooltipContent = title || `Tooltip on ${placement}`;

  return (
    <>
      <span
        ref={triggerRef}
        id={id}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={`hk-tooltip-trigger ${className}`}
      >
        {children}
      </span>
      
      {displayShow && (
        <div
          ref={tooltipRef}
          className="hk-tooltip"
          style={{
            '--tooltip-top': `${tooltipPosition.top}px`,
            '--tooltip-left': `${tooltipPosition.left}px`,
          } as React.CSSProperties}
        >
          <div
            className="hk-tooltip-arrow"
          />
          {tooltipContent}
          
          <style>
            {`
              @keyframes hk-tooltip-fade-in {
                from {
                  opacity: 0;
                  transform: scale(0.9);
                }
                to {
                  opacity: 1;
                  transform: scale(1);
                }
              }
            `}
          </style>
        </div>
      )}
    </>
  );
};

export default HkTooltip;
