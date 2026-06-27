export type MembershipLevel = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
export type CustomerStatus = 'Active' | 'Suspended';
export type TransactionType = 'credit' | 'debit';
export type StockStatus = 'In Stock' | 'Out of Stock';

export interface Admin {
  id: string;
  email: string;
  created_at?: string;
}

export interface Customer {
  id: string;
  customer_id: string;
  full_name: string;
  mobile_number: string;
  email: string;
  membership_level: MembershipLevel;
  status: CustomerStatus;
  profile_picture_url: string | null;
  join_date: string;
  created_at: string;
  updated_at: string;
}

export interface Wallet {
  id: string;
  coin_balance: number;
  created_at: string;
  updated_at: string;
}

export interface CoinTransaction {
  id: string;
  customer_id: string;
  amount: number;
  reason:
    | 'Offline Purchase'
    | 'Festival Bonus'
    | 'Birthday Reward'
    | 'Referral Reward'
    | 'Loyalty Bonus'
    | 'Manual Adjustment'
    | 'Other';
  notes: string | null;
  transaction_type: TransactionType;
  created_at: string;
  // Resolved customer name for admin transaction list
  customers?: {
    full_name: string;
    customer_id: string;
  };
}

export interface Notification {
  id: string;
  customer_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  product_name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  image_url: string | null;
  stock_status: StockStatus;
  featured: boolean;
  new_arrival: boolean;
  best_seller: boolean;
  created_at: string;
  updated_at: string;
}

export interface ShopSettings {
  id?: string;
  key: string;
  value: string;
}
