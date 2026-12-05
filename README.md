# VIP Analytics — v0.3

Premium dark/gold React + Vite starter with Supabase Auth scaffolding.

## Included
- Responsive dashboard and navigation
- Supabase email/password sign-up, sign-in, session persistence and sign-out
- Supabase client configured with the current `VITE_SUPABASE_PUBLISHABLE_KEY` variable
- Manual result entry stored locally in the browser
- CSV export
- Clearly labelled demo rows (not verified game data)

## Connect your Supabase project
1. Install Node.js (LTS) on your computer.
2. Extract this ZIP.
3. In the project folder, copy `.env.example` to `.env.local`.
4. Set:
   - `VITE_SUPABASE_URL=https://kyaznrgnmcmlmdrhhmmd.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY=your sb_publishable key`
5. In a terminal in the project folder run:
   - `npm install`
   - `npm run dev`
6. Open the local URL printed by Vite.

Do not put a Supabase `sb_secret_` key or legacy `service_role` key in `.env.local` or any browser code.

## Current limitations
- This archive does not include a live game-provider API.
- Historical/sample rows are not verified real-world game results.
- Manual entries currently use browser localStorage, not database tables. The exact schema previously applied in the user's Supabase project has not been independently inspected, so no assumed database write is enabled.
- Subscription billing, admin roles, production deployment, and provider integrations are not implemented.
- Before production, review every table's Row Level Security (RLS) policy and test with non-admin users.
