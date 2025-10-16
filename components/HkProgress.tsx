import React, { useEffect, useState } from 'react';

interface HkProgressProps {
    now: number;
    max?: number;
    min?: number;
    label?: React.ReactNode;
    striped?: boolean;
    variant?: string;
    size?: 'sm' | 'lg';
    key?: string;
    animated?: boolean;
    rounded?: boolean;
    className?: string;
    bsPrefix?: string;
    children?: React.ReactNode;
}

interface LabelProps {
    children: React.ReactNode;
    className?: string;
}

interface WrapperProps {
    children: React.ReactNode;
    className?: string;
}

const HkProgress: React.FC<HkProgressProps> & {
    Label: React.FC<LabelProps>;
    Wrapper: React.FC<WrapperProps>;
} = ({
    now,
    max = 100,
    min = 0,
    label,
    striped = false,
    variant = 'primary',
    size,
    key,
    animated = false,
    rounded = false,
    className = '',
    bsPrefix,
    children
}) => {
    const [currentValue, setCurrentValue] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => setCurrentValue(now), 500);
        return () => clearTimeout(timer);
    }, [now]);

    // Calculate percentage
    const percentage = Math.min(100, Math.max(0, ((currentValue - min) / (max - min)) * 100));

    // Define variant colors
    const variantColors: Record<string, string> = {
        primary: '#007bff',
        secondary: '#6c757d',
        success: '#28a745',
        danger: '#dc3545',
        warning: '#ffc107',
        info: '#17a2b8',
        light: '#f8f9fa',
        dark: '#343a40'
    };

    // Get the color for the variant
    const barColor = variantColors[variant] || variantColors.primary;

    // Build class names
    const progressClasses = [
        'hk-progress-bar',
        className,
        rounded ? 'progress-bar-rounded' : '',
        size ? `progress-bar-${size}` : '',
        striped ? 'progress-bar-striped' : '',
        animated ? 'progress-bar-animated' : ''
    ].filter(Boolean).join(' ');

    return (
        <>
            <div 
                className={progressClasses}
                style={{
                    '--progress-width': `${percentage}%`,
                    '--progress-color': barColor
                } as React.CSSProperties}
            >
                {label && <span className="progress-bar-label">{label}</span>}
                {children}
            </div>
            
            {/* Add animation keyframes if needed */}
            <style>
                {`
                    @keyframes progress-bar-stripes {
                        0% {
                            background-position: 1rem 0;
                        }
                        100% {
                            background-position: 0 0;
                        }
                    }
                `}
            </style>
        </>
    );
};

const Label: React.FC<LabelProps> = ({ children, className = '' }) => (
    <label className={`progress-label ${className}`}>{children}</label>
);

const Wrapper: React.FC<WrapperProps> = ({ children, className = '' }) => (
    <div className={`progress-lb-wrap ${className}`}>{children}</div>
);

// Attach sub-components to the main component
HkProgress.Label = Label;
HkProgress.Wrapper = Wrapper;

export default HkProgress;
