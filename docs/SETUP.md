# Setup and deploy guide

Follow these steps in order. They take about 20 minutes and everything is on free plans.

---

## 1. Create the Supabase project (database, logins, file storage)

1. Go to https://supabase.com and sign up. Signing in with GitHub is easiest.
2. Click **New project** and fill in:
   - **Name:** `haat`, or anything you like.
   - **Database password:** click *Generate* and save it somewhere safe.
   - **Region:** **Southeast Asia (Singapore)**, the closest to Bangladesh, so the site is faster.
3. Click **Create new project** and wait about 2 minutes.

### Get your keys

1. In the project, click **Project Settings** (gear icon), then **API**. Some dashboards show these under **Connect**.
2. Copy these three values:
   - **Project URL**, which looks like `https://abcd1234.supabase.co`
   - **anon public** key
   - **service_role** key. This one is secret: never share it or put it in the browser.

### Put the keys on your computer

In the project folder, copy `.env.example` to a new file named `.env.local`, then fill it in:

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=<Project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
DEMO_PASSWORD=<any password, 8+ characters, for the demo accounts>
```

`.env.local` is already in `.gitignore`, so it will never be committed.

## 2. Create the database

1. In Supabase, open **SQL Editor** and click **New query**.
2. Open the file [`supabase/setup.sql`](../supabase/setup.sql) from this project. Select all of it, copy it, and paste it into the editor.
3. Click **Run**. You should see "Success. No rows returned".

This creates:

- every table
- the security rules (Row Level Security)
- the `is_admin()` function
- checkout, approval and audit-log functions
- the 4 storage buckets
- the 3 categories

> Already ran it once? Don't run it again on the same project. If you need a clean start, create a new Supabase project.

## 3. Auth settings (development)

1. Go to **Authentication > Sign In / Providers > Email**.
2. Turn **Confirm email** OFF for now, then **Save**.

   With it off, testing is instant. Supabase's free email service sends only a few emails per hour. Section 9 explains how to turn this back on before launch.
3. Go to **Authentication > URL Configuration** and set:
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** add `http://localhost:3000/**`

## 4. Run the site locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 5. Make yourself the admin

1. On the site, sign up with your own email. Choosing "Customer" is fine.
2. In Supabase **SQL Editor**, run the following, with your email in place of `you@example.com`:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

The same SQL is saved in [`supabase/make-admin.sql`](../supabase/make-admin.sql).

3. Log out and log in again. You'll land on `/admin`.

Nobody can make themselves admin from the website. The database blocks every role change except this SQL, which only works from the Supabase dashboard.

## 6. Add demo data (optional)

```bash
npm run seed:demo
```

This creates:

- 6 approved stores with 7 products in each category (from `src/features/catalog/demo-catalog.json`)
- a demo customer: `customer@example.com`
- a vendor with no store yet: `new.vendor@example.com`, for testing the application flow

All demo accounts use your `DEMO_PASSWORD`.

Each demo product gets a free, credited photo from Wikimedia Commons, copied once into your own `product-images` storage (the credit is at the end of the product description). Sellers can replace it from **Products > Edit**.

## 7. Test checklist

**Customer**

1. Open `/` and choose **Join as a Customer**. You land on `/shop` straight away, with no sign-up needed to browse or fill a cart.
2. Open a category and try the district, price, in-stock and sort filters. The grid updates without a reload.
3. Type in the header search. Results appear as you type.
4. Open a product, change the quantity and click **Add to cart**. The cart drawer slides in and a toast appears.
5. Add a product from a second store. Click **Log in to check out**, then **Create an account**. You come back to your cart with the items still in it. Go to checkout and place the order.
6. You should see the confirmation and the order under **My orders**, with its timeline.

**Vendor**

1. Choose **Join as a Vendor**, sign up, and fill in the store application with a logo.
2. You'll see "Your store is under review". Visiting `/vendor/products` sends you back to that page.

**Admin**

1. Go to **Stores > Pending**, open the store, and click **Reject** with a reason.
2. As the vendor: you see the reason. Click **Edit and resubmit**.
3. As admin: click **Approve**.
4. As the vendor: the dashboard unlocks. Add a product with photos.
5. As the customer: buy it.
6. As the vendor: under **Orders**, click **Confirm**, then **Mark shipped**, then **Mark delivered**. The customer's timeline moves forward.
7. As admin:
   - Suspend the store. Its products disappear from the shop.
   - Restore it.
   - Turn on **Settings > Require approval for new products**, then edit a product's price as the vendor. The product goes back to pending.
   - Check **Audit log**. Every action is listed.

**Automated database security tests** (no Supabase needed):

```bash
npm run test:db
```

## 8. Deploy to Vercel (free Hobby plan)

1. Push the project to a GitHub repository. The repo can be private.
2. Go to https://vercel.com, sign in with GitHub, click **Add New > Project** and import the repository.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL`: your domain, for example `https://yourdomain.com`. Use the `*.vercel.app` address until the domain is connected.

   Do **not** add `SUPABASE_SERVICE_ROLE_KEY`. The live site doesn't need it.
4. Click **Deploy**.
5. In Supabase, go to **Authentication > URL Configuration**:
   - Set **Site URL** to `https://yourdomain.com`.
   - Add `https://yourdomain.com/**` and `https://*.vercel.app/**` to **Redirect URLs**.

### Connect your .com domain

1. In Vercel, open the project, then **Settings > Domains**. Add `yourdomain.com`, and also `www.yourdomain.com`.
2. Vercel shows the DNS records to add. At your domain registrar's DNS page:
   - **A record:** name `@`, value `76.76.21.21`
   - **CNAME record:** name `www`, value `cname.vercel-dns.com`

   Use the exact values Vercel shows if they differ.
3. Wait for DNS. This is usually minutes, but can take up to 24 hours. Vercel adds HTTPS automatically.
4. Set `NEXT_PUBLIC_SITE_URL` in Vercel to the final domain and redeploy (**Deployments > ... > Redeploy**).

## 9. Before you launch

- **Turn email confirmation back on.**
  1. In Supabase, go to **Authentication > Emails > SMTP Settings** and add a custom SMTP provider. Brevo, Resend and Amazon SES all have free tiers.
  2. Go to **Authentication > Sign In / Providers > Email** and turn **Confirm email** ON.

  Confirmation links go to `/auth/confirm`, which is already built.
- **Add the code to the password reset email.** Supabase lets you edit its emails only after custom SMTP is set up (step above). Until then the reset email has a link only, and the link works only on the same phone or computer that asked for it.
  1. Go to **Authentication > Emails > Reset password** and add this to the body:
     ```html
     <p>Your code: <strong>{{ .Token }}</strong></p>
     ```
     Keep the existing link too.
  2. In `src/config/site.ts`, set `resetEmailHasCode: true`. The forgot-password page will then ask for the code first.
- In Supabase, go to **Authentication > Attack Protection** and turn on leaked-password protection, if your plan offers it.
- Replace the placeholder name "Haat" in `src/config/site.ts`.
- Delete the demo stores and accounts if you seeded them: **Authentication > Users > delete**. Their stores and products are deleted with them.

## Adding online payments later (SSLCommerz, bKash)

The checkout already goes through `src/lib/payments/`. To add a provider:

1. Add the method to the database enum:
   ```sql
   alter type public.payment_method add value 'bkash';
   ```
   Then let `place_order` accept it.
2. Implement `PaymentProvider.afterOrderPlaced`. It should create the payment session and return the gateway URL.
3. Add a route handler for the gateway's callback that marks the order paid.
