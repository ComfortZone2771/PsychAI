import React, { useState, useEffect, useRef } from 'react';

interface PageAnimateProps {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
}

const PageAnimate: React.FC<PageAnimateProps> = ({ 
  children, 
  duration = 500,
  delay = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [animationStage, setAnimationStage] = useState<'initial' | 'in' | 'out'>('initial');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start the animation after a delay
    const delayTimer = setTimeout(() => {
      setAnimationStage('in');
      setIsVisible(true);
    }, delay);

    return () => {
      clearTimeout(delayTimer);
    };
  }, [delay]);

  // Handle exit animation if needed
  const handleExit = () => {
    setAnimationStage('out');
    setTimeout(() => {
      setIsVisible(false);
    }, duration);
  };

  return (
    <div
      ref={containerRef}
      className={`page-animate page-animate-${animationStage}`}
      style={{
        '--animation-duration': `${duration}ms`
      } as React.CSSProperties}
    >
      {isVisible && children}
    </div>
  );
};

export default PageAnimate;