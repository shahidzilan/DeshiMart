@AGENTS.md

# Project guide

A multi-vendor marketplace for Bangladesh: handicrafts, GI products and fresh farm goods.

- **Roles:** customer, vendor (the admin must approve the store) and admin.
- **Payments:** Cash on Delivery only for now. Payment code sits behind `src/lib/payments/` so SSLCommerz and bKash can be added later.
- **Brand name:** a placeholder, set in `src/config/site.ts`.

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

- Work in phases, following the plan in the first session. Stop after each phase for review.
- Commit after each phase that works.
- These must pass before committing: `npm run lint`, `npm run typecheck`, `npm run build` and `npm run check:design`.
- After each phase, give exact steps to test it.
- Ask before any big decision the spec doesn't cover.

## Commands

- `npm run dev`: local dev server at http://localhost:3000
- `npm run typecheck`: TypeScript check
- `npm run check:design`: scans `src/` for banned design patterns (gradients, shadows, blur, banned fonts, off-palette hex colors, emojis)
