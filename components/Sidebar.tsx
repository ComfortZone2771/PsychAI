import React, { useState } from 'react';
import { HomeIcon, BriefcaseIcon, FilePlusIcon, BarChart2Icon, SettingsIcon, UserIcon, ChevronsLeftIcon, ChevronsRightIcon, ShieldIcon } from './Icons';
import { AppView } from '../types';

interface SidebarProps {
    onNewCase: () => void;
    onSetView: (view: AppView) => void;
    activeView: AppView;
    isCollapsed: boolean;
    onToggle: () => void;
}

const NavItem: React.FC<{ icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean; isCollapsed: boolean; }> = ({ icon, label, onClick, active, isCollapsed }) => (
    <button
        onClick={onClick}
        title={label}
        className={`w-full flex items-center p-3 text-gray-200 rounded-lg transition-colors duration-200 ${ active ? 'bg-brand-sidebar-active text-white' : 'hover:bg-brand-sidebar-active hover:text-white'} ${isCollapsed ? 'justify-center' : ''}`}>
        {icon}
        {!isCollapsed && <span className="ml-4 font-medium whitespace-nowrap overflow-hidden">{label}</span>}
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({ onNewCase, onSetView, activeView, isCollapsed, onToggle }) => {
  const [isHovering, setIsHovering] = useState(false);

  // The sidebar should appear expanded if it's not collapsed, or if it is collapsed AND we're hovering.
  const isEffectivelyExpanded = !isCollapsed || isHovering;

  const handleMouseEnter = () => {
    if (isCollapsed) {
      setIsHovering(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  const handleToggle = () => {
    // If we are currently expanded and are about to collapse,
    // we must first exit the hover state to prevent an immediate re-expansion.
    if (!isCollapsed) {
      handleMouseLeave();
    }
    onToggle();
  };


  return (
    // This outer container reserves the space in the flex layout.
    // Its width is controlled by the persistent `isCollapsed` state (the click).
    <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative shrink-0 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        {/* This inner aside is the visual sidebar. It's positioned absolutely within the container.
            Its width changes on hover, creating the overlay effect without pushing content. */}
        <aside
            className={`absolute top-0 left-0 h-full bg-brand-sidebar text-white flex flex-col shadow-lg z-30 transition-all duration-300 ease-in-out ${isEffectivelyExpanded ? 'w-64' : 'w-20'}`}>
            <div className="flex flex-col h-full p-2 overflow-y-auto">
                <div className={`p-3 mb-4 flex items-center ${isEffectivelyExpanded ? 'flex-row justify-between' : 'flex-col gap-2'}`}>
                    <div className={`flex items-center gap-3 ${!isEffectivelyExpanded ? 'justify-center' : ''}`}>
                         <img src="https://static.wixstatic.com/shapes/f49cf2_80a7529ce92646b5bff84fcc24f72cdc.svg" alt="PsychAI Logo" className={`w-auto transition-all duration-300 ${isEffectivelyExpanded ? 'h-8' : 'h-10'}`} />
                         {isEffectivelyExpanded && <span className="font-bold text-xl whitespace-nowrap text-brand-gold">PsychAI</span>}
                    </div>
                    <button
                        onClick={handleToggle}
                        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="p-1 rounded-md text-gray-300 hover:bg-brand-sidebar-active hover:text-white">
                        {isCollapsed ? <ChevronsRightIcon className="h-5 w-5" /> : <ChevronsLeftIcon className="h-5 w-5" />}
                    </button>
                </div>
                <nav className="flex-1 flex flex-col gap-2">
                    <NavItem 
                        icon={<HomeIcon className="h-6 w-6" />} 
                        label="Overview" 
                        onClick={() => onSetView('overview')}
                        active={activeView === 'overview'}
                        isCollapsed={!isEffectivelyExpanded}
                    />
                    <NavItem 
                        icon={<BriefcaseIcon className="h-6 w-6" />} 
                        label="SMS Cases" 
                        onClick={() => onSetView('assessment')}
                        active={activeView === 'assessment'}
                        isCollapsed={!isEffectivelyExpanded}
                    />
                    <NavItem 
                        icon={<FilePlusIcon className="h-6 w-6" />} 
                        label="New Assessment" 
                        onClick={onNewCase}
                        isCollapsed={!isEffectivelyExpanded}
                    />
                    <NavItem 
                        icon={<BarChart2Icon className="h-6 w-6" />} 
                        label="Reports"
                        isCollapsed={!isEffectivelyExpanded}
                    />
                </nav>
                <div className="mt-auto border-t border-gray-600 pt-2">
                    <NavItem 
                        icon={<UserIcon className="h-6 w-6" />} 
                        label="Profile" 
                        onClick={() => onSetView('profile')}
                        active={activeView === 'profile'}
                        isCollapsed={!isEffectivelyExpanded}
                    />
                    <NavItem 
                        icon={<SettingsIcon className="h-6 w-6" />} 
                        label="Settings" 
                        isCollapsed={!isEffectivelyExpanded}
                    />
                    <div className={`text-center text-xs text-gray-400 mt-2 ${!isEffectivelyExpanded ? 'hidden' : ''}`}>
                        <p>&copy; 2024 PsychAI</p>
                        <a href="#" className="hover:underline">Privacy</a>
                    </div>
                </div>
            </div>
        </aside>
    </div>
  );
};

export default Sidebar;