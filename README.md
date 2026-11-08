# Haat (working name)

A multi-vendor marketplace for Bangladeshi handicrafts, GI products and fresh farm goods. It's built with Next.js 16, Supabase, Tailwind and shadcn/ui.

- Design rules: [DESIGN.md](DESIGN.md). Live reference at `/styleguide`.
- Project rules for contributors and AI sessions: [CLAUDE.md](CLAUDE.md)

## Local setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`, then fill in your Supabase keys. Supabase is set up in Phase 2.
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000/styleguide.

## Checks

```bash
npm run lint && npm run typecheck && npm run check:design && npm run build
```
