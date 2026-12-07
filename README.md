# Medlive Inventory

Live, expiry-aware inventory network for pharmacies (CSE495, Group 4).
One Next.js app: React pages plus API routes. PostgreSQL with PostGIS.

## Run it
1. Install Node 22 and create a free Neon database
2. `npm install`
3. Copy `.env.example` to `.env.local` and fill it in
4. `npm run migrate`
5. `npm run seed:admin` then `npm run seed:demo`
6. `npm run dev` and open http://localhost:3000

## Tests
`npm test` runs the points rules (AC-06, AC-07, AC-08).

## Roles
admin, owner, staff, customer. See `ACCEPTANCE.md` for how each criterion is tested.

Live link: (add after deploy)