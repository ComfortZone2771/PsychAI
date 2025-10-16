import React, { useState } from 'react';

interface HkChipsProps {
    children: React.ReactNode;
    variant?: string;
    dismissable?: boolean;
    pill?: boolean;
    ticked?: boolean;
    icon?: React.ReactNode;
    src?: string;
    lg?: boolean;
    disabled?: boolean;
    className?: string;
}

const HkChips: React.FC<HkChipsProps> = ({ 
    children, 
    variant = 'primary', 
    dismissable = false, 
    pill = false, 
    ticked = false, 
    icon, 
    src, 
    lg = false, 
    disabled = false, 
    className = '' 
}) => {
    const [show, setShow] = useState(true);

    // Build class names manually since we can't use classnames package
    const classes = [
        'chip',
        `chip-${variant}`,
        dismissable ? 'chip-dismissable' : '',
        pill ? 'chip-pill' : '',
        ticked ? 'chip-ticked' : '',
        icon ? 'chip-wth-icon' : '',
        !show ? 'd-none' : '',
        src ? 'user-chip' : '',
        lg ? 'chip-lg' : '',
        disabled ? 'chip-disabled' : '',
        className
    ].filter(Boolean).join(' ');

    if (!show) {
        return null;
    }

    return (
        <div className={classes}>
            {!dismissable && !src && (
                <label className="chip-checkbox-container">
                    <input type="checkbox" className="chip-checkbox" aria-label="Select chip" />
                </label>
            )}
            <span className="chip-content">
                {icon}
                {src && (
                    <span className="avatar">
                        <img src={src} alt="user" className="avatar-img" />
                    </span>
                )}
                <span className="chip-text">
                    {children}
                </span>
                {dismissable && (
                    <button 
                        className="btn-close" 
                        onClick={() => setShow(false)}
                        aria-label="Close"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                )}
            </span>
        </div>
    );
};

export default HkChips;