import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in as admin, redirect to admin dashboard
  React.useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin/dashboard');
    }
  }, [user, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      // 1. Sign in with Supabase Auth
      const authUser = await authService.signInWithEmail(email, password);
      
      // 2. Validate if user is in the admins table
      const isUserAdmin = await authService.checkIsAdmin(authUser.id);
      
      if (!isUserAdmin) {
        // Sign out immediately if not admin
        await authService.signOut();
        throw new Error('Access Denied: You are not registered as an administrator.');
      }

      // Success! Redirect to Admin Dashboard
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error('Admin login failed:', err);
      setError(err.message || 'Invalid email credentials or unauthorized account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(screen-16rem)] flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full flex flex-col gap-8 p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm">
        
        {/* Back Link */}
        <Link to="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors self-start">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Customer Login
        </Link>

        {/* Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-450 flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Store Manager Login
          </h2>
          <p className="text-xs text-zinc-450 dark:text-zinc-500">
            Secure access to Customer Loyalty & Product Catalog controls
          </p>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          
          {error && (
            <div className="p-3.5 text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl font-medium text-left">
              {error}
            </div>
          )}

          {/* Email Address */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Admin Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@beautypoint.com"
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all dark:text-white"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-zinc-555 dark:text-zinc-450">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-450 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-550 hover:to-amber-450 text-white font-semibold rounded-xl text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 mt-2 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Authenticating Manager...
              </>
            ) : (
              'Enter Admin Dashboard'
            )}
          </button>
        </form>

      </div>
    </div>
  );
};
