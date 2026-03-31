# AGENTS.md — WMS Inventory App

## Project Overview

Lightweight, mobile-first Warehouse Management System built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Supabase. Designed for signage manufacturing inventory tracking with QR code scanning.

## Build & Development Commands

```bash
npm install              # Install dependencies
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run lint:fix         # Run ESLint with auto-fix
npx tsc --noEmit         # TypeScript type checking
```

### Testing

```bash
npm test                # Run all tests
npm test -- --watch      # Run tests in watch mode
npm test -- path/to/file # Run a single test file
npm test -- -t "test name" # Run tests matching a name pattern
```

## Tech Stack

- **Framework:** Next.js 14 (App Router, Server Components by default)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS with Tokyo Night dark theme
- **Database/Auth:** Supabase (PostgreSQL, Row Level Security)
- **QR Scanning:** html5-qrcode
- **QR Generation:** qrcode.react
- **Hosting:** Vercel

## Code Style Guidelines

### General

- No comments in code unless explicitly requested
- Keep files focused and small (< 300 lines preferred)
- Prefer composition over inheritance
- Mobile-first responsive design using Tailwind breakpoints (base = mobile, `sm:`, `md:`, `lg:`)

### TypeScript

- Use strict TypeScript — no `any`, `unknown` only when truly necessary
- Prefer `interface` over `type` for object shapes
- Use `type` for unions, intersections, and utility types
- Always type function parameters and return values explicitly
- Use generated Supabase types from `src/types/database.ts` for all database operations
- Prefer `const` over `let`; never use `var`

### Imports

- Group imports in this order: 1) React/Next.js, 2) Third-party packages, 3) Internal `@/` imports, 4) Relative imports
- Separate groups with blank lines
- Use path aliases: `@/components`, `@/lib`, `@/hooks`, `@/types`, `@/contexts`
- Never use relative paths that go beyond one parent (`../../../`)

```typescript
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { ProductTable } from '@/components/products/ProductTable'
import type { Product } from '@/types/database'
```

### Components

- Use Server Components by default; add `'use client'` only when needed (state, effects, event handlers)
- Place shared/reusable UI components in `src/components/ui/`
- Place feature-specific components in `src/components/{feature}/`
- Name components with PascalCase: `ProductTable.tsx`, `MetricCard.tsx`
- Name hooks with camelCase prefixed with `use`: `useProducts.ts`, `useAuth.ts`

### Naming Conventions

- **Files:** PascalCase for components (`ProductForm.tsx`), kebab-case for utilities (`format-date.ts`), camelCase for hooks (`useAuth.ts`)
- **Variables/Functions:** camelCase (`lowStockCount`, `fetchProducts`)
- **Constants:** SCREAMING_SNAKE_CASE (`MAX_RETRIES`, `DEFAULT_UNIT`)
- **Types/Interfaces:** PascalCase (`Product`, `Transaction`)
- **Database columns:** snake_case (matching Supabase/PostgreSQL convention)
- **Environment variables:** SCREAMING_SNAKE_CASE with `NEXT_PUBLIC_` prefix for client vars

### Error Handling

- Use Supabase error objects: `if (error) throw new Error(error.message)`
- Use Next.js `error.tsx` boundary pages for route-level error handling
- Show user-friendly toast/alert messages for validation errors
- Never expose raw stack traces or database errors to the UI
- Use `try/catch` for async operations with meaningful error messages

### Styling (Tailwind CSS — Tokyo Night Theme)

- Always use the custom theme colors via Tailwind utilities, never hardcode hex values
- Theme colors defined in `tailwind.config.ts`:
  - `bg-base` (#1a1b26), `bg-surface` (#24283b), `bg-overlay` (#414868)
  - `border-default` (#3b4261)
  - `text-primary` (#c0caf5), `text-muted` (#565f89)
  - `text-blue` (#7aa2f7), `text-green` (#9ece6a), `text-red` (#f7768e)
  - `text-yellow` (#e0af68), `text-purple` (#bb9af7)
- Mobile-first: design for 375px viewport, enhance for larger screens
- Minimum tap target size: 44x44px for all interactive elements
- Use `cn()` utility (from `@/lib/utils`) for conditional class merging

### Supabase & Database

- Always use Row Level Security (RLS) — never bypass with service role on client
- Use server-side Supabase client (`@/lib/supabase/server`) for data fetching in Server Components
- Use browser-side client (`@/lib/supabase/client`) in Client Components for auth and real-time
- Enforce **Zero Floor Rule**: `qty >= 0` — validate in both UI and database
- Use atomic operations for stock updates (Supabase RPC functions, not separate read+write)
- Never commit `.env.local` — use `.env.local.example` as template

### Forms & Validation

- Use HTML5 form validation where possible (`required`, `min`, `max`, `pattern`)
- Validate on both client and server side
- Show inline validation messages near relevant fields
- Use controlled components with proper `onChange` handlers

### File Organization

- Pages: `src/app/{route}/page.tsx`
- Server actions: colocate in `src/app/{route}/actions.ts` or `src/lib/actions/`
- Shared UI: `src/components/ui/`
- Feature components: `src/components/{feature}/`
- Data fetching hooks: `src/hooks/`
- Types: `src/types/`

## Key Business Rules

1. **Zero Floor Rule:** Product quantity can never go below 0. Block Issue transactions that would result in negative stock.
2. **Restock Threshold:** Items where `qty <= min_qty` are flagged as "Low Stock" and shown in restock alerts.
3. **Transaction Types:** Only `RECEIVE` (+) and `ISSUE` (-) are valid transaction types.
4. **Roles:** `admin` (full access including user management) and `staff` (scan, view products, view transactions).
5. **Auth:** All routes except `/login` require authentication. Admin routes require `admin` role.

## Testing Guidelines

- Test business logic: stock validation, zero floor rule, restock threshold calculation
- Test form validation: required fields, invalid inputs, boundary values
- Test auth: protected routes redirect to login, admin-only routes enforce role
- Use descriptive test names: `should block issue when insufficient stock`
- Mock Supabase client for unit tests; use integration tests for full flows
