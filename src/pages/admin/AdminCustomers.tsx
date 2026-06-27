import React, { useState, useEffect } from 'react';
import { customerService } from '../../services/customerService';
import { walletService } from '../../services/walletService';
import { Customer, Wallet, MembershipLevel, CustomerStatus } from '../../types';
import {
  Search,
  Users,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  Edit2,
  Trash2,
  X,
  Plus,
  Minus,
  CheckCircle,
  AlertCircle,
  Loader2,
  UserX,
  UserCheck
} from 'lucide-react';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [wallets, setWallets] = useState<Record<string, Wallet>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Active customer selected for overlay panel
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  
  // Coin Adjustment Form States
  const [adjustMode, setAdjustMode] = useState<'credit' | 'debit'>('credit');
  const [coinAmount, setCoinAmount] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>('Offline Purchase');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);

  // Edit Profile Form States
  const [editName, setEditName] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editTier, setEditTier] = useState<MembershipLevel>('Bronze');
  const [editStatus, setEditStatus] = useState<CustomerStatus>('Active');
  const [editLoading, setEditLoading] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  const reasons = [
    'Offline Purchase',
    'Festival Bonus',
    'Birthday Reward',
    'Referral Reward',
    'Loyalty Bonus',
    'Manual Adjustment',
    'Other'
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const allCustomers = await customerService.searchCustomers(searchQuery);
      setCustomers(allCustomers);
      
      // Fetch wallets for each customer
      const walletPromises = allCustomers.map(async (c) => {
        try {
          const w = await walletService.getWallet(c.id);
          return { id: c.id, wallet: w };
        } catch {
          return { id: c.id, wallet: null };
        }
      });

      const walletsData = await Promise.all(walletPromises);
      const walletsMap: Record<string, Wallet> = {};
      walletsData.forEach((item) => {
        if (item.wallet) {
          walletsMap[item.id] = item.wallet;
        }
      });
      setWallets(walletsMap);
    } catch (err) {
      console.error('Failed to load customers catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery]);

  // Handle Coin Credit or Debit
  const handleAdjustCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;
    
    if (coinAmount <= 0) {
      setMessage({ text: 'Please enter an amount greater than 0.', type: 'error' });
      return;
    }

    setAdjustLoading(true);
    setMessage(null);
    try {
      const finalAmount = adjustMode === 'credit' ? coinAmount : -coinAmount;
      const { newBalance } = await walletService.adjustCoins(
        activeCustomer.id,
        finalAmount,
        adjustReason as any,
        adjustNotes.trim() || null
      );

      // Update local wallet state
      setWallets((prev) => ({
        ...prev,
        [activeCustomer.id]: {
          ...prev[activeCustomer.id],
          coin_balance: newBalance,
        },
      }));

      setMessage({ text: `${coinAmount} coins successfully ${adjustMode === 'credit' ? 'credited' : 'debited'} for ${activeCustomer.full_name}!`, type: 'success' });
      
      // Reset inputs
      setCoinAmount(0);
      setAdjustNotes('');
      
      // Refresh selected profile panel
      const updatedProfile = await customerService.getCustomerProfile(activeCustomer.id);
      setActiveCustomer(updatedProfile);
    } catch (err: any) {
      console.error('Manual adjustment failed:', err);
      setMessage({ text: err.message || 'Operation failed.', type: 'error' });
    } finally {
      setAdjustLoading(false);
    }
  };

  // Handle Customer profile updates
  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;

    if (!editName.trim() || !editMobile.trim()) {
      setMessage({ text: 'Name and mobile number are required.', type: 'error' });
      return;
    }

    setEditLoading(true);
    setMessage(null);
    try {
      const updated = await customerService.adminUpdateCustomer(activeCustomer.id, {
        full_name: editName.trim(),
        mobile_number: editMobile.trim(),
        membership_level: editTier,
        status: editStatus,
      });

      // Update local customers list
      setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setActiveCustomer(updated);
      setShowEditForm(false);
      setMessage({ text: 'Customer details updated successfully!', type: 'success' });
    } catch (err: any) {
      console.error('Update failed:', err);
      setMessage({ text: err.message || 'Update failed.', type: 'error' });
    } finally {
      setEditLoading(false);
    }
  };

  // Delete customer account
  const handleDeleteCustomer = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this customer account? This will permanently wipe their wallet, coins transaction history, profile info, and Supabase auth record.')) {
      return;
    }

    try {
      await customerService.deleteCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      setActiveCustomer(null);
      setMessage({ text: 'Customer account deleted.', type: 'success' });
    } catch (err: any) {
      console.error('Delete failed:', err);
      setMessage({ text: err.message || 'Failed to delete customer.', type: 'error' });
    }
  };

  const getTierColor = (level: string) => {
    switch (level) {
      case 'Bronze': return 'text-amber-700 bg-amber-50 dark:bg-amber-955/20 border-amber-550/20';
      case 'Silver': return 'text-slate-400 bg-slate-50 dark:bg-slate-900/20 border-slate-500/20';
      case 'Gold': return 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-500/25';
      case 'Platinum': return 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-500/25';
      default: return 'text-zinc-500 bg-zinc-50';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 text-left">
      
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-amber-550" /> Customer Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage customer directories, promote tiers, suspend accounts, and credit/debit coins.
          </p>
        </div>
      </div>

      {/* Global alert messages */}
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

      {/* Search and Table Grid */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        
        {/* Search controls */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative max-w-sm w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, name, or phone..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/25 dark:text-white"
            />
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-20 text-center text-zinc-550 text-xs">Loading customer accounts...</div>
          ) : customers.length === 0 ? (
            <div className="py-20 text-center text-zinc-550 text-xs">No customer profiles found.</div>
          ) : (
            <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-950/45">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Customer Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Mobile Number</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Tier Level</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Wallet Balance</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                    
                    {/* Name & ID */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-150">{c.full_name}</span>
                        <span className="text-[10px] text-zinc-400 font-semibold">{c.customer_id} • {c.email}</span>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-zinc-700 dark:text-zinc-300 font-semibold">
                      {c.mobile_number}
                    </td>

                    {/* Membership Tier */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getTierColor(c.membership_level)}`}>
                        {c.membership_level}
                      </span>
                    </td>

                    {/* Wallet Coins */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-black text-zinc-900 dark:text-white flex items-center gap-1 mt-1 bg-transparent border-0">
                      <Coins className="w-4 h-4 text-amber-500" />
                      <span>{wallets[c.id]?.coin_balance ?? 0}</span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        c.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {c.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                      <button
                        onClick={() => {
                          setActiveCustomer(c);
                          setEditName(c.full_name);
                          setEditMobile(c.mobile_number);
                          setEditTier(c.membership_level);
                          setEditStatus(c.status);
                          setShowEditForm(false);
                          setMessage(null);
                        }}
                        className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-550 hover:to-amber-450 text-white font-bold rounded-xl shadow-sm transition-all"
                      >
                        Manage Account
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* Detail overlay Modal */}
      {activeCustomer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in zoom-in-95 duration-200 p-6 flex flex-col gap-6 text-left">
            
            {/* Close Overlay */}
            <button
              onClick={() => {
                setActiveCustomer(null);
                setMessage(null);
              }}
              className="absolute top-4 right-4 p-2 bg-zinc-150 hover:bg-rose-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-full transition-colors z-20"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile Overview Banner */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest">
                  Customer Loyalty Profile
                </span>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white leading-tight">
                  {activeCustomer.full_name}
                </h3>
                <span className="text-xs text-zinc-500 font-medium">
                  ID: {activeCustomer.customer_id} • {activeCustomer.email}
                </span>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${getTierColor(activeCustomer.membership_level)}`}>
                    {activeCustomer.membership_level}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    activeCustomer.status === 'Active'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                  }`}>
                    {activeCustomer.status}
                  </span>
                </div>
                <span className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-1 mt-1 bg-transparent">
                  <Coins className="w-4.5 h-4.5 text-amber-500" />
                  <span>{wallets[activeCustomer.id]?.coin_balance ?? 0} Coins</span>
                </span>
              </div>
            </div>

            {/* Panel Tabs */}
            <div className="flex gap-2 border-b border-zinc-150 dark:border-zinc-850 pb-2.5">
              <button
                onClick={() => setShowEditForm(false)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  !showEditForm
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                Coin Adjustment
              </button>
              <button
                onClick={() => setShowEditForm(true)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  showEditForm
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                Edit Profile & Status
              </button>
            </div>

            {/* TAB 1: COIN ADJUSTMENT FORM */}
            {!showEditForm && (
              <form onSubmit={handleAdjustCoins} className="flex flex-col gap-4 text-left">
                
                {/* Credit / Debit Toggle */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Operation Mode</label>
                  <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-950 p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-850">
                    <button
                      type="button"
                      onClick={() => setAdjustMode('credit')}
                      className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                        adjustMode === 'credit'
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Plus className="w-4 h-4" /> Credit Coins
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustMode('debit')}
                      className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                        adjustMode === 'debit'
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Minus className="w-4 h-4" /> Deduct Coins
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Amount */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Number of Coins</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={coinAmount || ''}
                      onChange={(e) => setCoinAmount(Math.max(0, Number(e.target.value)))}
                      placeholder="e.g. 100"
                      className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white font-bold"
                    />
                  </div>

                  {/* Reason */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Reason Category</label>
                    <select
                      value={adjustReason}
                      onChange={(e) => setAdjustReason(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
                    >
                      {reasons.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Custom Notes (Optional)</label>
                  <textarea
                    rows={2}
                    value={adjustNotes}
                    onChange={(e) => setAdjustNotes(e.target.value)}
                    placeholder="Enter offline invoice details or loyalty notes..."
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
                  />
                </div>

                {/* Actions */}
                <button
                  type="submit"
                  disabled={adjustLoading}
                  className={`w-fit px-6 py-3 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 self-start shadow-md hover:scale-102 active:scale-98 transition-all ${
                    adjustMode === 'credit'
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-550'
                      : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-550'
                  }`}
                >
                  {adjustLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving Coins...
                    </>
                  ) : (
                    <>
                      <Coins className="w-4 h-4" /> Save Loyalty Update
                    </>
                  )}
                </button>

              </form>
            )}

            {/* TAB 2: EDIT PROFILE AND STATUS FORM */}
            {showEditForm && (
              <form onSubmit={handleUpdateCustomer} className="flex flex-col gap-4 text-left">
                
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
                  />
                </div>

                {/* Mobile */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={editMobile}
                    onChange={(e) => setEditMobile(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Tier */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Membership Tier</label>
                    <select
                      value={editTier}
                      onChange={(e) => setEditTier(e.target.value as MembershipLevel)}
                      className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
                    >
                      <option value="Bronze">Bronze</option>
                      <option value="Silver">Silver</option>
                      <option value="Gold">Gold</option>
                      <option value="Platinum">Platinum</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-450 dark:text-zinc-500">Account Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as CustomerStatus)}
                      className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-250 dark:border-zinc-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
                    >
                      <option value="Active">Active</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-zinc-150 dark:border-zinc-850">
                  
                  {/* Update button */}
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    {editLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
                      </>
                    ) : (
                      'Save Profile details'
                    )}
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomer(activeCustomer.id)}
                    className="px-3.5 py-2.5 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Account
                  </button>

                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
