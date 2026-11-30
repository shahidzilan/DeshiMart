@AGENTS.md

# Project guide

A multi-vendor marketplace for Bangladesh: handicrafts, GI products and fresh farm goods.

- **Roles:** customer, vendor (the admin must approve the store) and admin.
- **Payments:** Cash on Delivery only for now. Payment code sits behind `src/lib/payments/` so SSLCommerz and bKash can be added later.
- **Brand name:** DeshiMart (one word), set in `src/config/site.ts`. Live at https://deshimartbd.vercel.app (deshimart.vercel.app was taken; the old haat-beta.vercel.app still works). The client's requirements are a project report for "Deshimart" (reviews and ratings, seller filter, promotional banners, reports, online payment in test mode).

## Must-follow

1. **Design:** read and follow **[DESIGN.md](DESIGN.md)** for every UI change:
   - three colors only, flat, no gradients or shadows, 6px radius at most
   - Fraunces and DM Sans, lucide icons, no emojis
   - Check new UI against `/styleguide`.
2. **Next.js 16:** this version differs from older training data. Read `node_modules/next/dist/docs/` before using an API you're unsure of.
   - `cacheComponents` is enabled. Anything that reads cookies, headers or searchParams must sit inside `<Suspense>`.
   - Route protection lives in `src/proxy.ts`, which replaces `middleware.ts`.
3. **Security:**
   - Permissions are enforced in three layers: Supabase RLS, server-side checks in every server action and route handler, then the UI. Never rely on hiding UI.
   - Nobody can become admin from the app. That happens only through SQL.
4. **Secrets:**
   - Secrets live only in `.env.local`, which is never committed. Keep `.env.example` up to date with placeholders.
   - `SUPABASE_SERVICE_ROLE_KEY` is used only by local scripts and server-only code. It's never imported into client components.
5. **Validation:** use zod schemas for all user input, on the server.

## Code organization

```
src/
  app/                 routes (App Router)
  components/ui/       shadcn primitives, restyled to DESIGN.md
  components/          shared app components (header, empty-state, ...)
  features/<feature>/  actions.ts, queries.ts, schemas.ts, components/
  lib/                 supabase clients, auth guards, payments, utils
  config/              site config, constants
supabase/migrations/   SQL migrations, RLS included
```

## Workflow

- The owner wants work done end to end, without stopping for approval between steps.
- Commit when a piece of work is complete and passing.
- These must pass before committing: `npm run lint`, `npm run typecheck`, `npm run check:design`, `npm run test:db` and `npm run build`.
- Database changes:
  - Add a new file in `supabase/migrations/`, add a test to `scripts/test-db.mjs`, then run `npm run db:setup-sql`.
  - Keep `src/types/db.ts` in sync with the schema.
- Explain results in plain language. The owner isn't a developer.

## Commands

- `npm run dev`: local dev server at http://localhost:3000
- `npm run typecheck`: TypeScript check
- `npm run check:design`: scans `src/` for banned design patterns (gradients, shadows, blur, banned fonts, off-palette hex colors, emojis)
- `npm run test:db`: runs the migrations in an in-memory Postgres and tests the RLS and business rules
- `npm run seed:demo`: adds demo stores and products to the real Supabase project (needs `.env.local`)
- Setup and deploy guide: [docs/SETUP.md](docs/SETUP.md)
