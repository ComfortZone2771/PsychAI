import React, { useState } from 'react';

interface TestNubraChipsProps {
    children: React.ReactNode;
    variant?: string;
    dismissable?: boolean;
    pill?: boolean;
    ticked?: boolean;
    icon?: React.ReactNode;
    userChips?: boolean;
    disabled?: boolean;
}

const TestNubraChips: React.FC<TestNubraChipsProps> & {
    Text: React.FC<any>;
    Img: React.FC<any>;
} = ({ 
    children, 
    variant = 'primary', 
    dismissable = false, 
    pill = false, 
    ticked = false, 
    icon, 
    userChips = false, 
    disabled = false 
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
        userChips ? 'user-chip' : '',
        disabled ? 'chip-disabled' : ''
    ].filter(Boolean).join(' ');

    if (!show) {
        return null;
    }

    return (
        <div className={classes}>
            {!dismissable && (
                <label className="chip-checkbox-container">
                    <input type="checkbox" className="chip-checkbox" aria-label="Select chip" />
                </label>
            )}
            <span className="chip-content">
                {icon}
                {children}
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

interface TextProps {
    children: React.ReactNode;
}

const Text: React.FC<TextProps> = ({ children }) => (
    <span className="chip-text">{children}</span>
);

interface ImgProps {
    src: string;
    alt?: string;
}

const Img: React.FC<ImgProps> = ({ src, alt = 'user' }) => (
    <span className="avatar">
        <img src={src} alt={alt} className="avatar-img" />
    </span>
);

TestNubraChips.Text = Text;
TestNubraChips.Img = Img;

export default TestNubraChips;