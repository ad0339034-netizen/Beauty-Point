import { supabase } from '../lib/supabase';

export const authService = {
  /**
   * Signs up a new customer.
   * Registers them in Supabase Auth first, then inserts their details into the customers table.
   */
  async signUp(fullName: string, mobileNumber: string, email: string, password: string) {
    // 1. Sign up the user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to create authentication user.');

    const userId = authData.user.id;

    // 2. Insert into the public customers table
    const { data: customerData, error: customerError } = await supabase
      .from('customers')
      .insert({
        id: userId,
        full_name: fullName,
        mobile_number: mobileNumber,
        email,
        membership_level: 'Bronze',
        status: 'Active',
      })
      .select()
      .single();

    if (customerError) {
      // Clean up Auth user if customer profile creation fails
      // Note: We might not have admin rights to delete from auth, but let's throw the error.
      throw customerError;
    }

    return { user: authData.user, customer: customerData };
  },

  /**
   * Log in using Mobile Number and Password.
   * Resolves email from mobile number using RPC, then logs in.
   */
  async signInWithMobile(mobileNumber: string, password: string) {
    // Resolve email
    const { data: emailData, error: rpcError } = await supabase.rpc(
      'get_email_by_mobile',
      { p_mobile: mobileNumber }
    );

    if (rpcError) throw rpcError;
    
    if (!emailData || emailData.length === 0 || !emailData[0].resolved_email) {
      throw new Error('No user found with this mobile number.');
    }

    const resolvedEmail = emailData[0].resolved_email;

    // Sign in using resolved email and password
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: resolvedEmail,
      password,
    });

    if (authError) throw authError;

    // Fetch customer details to verify if account is suspended
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('status')
      .eq('id', authData.user.id)
      .single();

    if (!customerError && customer && customer.status === 'Suspended') {
      await supabase.auth.signOut();
      throw new Error('Your loyalty account has been suspended. Please contact Beauty Point.');
    }

    return authData.user;
  },

  /**
   * Log in using Email and Password (for Admins or fallback).
   */
  async signInWithEmail(email: string, password: string) {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;

    return authData.user;
  },

  /**
   * Sign out the currently logged in user.
   */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Get current auth user.
   */
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  /**
   * Check if a given user is an admin.
   */
  async checkIsAdmin(userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('admins')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error checking admin status:', error);
      return false;
    }

    return !!data;
  },
};
