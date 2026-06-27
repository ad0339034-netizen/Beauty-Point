import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Customer, Wallet, Notification } from '../types';
import { authService } from '../services/authService';
import { customerService } from '../services/customerService';
import { walletService } from '../services/walletService';
import { notificationService } from '../services/notificationService';

interface AuthContextType {
  user: User | null;
  customer: Customer | null;
  wallet: Wallet | null;
  notifications: Notification[];
  isAdmin: boolean;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchLoyaltyData = async (userId: string, currentUserEmail?: string) => {
    try {
      // 1. Check if user is admin
      const adminCheck = await authService.checkIsAdmin(userId);
      setIsAdmin(adminCheck);

      // 2. Fetch customer profile
      let profile;
      try {
        profile = await customerService.getCustomerProfile(userId);
      } catch (profileErr) {
        console.warn('Profile not found, creating self-healing profile row...');
        const email = currentUserEmail || '';
        const namePart = email.split('@')[0] || 'Customer';
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        
        // Insert a default row
        const { data, error } = await supabase
          .from('customers')
          .insert({
            id: userId,
            full_name: formattedName,
            mobile_number: '0000000000', // placeholder
            email: email || `user_${userId.substring(0, 6)}@example.com`,
          })
          .select()
          .single();

        if (error) {
          console.error('Failed to create self-healing profile:', error);
          throw error;
        }
        profile = data as Customer;
      }
      setCustomer(profile);

      // 3. Fetch wallet
      const w = await walletService.getWallet(userId);
      setWallet(w);

      // 4. Fetch notifications
      const notifs = await notificationService.getNotifications(userId);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error fetching customer/admin loyalty details:', err);
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const profile = await customerService.getCustomerProfile(user.id);
      setCustomer(profile);
      const w = await walletService.getWallet(user.id);
      setWallet(w);
      const notifs = await notificationService.getNotifications(user.id);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error refreshing loyalty details:', err);
    }
  };

  const markNotificationsRead = async () => {
    if (!user) return;
    try {
      await notificationService.markAllAsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Error marking notifications as read:', err);
    }
  };

  // Initial session setup
  useEffect(() => {
    let authSubscription: any;
    let realtimeWalletSub: any;
    let realtimeCustomerSub: any;
    let realtimeNotifSub: any;

    const setupAuth = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        await fetchLoyaltyData(session.user.id, session.user.email);
      } else {
        setUser(null);
        setCustomer(null);
        setWallet(null);
        setNotifications([]);
        setIsAdmin(false);
      }
      setLoading(false);

      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, currentSession) => {
          if (currentSession?.user) {
            setUser(currentSession.user);
            await fetchLoyaltyData(currentSession.user.id, currentSession.user.email);
          } else {
            setUser(null);
            setCustomer(null);
            setWallet(null);
            setNotifications([]);
            setIsAdmin(false);
          }
          setLoading(false);
        }
      );
      authSubscription = subscription;
    };

    setupAuth();

    return () => {
      if (authSubscription) authSubscription.unsubscribe();
    };
  }, []);

  // Realtime subscription setup when user is authenticated
  useEffect(() => {
    if (!user) return;

    // 1. Subscribe to Wallet updates (updates balance instantly)
    const walletChannel = supabase
      .channel(`realtime-wallet-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'wallets',
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          setWallet(payload.new as Wallet);
        }
      )
      .subscribe();

    // 2. Subscribe to Customer profile updates (membership_level or status shifts)
    const customerChannel = supabase
      .channel(`realtime-customer-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'customers',
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          setCustomer(payload.new as Customer);
        }
      )
      .subscribe();

    // 3. Subscribe to Notification updates (bell indicator increment)
    const notifChannel = supabase
      .channel(`realtime-notif-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `customer_id=eq.${user.id}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(walletChannel);
      supabase.removeChannel(customerChannel);
      supabase.removeChannel(notifChannel);
    };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        customer,
        wallet,
        notifications,
        isAdmin,
        loading,
        refreshProfile,
        markNotificationsRead,
        signOut: authService.signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
