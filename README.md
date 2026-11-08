# Haat (working name)

A multi-vendor marketplace for Bangladeshi handicrafts, GI products and fresh farm goods. It's built with Next.js 16, Supabase (Postgres, Auth, Storage), Tailwind and shadcn/ui.

**Start here:** [docs/SETUP.md](docs/SETUP.md). It covers creating the Supabase project, running locally, making yourself admin, demo data, the test checklist, and deploying to Vercel with your domain.

- Design rules: [DESIGN.md](DESIGN.md). Live reference at `/styleguide`.
- Project rules for contributors and AI sessions: [CLAUDE.md](CLAUDE.md)

## What's inside

- **Customers** browse three categories with filters and instant search, use a slide-over cart, check out with Cash on Delivery across multiple stores in one order, and track orders on a status timeline.
- **Vendors** apply to open a store, then wait for review. A rejected application can be edited and resubmitted; a suspended store sees a notice. Once approved, vendors get:
  - a dashboard with sales, low-stock alerts and recent orders
  - product create/edit with compressed image upload
  - per-item order status updates
  - store settings
- **Admin** gets:
  - an overview
  - store review (approve, reject with reason, suspend, restore)
  - product moderation (approve, reject, hide, remove)
  - all orders
  - users (suspend)
  - category editing
  - an audit log
  - the "Require approval for new products" setting
- **Security:** Row Level Security on every table. All money and stock changes go through atomic Postgres functions. Admin actions re-check `is_admin()` and write to the audit log in the same transaction.

## Commands

```bash
npm run dev            # local site at http://localhost:3000
npm run test:db        # database security tests (in-memory Postgres, no Supabase needed)
npm run lint && npm run typecheck && npm run check:design && npm run build
npm run db:setup-sql   # rebuild supabase/setup.sql after changing migrations
npm run seed:demo      # demo stores/products (needs .env.local)
```
