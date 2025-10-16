import React, { useState, useRef, useEffect } from 'react';

interface HkDropdownProps {
    children: React.ReactNode;
    classNames?: string;
    [key: string]: any; // For spreading additional props
}

interface ToggleProps {
    children: React.ReactNode;
    classNames?: string;
    onClick?: (e: React.MouseEvent) => void;
    [key: string]: any; // For spreading additional props
}

interface MenuProps {
    children: React.ReactNode;
    classNames?: string;
    show?: boolean;
    [key: string]: any; // For spreading additional props
}

interface ItemProps {
    children: React.ReactNode;
    classNames?: string;
    onClick?: (e: React.MouseEvent) => void;
    [key: string]: any; // For spreading additional props
}

interface HeaderProps {
    children: React.ReactNode;
    classNames?: string;
    [key: string]: any; // For spreading additional props
}

const HkDropdown: React.FC<HkDropdownProps> & {
    Toggle: React.FC<ToggleProps>;
    Menu: React.FC<MenuProps>;
    Item: React.FC<ItemProps>;
    Header: React.FC<HeaderProps>;
} = ({ children, classNames = '', ...rest }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const menuId = useRef(`dropdown-menu-${Math.random().toString(36).substr(2, 9)}`).current;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div 
            ref={dropdownRef}
            className={`dropdown ${classNames}`}
            {...rest}
        >
            {React.Children.map(children, (child) => {
                if (React.isValidElement(child)) {
                    // Pass down the toggle function and isOpen state to children
                    return React.cloneElement(child as React.ReactElement<any>, {
                        isOpen,
                        toggleDropdown,
                        menuId,
                    });
                }
                return child;
            })}
        </div>
    );
};

const Toggle: React.FC<ToggleProps & { isOpen?: boolean; toggleDropdown?: () => void; menuId?: string }> = ({ 
    children, 
    classNames = '', 
    onClick,
    isOpen = false,
    toggleDropdown,
    menuId,
    ...rest 
}) => {
    const handleClick = (e: React.MouseEvent) => {
        if (onClick) onClick(e);
        if (toggleDropdown) toggleDropdown();
    };

    return (
        <button
            type="button"
            className={`dropdown-toggle ${classNames}`}
            onClick={handleClick}
            {...rest}
        >
            {children}
        </button>
    );
};

const Menu: React.FC<MenuProps & { isOpen?: boolean; menuId?: string }> = ({ 
    children, 
    classNames = '', 
    isOpen,
    menuId,
    ...rest 
}) => {
    if (!isOpen) return null;

    return (
        <div 
            id={menuId}
            className={`dropdown-menu ${classNames}`}
            {...rest}
        >
            {children}
        </div>
    );
};

const Item: React.FC<ItemProps> = ({ 
    children, 
    classNames = '', 
    onClick,
    ...rest 
}) => {
    const handleClick = (e: React.MouseEvent) => {
        if (onClick) onClick(e);
    };

    return (
        <button
            type="button"
            className={`dropdown-item ${classNames}`}
            onClick={handleClick}
            {...rest}
        >
            {children}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ 
    children, 
    classNames = '', 
    ...rest 
}) => {
    return (
        <div 
            className={`dropdown-header ${classNames}`}
            {...rest}
        >
            {children}
        </div>
    );
};

// Attach sub-components to the main component
HkDropdown.Toggle = Toggle;
HkDropdown.Menu = Menu;
HkDropdown.Item = Item;
HkDropdown.Header = Header;

export default HkDropdown;