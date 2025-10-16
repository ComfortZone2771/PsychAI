import React from 'react'

interface HkBadgeProps {
    children: React.ReactNode;
    as?: string;
    bg?: string;
    pill?: boolean;
    outline?: boolean;
    indicator?: boolean;
    text?: string;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    soft?: boolean;
    [key: string]: any; // For rest props
}

const HkBadge: React.FC<HkBadgeProps> = ({ 
    children, 
    as: Component = 'span', 
    bg = 'primary', 
    pill = false, 
    outline = false, 
    indicator = false, 
    text, 
    className = '', 
    size, 
    soft = false, 
    ...rest 
}) => {
    // Build class names manually since we can't use classnames package
    const classes = [
        'badge',
        pill ? 'rounded-pill' : '',
        size === 'sm' ? 'badge-sm' : '',
        indicator ? 'badge-indicator' : '',
        outline ? `badge-outline badge-outline-${bg}` : '',
        soft ? `badge-soft-${bg}` : (bg ? `bg-${bg}` : ''),
        text ? `text-${text}` : '',
        className
    ].filter(Boolean).join(' ');

    return (
        <Component
            className={classes}
            {...rest}
        >
            {children}
        </Component>
    )
}

export default HkBadge