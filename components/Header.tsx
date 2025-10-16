import React, { useState } from 'react';

// Simple icon component
const MoreVerticalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1"></circle>
    <circle cx="12" cy="5" r="1"></circle>
    <circle cx="12" cy="19" r="1"></circle>
  </svg>
);

// Simple dropdown component
const Dropdown = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative">
      <div onClick={() => setIsOpen(!isOpen)}>
        {children}
      </div>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
          <div className="py-1">
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Action
            </button>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Another action
            </button>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Something else here
            </button>
            <div className="border-t border-gray-100"></div>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Separated link
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple button component
const Button = ({ 
  children, 
  variant = 'primary', 
  onClick,
  className = '',
  ariaLabel
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'soft-secondary';
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}) => {
  const variantClasses = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
    'soft-secondary': 'bg-gray-100 hover:bg-gray-200 text-gray-800'
  };
  
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded ${variantClasses[variant]} ${className}`}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};

// Simple select component
const Select = ({ 
  children, 
  value, 
  onChange,
  className = '',
  ariaLabel = 'Profile options'
}: { 
  children: React.ReactNode; 
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  className?: string;
  ariaLabel?: string;
}) => {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${className}`}
      aria-label={ariaLabel}
    >
      {children}
    </select>
  );
};

// Simple nav component
const Nav = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  return (
    <nav className={className}>
      <ul className="flex list-none">
        {children}
      </ul>
    </nav>
  );
};

const NavItem = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  return (
    <li className={className}>
      {children}
    </li>
  );
};

const NavLink = ({ 
  children, 
  active = false, 
  onClick,
  className = ''
}: { 
  children: React.ReactNode; 
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center h-full px-4 py-2 text-sm font-medium ${
        active 
          ? 'text-blue-600 border-b-2 border-blue-600' 
          : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
      } ${className}`}
    >
      {children}
    </button>
  );
};

const Header = () => {
  const [activeTab, setActiveTab] = useState('tab1');
  const [mobileValue, setMobileValue] = useState('1');
  
  return (
    <header className="profile-header border-b border-gray-200 bg-white flex items-center justify-between p-4">
      {/* Desktop Navigation */}
      <Nav className="nav-line nav-icon nav-light h-12 hidden md:flex">
        <NavItem>
          <NavLink 
            active={activeTab === 'tab1'} 
            onClick={() => setActiveTab('tab1')}
          >
            <span className="nav-link-text">Profile</span>
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink 
            active={activeTab === 'tab2'} 
            onClick={() => setActiveTab('tab2')}
          >
            <span className="nav-link-text">Network</span>
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink 
            active={activeTab === 'tab3'} 
            onClick={() => setActiveTab('tab3')}
          >
            <span className="nav-link-text">Subscription</span>
          </NavLink>
        </NavItem>
      </Nav>
      
      {/* Mobile Select */}
      <div className="md:hidden flex items-center me-2">
        <Select 
          value={mobileValue} 
          onChange={(e) => setMobileValue(e.target.value)}
          className="max-w-[200px]"
          ariaLabel="Select profile section"
        >
          <option value="1">Profile</option>
          <option value="2">Teams</option>
          <option value="3">Projects</option>
          <option value="4">Connection</option>
        </Select>
      </div>
      
      {/* Profile Options */}
      <div className="profile-options-wrap">
        <Dropdown>
          <Button 
            variant="soft-secondary" 
            className="p-2 btn-icon"
            ariaLabel="More options"
          >
            <span className="icon">
              <MoreVerticalIcon />
            </span>
          </Button>
        </Dropdown>
      </div>
    </header>
  );
};

export default Header;