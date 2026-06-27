import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { ShopSettings } from '../../types';
import {
  Settings,
  Store,
  MapPin,
  Phone,
  Mail,
  HelpCircle,
  Coins,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Shop details form states
  const [shopName, setShopName] = useState('Beauty Point');
  const [shopAddress, setShopAddress] = useState('New Barrackpur, Kolkata, West Bengal 700131');
  const [shopPhone, setShopPhone] = useState('+91 98765 43210');
  const [shopEmail, setShopEmail] = useState('support@beautypoint.com');
  const [coinRate, setCoinRate] = useState('10'); // ₹10 spent = 1 coin

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.from('settings').select('*');
        if (error) throw error;

        if (data && data.length > 0) {
          data.forEach((setting: ShopSettings) => {
            if (setting.key === 'shop_name') setShopName(setting.value);
            if (setting.key === 'shop_address') setShopAddress(setting.value);
            if (setting.key === 'shop_phone') setShopPhone(setting.value);
            if (setting.key === 'shop_email') setShopEmail(setting.value);
            if (setting.key === 'coin_rate') setCoinRate(setting.value);
          });
        }
      } catch (err) {
        console.error('Failed to load shop settings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setMessage(null);

    const settingsToUpdate = [
      { key: 'shop_name', value: shopName.trim() },
      { key: 'shop_address', value: shopAddress.trim() },
      { key: 'shop_phone', value: shopPhone.trim() },
      { key: 'shop_email', value: shopEmail.trim() },
      { key: 'coin_rate', value: coinRate.trim() },
    ];

    try {
      const promises = settingsToUpdate.map(async (item) => {
        const { error } = await supabase
          .from('settings')
          .upsert({ key: item.key, value: item.value }, { onConflict: 'key' });
        if (error) throw error;
      });

      await Promise.all(promises);
      setMessage({ text: 'Global shop settings saved successfully!', type: 'success' });
    } catch (err: any) {
      console.error('Upsert settings failed:', err);
      setMessage({ text: err.message || 'Failed to update settings.', type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-400 font-medium">Loading Shop Configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left">
      
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Settings className="w-8 h-8 text-amber-550" /> System Settings
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Configure shop metadata, support contacts, and reward program details.
        </p>
      </div>

      {/* Main Settings Form */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col gap-6">
        <h3 className="font-bold text-lg text-zinc-900 dark:text-white flex items-center gap-2">
          <Store className="w-5 h-5 text-rose-500" /> Shop Details
        </h3>

        <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
          
          {message && (
            <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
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

          {/* Shop Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Shop Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                <Store className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
              />
            </div>
          </div>

          {/* Address */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Physical Store Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                <MapPin className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Contact Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                  <Phone className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  required
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Support Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 dark:text-zinc-500">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  type="email"
                  required
                  value={shopEmail}
                  onChange={(e) => setShopEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Loyalty Coin Rules */}
          <div className="flex flex-col gap-3 pt-4 border-t border-zinc-150 dark:border-zinc-850 mt-2">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
              <Coins className="w-4.5 h-4.5 text-rose-500" /> Reward Coin Rules
            </h4>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-550 dark:text-zinc-450">Coin Earning Conversion Rate (₹ spent per coin)</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  value={coinRate}
                  onChange={(e) => setCoinRate(e.target.value)}
                  className="max-w-[120px] px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white font-bold"
                />
                <span className="text-xs text-zinc-500">
                  Indian Rupees (₹) spent = 1 Reward Coin
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={updating}
            className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-550 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 self-start shadow-sm mt-3"
          >
            {updating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving...
              </>
            ) : (
              'Save Configuration'
            )}
          </button>

        </form>
      </div>

    </div>
  );
};
