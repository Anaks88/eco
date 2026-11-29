# Eco Market

A single-project e-commerce app built with Next.js App Router, TypeScript, Tailwind CSS, Drizzle ORM, Turso/libSQL, bcryptjs sessions, and Vercel Blob. It includes a customer storefront and a role-protected admin dashboard. Payment is cash on delivery only; no payment gateway is connected.

## Requirements

- Node.js 20.9 or newer
- npm
- A Turso database and auth token
- A Vercel Blob store/token for image uploads (optional during local development)

## Install and run

```powershell
npm.cmd install
Copy-Item .env.example .env.local
```

Edit `.env.local` and add your newly issued credentials. Do not commit this file or paste secrets into chat. If a token was exposed, revoke it in Turso and use a replacement.

```env
TURSO_DATABASE_URL=libsql://your-database-your-org.turso.io
TURSO_AUTH_TOKEN=your-new-turso-auth-token
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
```

Start Next.js:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000`. If PowerShell blocks `npm.ps1`, use the `npm.cmd` form shown above. The storefront shell can load before database credentials are set; database-backed account, catalog, and admin operations require a reachable Turso database and migrated schema.

## Turso database and migrations

1. Create a Turso account and a database using the Turso dashboard or CLI.
2. Copy the database URL in `libsql://...` format to `TURSO_DATABASE_URL`.
3. Create a database auth token and store it as `TURSO_AUTH_TOKEN` in `.env.local`.
4. Review the schema in `src/lib/db/schema.ts`. The generated SQL is in `drizzle/`.
5. Generate a new migration after schema changes:

   ```powershell
   npm.cmd run db:generate
   ```

6. Apply migrations after the replacement credentials are set in `.env.local`:

   ```powershell
   npm.cmd run db:migrate
   ```

7. Verify that every required application table exists:

   ```powershell
   npm.cmd run db:verify
   ```

The current migration set has been applied to the configured Turso database and the seven required tables were verified. Both commands load `.env.local` via Next's environment loader and require a valid Turso URL and token.

Tables: `users`, `sessions`, `login_attempts`, `categories`, `products`, `orders`, and `order_items`. IDs, foreign keys, unique email/product/category/order indexes, lookup indexes, timestamp columns, and basic price/stock/quantity checks are included. Prices are stored as integer cents to avoid floating-point rounding.

## Create the first admin

After migrations are applied, run this from an interactive terminal:

```powershell
npm.cmd run admin:create
```

The script prompts for an admin email and display name, then asks for the password without echoing it. Use a unique password with at least 10 characters. It refuses to create another bootstrap admin if one already exists. No default admin credentials are built into the app. Sign in at `/admin/login`.

Customer accounts can be registered at `/register`. Admin access is determined by the database role, not by a client-provided field. Admin pages and mutations perform server-side authorization checks.

## Image uploads

1. Create a Vercel Blob store in your Vercel project.
2. Add its read/write token as `BLOB_READ_WRITE_TOKEN` in local `.env.local` and Vercel environment settings.
3. Admin product/category forms accept JPEG, PNG, WebP, or GIF images up to 5 MB. The upload route checks admin authorization, content type, size, and file signature before storing images in Blob.

Image upload is disabled until this token exists. Product and category image URLs are stored in Turso.

## Features

### Customer

- Browse, search, filter, and sort active products/categories
- Product details, availability, discounts, cart persistence in local storage
- Server-validated cash-on-delivery checkout with stock reservation
- Account registration/login, profile and password changes
- View personal orders, track status, and cancel pending orders

### Admin

- Dashboard totals, recent orders, and revenue summary
- Product/category create, edit, activate/deactivate, delete, and image uploads
- Order list/detail and status updates
- Customer search, account activation/deactivation, profile and order history

## Vercel deployment

1. Push the project to a Git provider and import it into Vercel.
2. Add `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and (if needed) `BLOB_READ_WRITE_TOKEN` to Vercel Project Settings → Environment Variables for the intended environments.
3. Apply migrations from a trusted local terminal with the production Turso credentials in `.env.local`:

   ```powershell
   npm.cmd run db:migrate
   ```

4. Deploy the application. Vercel runs the Next.js production build from `npm run build`.
5. Create the first admin from a trusted local terminal after deployment/migration. Do not add bootstrap passwords to Vercel environment settings or source control.

## Validation and commands

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run start
```

`npm run start` requires a successful production build. For local work, use `npm.cmd run dev`.

## Environment safety

`.env.local` is ignored by Git. Keep Turso and Blob secrets server-side; never prefix them with `NEXT_PUBLIC_`. Rotate any credential that is pasted into a chat, committed, or otherwise exposed. The health endpoint at `/api/health/db` reports database reachability without returning credentials.
