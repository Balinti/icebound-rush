# Beat Sample Vault

A provenance-verified producer toolkit for UK Drill. Preview samples, export kits with credits, and get license receipts.

## Features

- **Preview Everything**: Listen to full previews before committing
- **Verified Creators**: Every sample pack from verified producers
- **License Receipts**: Timestamped receipts for proof of license
- **Build Release Packs**: Select kits, enter track details, generate receipts
- **Credit System**: Paid tiers with monthly export credits

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Auth + Database + Storage)
- Stripe (Subscriptions)

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Supabase project (for app-specific database)
- Stripe account (for payments)

### Environment Variables

Create a `.env.local` file with:

```bash
# App-specific Supabase (your own project)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=your_database_url

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret

# Optional: Price IDs for subscription tiers
NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID=price_xxx
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID=price_xxx

# Optional: Admin emails (comma-separated)
ADMIN_EMAILS=admin@example.com

# App URL
NEXT_PUBLIC_APP_URL=https://beat-sample-vault.vercel.app
```

### Installation

```bash
npm install
```

### Database Setup

Run the migrations against your Supabase database:

```bash
# Apply schema
psql $DATABASE_URL -f supabase/migrations/001_schema.sql

# Apply RLS policies
psql $DATABASE_URL -f supabase/migrations/002_rls.sql
```

### Seed Data

Seed the database with demo content:

```bash
npm run seed
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Architecture

### Authentication

Uses a shared Supabase auth instance (hardcoded) for Google OAuth. User tracking is logged to a shared `user_tracking` table with app_slug "beat-sample-vault".

### Database

App-specific Supabase database with:
- `profiles` - User profiles
- `creators` - Sample pack creators
- `assets` - Sample kits
- `projects` - User projects
- `receipts` - Practice and export receipts
- `subscriptions` - Stripe subscription data
- `credit_balances` - User credit balances
- `credit_ledger` - Credit transaction log
- `exports` - Export records

### API Routes

- `POST /api/stripe/checkout` - Create checkout session
- `POST /api/stripe/portal` - Create customer portal session
- `POST /api/stripe/webhook` - Handle Stripe webhooks
- `POST /api/export` - Export asset with credits
- `GET /api/receipt/[id]` - Get receipt for verification
- `POST /api/sync` - Sync localStorage to database
- `GET /api/account` - Get account data
- `GET /api/receipts` - Get user receipts
- `GET /api/projects` - Get user projects

## Subscription Tiers

| Feature | Free | Plus ($9.99/mo) | Pro ($19.99/mo) |
|---------|------|-----------------|-----------------|
| Preview all kits | Yes | Yes | Yes |
| Build release packs | Yes | Yes | Yes |
| Practice receipts | Yes | Yes | Yes |
| Practice exports | 1/month | - | - |
| Export credits | - | 20/month | 50/month |
| Clean downloads | - | Yes | Yes |
| Credit discount | - | - | 20% |

## License

Proprietary - All rights reserved
