import { supabase } from '../lib/supabase';
import { Wallet, CoinTransaction } from '../types';

export const walletService = {
  /**
   * Fetch wallet details for a customer.
   */
  async getWallet(customerId: string): Promise<Wallet> {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('id', customerId)
      .single();

    if (error) throw error;
    return data as Wallet;
  },

  /**
   * Fetch transaction history for a specific customer.
   */
  async getTransactions(customerId: string): Promise<CoinTransaction[]> {
    const { data, error } = await supabase
      .from('coin_transactions')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as CoinTransaction[];
  },

  /**
   * Fetch all transaction logs in the system (Admin only).
   * Joins customer metadata to display who completed the transaction.
   */
  async getAllTransactions(): Promise<CoinTransaction[]> {
    const { data, error } = await supabase
      .from('coin_transactions')
      .select('*, customers (full_name, customer_id)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as (CoinTransaction & { customers: { full_name: string; customer_id: string } })[];
  },

  /**
   * Add or Deduct coins manually (Admin only).
   * Sequential workflow:
   * 1. Get current balance
   * 2. Calculate new balance and verify limits
   * 3. Update wallets table
   * 4. Insert coin_transactions record
   * 5. Insert notifications record
   */
  async adjustCoins(
    customerId: string,
    amount: number, // positive for credit, negative for debit
    reason: CoinTransaction['reason'],
    notes: string | null = null
  ): Promise<{ newBalance: number }> {
    // 1. Get current wallet
    const wallet = await this.getWallet(customerId);
    const currentBalance = wallet.coin_balance;
    const newBalance = currentBalance + amount;

    if (newBalance < 0) {
      throw new Error(`Insufficient coin balance. Customer only has ${currentBalance} coins.`);
    }

    const transactionType = amount >= 0 ? 'credit' : 'debit';
    const absoluteAmount = Math.abs(amount);

    // 2. Update wallet coin balance
    const { error: walletError } = await supabase
      .from('wallets')
      .update({ coin_balance: newBalance, updated_at: new Date().toISOString() })
      .eq('id', customerId);

    if (walletError) throw walletError;

    // 3. Create transaction record
    const { error: txError } = await supabase
      .from('coin_transactions')
      .insert({
        customer_id: customerId,
        amount: amount, // keep positive/negative sign
        reason,
        notes,
        transaction_type: transactionType,
      });

    if (txError) {
      console.error('Wallet updated but transaction logging failed:', txError);
    }

    // 4. Create notification
    const notificationTitle = transactionType === 'credit' ? 'Reward Coins Credited!' : 'Reward Coins Redeemed';
    const notificationMsg = transactionType === 'credit'
      ? `Congratulations! ${absoluteAmount} Beauty Point coins have been added to your wallet for "${reason}".`
      : `${absoluteAmount} Beauty Point coins have been deducted from your wallet for "${reason}".`;

    const { error: notifError } = await supabase
      .from('notifications')
      .insert({
        customer_id: customerId,
        title: notificationTitle,
        message: notificationMsg,
      });

    if (notifError) {
      console.error('Loyalty changes saved, but customer notification failed:', notifError);
    }

    return { newBalance };
  },
};
