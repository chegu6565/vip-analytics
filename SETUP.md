# Supabase connection

The app reads the Vite public environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The client code is in `src/supabase.js`. It supports the legacy `VITE_SUPABASE_ANON_KEY` variable as a fallback, but the publishable key is preferred.

The publishable key is intended for browser use. Never use `sb_secret_` or `service_role` in a browser app.

Auth is implemented with Supabase email/password sign-up and sign-in. If email confirmation is enabled in Supabase Auth, a new user may need to confirm their email before a session is created.

Database writes are intentionally not enabled until the exact SQL schema and RLS policies in the target project are verified.
