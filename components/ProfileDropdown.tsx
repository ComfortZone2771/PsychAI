import React, { useEffect, useRef } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { SettingsIcon, CreditCardIcon, CheckSquareIcon, TagIcon, LogOutIcon } from './Icons';

interface ProfileDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    session: Session;
}

const DropdownItem: React.FC<{ icon?: React.ReactNode; label: string; badge?: number; onClick?: () => void; className?: string; }> = ({ icon, label, badge, onClick, className = '' }) => (
    <button onClick={onClick} className={`w-full flex items-center px-4 py-2 text-sm text-left text-theme-main hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors duration-150 ${className}`}>
        {icon && <span className="mr-3 text-theme-secondary">{icon}</span>}
        <span className="flex-grow">{label}</span>
        {badge && (
            <span className="bg-pink-100 text-pink-800 text-xs font-medium px-2 py-0.5 rounded-full dark:bg-pink-900 dark:text-pink-300">{badge}</span>
        )}
    </button>
);

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ isOpen, onClose, session }) => {
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        onClose();
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    const userInitials = session.user.email ? session.user.email.substring(0, 2).toUpperCase() : '??';

    return (
        <div
            ref={dropdownRef}
            className="absolute right-0 mt-2 w-64 bg-theme-surface rounded-lg shadow-xl ring-1 ring-black ring-opacity-5 z-50 overflow-hidden"
        >
            <div className="p-4 border-b border-theme-border">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center h-10 w-10 bg-teal-600 rounded-full text-white font-bold text-lg shrink-0">
                        {userInitials}
                    </div>
                    <div>
                        <p className="font-semibold text-sm text-theme-main truncate max-w-[150px]">{session.user.email}</p>
                        <p className="text-xs text-theme-secondary">Your Account</p>
                    </div>
                </div>
            </div>
            
            <div className="py-1">
                <DropdownItem label="Profile" />
                <DropdownItem label="Offers" badge={2} />
            </div>

            <hr className="border-theme-border" />

            <div className="py-1">
                <p className="px-4 pt-2 pb-1 text-xs font-semibold text-theme-secondary uppercase tracking-wider">Manage Account</p>
                <DropdownItem icon={<CreditCardIcon className="h-5 w-5" />} label="Payment methods" />
                <DropdownItem icon={<CheckSquareIcon className="h-5 w-5" />} label="Subscriptions" />
                <DropdownItem icon={<SettingsIcon className="h-5 w-5" />} label="Settings" />
            </div>

            <hr className="border-theme-border" />

            <div className="py-1">
                 <DropdownItem icon={<TagIcon className="h-5 w-5" />} label="Raise a ticket" />
            </div>
            
            <hr className="border-theme-border" />

            <div className="py-1">
                <DropdownItem onClick={handleSignOut} icon={<LogOutIcon className="h-5 w-5" />} label="Sign Out" className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50" />
            </div>
        </div>
    );
};

export default ProfileDropdown;