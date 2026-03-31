# WMS Implementation Plan — Progress Tracker

## Phase 1: Project Setup & Database ✅
- [x] Initialize Next.js 14 project with TypeScript + Tailwind CSS + App Router
- [x] Install dependencies (@supabase/supabase-js, @supabase/ssr, html5-qrcode, qrcode.react)
- [x] Configure Tailwind with Tokyo Night dark theme colors
- [x] Create cn() utility in src/lib/utils.ts
- [x] Create .env.local.example with Supabase env vars
- [x] Create Supabase seed.sql (products, transactions, profiles tables + triggers)
- [x] Create RLS policies (products, transactions, profiles)
- [x] Create auto-profile-creation trigger on auth.users insert
- [x] Generate TypeScript types in src/types/database.ts
- [x] Create Supabase browser client (src/lib/supabase/client.ts)
- [x] Create Supabase server client (src/lib/supabase/server.ts)
- [x] Create Supabase middleware helper (src/lib/supabase/middleware.ts)

## Phase 2: Authentication (F1) ✅
- [x] Create AuthProvider context (src/contexts/AuthProvider.tsx)
- [x] Create /login page with email/password form
- [x] Create Next.js middleware.ts for route protection
- [x] Add logout functionality
- [x] Verify protected routes redirect to /login

## Phase 3: Layout & Navigation ✅
- [x] Create root layout.tsx with AuthProvider, dark theme, metadata
- [x] Create Navbar component (desktop sidebar)
- [x] Create MobileNav component (bottom tab bar)
- [x] Add nav items: Dashboard, Products, Scan, Transactions
- [x] Add Admin nav item (conditional, admin-only)
- [x] Apply Tokyo Night theme globally
- [x] Ensure mobile-first: 44px min tap targets

## Phase 4: Dashboard (F5) ✅
- [x] Create MetricCard UI component
- [x] Create dashboard page with metrics (Total SKUs, Low Stock, Today's Txns)
- [x] Create QuickActions section with "Scan Now" button
- [x] Create RecentActivity list (last 5 transactions)
- [x] Fetch dashboard data server-side

## Phase 5: Product Management (F2) — Full CRUD ✅
- [x] Create ProductForm component (create + edit modes)
- [x] Create ProductTable component with sorting
- [x] Create /products page with table + restock filter toggle
- [x] Create /products/new page (create product form)
- [x] Create /products/[id] page (product detail + edit + delete)
- [x] Add QR code generator with print button on product detail
- [ ] Add CSV export for restock list
- [x] Enforce Zero Floor Rule in UI validation
- [x] Create Supabase RPC for atomic stock updates (process_transaction)

## Phase 6: Mobile Scan Engine (F3) ✅
- [x] Create QRScanner component (html5-qrcode, rear camera, continuous scan)
- [x] Create ManualSearch component (search by name/code)
- [x] Create TransactionDialog component (Receive/Issue + quantity input)
- [x] Create /scan page combining scanner + manual search + transaction flow
- [x] Implement insufficient stock validation (block Issue when qty < 0)
- [x] Add scan debouncing to prevent duplicates
- [x] Wire transaction to atomic RPC function

## Phase 7: Movement History (F4) ✅
- [x] Create TransactionList component
- [x] Create /transactions page with chronological list
- [x] Add running balance column (balance_after in transactions)
- [x] Add pagination
- [ ] Add optional filters (date range, product, type)

## Phase 8: User Management (F1 — Admin) ✅
- [x] Create /admin/users page (list users, name, email, role)
- [x] Add role toggle (Admin ↔ Staff)
- [x] Enforce admin-only access in middleware + RLS

## Phase 9: Polish & Deployment ✅
- [x] Add loading skeletons for data-fetching pages
- [x] Add error.tsx boundary pages
- [x] Run lint and typecheck, fix all issues
- [x] Configure Vercel deployment (env vars)
- [x] Final security review (RLS policies, no service role on client)

## Remaining Enhancements
- [ ] CSV export for restock list (Phase 5)
- [ ] Transaction filters by date range, product, type (Phase 7)

## Bug Fixes Applied (Post-Phase 9)

### 2026-04-01: Fixed process_transaction RPC Ambiguous Column Error
**Issue:** RPC returned 400 error with message `"column reference 'id' is ambiguous"` - PostgreSQL couldn't distinguish between `RETURNS TABLE(id uuid, ...)` output columns and `transactions.id` in the RETURNING clause.

**Fix:** 
- Created `supabase/fix-process-transaction-v2.sql` with renamed output columns (`out_id`, `out_product_id`, etc.)
- Updated `src/types/database.ts` to match new return type signatures
- Transaction flow now works correctly in Scan page

**Files Modified:**
- `supabase/fix-process-transaction-v2.sql` (new)
- `src/types/database.ts` (updated return types)
- `src/components/scan/TransactionDialog.tsx` (removed debug logs)
