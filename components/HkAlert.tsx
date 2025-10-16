import React, { useState } from 'react'

interface HkAlertProps {
    children: React.ReactNode;
    variant?: string;
    className?: string;
    dismissible?: boolean;
    inverse?: boolean;
    rounded?: boolean;
    onClose?: () => void;
}

const HkAlert: React.FC<HkAlertProps> & {
    Header: React.FC<any>;
    Link: React.FC<any>;
} = ({ children, variant = 'primary', className = '', dismissible = false, inverse = false, rounded = false, onClose }) => {

    const [show, setShow] = useState(true);

    // Handle the close action
    const handleClose = () => {
        setShow(false);
        if (onClose) {
            onClose();
        }
    };

    if (!show) {
        return null;
    }

    // Determine the CSS classes based on props
    const alertClasses = [
        'alert',
        inverse ? `alert-inv alert-inv-${variant}` : `alert-${variant}`,
        rounded ? 'rounded' : '',
        className
    ].filter(Boolean).join(' ');

    return (
        <div className={alertClasses} role="alert">
            {children}
            {dismissible && (
                <button 
                    type="button" 
                    className="btn-close" 
                    onClick={handleClose}
                    aria-label="Close"
                >
                    <span aria-hidden="true">&times;</span>
                </button>
            )}
        </div>
    )
}

interface HeaderProps {
    children: React.ReactNode;
    as?: string;
    className?: string;
}

const Header: React.FC<HeaderProps> = ({ children, as: Component = 'h4', className = '' }) => {
    const headerClasses = `alert-heading ${className}`;
    return React.createElement(Component, { className: headerClasses }, children);
}

interface LinkProps {
    children: React.ReactNode;
    href: string;
    className?: string;
}

const Link: React.FC<LinkProps> = ({ children, href, className = '' }) => {
    const linkClasses = `alert-link ${className}`;
    return (
        <a href={href} className={linkClasses}>
            {children}
        </a>
    )
}

HkAlert.Header = Header;
HkAlert.Link = Link;

export default HkAlert