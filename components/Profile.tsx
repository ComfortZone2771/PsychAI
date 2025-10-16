import React from 'react';
import Header from './Header';
import Body from './Body';

const Profile: React.FC = () => {
  return (
    <div className="hk-pg-body bg-gray-50 min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="profile-wrap bg-white rounded-lg shadow-md overflow-hidden">
          {/* Profile Background Image */}
          <div className="profile-img-wrap">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-48 flex items-center justify-center">
              <span className="text-gray-500">Profile Background Image</span>
            </div>
          </div>
          
          {/* Profile Content */}
          <div className="profile-content">
            {/* Profile Intro Placeholder */}
            <div className="profile-intro bg-white border-b border-gray-200 p-6">
              <div className="flex items-center">
                <div className="w-24 h-24 rounded-full bg-gray-200 border-2 border-dashed flex items-center justify-center mr-6">
                  <span className="text-gray-500 text-2xl font-bold">U</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">User Name</h2>
                  <p className="text-gray-600 mt-1">Business Manager</p>
                  <div className="flex items-center mt-2 text-sm text-gray-500">
                    <span className="mr-4">📍 San Francisco, CA</span>
                    <span>💼 Companey</span>
                  </div>
                </div>
                <div className="ml-auto">
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
                    Edit Profile
                  </button>
                </div>
              </div>
            </div>
            
            <Header />
            <div className="profile-body">
              <Body />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;