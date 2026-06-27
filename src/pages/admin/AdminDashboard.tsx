import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { customerService } from '../../services/customerService';
import { walletService } from '../../services/walletService';
import { Customer, CoinTransaction } from '../../types';
import {
  Users,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  ShoppingBag,
  Clock,
  ArrowRight,
  TrendingUp,
  UserPlus
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardStats = async () => {
      setLoading(true);
      try {
        const [allCustomers, allTx] = await Promise.all([
          customerService.getAllCustomers(),
          walletService.getAllTransactions(),
        ]);
        
        setCustomers(allCustomers);
        setTransactions(allTx);
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-400 font-medium">Loading Stats Dashboard...</p>
        </div>
      </div>
    );
  }

  // Calculate Loyalty Stats
  const totalCustomers = customers.length;
  
  const totalCoinsIssued = transactions
    .filter((tx) => tx.transaction_type === 'credit')
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  const totalCoinsRedeemed = transactions
    .filter((tx) => tx.transaction_type === 'debit')
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  const recentRegistrations = customers.slice(0, 5);
  const recentActivities = transactions.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left">
      
      {/* Welcome Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Monitor your customer loyalty club metrics and transaction audits.
        </p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Total Customers */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-zinc-450 dark:text-zinc-550 uppercase font-bold tracking-wider">Total Members</span>
            <span className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
              {totalCustomers}
            </span>
          </div>
          <div className="p-3.5 bg-rose-500/10 text-rose-500 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Coins Issued */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-zinc-450 dark:text-zinc-550 uppercase font-bold tracking-wider">Total Coins Issued</span>
            <span className="text-3xl font-black tracking-tight text-emerald-500">
              {totalCoinsIssued}
            </span>
          </div>
          <div className="p-3.5 bg-emerald-500/10 text-emerald-500 rounded-2xl">
            <Coins className="w-6 h-6" />
          </div>
        </div>

        {/* Coins Redeemed */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-zinc-450 dark:text-zinc-550 uppercase font-bold tracking-wider">Total Coins Redeemed</span>
            <span className="text-3xl font-black tracking-tight text-rose-500">
              {totalCoinsRedeemed}
            </span>
          </div>
          <div className="p-3.5 bg-rose-500/10 text-rose-500 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Col: Recent Activity Stream */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm flex flex-col overflow-hidden">
          
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-rose-500" /> Recent Coin Activities
            </h3>
            <Link to="/admin/transactions" className="text-xs font-bold text-rose-500 dark:text-rose-455 hover:underline flex items-center gap-0.5">
              View All Audits <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-zinc-150 dark:divide-zinc-850">
            {recentActivities.length === 0 ? (
              <div className="py-20 text-center text-zinc-400 text-xs">No coin activities registered yet.</div>
            ) : (
              recentActivities.map((tx) => (
                <div key={tx.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${
                      tx.transaction_type === 'credit'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {tx.transaction_type === 'credit' ? (
                        <ArrowUpRight className="w-4.5 h-4.5" />
                      ) : (
                        <ArrowDownLeft className="w-4.5 h-4.5" />
                      )}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-zinc-900 dark:text-white line-clamp-1">
                        {tx.customers?.full_name || 'Deleted Customer'}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-medium">
                        ID: {tx.customers?.customer_id || 'N/A'} • {tx.reason} •{' '}
                        {new Date(tx.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <span className={`text-base font-black ${
                    tx.transaction_type === 'credit' ? 'text-emerald-500' : 'text-rose-500'
                  }`}>
                    {tx.transaction_type === 'credit' ? '+' : '-'}
                    {Math.abs(tx.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: New Registrations */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm flex flex-col overflow-hidden">
          
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-rose-500" /> New Members
            </h3>
            <Link to="/admin/customers" className="text-xs font-bold text-rose-500 dark:text-rose-455 hover:underline flex items-center gap-0.5">
              Manage <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-zinc-150 dark:divide-zinc-850 p-2">
            {recentRegistrations.length === 0 ? (
              <div className="py-20 text-center text-zinc-400 text-xs">No registered customers.</div>
            ) : (
              recentRegistrations.map((cust) => (
                <div key={cust.id} className="p-3 flex items-center justify-between gap-3 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                  <div className="flex flex-col text-left gap-0.5">
                    <span className="text-xs font-bold text-zinc-850 dark:text-zinc-100">{cust.full_name}</span>
                    <span className="text-[10px] text-zinc-400 font-medium">ID: {cust.customer_id} • {cust.mobile_number}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    cust.membership_level === 'Bronze' ? 'text-amber-700 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-500' :
                    cust.membership_level === 'Silver' ? 'text-slate-500 bg-slate-50 dark:bg-slate-900/20 dark:text-slate-350' :
                    cust.membership_level === 'Gold' ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400' :
                    'text-rose-550 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-455'
                  }`}>
                    {cust.membership_level}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
