# CraveNest — Food Ordering Web Application

> **Good Food. Happy Moments.**

CraveNest is a full-stack Food Ordering MVP built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + Auth + Storage)**. It features a warm, original visual identity (Deep Teal `#123C3A`, Warm Orange `#F4A261`, Cream `#FFF7E8`, Soft Grey `#E8EDE8`, Dark Green `#293B36`), a complete customer ordering flow, and a role-protected Admin Dashboard.

---

## Features

### Customer Storefront
- **Homepage (`/`)**: Split hero with quick search bar, food categories, featured restaurants, popular dishes, and "How CraveNest Works".
- **Restaurant Listing (`/restaurants`)**: Browse active restaurants with live search (by restaurant name, cuisine, or dish), category filters, and sorting.
- **Restaurant Menu (`/restaurants/[slug]`)**: Grouped menus with sticky category tabs, Veg/Popular/Sold Out badges, and quick Add / quantity steppers.
- **Persistent Cart (`/cart`)**: `localStorage`-backed shopping cart with single-restaurant guard modal, live subtotal, delivery fee, and grand total.
- **Checkout (`/checkout`)**: Auth-gated checkout with saved address reuse, validation, Cash on Delivery (COD), and server-verified price calculation via `POST /api/orders`.
- **Order Confirmation & History (`/orders`, `/orders/[id]/confirmation`)**: Unique order numbers (`CN-YYYY-XXXX`), visual status stepper, and itemized receipts.
- **Authentication (`/login`, `/signup`)**: Supabase Auth email/password login & registration preserving checkout redirects.

### Admin Dashboard (`/admin`)
- Protected by both Next.js middleware (`src/middleware.ts`), server layout checks (`src/app/admin/layout.tsx`), and PostgreSQL Row Level Security (RLS).
- **Dashboard (`/admin`)**: Live KPI summary cards, gross order value strip, and recent orders table.
- **Restaurant Management (`/admin/restaurants`)**: Create, edit, delete, toggle Featured/Active, and upload restaurant images to Supabase Storage.
- **Food Management (`/admin/food-items`)**: Filter by restaurant/category, create, edit, delete, toggle Sold Out/Available, and upload dish photos.
- **Order Management (`/admin/orders`)**: Filter by status, search orders, open order detail drawers, and update statuses (`Pending` → `Confirmed` → `Preparing` → `Out for Delivery` → `Delivered` / `Cancelled`).

---

## Quick Setup Guide

### 1. Install Dependencies
```bash
npm install
```
*(On Windows PowerShell where script execution is restricted, use `npm.cmd install`.)*

### 2. Configure Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run:
   1. `supabase/migrations/001_initial_schema.sql` (creates all 7 tables, triggers, RLS policies, API role privileges, and the `food-images` Storage bucket)
   2. `supabase/migrations/002_api_role_privileges.sql` (safe to re-run; grants PostgREST roles the SQL privileges required by the RLS-protected app)
   3. `supabase/seed.sql` (inserts 6 food categories, 6 restaurants, and 24 dishes)
   > If the initial schema and seed data are already installed, run only `002_api_role_privileges.sql` to fix API access.
3. Copy `.env.example` to `.env.local` and fill in your credentials from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   > Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code.

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Create an Admin Account
1. Register a normal account at `/signup`.
2. Open `supabase/make_admin.sql`, replace the email with your registered email, and run it in the Supabase SQL Editor.
3. Refresh CraveNest—**Admin Dashboard** will now appear in your account dropdown and `/admin` will unlock.

---

## Database Tables
- `profiles` (linked to `auth.users`, role `'customer' | 'admin'` protected against self-escalation)
- `restaurants`
- `food_categories`
- `food_items`
- `delivery_addresses`
- `orders` (auto-generates unique `CN-YYYY-XXXX` order numbers and snapshots address/restaurant names)
- `order_items` (snapshots dish names and prices at purchase time)

---

## Deployment on Vercel
1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy and run a smoke check: browse restaurants, place a test Cash on Delivery order, and update its status from `/admin/orders`.
