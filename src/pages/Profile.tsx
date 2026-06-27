import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import {
  User,
  Phone,
  Mail,
  Camera,
  Loader2,
  CheckCircle,
  AlertCircle,
  LogOut
} from 'lucide-react';

export const Profile: React.FC = () => {
  const { customer, refreshProfile, user, signOut, wallet } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(customer?.full_name || '');
  const [mobileNumber, setMobileNumber] = useState(customer?.mobile_number || '');
  
  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  React.useEffect(() => {
    if (customer) {
      setFullName(customer.full_name);
      setMobileNumber(customer.mobile_number);
    }
  }, [customer]);

  if (!customer || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50 dark:bg-[#161413] text-primary-950 dark:text-white relative z-10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary-850 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-primary-400 font-semibold">Loading profile details...</p>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!fullName.trim() || !mobileNumber.trim()) {
      setMessage({ text: 'Name and mobile number are required.', type: 'error' });
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(mobileNumber)) {
      setMessage({ text: 'Please enter a valid 10-digit mobile number.', type: 'error' });
      return;
    }

    setUpdating(true);
    try {
      await customerService.updateCustomerProfile(user.id, {
        full_name: fullName.trim(),
        mobile_number: mobileNumber.trim(),
      });
      await refreshProfile();
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err: any) {
      console.error('Profile update failed:', err);
      setMessage({ text: err.message || 'Failed to update profile.', type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select an image file.', type: 'error' });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setMessage({ text: 'Image size should be less than 3MB.', type: 'error' });
      return;
    }

    setUploadingAvatar(true);
    setMessage(null);
    try {
      const publicUrl = await productService.uploadProfilePicture(file, user.id);
      await customerService.updateCustomerProfile(user.id, {
        profile_picture_url: publicUrl,
      });
      await refreshProfile();
      setMessage({ text: 'Profile picture updated successfully!', type: 'success' });
    } catch (err: any) {
      console.error('Avatar upload failed:', err);
      setMessage({ text: 'Upload failed. Verify storage buckets.', type: 'error' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Generate dynamic referral affiliate code
  const referralCode = customer
    ? `BP-${customer.customer_id.substring(0, 6).toUpperCase()}`
    : 'BP-90YRJ6';

  return (
    <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-6 text-left relative z-10">
      
      {/* 1. Top Profile Summary Card (Matches screenshot exactly) */}
      <div className="glass-card p-6 rounded-[28px] flex flex-col items-center gap-4 text-center">
        {/* Avatar circle */}
        <div className="relative group">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/60 dark:border-primary-950 bg-primary-100/50 dark:bg-zinc-950 flex items-center justify-center relative">
            {uploadingAvatar && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white z-10">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            )}
            {customer.profile_picture_url ? (
              <img
                src={customer.profile_picture_url}
                alt={customer.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-3xl font-extrabold text-primary-300 dark:text-primary-750">
                {customer.full_name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <button
            type="button"
            onClick={triggerFileInput}
            disabled={uploadingAvatar}
            className="absolute bottom-0 right-0 p-2 bg-[#483528] text-white rounded-full hover:bg-primary-900 transition-colors shadow-md"
            aria-label="Upload photo"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* Name and Email */}
        <div className="flex flex-col gap-1 items-center">
          <h2 className="text-lg font-black text-primary-950 dark:text-white font-serif">
            {customer.full_name}
          </h2>
          <span className="text-xs text-primary-500 font-semibold">
            {customer.email}
          </span>
          <span className="mt-2.5 px-3 py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 text-[9px] font-black uppercase tracking-wider rounded-full border border-rose-100/30">
            Customer Account
          </span>
        </div>
      </div>

      {/* 2. Account Details Card (Matches list menu in screenshot) */}
      <div className="glass-card rounded-[28px] overflow-hidden divide-y divide-primary-100/40 dark:divide-primary-900/10">
        <div className="px-6 py-4 flex items-center justify-between text-xs font-semibold">
          <span className="text-primary-500">Wallet Balance</span>
          <span className="font-bold text-primary-950 dark:text-white">
            {wallet?.coin_balance || 0} Coins
          </span>
        </div>
        
        <div className="px-6 py-4 flex items-center justify-between text-xs font-semibold">
          <span className="text-primary-500">Referral Affiliate Code</span>
          <span className="font-black text-rose-600">
            {referralCode}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="w-full px-6 py-4 flex items-center justify-between text-xs font-bold text-rose-600 hover:bg-rose-50/20 dark:hover:bg-rose-950/10 transition-colors text-left"
        >
          <span>Log Out Account</span>
          <LogOut className="w-4 h-4 text-rose-600" />
        </button>
      </div>

      {/* 3. Collapsible Profile Details Editor */}
      <div className="glass-card p-6 rounded-[28px] flex flex-col gap-4">
        <h3 className="font-bold text-[10px] uppercase tracking-wider text-primary-450 dark:text-primary-500">
          Update Account Details
        </h3>
        
        <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
          {message && (
            <div className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 bg-primary-100/40 dark:bg-primary-950/20 border border-primary-250/30 rounded-xl text-xs focus:outline-none dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Mobile Number</label>
            <input
              type="tel"
              required
              maxLength={10}
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
              className="w-full px-4 py-2 bg-primary-100/40 dark:bg-primary-950/20 border border-primary-250/30 rounded-xl text-xs focus:outline-none dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={updating}
            className="glass-btn-primary px-4 py-2 rounded-xl text-xs font-bold w-fit"
          >
            {updating ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

    </div>
  );
};
