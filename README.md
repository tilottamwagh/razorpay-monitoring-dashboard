# Razorpay Monitoring Dashboard

A Next.js admin dashboard for the existing Razorpay Payment Links and Recurring Payments WhatsApp notification projects.

## Included in this starter
- Admin-only sign-in using an HTTP-only signed session cookie (8-hour expiry).
- Server-side Supabase client using the service-role key; the key is never sent to the browser.
- Overview KPIs, daily notification volume, payment-method breakdown and project totals.
- Search/filter/paginated transaction table.
- 15-second automatic refresh and manual refresh.
- SQL view and indexes for a consolidated notification report.
- Dockerfile and Compose file for Coolify deployment.

## 1. Database preparation
1. Open Supabase SQL Editor.
2. Check whether `public.vw_combined_whatsapp_notification_report` already exists.
3. If it exists, do not replace it with `sql/01_reporting_view.sql` unless you have reviewed the differences. The existing view may contain additional webhook and mandate enrichment columns.
4. If it does not exist, confirm the source table columns match the schemas in your environment, then run `sql/01_reporting_view.sql`.
5. Verify: `SELECT * FROM public.vw_combined_whatsapp_notification_report ORDER BY created_at DESC LIMIT 10;`

## 2. Local run
1. Copy `.env.example` to `.env.local`.
2. Fill in Supabase URL, service-role key, admin username/password and a random SESSION_SECRET of 32+ characters.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000`.

## 3. Coolify deployment
1. Push this folder to a private Git repository.
2. In Coolify, create a new application from that repository.
3. Choose Dockerfile build / Docker Compose deployment.
4. Set the environment variables from `.env.example` in Coolify. Use the production Supabase service-role key only as a server environment variable.
5. Set the application domain and enable HTTPS.
6. Deploy, then sign in using the configured admin credentials.

## 4. Environment variables
- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service role key.
- `ADMIN_USERNAME`: admin username.
- `ADMIN_PASSWORD`: strong unique password.
- `SESSION_SECRET`: random secret, minimum 32 characters.
- `REPORT_VIEW`: optional view name; defaults to `vw_combined_whatsapp_notification_report`.

## 5. Current API endpoints
- `POST /api/auth/login` — admin login.
- `POST /api/auth/logout` — clear session.
- `GET /api/overview` — KPIs and chart aggregates.
- `GET /api/transactions?page=1&pageSize=25&search=&status=all&project=all` — paginated records.

All data APIs require a valid admin session.

## 6. Important next-stage work
- Add separate detailed pages for webhook event history and mandate records after validating exact source table columns.
- Add CSV export with server-side streaming.
- Add retry action only after defining a safe retry contract. Do not update notification status directly from the browser or re-send messages without checking idempotency and worker locking.
- Add rate limiting and optional IP allowlisting before exposing the dashboard publicly.
- For very large datasets, move summary aggregation into PostgreSQL RPC/materialized reporting tables rather than aggregating 5,000 rows in the API.

## Security notes
- Never commit `.env` or `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to client-side code.
- Use HTTPS and a strong admin password/session secret.
- Rotate any credential that is accidentally exposed.

## Full multi-screen portal

The portal now includes these authenticated screens:
- Overview: KPI totals, daily trend, delivery status, payment-method and project comparison.
- Transactions: searchable, filterable, paginated consolidated notification records with full record inspection.
- Mandates: recurring mandate records, searchable by token/customer/recipient/status/bank.
- Webhook events: recurring webhook event log with payload inspection.
- Failed notifications: failed records from the consolidated report view, with error inspection.
- Reports & exports: summary KPIs, daily trend and project summary CSV export.
- Settings: refresh interval and data-source configuration information.

All screens refresh every 15 seconds. CSV export is available for the current table page; reports has a project-summary export. The application reads data only; it does not modify payments, webhook records, mandates or notification queue rows. A future retry action should be implemented as a separate audited backend operation with strict eligibility checks.

### Additional database permissions / tables
The backend expects these existing public objects:
- `vw_combined_whatsapp_notification_report`
- `razorpay_recurring_webhook_events`
- `razorpay_recurring_mandates`

The view should include the Project 1 and Project 2 notification columns. The mandate and webhook screens query their corresponding tables directly. If your actual table/view column names differ, adjust the field lists in `components/Dashboard.tsx` and the `SOURCES` mapping in `app/api/data/[resource]/route.ts`.
