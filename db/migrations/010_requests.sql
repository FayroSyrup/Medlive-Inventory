CREATE TABLE medicine_requests (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note text,
  photo bytea,
  photo_mime text,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  location geography(Point, 4326)
    GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography) STORED,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (note IS NOT NULL OR photo IS NOT NULL)
);
CREATE INDEX medicine_requests_loc_idx ON medicine_requests USING GIST (location);

CREATE TABLE request_replies (
  id serial PRIMARY KEY,
  request_id integer NOT NULL REFERENCES medicine_requests(id) ON DELETE CASCADE,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, pharmacy_id)
);