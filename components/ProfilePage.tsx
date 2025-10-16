import React, { useState, useRef, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase, supabaseApi } from '../services/supabaseClient';
import { UserProfile } from '../types';
import { UploadIcon } from './Icons';

interface ProfilePageProps {
    session: Session;
    profile: UserProfile | null;
    onUpdateProfile: (data: Partial<UserProfile>) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ session, profile, onUpdateProfile }) => {
    const [activeTab, setActiveTab] = useState('tabBlock1');
    const [firstName, setFirstName] = useState(profile?.first_name || '');
    const [lastName, setLastName] = useState(profile?.surname || '');
    const [email, setEmail] = useState(session.user.email || '');
    const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
    const [location, setLocation] = useState(profile?.location || '');
    const [bio, setBio] = useState(profile?.bio || '');
    const [website, setWebsite] = useState(profile?.website || '');
    const [phone, setPhone] = useState(profile?.phone || '');
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [keepPhonePrivate, setKeepPhonePrivate] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (profile) {
            setFirstName(profile.first_name || '');
            setLastName(profile.surname || '');
            setAvatarUrl(profile.avatar_url || '');
            setLocation(profile.location || '');
            setBio(profile.bio || '');
            setWebsite(profile.website || '');
            setPhone(profile.phone || '');
        }
    }, [profile]);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        setUploadError(null);

        try {
            // Remove old avatar if exists
            if (profile?.avatar_url) {
                const oldAvatarPath = profile.avatar_url.split('/').pop();
                if (oldAvatarPath) {
                    const { error: removeError } = await supabase.storage.from('avatars').remove([oldAvatarPath]);
                    if (removeError) console.warn('Failed to remove old avatar:', removeError);
                }
            }

            // Upload new avatar
            const fileExt = file.name.split('.').pop();
            const fileName = `${session.user.id}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, {
                upsert: true
            });

            if (uploadError) throw uploadError;

            // Get public URL
            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
            
            setAvatarUrl(publicUrl);
            onUpdateProfile({ avatar_url: publicUrl });
        } catch (error: any) {
            console.error('Error uploading avatar:', error);
            setUploadError(error.message || 'Failed to upload avatar');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updates = {
                first_name: firstName,
                last_name: lastName,
                location: location,
                bio: bio,
                website: website,
                phone: phone,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabaseApi
                .from('profiles')
                .update(updates)
                .eq('id', session.user.id);

            if (error) throw error;
            
            onUpdateProfile(updates);
            alert('Profile updated successfully');
        } catch (error: any) {
            console.error('Error updating profile:', error);
            alert(error.message || 'Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreateProfile = async () => {
        if (!firstName.trim() || !lastName.trim()) {
            alert('Please enter both first name and last name');
            return;
        }
        
        setIsCreating(true);
        try {
            // First, ensure there's at least one organization
            let organizationId;
            const { data: orgData, error: orgError } = await supabaseApi
                .from('organizations')
                .select('id')
                .limit(1);
            
            if (orgError) throw orgError;
            
            // If no organization exists, create a default one
            if (!orgData || orgData.length === 0) {
                const { data: newOrg, error: newOrgError } = await supabaseApi
                    .from('organizations')
                    .insert({ name: 'Default Organization' })
                    .select('id')
                    .single();
                
                if (newOrgError) throw newOrgError;
                organizationId = newOrg.id;
            } else {
                organizationId = orgData[0].id;
            }
            
            const newProfile = {
                id: session.user.id,
                first_name: firstName,
                last_name: lastName,
                email: email,
                location: location,
                bio: bio,
                website: website,
                phone: phone,
                organization_id: organizationId,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabaseApi
                .from('profiles')
                .insert(newProfile);

            if (error) throw error;
            
            onUpdateProfile({ 
                first_name: firstName, 
                surname: lastName, 
                location, 
                bio, 
                website, 
                phone,
                organization_id: organizationId 
            });
            alert('Profile created successfully');
        } catch (error: any) {
            console.error('Error creating profile:', error);
            alert('Failed to create profile: ' + (error.message || 'Unknown error'));
        } finally {
            setIsCreating(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
    };

    const initials = profile ? 
        `${profile.first_name?.substring(0, 1) || ''}${profile.surname?.substring(0, 1) || ''}` :
        session.user.email?.substring(0, 2).toUpperCase() || '??';

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="hk-pg-header pt-7 pb-4">
                <h1 className="text-3xl font-bold text-theme-main mb-2">Edit Profile</h1>
                <p className="text-theme-secondary">The Avatar component is used to represent a user, and displays the profile picture, initials or fallback icon.</p>
            </div>
            
            <div className="hk-pg-body">
                <div className="edit-profile-wrap flex flex-col lg:flex-row gap-6">
                    {/* Sidebar Navigation */}
                    <div className="lg:w-1/4">
                        <div className="nav-profile bg-theme-surface rounded-lg shadow p-4">
                            <div className="nav-header mb-4">
                                <span className="text-lg font-semibold text-theme-main">Account</span>
                            </div>
                            <ul className="nav-light nav-vertical space-y-2" role="tablist">
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-tabBlock1" 
                                        aria-controls="tabpane-tabBlock1" 
                                        aria-selected={activeTab === 'tabBlock1'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'tabBlock1' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('tabBlock1')}
                                    >
                                        <span className="nav-link-text">Public Profile</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-tabBlock2" 
                                        aria-controls="tabpane-tabBlock2" 
                                        aria-selected={activeTab === 'tabBlock2'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'tabBlock2' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('tabBlock2')}
                                    >
                                        <span className="nav-link-text">Account Settings</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-tabBlock3" 
                                        aria-controls="tabpane-tabBlock3" 
                                        aria-selected={activeTab === 'tabBlock3'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'tabBlock3' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('tabBlock3')}
                                    >
                                        <span className="nav-link-text">Privacy Settings</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-tabBlock4" 
                                        aria-controls="tabpane-tabBlock4" 
                                        aria-selected={activeTab === 'tabBlock4'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'tabBlock4' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('tabBlock4')}
                                    >
                                        <span className="nav-link-text">Login & Security</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-notifications" 
                                        aria-controls="tabpane-notifications" 
                                        aria-selected={activeTab === 'notifications'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'notifications' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('notifications')}
                                    >
                                        <span className="nav-link-text">Notifications</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-connections" 
                                        aria-controls="tabpane-connections" 
                                        aria-selected={activeTab === 'connections'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'connections' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('connections')}
                                    >
                                        <span className="nav-link-text">Connections</span>
                                    </button>
                                </li>
                                <li className="nav-item" role="presentation">
                                    <button 
                                        role="tab" 
                                        id="tab-billing" 
                                        aria-controls="tabpane-billing" 
                                        aria-selected={activeTab === 'billing'}
                                        className={`nav-link w-full text-left px-4 py-2 rounded-md transition-colors ${
                                            activeTab === 'billing' 
                                                ? 'bg-brand-primary text-white' 
                                                : 'text-theme-secondary hover:bg-theme-input'
                                        }`} 
                                        onClick={() => setActiveTab('billing')}
                                    >
                                        <span className="nav-link-text">Billing Info</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                    
                    {/* Main Content Area */}
                    <div className="lg:w-3/4">
                        <div className="tab-content bg-theme-surface rounded-lg shadow p-6">
                            {/* Public Profile Tab */}
                            <div 
                                role="tabpanel" 
                                id="tabpane-tabBlock1" 
                                aria-labelledby="tab-tabBlock1" 
                                className={`fade tab-pane ${activeTab === 'tabBlock1' ? 'block' : 'hidden'}`}
                            >
                                <form>
                                    <div className="mb-8">
                                        <div className="flex flex-col md:flex-row items-center gap-8">
                                            <div className="flex-shrink-0">
                                                <div className="avatar avatar-rounded w-32 h-32">
                                                    {avatarUrl ? (
                                                        <img alt="user" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow" src={avatarUrl} />
                                                    ) : (
                                                        <div className="w-32 h-32 bg-gradient-to-br from-teal-500 to-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow">
                                                            {initials}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <button 
                                                    type="button" 
                                                    onClick={handleAvatarClick}
                                                    className="btn-file mb-3 bg-brand-primary hover:bg-brand-primary-hover text-white font-medium py-2 px-4 rounded-md transition-colors"
                                                    disabled={isUploading}
                                                    aria-label="Upload photo"
                                                >
                                                    {isUploading ? 'Uploading...' : 'Upload Photo'}
                                                </button>
                                                <input 
                                                    ref={fileInputRef}
                                                    onChange={handleFileChange}
                                                    className="hidden" 
                                                    type="file" 
                                                    accept="image/*"
                                                    aria-label="Choose file"
                                                />
                                                <div className="form-text text-theme-secondary text-sm">
                                                    For better preview recommended size is 450px x 450px. Max size 5mb.
                                                </div>
                                                {uploadError && (
                                                    <div className="text-red-500 mt-2" role="alert">{uploadError}</div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="border-t border-theme-border my-6">
                                        <h2 className="text-xl font-semibold text-theme-main mt-6 mb-4">Personal Info</h2>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="firstName">First Name</label>
                                            <input 
                                                className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                                type="text" 
                                                id="firstName"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                aria-label="First name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="lastName">Last Name</label>
                                            <input 
                                                className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                                type="text" 
                                                id="lastName"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                aria-label="Last name"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="location">Location</label>
                                        <input 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                            type="text" 
                                            id="location"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            aria-label="Location"
                                        />
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="bio">Bio</label>
                                        <textarea 
                                            rows={4} 
                                            placeholder="Write an internal note" 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                            id="bio"
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            aria-label="Bio"
                                        ></textarea>
                                        <div className="form-text text-theme-secondary text-sm mt-2">
                                            Brief bio about yourself. This will be displayed on your profile page.
                                        </div>
                                    </div>
                                    
                                    <div className="border-t border-theme-border my-6">
                                        <h2 className="text-xl font-semibold text-theme-main mt-6 mb-4">Additional Info</h2>
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="website">Personal Website</label>
                                        <input 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                            type="text" 
                                            id="website"
                                            value={website}
                                            onChange={(e) => setWebsite(e.target.value)}
                                            aria-label="Personal website"
                                        />
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="phone">Phone</label>
                                        <input 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                            type="tel" 
                                            id="phone"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            aria-label="Phone number"
                                        />
                                    </div>
                                    
                                    <div className="flex justify-end">
                                        <button 
                                            type="button" 
                                            onClick={profile ? handleSave : handleCreateProfile}
                                            disabled={isSaving || isCreating}
                                            className="bg-brand-primary hover:bg-brand-primary-hover text-white font-medium py-2 px-6 rounded-md transition-colors disabled:opacity-50"
                                        >
                                            {profile ? (isSaving ? 'Saving...' : 'Save Changes') : (isCreating ? 'Creating...' : 'Create Profile')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                            
                            {/* Account Settings Tab */}
                            <div 
                                role="tabpanel" 
                                id="tabpane-tabBlock2" 
                                aria-labelledby="tab-tabBlock2" 
                                className={`fade tab-pane ${activeTab === 'tabBlock2' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-4">Account Settings</h2>
                                <p className="text-theme-secondary mb-6">The Avatar component is used to represent a user, and displays the profile picture, initials or fallback icon.</p>
                                
                                <form>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="username">Username</label>
                                            <input 
                                                className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                                type="text" 
                                                id="username"
                                                value={session.user.email?.split('@')[0] || ''}
                                                readOnly
                                                aria-label="Username"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="email">Email</label>
                                            <input 
                                                className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                                type="text" 
                                                id="email"
                                                value={email}
                                                readOnly
                                                aria-label="Email"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="url">URL</label>
                                        <input 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                            type="text" 
                                            id="url"
                                            value={website}
                                            onChange={(e) => setWebsite(e.target.value)}
                                            aria-label="URL"
                                        />
                                    </div>
                                    
                                    <div className="border-t border-theme-border my-6">
                                        <h3 className="text-lg font-semibold text-theme-main mt-6 mb-4">Tracking Code</h3>
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-theme-main mb-2" htmlFor="trackingCode">Google Analytics tracking code</label>
                                        <input 
                                            className="w-full px-3 py-2 border border-theme-border rounded-md bg-theme-input text-theme-main focus:outline-none focus:ring-2 focus:ring-brand-primary" 
                                            type="text" 
                                            id="trackingCode"
                                            placeholder="UA-0000000-0"
                                            aria-label="Google Analytics tracking code"
                                        />
                                        <div className="form-text text-theme-secondary text-sm mt-2">
                                            Track shot and profile views in your Google analytics account, eg. UA-0000000-0
                                        </div>
                                    </div>
                                    
                                    <div className="border-t border-theme-border my-6">
                                        <h3 className="text-lg font-semibold text-theme-main mt-6 mb-4">Account Changes</h3>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <h4 className="text-md font-medium text-theme-main mb-2">Delete Account</h4>
                                            <div className="form-text text-theme-secondary text-sm">
                                                Delete account and all your data
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <button type="button" className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition-colors">
                                                Close account
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end mt-6">
                                        <button 
                                            type="button" 
                                            onClick={handleSave}
                                            disabled={isSaving}
                                            className="bg-brand-primary hover:bg-brand-primary-hover text-white font-medium py-2 px-6 rounded-md transition-colors disabled:opacity-50"
                                        >
                                            {isSaving ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                            
                            {/* Privacy Settings Tab */}
                            <div 
                                role="tabpanel" 
                                id="tabpane-tabBlock3" 
                                aria-labelledby="tab-tabBlock3" 
                                className={`fade tab-pane ${activeTab === 'tabBlock3' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-6">Privacy Settings</h2>
                                
                                <form>
                                    <div className="space-y-6">
                                        <div className="flex items-start">
                                            <div className="flex items-center h-5">
                                                <input 
                                                    id="customChecks1" 
                                                    type="checkbox"
                                                    className="w-4 h-4 text-brand-primary border-theme-border rounded focus:ring-brand-primary"
                                                    aria-label="Let others find me by email address"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm">
                                                <label htmlFor="customChecks1" className="font-medium text-theme-main">
                                                    let others find me by email address
                                                </label>
                                                <div className="form-text text-theme-secondary text-sm mt-1">
                                                    People who have your email address will be able to connect you by Jampack
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="border-t border-theme-border"></div>
                                        
                                        <div className="flex items-start">
                                            <div className="flex items-center h-5">
                                                <input 
                                                    id="customChecks2" 
                                                    type="checkbox"
                                                    checked={keepPhonePrivate}
                                                    onChange={(e) => setKeepPhonePrivate(e.target.checked)}
                                                    className="w-4 h-4 text-brand-primary border-theme-border rounded focus:ring-brand-primary"
                                                    aria-label="Keep my phone number private"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm">
                                                <label htmlFor="customChecks2" className="font-medium text-theme-main">
                                                    Keep my phone number private
                                                </label>
                                                <div className="form-text text-theme-secondary text-sm mt-1">
                                                    No one can find you by your phone number. Your phone number will not be shared with your contact anymore.
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="border-t border-theme-border"></div>
                                        
                                        <div className="flex items-start">
                                            <div className="flex items-center h-5">
                                                <input 
                                                    id="customChecks3" 
                                                    type="checkbox"
                                                    className="w-4 h-4 text-brand-primary border-theme-border rounded focus:ring-brand-primary"
                                                    aria-label="All Keep my location sharing on"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm">
                                                <label htmlFor="customChecks3" className="font-medium text-theme-main">
                                                    All Keep my location sharing on
                                                </label>
                                                <div className="form-text text-theme-secondary text-sm mt-1">
                                                    Jmapack webapp shares your location wherever you go
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="border-t border-theme-border"></div>
                                        
                                        <div className="flex items-start">
                                            <div className="flex items-center h-5">
                                                <input 
                                                    id="customChecks4" 
                                                    type="checkbox"
                                                    className="w-4 h-4 text-brand-primary border-theme-border rounded focus:ring-brand-primary"
                                                    aria-label="Share data through select partnerships"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm">
                                                <label htmlFor="customChecks4" className="font-medium text-theme-main">
                                                    Share data through select partnerships
                                                </label>
                                                <div className="form-text text-theme-secondary text-sm mt-1">
                                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque condimentum mauris volutpat enim ornare iaculis. Curabitur euismod rutrum lorem id lobortis. Cras ut ex dui. Nulla sed blandit tortor. In quam diam, efficitur sit amet pulvinar eget, consequat placerat arcu.
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end mt-8">
                                        <button type="button" className="bg-brand-primary hover:bg-brand-primary-hover text-white font-medium py-2 px-6 rounded-md transition-colors">
                                            Save Changes
                                        </button>
                                    </div>
                                </form>
                            </div>
                            
                            {/* Other tabs would follow the same pattern */}
                            <div 
                                role="tabpanel" 
                                id="tabpane-tabBlock4" 
                                aria-labelledby="tab-tabBlock4" 
                                className={`fade tab-pane ${activeTab === 'tabBlock4' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-4">Login & Security</h2>
                                <p className="text-theme-secondary">Security settings and login options.</p>
                                {/* Content for Login & Security tab */}
                            </div>
                            
                            <div 
                                role="tabpanel" 
                                id="tabpane-notifications" 
                                aria-labelledby="tab-notifications" 
                                className={`fade tab-pane ${activeTab === 'notifications' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-4">Notifications</h2>
                                <p className="text-theme-secondary">Manage your notification preferences.</p>
                                {/* Content for Notifications tab */}
                            </div>
                            
                            <div 
                                role="tabpanel" 
                                id="tabpane-connections" 
                                aria-labelledby="tab-connections" 
                                className={`fade tab-pane ${activeTab === 'connections' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-4">Connections</h2>
                                <p className="text-theme-secondary">Manage your social connections and integrations.</p>
                                {/* Content for Connections tab */}
                            </div>
                            
                            <div 
                                role="tabpanel" 
                                id="tabpane-billing" 
                                aria-labelledby="tab-billing" 
                                className={`fade tab-pane ${activeTab === 'billing' ? 'block' : 'hidden'}`}
                            >
                                <h2 className="text-2xl font-bold text-theme-main mb-4">Billing Info</h2>
                                <p className="text-theme-secondary">Manage your billing information and payment methods.</p>
                                {/* Content for Billing Info tab */}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;