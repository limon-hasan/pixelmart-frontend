# PixelMart — Multi-Vendor Digital Product Marketplace

PixelMart is a full-stack multi-vendor digital marketplace where independent creators publish and sell website templates, UI kits, source-code bundles, fonts, and digital assets while buyers discover, purchase via Stripe, and securely download private files.

## Live Links & Repositories
- **Live Application:** https://pixelmart-frontend-three.vercel.app
- **Backend API:** https://pixelmart-backend-biez.onrender.com
- **Client Repository:** https://github.com/limon-hasan/pixelmart-frontend
- **Server Repository:** https://github.com/limon-hasan/pixelmart-backend

## Core Features
- **Authentication & RBAC (Better Auth + MongoDB):** Email/password registration with strength rules, optional Google OAuth, reload-safe session hydration, and strict server-enforced roles (`buyer`, `seller`, `admin`).
- **Editorial Storefront:** Hero asset search, Featured Products, Trending Products, Featured Creators, How It Works, Why Choose PixelMart, and Customer Reviews animated with Framer Motion.
- **Server-Side Discovery & Pagination:** Dynamic search (title, description, tags), multi-filter sidebar (category, min/max price, rating, file type), sorting, and URL-synced pagination.
- **AI Asset Finder:** Gemini-powered product recommendations served through the Express backend with loading and error handling.
- **Stripe Checkout & Private Downloads:** Order summary with discounts/coupons, server-verified Stripe payment sessions, and signed private Supabase Storage downloads.
- **Role-Specific Dashboards:**
  - **Buyer Dashboard:** Overview KPIs, My Purchases with private downloads, My Reviews (create/edit/delete), and Profile settings.
  - **Seller Dashboard:** Recharts monthly earnings/sales analytics, Add Product with private file upload, My Products with rejection feedback, Sales, 90/10 Earnings ledger, Reviews, and Seller Profile.
  - **Admin Dashboard:** MongoDB Aggregation charts (revenue, registrations, category distribution), User Management (role change, block/unblock, single-admin safeguard, pagination), Seller Applications approval, Product Moderation with rejection reasons, Orders, Payment Audit Log, and Review Moderation.

## How Better Auth Is Verified by the Express Backend
1. Better Auth issues secure HTTP-only session cookies / tokens backed by the MongoDB Adapter.
2. Protected Express routes pass through reusable middleware (`verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`).
3. The middleware validates the session/JWT server-side, loads the authoritative user record from MongoDB, rejects blocked accounts, and attaches verified `user._id` and `role` to `req.user` (never trusting client-supplied IDs or roles).

## Key Frontend Packages Used
- `next` (App Router), `react`, `typescript`, `tailwindcss` (v4)
- `better-auth` (authentication client)
- `framer-motion` (viewport transitions and card hover micro-interactions)
- `recharts` (Seller & Admin analytics charts)
- `lucide-react` (icons)
- `sonner` (toast notifications)

## Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_BACKEND_URL=[https://pixelmart-backend-biez.onrender.com](https://pixelmart-backend-biez.onrender.com)
NEXT_PUBLIC_APP_URL=[https://pixelmart-frontend-three.vercel.app](https://pixelmart-frontend-three.vercel.app)
```

## Run Locally
```bash
npm install
npm run dev
```
