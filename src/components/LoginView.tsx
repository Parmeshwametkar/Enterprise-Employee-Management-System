import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, UserCheck, AlertTriangle, Key } from 'lucide-react';
import { UserSession, Role } from '../types';

interface LoginViewProps {
  onLoginSuccess: (session: UserSession) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('admin@enterprise.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);

    // Simulate enterprise security authenticating with BCrypt/JWT filter
    setTimeout(() => {
      setIsLoading(false);
      if (email === 'admin@enterprise.com' && password === 'admin123') {
        onLoginSuccess({
          id: 'EMP1001',
          email: 'sarah.connor@enterprise.com',
          firstName: 'Sarah',
          lastName: 'Connor',
          role: 'ADMIN',
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Engineering',
          designation: 'VP of Engineering'
        });
      } else if (email === 'hr@enterprise.com' && password === 'hr123') {
        onLoginSuccess({
          id: 'EMP1002',
          email: 'marcus.aurelius@enterprise.com',
          firstName: 'Marcus',
          lastName: 'Aurelius',
          role: 'HR',
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Human Resources',
          designation: 'HR Director'
        });
      } else if (email === 'employee@enterprise.com' && password === 'emp123') {
        onLoginSuccess({
          id: 'EMP1003',
          email: 'neo@enterprise.com',
          firstName: 'Thomas',
          lastName: 'Anderson',
          role: 'EMPLOYEE',
          avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Product Management',
          designation: 'Principal Product Lead'
        });
      } else {
        setError('Invalid enterprise credentials. Please try admin@enterprise.com (pwd: admin123) or use the quick role selectors.');
      }
    }, 800);
  };

  const handleQuickLogin = (role: Role) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (role === 'ADMIN') {
        onLoginSuccess({
          id: 'EMP1001',
          email: 'sarah.connor@enterprise.com',
          firstName: 'Sarah',
          lastName: 'Connor',
          role: 'ADMIN',
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Engineering',
          designation: 'VP of Engineering'
        });
      } else if (role === 'HR') {
        onLoginSuccess({
          id: 'EMP1002',
          email: 'marcus.aurelius@enterprise.com',
          firstName: 'Marcus',
          lastName: 'Aurelius',
          role: 'HR',
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Human Resources',
          designation: 'HR Director'
        });
      } else {
        onLoginSuccess({
          id: 'EMP1003',
          email: 'neo@enterprise.com',
          firstName: 'Thomas',
          lastName: 'Anderson',
          role: 'EMPLOYEE',
          avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200',
          department: 'Product Management',
          designation: 'Principal Product Lead'
        });
      }
    }, 400);
  };

  return (
    <div id="login_container" className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 px-4 transition-colors duration-300">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4">
            <ShieldCheck id="login_shield_icon" className="h-7 w-7" />
          </div>
          <h2 id="login_title" className="text-3xl font-sans font-bold text-gray-900 dark:text-white tracking-tight">
            Enterprise Portal
          </h2>
          <p id="login_subtitle" className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Sign in to access your HRMS workstation
          </p>
        </div>

        {error && (
          <div id="login_error_alert" className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 p-3 rounded-lg flex items-start gap-2 border border-red-200 dark:border-red-900/30 text-sm">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md space-y-4">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Corporate Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent text-sm transition"
                  placeholder="name@enterprise.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Security Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent text-sm transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                defaultChecked
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-gray-700 dark:text-gray-300 select-none">
                Remember this terminal
              </label>
            </div>
            <a href="#" onClick={(e) => { e.preventDefault(); setError('Password recovery requires Active Directory synchronization. Contact IT Helpdesk.'); }} className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Issuing JWT Ticket...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Key className="h-4 w-4" /> Secure Enterprise Sign In
              </span>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-200 dark:border-slate-700 pt-6">
          <p className="text-xs text-center font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider mb-3">
            Quick Simulation Roles
          </p>
          <div id="login_quick_roles" className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('ADMIN')}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:border-blue-300 dark:hover:border-blue-900/50 transition cursor-pointer"
            >
              <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400 mb-1" />
              <span className="text-[10px] font-semibold">ADMIN</span>
              <span className="text-[9px] text-gray-400">Sarah C.</span>
            </button>

            <button
              onClick={() => handleQuickLogin('HR')}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-950/20 hover:border-green-300 dark:hover:border-green-900/50 transition cursor-pointer"
            >
              <UserCheck className="h-5 w-5 text-green-600 dark:text-green-400 mb-1" />
              <span className="text-[10px] font-semibold">HR</span>
              <span className="text-[9px] text-gray-400">Marcus A.</span>
            </button>

            <button
              onClick={() => handleQuickLogin('EMPLOYEE')}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-950/20 hover:border-purple-300 dark:hover:border-purple-900/50 transition cursor-pointer"
            >
              <UserCheck className="h-5 w-5 text-purple-600 dark:text-purple-400 mb-1" />
              <span className="text-[10px] font-semibold">EMPLOYEE</span>
              <span className="text-[9px] text-gray-400">Thomas A.</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
