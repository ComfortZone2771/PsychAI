import React from 'react';

// Simple badge component
const Badge = ({ 
  variant = 'primary', 
  indicator = false,
  className = ''
}: { 
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
  indicator?: boolean;
  className?: string;
}) => {
  const variantClasses = {
    primary: 'bg-blue-500',
    secondary: 'bg-gray-500',
    success: 'bg-green-500',
    danger: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-300',
    light: 'bg-gray-100',
    dark: 'bg-gray-800'
  };
  
  if (indicator) {
    return (
      <span className={`absolute rounded-full ${variantClasses[variant]} ${className} hk-badge-indicator`}></span>
    );
  }
  
  return (
    <span className={`inline-block px-2 py-1 text-xs font-medium text-white rounded ${variantClasses[variant]} ${className}`}>
    </span>
  );
};

// Simple tooltip component
const Tooltip = ({ 
  children, 
  title, 
  placement = 'top'
}: { 
  children: React.ReactNode; 
  title: string;
  placement?: 'top' | 'right' | 'bottom' | 'left';
}) => {
  return (
    <div className="relative inline-block group">
      {children}
      <div className={`hk-tooltip-wrapper hk-tooltip-${placement}`}>
        {title}
        <div className="hk-tooltip-arrow" />
      </div>
    </div>
  );
};

// Simple card component
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  return (
    <div className={`bg-white rounded-lg shadow ${className}`}>
      {children}
    </div>
  );
};

const CardBody = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  );
};

// Simple link component
const LinkComponent = ({ 
  children, 
  to,
  className = ''
}: { 
  children: React.ReactNode; 
  to: string;
  className?: string;
}) => {
  return (
    <a href={to} className={`text-blue-500 hover:text-blue-700 ${className}`}>
      {children}
    </a>
  );
};

const ProfileIntro = () => {
  return (
    <div className="profile-intro border-b border-gray-200">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex flex-col md:flex-row items-center md:items-start">
          <div className="relative mb-4 md:mb-0 md:mr-6">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                <span className="text-gray-500 text-2xl font-bold">KJ</span>
              </div>
            </div>
            <Badge variant="success" indicator className="absolute bottom-1 right-1" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start">
              <h4 className="text-2xl font-bold text-gray-900">Kate Jones</h4>
              <Tooltip title="Top endorsed" placement="top">
                <span className="group ml-2">
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </span>
              </Tooltip>
            </div>
            <p className="text-gray-600 mt-1">
              Venenatis tellus in metus vulputate
            </p>
            <ul className="list-none text-sm mt-3 mb-0 flex flex-col sm:flex-row justify-center md:justify-start">
              <li className="flex items-center mb-2 sm:mb-0 sm:mr-4">
                <svg className="w-4 h-4 mr-1 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
                <span>
                  <LinkComponent to="#" className="mr-1">Co-Founder,</LinkComponent>
                  <LinkComponent to="#">Jampack</LinkComponent>
                </span>
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 mr-1 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span>
                  <LinkComponent to="#" className="mr-1">San Francisco,</LinkComponent>
                  <LinkComponent to="#">US</LinkComponent>
                </span>
              </li>
            </ul>
          </div>
          <div className="mt-4 md:mt-0">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileIntro;
