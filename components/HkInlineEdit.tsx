import React, { useState, useRef, useEffect } from 'react';

interface HkInlineEditProps {
    value: string;
    as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
    className?: string;
    containerClass?: string;
    id: string;
    left?: boolean;
    onSave?: (newValue: string) => void;
}

const HkInlineEdit: React.FC<HkInlineEditProps> = ({ 
    value, 
    as: Component = 'span', 
    className = '', 
    containerClass = '', 
    id, 
    left = false,
    onSave 
}) => {
    const [editable, setEditable] = useState(false);
    const [currentValue, setCurrentValue] = useState(value);
    const elementRef = useRef<HTMLElement>(null);

    useEffect(() => {
        setCurrentValue(value);
    }, [value]);

    const onEdit = () => {
        setEditable(true);
        
        // Focus the element after a short delay to ensure it's rendered
        setTimeout(() => {
            if (elementRef.current) {
                elementRef.current.focus();
                
                // Select all text
                const range = document.createRange();
                const sel = window.getSelection();
                if (sel) {
                    range.selectNodeContents(elementRef.current);
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
            }
        }, 10);
    };

    const onBlur = () => {
        if (elementRef.current) {
            const newValue = elementRef.current.textContent || '';
            setCurrentValue(newValue);
            if (onSave) {
                onSave(newValue);
            }
        }
        setEditable(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (elementRef.current) {
                elementRef.current.blur();
            }
        } else if (e.key === 'Escape') {
            if (elementRef.current) {
                elementRef.current.textContent = currentValue;
                elementRef.current.blur();
            }
        }
    };

    // Simple edit icon as SVG
    const EditIcon = () => (
        <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
        >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
    );

    // Simple button component
    const EditButton = ({ onClick }: { onClick: () => void }) => (
        <button
            type="button"
            className="inline-edit-button"
            onClick={onClick}
            aria-label="Edit"
        >
            <span className="icon">
                <EditIcon />
            </span>
        </button>
    );

    // Map string component names to actual React components
    const getElement = () => {
        switch (Component) {
            case 'div': return 'div';
            case 'p': return 'p';
            case 'h1': return 'h1';
            case 'h2': return 'h2';
            case 'h3': return 'h3';
            case 'h4': return 'h4';
            case 'h5': return 'h5';
            case 'h6': return 'h6';
            default: return 'span';
        }
    };

    const Element = getElement();

    return (
        <span 
            className={`d-flex align-items-center inline-editable-wrap ${containerClass}`}
        >
            {(!editable && left) && <EditButton onClick={onEdit} />}

            <Element
                ref={elementRef as React.RefObject<any>}
                id={id}
                className={`${className} hk-inline-edit-element ${editable ? 'is-editing' : ''}`}
                onBlur={onBlur}
                onKeyDown={handleKeyDown}
                contentEditable={editable}
                suppressContentEditableWarning={true}
            >
                {currentValue}
            </Element>

            {(!editable && !left) && <EditButton onClick={onEdit} />}
        </span>
    );
};

export default HkInlineEdit;
