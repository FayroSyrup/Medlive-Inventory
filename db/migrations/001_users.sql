CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE users (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE,
  phone text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin','owner','staff','customer')),
  -- set for owner and staff. foreign key is added in the pharmacies migration
  pharmacy_id integer,
  created_at timestamptz NOT NULL DEFAULT now()
);