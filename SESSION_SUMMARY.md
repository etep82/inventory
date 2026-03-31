# WMS Inventory App — Session Summary

## Project Overview

Lightweight, mobile-first Warehouse Management System for signage manufacturing inventory tracking with QR code scanning.

**Tech Stack:**
- Next.js 14 (App Router, Server Components)
- TypeScript (strict mode)
- Tailwind CSS (Tokyo Night dark theme)
- Supabase (PostgreSQL, Auth, RLS)
- html5-qrcode / qrcode.react
- Vercel hosting

---

## Completed Phases (All 9)

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project setup, database schema, Supabase clients | ✅ |
| 2 | Authentication with middleware protection | ✅ |
| 3 | Layout with AppShell, mobile nav, sidebar | ✅ |
| 4 | Dashboard with metrics, quick actions, recent activity | ✅ |
| 5 | Product CRUD, QR code generator with print | ✅ |
| 6 | QR scanner, manual search, transaction dialog | ✅ |
| 7 | Transaction history with pagination | ✅ |
| 8 | Admin user management | ✅ |
| 9 | Error pages, loading states, build passes | ✅ |

---

## Critical Issues Resolved

### 1. Login Redirect Loop
**Problem:** Client-side `@supabase/supabase-js` stored session in localStorage, but middleware used cookies. Session mismatch caused infinite redirect.

**Solution:** 
- Switched to `@supabase/ssr`'s `createBrowserClient`
- Used `window.location.href = '/'` instead of `router.push()` for full page reload after login

### 2. RLS Recursion on Profiles Table
**Problem:** Admin policy `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')` caused infinite recursion.

**Solution:**
- Created `is_admin()` SECURITY DEFINER function
- Updated policies to use `is_admin()` helper

**File:** `supabase/fix-rls-recursion.sql`

### 3. 500 Error on Profiles
**Problem:** User's profile row didn't exist in profiles table.

**Solution:** Added profile insert to `fix-rls-recursion.sql` with `ON CONFLICT DO UPDATE`

### 4. Build Failures Without Env Vars
**Problem:** Pages prerendered at build time without access to environment variables.

**Solution:** Added `export const dynamic = 'force-dynamic'` to all pages using Supabase server client

### 5. process_transaction RPC 400 Error
**Problem:** RPC returned 400 with `"column reference 'id' is ambiguous"` - PostgreSQL couldn't distinguish between `RETURNS TABLE(id uuid, ...)` output columns and `transactions.id` in RETURNING clause.

**Solution:**
- Renamed output columns in RETURNS TABLE with `out_` prefix
- Updated TypeScript types in `database.ts`
- Created `supabase/fix-process-transaction-v2.sql`

---

## Key Files Reference

### Configuration
- `PRD.md` — Product requirements
- `plan.md` — Progress tracker
- `AGENTS.md` — Code style guidelines
- `tailwind.config.ts` — Tokyo Night theme
- `.env.local` — Supabase credentials

### Supabase
- `supabase/seed.sql` — Initial schema (run once)
- `supabase/fix-rls-recursion.sql` — RLS fix + profile insert
- `supabase/fix-process-transaction-v2.sql` — RPC function fix
- `src/lib/supabase/client.ts` — Browser client
- `src/lib/supabase/server.ts` — Server client
- `src/lib/supabase/middleware.ts` — Auth helper

### Auth & Layout
- `src/contexts/AuthProvider.tsx`
- `src/middleware.ts`
- `src/components/layout/AppShell.tsx`
- `src/app/login/page.tsx`

### Features
- `src/app/page.tsx` — Dashboard
- `src/app/products/` — Product CRUD + QR
- `src/app/scan/` — QR scanner + transactions
- `src/app/transactions/` — History
- `src/app/admin/users/` — User management

---

## Remaining Enhancements

- [ ] CSV export for restock list
- [ ] Transaction filters by date/product/type

---

## Supabase Configuration

**Project URL:** `https://tfsogoootaeujflgvhwi.supabase.co`

**Admin User ID:** `9890a930-3773-474a-b0d8-c225232ac283`

**Key SQL Files to Run (in order):**
1. `supabase/seed.sql` (first time only)
2. `supabase/fix-rls-recursion.sql`
3. `supabase/fix-process-transaction-v2.sql`

---

## Business Rules

1. **Zero Floor Rule:** Product quantity can never go below 0
2. **Restock Threshold:** Items where `qty <= min_qty` flagged as "Low Stock"
3. **Transaction Types:** Only `RECEIVE` (+) and `ISSUE` (-)
4. **Roles:** `admin` (full access), `staff` (scan, view products/transactions)
5. **Auth:** All routes except `/login` require authentication
