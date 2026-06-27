import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { walletService } from '../services/walletService';
import { CoinTransaction } from '../types';
import {
  Sparkles,
  Award,
  Wallet,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Bell,
  MapPin,
  Calendar,
  Phone,
  Mail,
  User,
  ExternalLink
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { customer, wallet, notifications, user } = useAuth();
  const [recentTransactions, setRecentTransactions] = useState<CoinTransaction[]>([]);
  const [txLoading, setTxLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    const fetchTransactions = async () => {
      setTxLoading(true);
      try {
        const history = await walletService.getTransactions(user.id);
        setRecentTransactions(history.slice(0, 3));
      } catch (err) {
        console.error('Error fetching recent transactions:', err);
      } finally {
        setTxLoading(false);
      }
    };

    fetchTransactions();
  }, [user, wallet?.coin_balance]);

  if (!customer || !wallet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50 dark:bg-[#161413] text-[#161413] dark:text-white relative z-10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary-800 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-primary-500 font-semibold">Loading Loyalty Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left relative z-10">
      
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary-200/40 dark:border-primary-900/35 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-primary-950 dark:text-white flex items-center gap-2">
            Hello, {customer.full_name}! <Sparkles className="w-6 h-6 text-gold-550" />
          </h1>
          <p className="text-xs sm:text-sm text-primary-500 dark:text-primary-400 mt-1 font-semibold">
            Track your Loyalty coins and check benefits. Member since {new Date(customer.join_date).toLocaleDateString()}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/products"
            className="px-4.5 py-2.5 text-xs font-bold text-white bg-primary-800 hover:bg-primary-700 rounded-xl shadow-sm transition-all"
          >
            Browse Products
          </Link>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Translucent Premium Loyalty Card */}
          <div 
            style={{
              background: 'linear-gradient(135deg, rgba(72, 53, 40, 0.92), rgba(120, 95, 75, 0.8))',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 12px 40px 0 rgba(72, 53, 40, 0.15)'
            }}
            className="p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between text-white min-h-[220px]"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold-400/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <div className="flex items-start justify-between z-10">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-primary-250 uppercase tracking-widest font-bold">Unique ID</span>
                <span className="text-base font-bold tracking-wider">{customer.customer_id}</span>
              </div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider bg-white/10 px-3 py-1 rounded-full border border-white/15">
                {customer.membership_level} Member
              </span>
            </div>

            <div className="z-10 flex flex-col items-start gap-0.5 py-4">
              <span className="text-[10px] text-primary-250 uppercase tracking-widest font-semibold flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5" /> Current Balance
              </span>
              <span className="text-5xl font-black tracking-tight flex items-baseline gap-2">
                {wallet.coin_balance} <span className="text-lg font-bold text-primary-200">Coins</span>
              </span>
            </div>

            <div className="z-10 pt-2 border-t border-white/10 flex justify-between text-[10px] text-primary-250 font-bold uppercase tracking-wider">
              <span>₹10 Spent = 1 Coin</span>
              <span>Available for Offline Redemption</span>
            </div>
          </div>

          {/* Profile Details (Glass Card) */}
          <div className="p-6 glass-card rounded-3xl flex flex-col gap-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary-955 dark:text-white flex items-center gap-2 border-b border-primary-100/50 dark:border-primary-900/10 pb-3">
              <User className="w-4.5 h-4.5 text-primary-800 dark:text-primary-300" /> Account Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3.5 bg-white/40 dark:bg-primary-950/20 rounded-2xl border border-primary-100/30 dark:border-primary-900/10">
                <Phone className="w-4 h-4 text-primary-400" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-primary-400 font-bold uppercase">Mobile Number</span>
                  <span className="text-xs font-bold text-primary-900 dark:text-primary-155">{customer.mobile_number}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-white/40 dark:bg-primary-950/20 rounded-2xl border border-primary-100/30 dark:border-primary-900/10">
                <Mail className="w-4 h-4 text-primary-400" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-primary-400 font-bold uppercase">Email Address</span>
                  <span className="text-xs font-bold text-primary-900 dark:text-primary-155 break-all">{customer.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-white/40 dark:bg-primary-950/20 rounded-2xl border border-primary-100/30 dark:border-primary-900/10">
                <Award className="w-4 h-4 text-primary-400" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-primary-400 font-bold uppercase">Membership Tier</span>
                  <span className="text-xs font-bold text-primary-900 dark:text-primary-155">{customer.membership_level} Level</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-white/40 dark:bg-primary-950/20 rounded-2xl border border-primary-100/30 dark:border-primary-900/10">
                <Calendar className="w-4 h-4 text-primary-400" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] text-primary-400 font-bold uppercase">Join Date</span>
                  <span className="text-xs font-bold text-primary-900 dark:text-primary-155">
                    {new Date(customer.join_date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-2 text-left">
              <Link
                to="/profile"
                className="text-xs text-[#c49a30] dark:text-gold-400 hover:underline font-bold"
              >
                Update Profile Details →
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Recent Coins History (Glass Card) */}
          <div className="p-6 glass-card rounded-3xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-primary-100/50 dark:border-primary-900/10 pb-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-primary-955 dark:text-white flex items-center gap-2">
                <Clock className="w-4.5 h-4.5 text-primary-800 dark:text-primary-300" /> Coin Activity
              </h3>
              <Link to="/wallet" className="text-xs font-bold text-[#c49a30] dark:text-gold-400 hover:underline flex items-center gap-0.5">
                Ledger <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {txLoading ? (
                <div className="py-6 text-center text-primary-400 text-xs">Loading logs...</div>
              ) : recentTransactions.length === 0 ? (
                <div className="py-8 text-center text-primary-400 text-xs border border-dashed border-primary-200/50 dark:border-primary-900/30 rounded-2xl">
                  No coin activities logged yet.
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3 bg-white/30 dark:bg-primary-950/20 border border-primary-100/30 dark:border-primary-900/10 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-xl ${
                        tx.transaction_type === 'credit'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {tx.transaction_type === 'credit' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold text-primary-900 dark:text-primary-155 line-clamp-1">
                          {tx.reason}
                        </span>
                        <span className="text-[9px] text-primary-400 dark:text-primary-500 font-semibold">
                          {new Date(tx.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className={`text-sm font-black ${
                      tx.transaction_type === 'credit' ? 'text-emerald-600' : 'text-rose-500'
                    }`}>
                      {tx.transaction_type === 'credit' ? '+' : ''}
                      {tx.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Alerts / Announcements (Glass Card) */}
          <div className="p-6 glass-card rounded-3xl flex flex-col gap-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary-955 dark:text-white flex items-center gap-2 border-b border-primary-100/50 dark:border-primary-900/10 pb-3">
              <Bell className="w-4.5 h-4.5 text-primary-800 dark:text-primary-300" /> Notifications
            </h3>
            
            <div className="flex flex-col gap-3">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-primary-400 text-xs border border-dashed border-primary-200/50 dark:border-primary-900/30 rounded-2xl">
                  No messages yet.
                </div>
              ) : (
                notifications.slice(0, 3).map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-2xl border text-left flex flex-col gap-1 relative ${
                      !notif.is_read
                        ? 'bg-primary-950/[0.02] dark:bg-white/[0.02] border-primary-500/20'
                        : 'bg-white/30 dark:bg-primary-950/20 border-primary-100/30 dark:border-primary-900/15'
                    }`}
                  >
                    {!notif.is_read && (
                      <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 bg-[#d4af37] rounded-full"></span>
                    )}
                    <span className="text-xs font-bold text-primary-900 dark:text-primary-155 pr-4">
                      {notif.title}
                    </span>
                    <p className="text-[10px] text-primary-600 dark:text-primary-450 leading-relaxed font-semibold">
                      {notif.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Store Location Detail */}
      <div className="p-5 glass-card rounded-3xl flex flex-col sm:flex-row items-center gap-4 text-left">
        <div className="w-12 h-12 rounded-2xl bg-white/60 dark:bg-primary-950/30 border border-primary-250/25 flex items-center justify-center text-primary-800 dark:text-primary-300 shadow-sm flex-shrink-0">
          <MapPin className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-primary-950 dark:text-white">Beauty Point - New Barrackpur Store</span>
          <p className="text-[11px] text-primary-600 dark:text-primary-450 leading-relaxed font-semibold">
            Visit our outlet to earn and redeem coins on cosmetics and skin products. Bring your digital Loyalty Card details shown above to make adjustments at the counter.
          </p>
        </div>
      </div>

    </div>
  );
};
