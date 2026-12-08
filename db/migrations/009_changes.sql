CREATE TABLE pharmacy_change_requests (
  id serial PRIMARY KEY,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  requested_by integer NOT NULL REFERENCES users(id),
  changes jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by integer REFERENCES users(id),
  reviewed_at timestamptz
);
-- only one waiting request per pharmacy
CREATE UNIQUE INDEX one_pending_change_idx ON pharmacy_change_requests (pharmacy_id) WHERE status = 'pending';