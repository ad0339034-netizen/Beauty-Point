import React, { useState, useEffect } from 'react';
import { walletService } from '../../services/walletService';
import { CoinTransaction } from '../../types';
import {
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Search,
  Filter,
  Users
} from 'lucide-react';

export const AdminTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [filteredTx, setFilteredTx] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [reasonFilter, setReasonFilter] = useState<string>('All');

  const reasons = [
    'All',
    'Offline Purchase',
    'Festival Bonus',
    'Birthday Reward',
    'Referral Reward',
    'Loyalty Bonus',
    'Manual Adjustment',
    'Other'
  ];

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const logs = await walletService.getAllTransactions();
        setTransactions(logs);
        setFilteredTx(logs);
      } catch (err) {
        console.error('Failed to load transaction audit logs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Filter Logic
  useEffect(() => {
    let result = transactions;

    if (search.trim() !== '') {
      const q = search.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.customers?.full_name.toLowerCase().includes(q) ||
          tx.customers?.customer_id.toLowerCase().includes(q) ||
          tx.reason.toLowerCase().includes(q) ||
          (tx.notes && tx.notes.toLowerCase().includes(q))
      );
    }

    if (typeFilter !== 'all') {
      result = result.filter((tx) => tx.transaction_type === typeFilter);
    }

    if (reasonFilter !== 'All') {
      result = result.filter((tx) => tx.reason === reasonFilter);
    }

    setFilteredTx(result);
  }, [search, typeFilter, reasonFilter, transactions]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left">
      
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Clock className="w-8 h-8 text-amber-550" /> Coin Transactions Ledger
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Review and audit all coin credits and deductions across the entire system.
        </p>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Search */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500">Search Logs</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name, ID, notes..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/25 dark:text-white"
            />
          </div>
        </div>

        {/* Type Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500">Transaction Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
          >
            <option value="all">All Types</option>
            <option value="credit">Credits (Coins Added)</option>
            <option value="debit">Debits (Coins Deducted)</option>
          </select>
        </div>

        {/* Reason Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500">Filter by Reason</label>
          <select
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
          >
            {reasons.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Ledger Audit Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
        
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-20 text-center text-zinc-550 text-xs">Loading audit ledger...</div>
          ) : filteredTx.length === 0 ? (
            <div className="py-20 text-center text-zinc-450 text-xs">No transactions match filters.</div>
          ) : (
            <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-950/45">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Reason</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Notes Log</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-right">Coins Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850">
                {filteredTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                    
                    {/* Date */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-zinc-500 dark:text-zinc-450 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        {new Date(tx.created_at).toLocaleDateString()} at{' '}
                        {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-150">
                          {tx.customers?.full_name || 'Deleted Customer'}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-semibold">
                          ID: {tx.customers?.customer_id || 'N/A'}
                        </span>
                      </div>
                    </td>

                    {/* Type Badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                        tx.transaction_type === 'credit'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                      }`}>
                        {tx.transaction_type === 'credit' ? (
                          <>
                            <ArrowUpRight className="w-2.5 h-2.5" /> Credit
                          </>
                        ) : (
                          <>
                            <ArrowDownLeft className="w-2.5 h-2.5" /> Debit
                          </>
                        )}
                      </span>
                    </td>

                    {/* Reason */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      {tx.reason}
                    </td>

                    {/* Notes */}
                    <td className="px-6 py-4 text-xs text-zinc-500 dark:text-zinc-400 max-w-[200px] truncate">
                      {tx.notes || '-'}
                    </td>

                    {/* Amount */}
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-black text-right ${
                      tx.transaction_type === 'credit' ? 'text-emerald-500' : 'text-rose-500'
                    }`}>
                      {tx.transaction_type === 'credit' ? '+' : '-'}
                      {Math.abs(tx.amount)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
};
