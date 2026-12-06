CREATE TABLE pharmacies (
  id serial PRIMARY KEY,
  owner_id integer NOT NULL REFERENCES users(id),
  name text NOT NULL,
  license_no text NOT NULL,
  address text NOT NULL,
  area text NOT NULL,
  phone text NOT NULL,
  lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
  -- PostGIS point made from lat and lng. used for distance search
  location geography(Point, 4326)
    GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography) STORED,
  -- off = hidden, status = available/low/out only, full = also quantity and price
  visibility text NOT NULL DEFAULT 'status' CHECK (visibility IN ('off','status','full')),
  verified boolean NOT NULL DEFAULT false,
  trial_ends_at timestamptz,   -- set when admin verifies (1 month free)
  paid_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pharmacies_location_idx ON pharmacies USING GIST (location);

ALTER TABLE users
  ADD CONSTRAINT users_pharmacy_fk FOREIGN KEY (pharmacy_id) REFERENCES pharmacies(id);

-- who did what. used for inspection and fraud checks
CREATE TABLE audit_log (
  id bigserial PRIMARY KEY,
  actor_id integer REFERENCES users(id),
  pharmacy_id integer REFERENCES pharmacies(id),
  action text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);