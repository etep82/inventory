# PRD: Simple WMS (Warehouse Management System)

## 1. Project Overview
A lightweight, mobile-first inventory management system designed for a signage manufacturing environment. The app uses custom QR code scanning via mobile cameras to track material movements (Receive/Issue), prevents negative stock, and provides automated restock alerts.

## 2. Tech Stack
* **Framework:** Next.js (Node.js)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Backend/Database:** Supabase
* **Authentication:** Supabase Auth (Email/Password)
* **Hosting:** Vercel
* **Scanning Library:** `html5-qrcode`
* **QR Generation:** `qrcode.react`

---

## 3. Database Schema (Supabase SQL)

-- 1. Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_code TEXT UNIQUE NOT NULL, -- Custom QR Code String
  product_name TEXT NOT NULL,
  unit TEXT DEFAULT 'pcs',           -- UI Configurable (Rolls, Sheets, etc.)
  qty INTEGER DEFAULT 0 CHECK (qty >= 0), -- Strict Zero Floor Rule
  min_qty INTEGER DEFAULT 0,
  max_qty INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Transactions Table (Movement Log)
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  type TEXT CHECK (type IN ('RECEIVE', 'ISSUE')), 
  quantity INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Profiles (User Management)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  full_name TEXT,
  role TEXT DEFAULT 'staff' CHECK (role IN ('admin', 'staff'))
);

-- Auto-update updated_at trigger logic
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

---

## 4. Feature Requirements

### F1: Authentication & User Control
* **Login:** Secure email/password login via Supabase Auth.
* **Protected Routes:** Only authenticated users can access the system.
* **User Management Page:** Admin-only view to list users and manage roles (Admin vs. Staff).

### F2: Stock Master & Restock Logic
* **Table View:** List all products with code, name, qty, and unit.
* **Restock Filter:** A toggle to show only items where qty <= min_qty.
* **CSV Export:** Button to download the "Restock List" for procurement.
* **QR Generator:** Inside product details, a button to generate and print a QR label based on product_code.

### F3: Mobile Scan Engine (Core Feature)
* **Camera Integration:** Use the rear camera via html5-qrcode to read custom QR codes.
* **Manual Fallback:** Search bar to find products by name or code if the camera is unavailable.
* **Transaction Flow:**
  1. Scan/Select Product.
  2. Choose "Receive" (+) or "Issue" (-).
  3. Enter Quantity.
  4. **Validation:** If "Issue" results in qty < 0, block the transaction with an "Insufficient Stock" alert.

### F4: Movement History (Issue/Receive Page)
* Chronological list of all transactions showing: Timestamp, User, Product, Type (+/-), Quantity, and Final Balance.

### F5: Dashboard
* **Key Metrics:** Total SKU count, Low Stock Alert count (items <= min_qty), and Today’s Transaction volume.
* **Quick Actions:** Large "Scan Now" button for mobile ergonomics.
* **Recent Activity:** List of the 5 most recent stock movements.

---

## 5. Development Constraints (For Kilo / GLM-5-Turbo)
* **Zero Floor Rule:** Logic must strictly enforce qty >= 0.
* **Mobile-First:** UI elements must be large enough for easy tapping in a factory environment.
* **Styling:** Use Tailwind CSS for a clean, professional look (Tokyo Night or similar high-contrast dark theme preferred for visibility).