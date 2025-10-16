import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { CpuIcon, LoaderIcon, EyeIcon, EyeOffIcon } from './Icons';

// Simple SVG icon components for social buttons
const GoogleIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.222 0-9.519-3.357-11.187-7.91l-6.522 5.023C9.505 39.556 16.227 44 24 44z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.011 35.195 44 30.023 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
);

const FacebookIcon = () => (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"></path>
    </svg>
);

const AuthInput = ({ id, label, placeholder, type = "text", value, onChange, required = false, children }: any) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-theme-secondary">{label}</label>
        <div className="mt-1 relative">
            <input
                id={id}
                name={id}
                type={type}
                required={required}
                value={value}
                onChange={onChange}
                className="w-full p-3 bg-theme-input border border-theme-border rounded-md focus:ring-brand-primary focus:border-brand-primary"
                placeholder={placeholder}
            />
            {children}
        </div>
    </div>
);

export default function Auth() {
    const [isSignUp, setIsSignUp] = useState(true);
    const [loading, setLoading] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [surname, setSurname] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSignUp = async () => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: `${firstName} ${surname}`.trim(),
                    first_name: firstName,
                    surname: surname,
                    username: username, // The backend trigger likely expects 'username', which holds the org name.
                }
            }
        });
        if (error) {
            setError(error.message);
        } else {
            setMessage('Success! Please check your email to confirm your account.');
            setError('');
        }
    };

    const handleSignIn = async () => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) {
            setError(error.message);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);
        if (isSignUp) {
            await handleSignUp();
        } else {
            await handleSignIn();
        }
        setLoading(false);
    };

    const leftPanelBg = `url('https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=2874&auto=format&fit=crop')`;

    return (
        <div className="min-h-screen bg-theme-subtle flex font-sans">
            {/* Left Decorative Panel */}
            <div
                className="hidden md:flex md:w-5/12 lg:w-4/12 bg-gray-800 text-white p-12 flex-col justify-between relative bg-cover bg-center"
                style={{ backgroundImage: leftPanelBg }}
            >
                <div className="absolute inset-0 bg-gray-900 bg-opacity-60"></div>
                <div className="relative z-10">
                    <img src="https://static.wixstatic.com/shapes/f49cf2_80a7529ce92646b5bff84fcc24f72cdc.svg" alt="PsychAI Logo" className="h-10 w-auto" />
                    <h2 className="text-3xl font-bold mt-8">AI-Powered Insights for Modern Psychology</h2>
                    <p className="mt-4 opacity-80">Streamline assessments, generate defensible reports, and unlock deeper understanding with our intelligent platform.</p>
                </div>
                <div className="relative z-10 text-sm opacity-70">
                    &copy; 2025 PsychAI. All Rights Reserved.
                </div>
            </div>

            {/* Right Auth Panel */}
            <div className="w-full md:w-7/12 lg:w-8/12 flex flex-col justify-center p-4 sm:p-6 lg:p-8">
                <div className="w-full max-w-md mx-auto">
                    <div className="text-center mb-8">
                        <a href="#" className="inline-block mb-4">
                            <img src="https://static.wixstatic.com/shapes/f49cf2_80a7529ce92646b5bff84fcc24f72cdc.svg" alt="PsychAI Logo" className="h-12 w-auto mx-auto" />
                        </a>
                        <h1 className="text-3xl font-bold text-theme-main">
                            {isSignUp ? 'Create an Account' : 'Welcome Back'}
                        </h1>
                        <p className="text-theme-secondary mt-2">
                           {isSignUp ? 'Start your journey with us today.' : 'Sign in to continue to your dashboard.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button type="button" className="w-full flex justify-center items-center gap-3 py-2.5 px-4 border border-theme-border rounded-md text-sm font-medium text-theme-main hover:bg-theme-subtle transition-all">
                            <GoogleIcon />
                            Google
                        </button>
                         <button type="button" className="w-full flex justify-center items-center gap-3 py-2.5 px-4 border border-theme-border rounded-md text-sm font-medium text-theme-main hover:bg-theme-subtle transition-all">
                            <FacebookIcon />
                            Facebook
                        </button>
                    </div>
                    
                     <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-theme-border"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-3 bg-theme-subtle text-theme-secondary">Or</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {isSignUp && (
                            <>
                                <div className="grid sm:grid-cols-2 gap-5">
                                     <AuthInput
                                        id="firstName"
                                        label="First Name"
                                        placeholder="Enter your first name"
                                        value={firstName}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                                        required
                                    />
                                    <AuthInput
                                        id="surname"
                                        label="Surname"
                                        placeholder="Enter your surname"
                                        value={surname}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSurname(e.target.value)}
                                        required
                                    />
                                </div>
                                <AuthInput
                                    id="username"
                                    label="Organization"
                                    placeholder="Your Organization Name"
                                    value={username}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                                    required
                                />
                            </>
                        )}
                        
                        <AuthInput
                            id="email"
                            label="Email"
                            placeholder="Enter your email"
                            type="email"
                            value={email}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                            required
                        />

                        <AuthInput
                            id="password"
                            label="Password"
                            placeholder="6+ characters"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            required
                        >
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-4 flex items-center text-sm font-semibold text-theme-secondary hover:text-theme-main">
                                {showPassword ? <EyeOffIcon className="h-5 w-5"/> : <EyeIcon className="h-5 w-5"/>}
                            </button>
                        </AuthInput>
                        
                        {isSignUp && (
                            <div className="flex items-start">
                                <input id="terms" name="terms" type="checkbox" className="h-4 w-4 mt-0.5 text-brand-primary border-gray-300 rounded focus:ring-brand-primary" required/>
                                <label htmlFor="terms" className="ml-2 block text-xs text-gray-500">
                                    I have read and agree with the <a href="#" className="font-medium text-brand-primary hover:underline">Terms of use</a> and <a href="#" className="font-medium text-brand-primary hover:underline">Privacy policy</a>.
                                </label>
                            </div>
                        )}

                        <div>
                            <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400 transition-all">
                                {loading && <LoaderIcon className="h-5 w-5" />}
                                {loading ? 'Processing...' : (isSignUp ? 'Create account' : 'Sign In')}
                            </button>
                        </div>
                    </form>
                    
                    {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}
                    {message && <p className="mt-4 text-center text-sm text-green-600">{message}</p>}

                    <p className="mt-8 text-center text-sm text-theme-secondary">
                        {isSignUp ? 'Already a member?' : "Don't have an account?"}
                        <button onClick={() => { setIsSignUp(!isSignUp); setMessage(''); setError(''); }} className="ml-1 font-semibold text-brand-primary hover:text-brand-primary-hover">
                             {isSignUp ? 'Sign In' : 'Sign Up'}
                        </button>
                    </p>
                </div>
                <footer className="text-center mt-8 text-xs text-theme-secondary">
                    <p>PsychAI © 2025 All rights reserved.</p>
                    <div className="mt-2">
                        <a href="#" className="hover:underline">Privacy Policy</a>
                        <span className="mx-2">|</span>
                        <a href="#" className="hover:underline">T&amp;C</a>
                        <span className="mx-2">|</span>
                        <a href="#" className="hover:underline">System Status</a>
                    </div>
                </footer>
            </div>
        </div>
    );
}