import { supabase } from '../lib/supabase';
import { Customer, MembershipLevel, CustomerStatus } from '../types';

export const customerService = {
  /**
   * Fetch customer profile by Auth user ID.
   */
  async getCustomerProfile(id: string): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Customer;
  },

  /**
   * Fetch all customers (Admin only).
   */
  async getAllCustomers(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Customer[];
  },

  /**
   * Search customers by customer_id, name, or mobile number (Admin only).
   */
  async searchCustomers(query: string): Promise<Customer[]> {
    if (!query || query.trim() === '') {
      return this.getAllCustomers();
    }
    const cleanQuery = `%${query.trim()}%`;
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .or(`customer_id.ilike.${cleanQuery},full_name.ilike.${cleanQuery},mobile_number.ilike.${cleanQuery}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Customer[];
  },

  /**
   * Update customer profile details (Customer or Admin).
   */
  async updateCustomerProfile(
    id: string,
    updates: { full_name?: string; mobile_number?: string; profile_picture_url?: string | null }
  ): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Customer;
  },

  /**
   * Update customer membership level or status (Admin only).
   */
  async adminUpdateCustomer(
    id: string,
    updates: { membership_level?: MembershipLevel; status?: CustomerStatus; full_name?: string; mobile_number?: string }
  ): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Customer;
  },

  /**
   * Delete a customer account completely (Admin only).
   */
  async deleteCustomer(id: string): Promise<void> {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) throw error;
  },
};
