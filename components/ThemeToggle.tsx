import React, { useState, useEffect, useRef } from 'react';
import { SunIcon, MoonIcon, MonitorIcon } from './Icons';

interface ThemeToggleProps {
    theme: string;
    setTheme: (theme: string) => void;
}

const THEME_OPTIONS = [
    { name: 'light', icon: <SunIcon className="h-5 w-5" />, label: 'Light' },
    { name: 'dark', icon: <MoonIcon className="h-5 w-5" />, label: 'Dark' },
    { name: 'system', icon: <MonitorIcon className="h-5 w-5" />, label: 'System' },
];

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, setTheme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const CurrentIcon = THEME_OPTIONS.find(opt => opt.name === theme)?.icon || <MonitorIcon className="h-6 w-6" />;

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

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-500 hover:text-theme-main"
                aria-label="Toggle theme"
            >
                {React.cloneElement(CurrentIcon, { className: 'h-6 w-6' })}
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-theme-surface rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-20">
                    <div className="py-1">
                        {THEME_OPTIONS.map(option => (
                            <button
                                key={option.name}
                                onClick={() => {
                                    setTheme(option.name);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left ${
                                    theme === option.name 
                                    ? 'bg-brand-primary/10 text-brand-primary' 
                                    : 'text-theme-main hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                {option.icon}
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThemeToggle;
