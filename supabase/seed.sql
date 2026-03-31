-- =============================================
-- WMS Database Schema & RLS Policies
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_code TEXT UNIQUE NOT NULL,
  product_name TEXT NOT NULL,
  unit TEXT DEFAULT 'pcs' CHECK (unit IN ('pcs', 'rolls', 'sheets', 'meters', 'kg', 'liters', 'boxes')),
  qty INTEGER DEFAULT 0 CHECK (qty >= 0),
  min_qty INTEGER DEFAULT 0 CHECK (min_qty >= 0),
  max_qty INTEGER DEFAULT 0 CHECK (max_qty >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  type TEXT NOT NULL CHECK (type IN ('RECEIVE', 'ISSUE')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  role TEXT DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Triggers
-- =============================================

CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_modtime
BEFORE UPDATE ON products FOR EACH ROW
EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_profiles_modtime
BEFORE UPDATE ON profiles FOR EACH ROW
EXECUTE PROCEDURE update_modified_column();

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, '')
  );
  RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- =============================================
-- Atomic Transaction Processing (RPC)
-- =============================================

CREATE OR REPLACE FUNCTION process_transaction(
  p_product_id UUID,
  p_user_id UUID,
  p_type TEXT,
  p_quantity INTEGER
)
RETURNS TABLE(id UUID, product_id UUID, user_id UUID, type TEXT, quantity INTEGER, balance_after INTEGER, created_at TIMESTAMPTZ) AS $$
DECLARE
  v_current_qty INTEGER;
  v_new_qty INTEGER;
BEGIN
  IF p_type NOT IN ('RECEIVE', 'ISSUE') THEN
    RAISE EXCEPTION 'Invalid transaction type: %. Must be RECEIVE or ISSUE', p_type;
  END IF;

  IF p_quantity <= 0 THEN
    RAISE EXCEPTION 'Quantity must be greater than 0';
  END IF;

  SELECT qty INTO v_current_qty FROM products WHERE id = p_product_id;

  IF v_current_qty IS NULL THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF p_type = 'ISSUE' AND v_current_qty < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Current quantity: %, requested: %', v_current_qty, p_quantity;
  END IF;

  IF p_type = 'RECEIVE' THEN
    v_new_qty := v_current_qty + p_quantity;
  ELSE
    v_new_qty := v_current_qty - p_quantity;
  END IF;

  UPDATE products SET qty = v_new_qty WHERE id = p_product_id;

  RETURN QUERY
  INSERT INTO transactions (product_id, user_id, type, quantity, balance_after)
  VALUES (p_product_id, p_user_id, p_type, p_quantity, v_new_qty)
  RETURNING transactions.id, transactions.product_id, transactions.user_id, transactions.type, transactions.quantity, transactions.balance_after, transactions.created_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- Row Level Security (RLS)
-- =============================================

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Products: authenticated users can read; admin can insert/update/delete
CREATE POLICY "Products are readable by authenticated users"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Transactions: authenticated users can read/insert; admin can delete
CREATE POLICY "Transactions are readable by authenticated users"
  ON transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admin can delete transactions"
  ON transactions FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Profiles: users can read own profile; admin can read all and update roles
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Admin can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admin can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- =============================================
-- Indexes for performance
-- =============================================

CREATE INDEX IF NOT EXISTS idx_transactions_product_id ON transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_product_code ON products(product_code);
CREATE INDEX IF NOT EXISTS idx_products_qty ON products(qty);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
