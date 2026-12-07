<div align="center">

# Medlive Inventory

### Find medicine nearby. Make pharmacy inventory more visible.

A location-aware medicine discovery and pharmacy inventory platform with expiry-aware stock tracking, customer subscriptions, pharmacy operations, and role-based access control.

[![Live Website](https://img.shields.io/badge/Live%20Website-Visit%20Medlive-0f766e?style=for-the-badge)](https://medlive-inventory.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/FayroSyrup/Medlive-Inventory)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20PostGIS-4169e1?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

</div>

---

## Overview

**Medlive Inventory** is a pharmacy inventory and medicine-discovery platform designed to help customers find medicines at nearby pharmacies while giving pharmacy teams tools to manage stock, batches, expiry dates, sales, and subscriptions.

Customers can search using English or Bangla medicine names, view stock availability, and find pharmacies by location. Pharmacies control how much inventory information is publicly visible: they can share exact quantity and price, show availability status only, or hide their listings from public search.

The application is built as a single Next.js project. The web interface and API routes are deployed together, with PostgreSQL and PostGIS providing persistent data storage and location-based queries.

## Live deployment

| Component | URL |
|---|---|
| **Public website** | <https://medlive-inventory.vercel.app/> |
| **Database health endpoint** | <https://medlive-inventory.vercel.app/api/health> |
| **Source code** | <https://github.com/FayroSyrup/Medlive-Inventory> |

The public website is the main entry point. The health endpoint returns database connectivity information, including the PostgreSQL/PostGIS version; it is intended for service checks, not customer use.

## User roles

The platform has four roles. Each role has access to the operations required for that type of account.

| Role | Main responsibilities |
|---|---|
| **Customer** | Search for medicines, find pharmacies, manage a pharmacy subscription, save a regular medicine list, and use eligible reward points. |
| **Pharmacy Owner** | Manage pharmacy information, medicines, batches, inventory, sales, subscribers, staff, and pharmacy billing. |
| **Staff** | Perform permitted day-to-day pharmacy operations, such as inventory and sales tasks, without owner-only billing or administration access. |
| **Admin** | Review pharmacies, manage platform-level operations, and handle payment and account administration. |

Access is enforced by the server-side API as well as the interface. Hiding a page or button is not used as the only authorization check.

## Features

### Medicine discovery

- Search medicines by brand name, generic name, or Bangla name.
- View medicine strength and dosage form in search results.
- Find pharmacies using the customer's location and a selected search radius.
- Sort nearby results by distance when location is available.
- View stock status as **Available**, **Low stock**, or **Out of stock**.
- Exclude expired batches from the stock quantity used for availability calculations.

### Pharmacy inventory and stock control

- Manage medicines and their details, including English and Bangla names, generic names, strength, form, and reorder level.
- Track stock through individual batches, including batch number, expiry date, remaining quantity, and selling price.
- Monitor stock levels against each medicine's reorder threshold.
- Review batches approaching expiry and expired stock.
- Publish or unpublish medicines from customer search.
- Configure public inventory visibility:
  - **Full:** show exact stock quantity and price.
  - **Status only:** show availability status without exposing exact quantity or price.
  - **Off:** do not show the pharmacy's listing in public search.

### Customer subscriptions

- Subscribe to an eligible pharmacy plan.
- Record customer consent for subscription-based services.
- Maintain a regular medicine list for recurring needs.
- View subscription status and manage the customer account.
- Support pharmacy-side subscription and payment management workflows.

### Sales, billing, and rewards

- Support pharmacy sales and bill management.
- Integrate a Stripe payment flow and manual payment review workflows.
- Apply reward points under the project's redemption rules.
- Restrict point redemption to supported point blocks.
- Track points through a ledger with expiry information.
- Adjust reward points when eligible sales are returned.

### Pharmacy team operations

- Associate staff accounts with a pharmacy.
- Apply role-based restrictions to staff operations.
- Keep owner-only settings and billing actions unavailable to staff accounts.
- Scope pharmacy operations to the user's assigned pharmacy.

### Administration and scheduled tasks

- Provide platform-level administration for pharmacy and payment workflows.
- Verify pharmacies before they appear in public medicine search.
- Apply trial, paid-period, and grace-period eligibility rules to pharmacy visibility.
- Use protected scheduled-task endpoints for expiry and reminder workflows.
- Keep sensitive scheduled-task access behind a server-side secret.

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19 |
| Styling | Tailwind CSS 4 |
| Language | JavaScript (ES modules) |
| Database | PostgreSQL |
| Geospatial queries | PostGIS |
| Database client | node-postgres (`pg`) |
| Authentication | Signed JWT sessions with `jose` |
| Password hashing | `bcryptjs` |
| Payments | Stripe |
| Maps | Leaflet |
| Validation | Zod |
| Deployment | Vercel |
| Managed database | Neon |

## Application workflow

```mermaid
flowchart TD
    A[Customer opens Medlive Inventory] --> B[Search medicine in English or Bangla]
    B --> C[Optional location and search radius]
    C --> D[Search eligible pharmacy inventory]
    D --> E[Show availability and permitted stock details]
    E --> F[Customer views a nearby pharmacy]

    G[Pharmacy owner signs in] --> H[Manage medicines and batches]
    H --> I[Update quantity, price, and expiry]
    I --> J[Publish inventory visibility]
    J --> D

    K[Staff signs in] --> L[Perform permitted pharmacy tasks]
    L --> H

    M[Admin signs in] --> N[Review pharmacies and payments]
    N --> O[Verify or manage platform records]
    O --> D
```

## Getting started

### Prerequisites

- Node.js **22 or newer**.
- npm.
- A PostgreSQL database with the **PostGIS** extension enabled. A Neon PostgreSQL database is used by the deployed application.
- A Stripe account and secret key if you want to test payment features.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/FayroSyrup/Medlive-Inventory.git
cd Medlive-Inventory
npm install
```

### 2. Configure environment variables

Create a local environment file by copying the example:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**

```bash
cp .env.example .env.local
```

Configure the values in `.env.local`:

```env
# PostgreSQL connection string (use your Neon/PostgreSQL connection details)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Long, random secret used to sign user sessions
SESSION_SECRET=replace_with_a_long_random_secret

# Long, random secret for protected scheduled-task endpoints
CRON_SECRET=replace_with_another_long_random_secret

# Stripe secret key (use a test-mode key for development)
STRIPE_SECRET_KEY=sk_test_replace_me

# Currency used by the payment flow
STRIPE_CURRENCY=bdt

# Used only when creating or updating the admin account with the seed script
ADMIN_PHONE=01700000000
ADMIN_PASSWORD=replace_with_a_strong_unique_password
```

Replace every example value with your own configuration. Do not commit `.env.local`, database credentials, payment keys, passwords, or signing secrets. Use a pooled Neon connection string for the deployed application where appropriate. Keep `SESSION_SECRET` stable for an existing deployment so previously issued sessions remain verifiable.

### 3. Apply database migrations

```bash
npm run migrate
```

The migration script applies the SQL files from `db/migrations/` and records completed migrations in the database, so already-applied migrations are skipped.

### 4. Create an administrator

Set `ADMIN_PHONE` and `ADMIN_PASSWORD` in `.env.local`, making sure `DATABASE_URL` points to the database where the administrator should be created. Then run:

```bash
npm run seed:admin
```

The script creates or updates the administrator account associated with that phone number. Keep the password private and do not use a shared demo password for an administrator account.

### 5. (Optional) Insert demo data

```bash
npm run seed:demo
```

This seeds sample pharmacies, medicines, batches, a staff account, and a customer account. The demo script uses a fixed demo password and is intended for a local or disposable test database. **Do not run it against a production database containing real pharmacy or customer data.**

### 6. Start the development server

```bash
npm run dev
```

Open <http://localhost:3000>.

## Available commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Start the production server after building. |
| `npm run lint` | Run ESLint. |
| `npm run migrate` | Apply pending PostgreSQL migrations. |
| `npm run seed:admin` | Create or update an administrator account. |
| `npm run seed:demo` | Insert sample data into a test database. |
| `npm test` | Run the automated test suite. |

Before deploying changes, run the tests and production build:

```bash
npm test
npm run build
```

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `SESSION_SECRET` | Yes | Secret used to sign and verify user sessions. |
| `CRON_SECRET` | For protected scheduled tasks | Secret used to authorize scheduled-task requests. |
| `STRIPE_SECRET_KEY` | For Stripe payments | Stripe secret key; use a test key during development. |
| `STRIPE_CURRENCY` | No | Payment currency; the project example uses `bdt`. |
| `ADMIN_PHONE` | For admin seeding | Phone number to associate with the seeded administrator. |
| `ADMIN_PASSWORD` | For admin seeding | Password to set for the seeded administrator. |

## Database and inventory rules

The application uses PostgreSQL with PostGIS for pharmacy location queries. Its main records include users, pharmacies, medicines, batches, customer subscriptions, regular medicine lists, points ledger entries, and notification-related data.

A few important inventory rules:

- Stock calculations use batches that have not expired, using the `Asia/Dhaka` calendar date.
- A medicine is out of stock when its valid remaining quantity is zero or less.
- A medicine is low on stock when its valid remaining quantity is at or below its configured reorder level.
- Public search checks pharmacy eligibility and medicine publication status.
- Exact stock quantity and price are included only when the pharmacy has selected full visibility.
- Location filtering uses PostGIS distance calculations and applies a maximum search radius.

## Project structure

```text
Medlive-Inventory/
├── db/
│   └── migrations/       # PostgreSQL schema migrations
├── scripts/              # Migration and seed scripts
├── src/
│   ├── app/               # Next.js pages, layouts, and API routes
│   ├── components/        # Shared interface components
│   └── lib/               # Database, authentication, search, and business logic
├── .env.example           # Environment variable template
├── .env.local             # Local secrets (not committed)
├── next.config.mjs
├── package.json
└── README.md
```

## API health check

The application exposes a database health endpoint:

```http
GET /api/health
```

A successful response includes the database query timestamp and the installed PostGIS version. This endpoint is useful for verifying that the deployed application can reach PostgreSQL.

## Security notes

- Never commit `.env.local`, database URLs, passwords, Stripe keys, or other secrets.
- Use a long, randomly generated `SESSION_SECRET` and `CRON_SECRET`.
- Passwords are stored as hashes, not as plain text.
- Session cookies are HTTP-only and configured for secure transport in production.
- Server-side API handlers enforce authentication and role permissions.
- Staff access is limited by the role checks defined for each operation.
- Use Stripe test-mode credentials for development and testing.
- Use the demo seed script only with a local or disposable database.

## Academic and portfolio context

Medlive Inventory was developed as a university software project. The repository is shared for academic, learning, and portfolio demonstration purposes.

Copyright © 2026 **Fayroz Tasnim Rowza**. All rights reserved. Third-party dependencies and services remain subject to their respective licenses and terms.

---

<div align="center">

**Medlive Inventory — Better inventory visibility. Easier medicine discovery.**

</div>
