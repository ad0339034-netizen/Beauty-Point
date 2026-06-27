import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { walletService } from '../services/walletService';
import { CoinTransaction } from '../types';
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Calendar,
  HelpCircle
} from 'lucide-react';

export const Wallet: React.FC = () => {
  const { customer, wallet, user } = useAuth();
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const history = await walletService.getTransactions(user.id);
        setTransactions(history);
      } catch (err) {
        console.error('Error loading wallet transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [user, wallet?.coin_balance]);

  if (!customer || !wallet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-50 dark:bg-[#161413] text-[#161413] dark:text-white relative z-10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary-850 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-primary-400 font-semibold">Loading Wallet Details...</p>
        </div>
      </div>
    );
  }

  // Stats calculation
  const totalEarned = transactions
    .filter(t => t.transaction_type === 'credit')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalSpent = transactions
    .filter(t => t.transaction_type === 'debit')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left relative z-10">
      
      {/* Page Header */}
      <div className="border-b border-primary-200/40 dark:border-primary-900/35 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-primary-950 dark:text-white flex items-center gap-2">
          <WalletIcon className="w-8 h-8 text-[#d4af37]" /> Wallet & Coin Ledger
        </h1>
        <p className="text-xs sm:text-sm text-primary-500 dark:text-primary-400 mt-1 font-semibold">
          Review your full history of earned and redeemed loyalty coins.
        </p>
      </div>

      {/* Stats Summary (Glass Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Card 1: Balance */}
        <div className="p-6 glass-card rounded-3xl flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-primary-450 dark:text-primary-500 uppercase font-bold tracking-wider">Available Balance</span>
            <span className="text-3xl font-black tracking-tight text-primary-950 dark:text-white flex items-baseline gap-1.5">
              {wallet.coin_balance} <span className="text-xs font-semibold text-primary-400">Coins</span>
            </span>
          </div>
          <div className="p-3.5 bg-rose-500/10 dark:bg-rose-500/5 text-rose-500 rounded-2xl">
            <WalletIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Total Earned */}
        <div className="p-6 glass-card rounded-3xl flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-primary-450 dark:text-primary-500 uppercase font-bold tracking-wider">Total Earned</span>
            <span className="text-3xl font-black tracking-tight text-emerald-600 flex items-baseline gap-1.5">
              {totalEarned} <span className="text-xs font-semibold text-primary-400">Coins</span>
            </span>
          </div>
          <div className="p-3.5 bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-500 rounded-2xl">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Total Redeemed */}
        <div className="p-6 glass-card rounded-3xl flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-primary-450 dark:text-primary-500 uppercase font-bold tracking-wider">Total Redeemed</span>
            <span className="text-3xl font-black tracking-tight text-rose-500 flex items-baseline gap-1.5">
              {totalSpent} <span className="text-xs font-semibold text-primary-400">Coins</span>
            </span>
          </div>
          <div className="p-3.5 bg-rose-500/10 dark:bg-rose-500/5 text-rose-500 rounded-2xl">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Coin Ledger Table (Glass Card) */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="px-6 py-5 border-b border-primary-200/50 dark:border-primary-900/35 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary-800 dark:text-primary-350" />
          <h3 className="font-bold text-base text-primary-950 dark:text-white uppercase tracking-wider">Transaction Logs</h3>
        </div>

        <div className="p-0">
          {loading ? (
            <div className="py-20 text-center text-primary-400 text-xs font-bold">Loading ledger logs...</div>
          ) : transactions.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <div className="p-4 bg-primary-100/50 dark:bg-primary-950/20 rounded-full text-primary-300">
                <WalletIcon className="w-8 h-8" />
              </div>
              <p className="text-sm font-bold text-primary-955 dark:text-white">No transactions recorded yet</p>
              <p className="text-xs text-primary-500 max-w-sm px-6">
                Visit the Beauty Point offline store. Inform the counter staff of your Customer ID during payment to add coins!
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card List View (Fits perfectly on mobile screen) */}
              <div className="block md:hidden divide-y divide-primary-100/40 dark:divide-primary-900/10">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-primary-505 dark:text-primary-400 font-extrabold uppercase tracking-wide flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(tx.created_at).toLocaleDateString()} at{' '}
                        {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                        tx.transaction_type === 'credit'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                      }`}>
                        {tx.transaction_type === 'credit' ? 'Credit' : 'Debit'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-black text-primary-955 dark:text-white">{tx.reason}</span>
                      {tx.notes && (
                        <span className="text-[10px] text-primary-500 leading-relaxed font-semibold">Notes: {tx.notes}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-primary-100/30 dark:border-primary-900/10">
                      <span className="text-[9px] uppercase tracking-wider text-primary-400 font-bold">Coins Transacted</span>
                      <span className={`text-sm font-black ${
                        tx.transaction_type === 'credit' ? 'text-emerald-600' : 'text-rose-500'
                      }`}>
                        {tx.transaction_type === 'credit' ? '+' : '-'}
                        {Math.abs(tx.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <table className="min-w-full divide-y divide-primary-100/40 dark:divide-primary-900/20 text-left">
                  <thead className="bg-primary-50/50 dark:bg-primary-950/40">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-4 text-xs font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider">Reason</th>
                      <th className="px-6 py-4 text-xs font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider">Notes</th>
                      <th className="px-6 py-4 text-xs font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider text-right">Coins Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-primary-100/40 dark:divide-primary-900/10">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/20 dark:hover:bg-zinc-800/10 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-primary-600 dark:text-primary-400 font-semibold">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(tx.created_at).toLocaleDateString()} at{' '}
                            {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            tx.transaction_type === 'credit'
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                          }`}>
                            {tx.transaction_type === 'credit' ? 'Credit' : 'Debit'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-primary-900 dark:text-white">
                          {tx.reason}
                        </td>
                        <td className="px-6 py-4 text-xs text-primary-600 dark:text-primary-400 max-w-[220px] truncate font-semibold">
                          {tx.notes || '-'}
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-black text-right ${
                          tx.transaction_type === 'credit' ? 'text-emerald-600' : 'text-rose-500'
                        }`}>
                          {tx.transaction_type === 'credit' ? '+' : '-'}
                          {Math.abs(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Redeeming Info Panel (Glass Card) */}
      <div className="p-6 glass-card rounded-3xl flex flex-col gap-4 text-left">
        <h4 className="font-bold text-sm text-primary-950 dark:text-white flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#d4af37]" /> How to Redeem Coins
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-primary-700 dark:text-primary-400 leading-relaxed font-semibold">
          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 bg-[#fbf5e6] dark:bg-gold-850 text-gold-650 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 border border-gold-300/30">1</span>
            <p>Visit the <strong>Beauty Point</strong> offline shop in New Barrackpur, Kolkata.</p>
          </div>
          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 bg-[#fbf5e6] dark:bg-gold-850 text-gold-650 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 border border-gold-300/30">2</span>
            <p>Pick the products you like. Notify the counter staff that you want to redeem your reward coins.</p>
          </div>
          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 bg-[#fbf5e6] dark:bg-gold-850 text-gold-650 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 border border-gold-300/30">3</span>
            <p>Show your <strong>Customer ID</strong> ({customer.customer_id}) on your phone screen.</p>
          </div>
          <div className="flex gap-2.5 items-start">
            <span className="w-5 h-5 bg-[#fbf5e6] dark:bg-gold-850 text-gold-650 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 border border-gold-300/30">4</span>
            <p>The shopmanager will deduct the coins from your digital wallet and discount your final bill instantly (1 coin = ₹1).</p>
          </div>
        </div>
      </div>

    </div>
  );
};
