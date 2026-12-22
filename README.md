# josephrodin.com

Website for Joseph Rodin: psychotherapy, manual therapy, and workshop registration, with an admin dashboard for managing content, registrations, coupons and inquiries.

**Stack:** Next.js 15 (App Router) · React 18 · TypeScript · Tailwind CSS · Prisma 5 · PostgreSQL · iron-session (admin login) · Vercel Blob (image uploads) · Vitest

## Environment variables

Create a `.env.local` file in the project root (it is gitignored). On the hosting platform, set the same names in the project's environment settings.

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the app at runtime. Use the pooled connection string if the database provider offers one. |
| `DIRECT_URL` | Yes | Direct (non-pooled) PostgreSQL connection string. Prisma uses it for schema changes (`prisma db push` / migrations). |
| `SESSION_SECRET` | Yes | Random string of at least 32 characters that encrypts the admin login cookie. Changing it signs every admin out. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `BLOB_READ_WRITE_TOKEN` | Yes, for uploads | Vercel Blob token. Needed for image uploads in the dashboard (workshop covers, instructor photos, hero image, etc.). Created automatically when a Blob store is connected to the Vercel project. |

For tests, `.env.test.local` must define `DATABASE_URL` and `DIRECT_URL` pointing at a throwaway schema ending in `?schema=coupon_test`. The test setup refuses to run against anything else.

## Run locally

Requires Node.js 20+ and a PostgreSQL database.

```bash
npm install
# create .env.local with the variables above
npx prisma generate
npx prisma db push      # creates the tables
npm run db:seed         # creates the first admin user and sample content
npm run dev             # http://localhost:3000
```

`npm run setup` runs the install, generate, push and seed steps in one go.

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm test`.

## How the code is organized

```
app/
  (public)/        Public pages: home, about, contact, psychotherapy, manual-therapy
                   (+ conditions/[slug]), workshops (+ [slug] and [slug]/register)
  (admin)/         /login and the /dashboard/* admin pages
  api/             Route handlers (JSON). Admin routes check the session; the public
                   ones are contact, appointments, registrations and coupon validation
  sitemap.ts, robots.ts
components/
  dashboard/       Admin forms, lists and tables
  forms/           Public forms (contact, appointment, registration flow)
  layout/          Nav and Footer
  ui/              Shared UI pieces (carousels, hero, video, ticket picker, ...)
lib/               Shared logic: prisma client, session, image upload (blob.ts),
                   coupons, registrations, CSV export, rich text, video URL parsing
prisma/
  schema.prisma    Database models
  migrations/      SQL migration history
  seed.ts          First admin user + sample data
scripts/           One-off maintenance scripts (see below)
public/images/     Static site images
tests/             Vitest tests (coupons, workshop admin)
```

Public pages read straight from the database through Prisma, so content edited in the dashboard shows up on the site without a code change.

### Main data models (`prisma/schema.prisma`)

`Seminar` (a workshop) with `TicketOption`s, `Instructor`, `Registration` and `Guest`; `SeminarTemplate`; `Coupon` and `CouponRedemption`; `Testimonial` and `VideoTestimonial`; `ConditionPage`; `SiteSettings` (single row: hero media and video layouts); `ContactSubmission`; `AppointmentRequest`; `AdminUser`.

### Scripts

- `npx tsx scripts/apply-workshop-content.ts`: applies revised content for specific workshops to whatever database `DATABASE_URL` points at. Safe to re-run.
- `node scripts/generate-video-posters.mjs`: generates poster thumbnails for local testimonial videos.

## Deploy

The site is built for Vercel with a hosted PostgreSQL database.

1. Import the GitHub repository into Vercel.
2. Add `DATABASE_URL`, `DIRECT_URL` and `SESSION_SECRET` in Project Settings, Environment Variables, and connect a Vercel Blob store (this adds `BLOB_READ_WRITE_TOKEN`).
3. The build command is `npm run build` (runs `prisma generate` then `next build`).
4. First deploy only: apply the schema and create the admin user against the production database:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
   After that, change the seeded admin password in Dashboard, Settings.
5. For later schema changes, run `npx prisma db push` (or `prisma migrate deploy`) against production **before or together with** deploying the code that needs them.
6. Point the `josephrodin.com` domain at the Vercel project.

## Known items to be aware of

- **Payments are not connected to a processor.** `lib/payment.ts` produces placeholder payment data; the admin can set a registration's payment status by hand. A real processor (Stripe, Square, etc.) would write to the same four `Registration` payment fields.
- **No outgoing email.** Contact messages, appointment requests and registrations are stored in the database and viewed in the dashboard. Nothing is emailed automatically.
- Large testimonial videos are not stored in git. Host them externally (Vercel Blob, YouTube or Vimeo) and add them through Dashboard, Video Testimonials.
- The site URL `https://josephrodin.com` is hard-coded in `app/layout.tsx`, `app/sitemap.ts` and `app/robots.ts`.
- `next.config.js` allows Server Actions only from `localhost:3000`; update `allowedOrigins` if Server Actions are ever used on the live domain.
