import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { Sparkles, Phone, Lock, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in, redirect
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!mobileNumber || !password) {
      setError('Please enter your mobile number and password.');
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(mobileNumber)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      await authService.signInWithMobile(mobileNumber, password);
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err.message || 'Invalid mobile number or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-16rem)] flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-md w-full flex flex-col gap-8 p-8 glass-card">
        
        {/* Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-800 to-gold-400 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-primary-950 dark:text-white uppercase font-serif">
            Sign In to Loyalty Club
          </h2>
          <p className="text-xs text-primary-500 dark:text-primary-400 font-semibold">
            Check your coins, transaction logs, and tier benefits
          </p>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          
          {error && (
            <div className="p-3.5 text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl font-bold text-left">
              {error}
            </div>
          )}

          {/* Mobile Number */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Mobile Number</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-primary-400 pointer-events-none">
                <Phone className="w-4.5 h-4.5" />
              </span>
              <input
                type="tel"
                required
                maxLength={10}
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
                className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-xs focus:outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold uppercase tracking-wider text-primary-455 dark:text-primary-500">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-primary-400 pointer-events-none">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your account password"
                className="w-full pl-10 pr-10 py-2.5 glass-input rounded-xl text-xs focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-primary-400 hover:text-primary-950 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="glass-btn-primary w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Verifying Profile...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer Links */}
        <div className="flex flex-col gap-3.5 text-center mt-2 border-t border-primary-200/50 dark:border-primary-900/35 pt-4">
          <div className="text-xs text-primary-500 font-semibold">
            Don't have a loyalty profile yet?{' '}
            <Link to="/register" className="text-[#c49a30] dark:text-gold-450 hover:underline font-bold">
              Register here
            </Link>
          </div>
          <div className="text-xs">
            <Link to="/admin/login" className="inline-flex items-center gap-1 text-primary-400 hover:text-primary-950 dark:hover:text-white transition-colors font-bold">
              <ShieldCheck className="w-4 h-4 text-[#d4af37]" /> Shop Admin Portal
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
