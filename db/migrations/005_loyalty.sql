-- entry types: earn (a lot of points), redeem (points used), reverse (earned points taken back on return),
-- restore (points given back on return, as a new lot)
CREATE TABLE points_ledger (
  id bigserial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES users(id),
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id),
  sale_id integer,                          -- foreign key added with the sales tables
  entry_type text NOT NULL CHECK (entry_type IN ('earn','redeem','reverse','restore')),
  points integer NOT NULL CHECK (points > 0),
  remaining integer NOT NULL DEFAULT 0,     -- only earn and restore rows use this
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX points_lots_idx ON points_ledger (customer_id, pharmacy_id, expires_at) WHERE remaining > 0;
CREATE INDEX points_sale_idx ON points_ledger (sale_id);

CREATE TABLE otp_codes (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES users(id),
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id),
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);