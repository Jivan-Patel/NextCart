# NextCart

A full-stack e-commerce web application built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **MongoDB/Mongoose**, **Auth.js**, **Zustand**, **React Hook Form**, and **Zod**.

NextCart uses a unified **Frosted Alabaster & Botanical Forest** glassmorphism design system across both the customer storefront/account workspace and the admin command center—supporting guest-to-account cart syncing, Cash on Delivery (COD) checkout, a strict order-status state machine, ledger-based revenue tracking, and verified-buyer product reviews.

<!-- 
---
## Live Deployment

- **Deployed URL:** `https://your-deployment-url.vercel.app` *(add your live Vercel link before submission)*
- **Database:** MongoDB Atlas (or local MongoDB for development) -->

---

## Features

### Storefront (User Side)

- **Catalog & Browsing:** Home editorial showcase, `/products` listing with server-side pagination, search, sorting (`newest`, `price-asc`, `price-desc`, `rating`, `name`), and right-side filters (category, subcategory, brand, price range), plus nested `/categories/[...slug]` routes.
- **Product Details:** Gallery switcher, variant selection, stock indicators (`Out of stock` disables purchase), Add to Cart, Buy Now, Wishlist toggle, specifications, related products (`Suspense`), and verified-buyer reviews.
- **Guest & Synced Cart:** Guest carts persist in `localStorage` via Zustand; logging in automatically merges guest items with the user's MongoDB cart (capping quantities at live stock and dropping inactive items), and logging out clears the local store while preserving the database cart.
- **Wishlist:** Persistent client-side wishlist (`Zustand` + `localStorage`) with `/wishlist` management page.
- **COD Checkout & Orders:** Protected `/checkout` form using React Hook Form + Zod (`₹99` shipping below `₹999`, free shipping at `₹999+`), server-computed totals, atomic stock decrement, `/orders/[id]/success` confirmation, `/orders` history with status filters, and `/orders/[id]` status timeline with customer cancellation (`PENDING`/`CONFIRMED`) and 7-day return requests (`DELIVERED`).
- **Verified Reviews:** Only users with a `DELIVERED` order containing the product can submit, edit, or delete their review, automatically recalculating product `rating` and `numReviews`.
- **Read-Only Fallback:** Gracefully falls back to `data/product.json` (21 products) when MongoDB is unavailable.

### Admin Panel (Admin Side)

- **Role-Protected Command Center (`/admin`):** Requires an `ADMIN` session (guests redirect to `/login`; non-admin users redirect to `/access-denied`), with server-side role verification repeated in every admin Server Action and Route Handler.
- **Dashboard (`/admin`):** MongoDB aggregation-powered order counts (`Total`, `Pending`, `In progress`, `Delivered`, `Cancelled / rejected`, `Return requests`), `RevenueEntry` ledger cards (`Today`, `Yesterday`, `This week`, `Last week`, `This month`, `Lifetime`), 7-day revenue bar chart, recent orders table, low-stock alerts (`stock <= 5`), top-selling products, and catalog totals.
- **Order Management (`/admin/orders`, `/admin/orders/[id]`):** Opens on `PENDING` orders by default, includes status filter tabs, search by order number or customer email, pagination, and transition action buttons constrained by the shared state machine with required reasons and audit history.
- **Product CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`):** Search, active-state and category filtering, pagination, React Hook Form + Zod validation, soft delete (`isActive: false`) when linked to existing orders, and on-demand `revalidatePath()` updates for the storefront.
- **Users & Review Moderation (`/admin/users`, `/admin/reviews`):** Account directory with role filter and per-user order counts, plus review moderation with rating recalculation on deletion.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 (Glassmorphism design system) |
| Database | MongoDB + Mongoose 9 |
| Authentication | Auth.js (`next-auth` v5) — Credentials (`bcryptjs`) + Google OAuth |
| Client State | Zustand 5 (`persist` middleware with `localStorage`) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod 4 |
| Backend | Server Actions & App Router Route Handlers (shared service layer) |
| Deployment | Vercel + MongoDB Atlas |

> **Restricted technologies intentionally excluded:** No TanStack Query, no Redux Toolkit, no Pages Router, no Prisma/Drizzle/PostgreSQL, and no online payment gateway integration (COD only).

---

## Setup Instructions

### Prerequisites

- **Node.js** 20.9+
- **MongoDB** 6+ (local instance or MongoDB Atlas cluster)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your real values (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (local or Atlas). |
| `AUTH_SECRET` | Long random secret used by Auth.js to sign/encrypt JWT sessions. |
| `AUTH_TRUST_HOST` | Set `"true"` for local/proxy deployments. |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID (optional; required for Google Sign-In). |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret. |
| `SEED_ADMIN_EMAIL` | Admin email created by `npm run seed`. |
| `SEED_ADMIN_PASSWORD` | Admin password created by `npm run seed`. |
| `SEED_USER_EMAIL` | Demo customer email created by `npm run seed`. |
| `SEED_USER_PASSWORD` | Demo customer password created by `npm run seed`. |
| `NEXT_PUBLIC_DEMO_MODE` | Optional `"true"` / `"false"` flag for read-only fallback mode. |

For Google OAuth in Google Cloud Console, set the authorized redirect URI to:

```text
http://localhost:3000/api/auth/callback/google
```

*(Also add `https://<your-vercel-domain>/api/auth/callback/google` for production.)*

### 3. Seed the database

Seeds 21 products from `data/product.json` plus one admin and one customer account:

```bash
npm run seed
```

### 4. Run the development server

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Test Accounts (Seeded)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@nextcart.dev` | `Admin@12345` |
| **Customer** | `customer@nextcart.dev` | `Customer@12345` |

Override defaults in `.env.local` before running `npm run seed`. There is no UI for self-promoting a user to `ADMIN`.

---

## Scripts

```bash
npm run dev        # Start Next.js dev server
npm run build      # Production build
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check
npm run typegen    # Generate Next.js route types
npm run seed       # Seed MongoDB with products and test users
```

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced both in the UI and on the server (`src/lib/services/order.service.ts`):

| From | To | Allowed Actor | Reason Required | Stock Effect |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | No | — |
| `PENDING` | `REJECTED` | Admin | Yes | Restores stock |
| `PENDING` | `CANCELLED` | User or Admin | Yes | Restores stock |
| `CONFIRMED` | `SHIPPED` | Admin | No | — |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Restores stock |
| `CONFIRMED` | `CANCELLED` | User or Admin | Yes | Restores stock |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt` |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days) | Yes | — |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Yes | Restores stock |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | — |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) allow no further transitions. Every transition appends `{ status, changedBy, role, note, changedAt }` to `statusHistory` and uses atomic conditional updates (`findOneAndUpdate({ _id, status: currentStatus }, ...)`) to prevent race conditions.

---

## Revenue Ledger Rules

Revenue is tracked as an append-only ledger in `src/models/RevenueEntry.ts` rather than inferred from current order documents:

- **`DELIVERED`** → inserts a `RevenueEntry` with `type: "SALE"` and `amount: +order.total`.
- **`RETURNED`** → inserts a `RevenueEntry` with `type: "REFUND"` and `amount: -order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, `RETURN_REJECTED`** → generate zero revenue (Cash on Delivery).
- Dashboard cards sum `RevenueEntry.amount` using UTC ranges from `src/lib/date-ranges.ts`:
  - **Today:** `00:00` UTC today → now
  - **Yesterday:** `00:00` UTC yesterday → `00:00` UTC today
  - **This week:** Monday `00:00` UTC of the current week → now
  - **Last week:** Full previous Monday `00:00` UTC → current Monday `00:00` UTC

---

## State Management & Cart Sync (Assignment 14)

- **Why Zustand for cart & wishlist:** `src/lib/stores/cart.store.ts` (`nextcart-cart`) and `src/lib/stores/wishlist.store.ts` (`nextcart-wishlist`) use Zustand with the `persist` middleware (`localStorage`) so guest shopping carts and saved items survive page reloads with minimal boilerplate and selector-based re-renders. Hydration mismatches are avoided via `useClientHydrated()` (`useSyncExternalStore`) in `src/hooks/use-cart-sync.ts`.
- **Why local UI state stays local:** Ephemeral UI state—such as selected product variants, quantity stepper drafts before adding, mobile menus, dropdowns, confirmation dialogs, and form inputs—stays inside component `useState` or React Hook Form so global stores stay focused and predictable.
- **Why no global store Provider is needed:** Zustand creates external store modules subscribed to directly via hooks (`useCartStore`, `useWishlistStore`), requiring no React Context Provider wrapper. (Only Auth.js `<SessionProvider>` wraps the app in `src/components/providers/auth-provider.tsx`.)
- **Why backend product data is not mirrored as source of truth in Zustand:** Product catalogs, inventory counts, orders, and reviews live in MongoDB and are fetched directly in Server Components with Next.js caching/ISR and updated via `revalidatePath()`, preventing stale client caches and ensuring server-side price/stock authority at checkout.
- **How cart sync works across authentication:**
  1. **Guest browsing:** Cart mutations update Zustand + `localStorage` only.
  2. **On sign-in (at any time—header, `/login`, or `/cart` → Checkout):** `CartSync` (`src/hooks/use-cart-sync.ts`) invokes `syncCartAction`, which calls `mergeCart()` in `src/lib/services/cart.service.ts` to merge guest items with the user's MongoDB `Cart` (summing matching `productId + variant` quantities capped at available stock, dropping inactive products) and replaces the Zustand store with the merged server cart.
  3. **While signed in:** Every cart change syncs to MongoDB via `saveCartAction`; checkout reads directly from the database cart and computes totals on the server.
  4. **On logout:** The local Zustand cart clears so the next guest/user does not inherit the previous session's items, while the user's MongoDB cart remains saved for their next login.

---

## Routes & API Overview

### App Routes

- **Storefront (Public):** `/`, `/products`, `/products/[id]`, `/categories`, `/categories/[...slug]`, `/cart`, `/about`, `/contact`, `/terms`, `/access-denied`
- **Auth (Guests only):** `/login`, `/register`
- **Account (Login required):** `/account`, `/checkout`, `/orders`, `/orders/[id]`, `/orders/[id]/success`, `/wishlist`
- **Admin (`ADMIN` role required):** `/admin`, `/admin/orders`, `/admin/orders/[id]`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`, `/admin/users`, `/admin/reviews`

### Route Handlers

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| `GET`, `POST` | `/api/auth/[...nextauth]` | Auth.js session and OAuth handlers | Public |
| `GET`, `POST` | `/api/products` | List/filter products (`GET`) or create product (`POST`) | Public / Admin |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/products/[id]` | Get (`GET`), update (`PUT`/`PATCH`), or delete (`DELETE`) product | Public / Admin |
| `GET` | `/api/products/[id]/reviews` | List reviews for a product | Public |
| `GET`, `PUT` | `/api/cart` | Read or merge authenticated user's cart | Logged-in user |
| `GET` | `/api/orders` | User's own orders or all orders (admin) | Owner / Admin |
| `GET` | `/api/orders/[id]` | Single order details | Owner / Admin |
| `GET` | `/api/admin/stats` | Aggregated dashboard statistics | Admin |

---

## Folder Structure

```text
src/
├── app/
│   ├── (store)/              # Public storefront (left glass rail layout)
│   ├── (auth)/               # Login & register
│   ├── (account)/            # Protected customer workspace (checkout, orders, wishlist)
│   ├── admin/                # Protected admin command center (same glass theme & right-rail structure)
│   └── api/                  # App Router Route Handlers
├── actions/                  # Server Actions (auth, cart, order, product, review)
├── components/               # ui/, store/, auth/, account/, admin/, providers/
├── hooks/                    # use-cart-sync.ts
├── lib/
│   ├── services/             # Shared DB business logic (product, cart, order, review, stats)
│   ├── stores/               # Zustand stores (cart.store.ts, wishlist.store.ts)
│   ├── validations/          # Shared Zod schemas (client + server)
│   ├── auth-helpers.ts       # getAuthUser(), requireUser(), requireAdminPage()
│   ├── date-ranges.ts        # UTC revenue window helpers
│   ├── mongodb.ts            # Cached Mongoose connection
│   ├── order-status.ts       # Shared status transition map
│   └── pricing.ts            # Server/client shipping & total calculation
├── models/                   # User, Product, Cart, Order, Review, RevenueEntry
├── types/                    # Shared DTOs & Auth.js type augmentations
└── auth.ts                   # Auth.js configuration
scripts/
└── seed.ts                   # Seeds data/product.json + demo admin & customer
```

---

## Screenshots

> Add screenshots of your running storefront and admin panel before submitting:
>
> - Storefront Home & Catalog (`docs/screenshots/storefront.png`)
> - Product Detail & Cart/Checkout (`docs/screenshots/checkout.png`)
> - Admin Dashboard & Order Workflow (`docs/screenshots/admin.png`)

---

## Verification

```bash
npm run typegen
npm run lint
npm run typecheck
npm run build
```
