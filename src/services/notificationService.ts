import { supabase } from '../lib/supabase';
import { Notification } from '../types';

export const notificationService = {
  /**
   * Fetch notifications list for a specific customer.
   */
  async getNotifications(customerId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Notification[];
  },

  /**
   * Mark a single notification as read.
   */
  async markAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  },

  /**
   * Mark all notifications of a customer as read.
   */
  async markAllAsRead(customerId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('customer_id', customerId)
      .eq('is_read', false);

    if (error) throw error;
  },

  /**
   * Create notification (Admin only, or manual trigger).
   */
  async createNotification(customerId: string, title: string, message: string): Promise<Notification> {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        customer_id: customerId,
        title,
        message,
        is_read: false,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Notification;
  },
};
