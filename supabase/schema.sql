-- Supabase PostgreSQL Schema for Beauty Point Loyalty Management System

-- Drop tables if they exist
DROP TABLE IF EXISTS public.settings CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.coin_transactions CASCADE;
DROP TABLE IF EXISTS public.wallets CASCADE;
DROP TABLE IF EXISTS public.customers CASCADE;
DROP TABLE IF EXISTS public.admins CASCADE;
DROP SEQUENCE IF EXISTS public.customer_id_seq CASCADE;

-- 1. Create Admins Table
CREATE TABLE public.admins (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- 2. Create Customers Table
CREATE TABLE public.customers (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_id text UNIQUE,
    full_name text NOT NULL,
    mobile_number text UNIQUE NOT NULL,
    email text UNIQUE NOT NULL,
    membership_level text NOT NULL DEFAULT 'Bronze' CHECK (membership_level IN ('Bronze', 'Silver', 'Gold', 'Platinum')),
    status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended')),
    profile_picture_url text,
    join_date timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 3. Create Wallets Table
CREATE TABLE public.wallets (
    id uuid PRIMARY KEY REFERENCES public.customers(id) ON DELETE CASCADE,
    coin_balance integer NOT NULL DEFAULT 0 CHECK (coin_balance >= 0),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 4. Create Coin Transactions Table
CREATE TABLE public.coin_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    amount integer NOT NULL,
    reason text NOT NULL CHECK (reason IN ('Offline Purchase', 'Festival Bonus', 'Birthday Reward', 'Referral Reward', 'Loyalty Bonus', 'Manual Adjustment', 'Other')),
    notes text,
    transaction_type text NOT NULL CHECK (transaction_type IN ('credit', 'debit')),
    created_at timestamp with time zone DEFAULT now()
);

-- 5. Create Notifications Table
CREATE TABLE public.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    title text NOT NULL,
    message text NOT NULL,
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);

-- 6. Create Products Table
CREATE TABLE public.products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_name text NOT NULL,
    brand text NOT NULL,
    category text NOT NULL,
    description text NOT NULL,
    price numeric NOT NULL CHECK (price >= 0),
    image_url text,
    stock_status text NOT NULL DEFAULT 'In Stock' CHECK (stock_status IN ('In Stock', 'Out of Stock')),
    featured boolean NOT NULL DEFAULT false,
    new_arrival boolean NOT NULL DEFAULT false,
    best_seller boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 7. Create Settings Table
CREATE TABLE public.settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key text UNIQUE NOT NULL,
    value text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- ----------------------------------------------------
-- SEQUENCE & TRIGGERS FOR CUSTOMER ID (BP000001 format)
-- ----------------------------------------------------
CREATE SEQUENCE public.customer_id_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_customer_id()
RETURNS TRIGGER AS $$
BEGIN
    NEW.customer_id := 'BP' || LPAD(nextval('public.customer_id_seq')::text, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_customer_id
BEFORE INSERT ON public.customers
FOR EACH ROW
WHEN (NEW.customer_id IS NULL)
EXECUTE FUNCTION public.generate_customer_id();

-- ----------------------------------------------------
-- TRIGGER FOR WALLET CREATION
-- ----------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_customer()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.wallets (id, coin_balance)
    VALUES (NEW.id, 0);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_customer_created
AFTER INSERT ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_customer();

-- ----------------------------------------------------
-- SECURITY / FIELD INTEGRITY FUNCTIONS & TRIGGERS
-- ----------------------------------------------------

-- Admin check function used in RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admins WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Protect customers fields from user modification
CREATE OR REPLACE FUNCTION public.protect_customer_fields()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT public.is_admin() THEN
        -- Users cannot change their customer ID, membership level, or status
        NEW.customer_id := OLD.customer_id;
        NEW.membership_level := OLD.membership_level;
        NEW.status := OLD.status;
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_protect_customer_fields
BEFORE UPDATE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.protect_customer_fields();

-- Protect notifications from user modification of core text
CREATE OR REPLACE FUNCTION public.protect_notification_fields()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT public.is_admin() THEN
        -- Users can only modify the is_read field
        NEW.customer_id := OLD.customer_id;
        NEW.title := OLD.title;
        NEW.message := OLD.message;
        NEW.created_at := OLD.created_at;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_protect_notification_fields
BEFORE UPDATE ON public.notifications
FOR EACH ROW
EXECUTE FUNCTION public.protect_notification_fields();

-- ----------------------------------------------------
-- SECURITY DEFINER FUNCTION FOR RESOLVING MOBILE TO EMAIL
-- ----------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_email_by_mobile(p_mobile text)
RETURNS TABLE (resolved_email text) AS $$
BEGIN
    RETURN QUERY
    SELECT c.email
    FROM public.customers c
    WHERE c.mobile_number = p_mobile;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ----------------------------------------------------
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Admins Policies
CREATE POLICY "Allow admins view all admins" ON public.admins FOR SELECT USING (true);
CREATE POLICY "Allow admin management" ON public.admins FOR ALL USING (public.is_admin());

-- Customers Policies
CREATE POLICY "Allow users to view own customer profile or admin" ON public.customers 
    FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Allow insert during registration" ON public.customers 
    FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update for owner or admin" ON public.customers 
    FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Allow delete by admin" ON public.customers 
    FOR DELETE USING (public.is_admin());

-- Wallets Policies
CREATE POLICY "Allow users to view own wallet or admin" ON public.wallets 
    FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Allow wallets update by admin" ON public.wallets 
    FOR UPDATE USING (public.is_admin());
CREATE POLICY "Allow wallets management by admin" ON public.wallets 
    FOR ALL USING (public.is_admin());

-- Transactions Policies
CREATE POLICY "Allow users to view own transactions or admin" ON public.coin_transactions 
    FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Allow insert transactions by admin" ON public.coin_transactions 
    FOR INSERT WITH CHECK (public.is_admin());

-- Notifications Policies
CREATE POLICY "Allow users to view own notifications or admin" ON public.notifications 
    FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Allow update notifications by owner or admin" ON public.notifications 
    FOR UPDATE USING (auth.uid() = customer_id OR public.is_admin());
CREATE POLICY "Allow insert notifications by admin" ON public.notifications 
    FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Allow delete notifications by admin" ON public.notifications 
    FOR DELETE USING (public.is_admin());

-- Products Policies
CREATE POLICY "Allow public select on products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Allow admin edit products" ON public.products FOR ALL USING (public.is_admin());

-- Settings Policies
CREATE POLICY "Allow public select on settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Allow admin edit settings" ON public.settings FOR ALL USING (public.is_admin());

-- ----------------------------------------------------
-- ENABLE REALTIME REPLICATION FOR WALLETS AND NOTIFICATIONS
-- ----------------------------------------------------
alter publication supabase_realtime add table public.wallets;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.customers;
alter publication supabase_realtime add table public.coin_transactions;
alter publication supabase_realtime add table public.products;
