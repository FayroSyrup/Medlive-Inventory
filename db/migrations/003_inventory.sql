CREATE TABLE medicines (
  id serial PRIMARY KEY,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_bn text,                       -- Bangla spelling, so search works in Bangla
  generic_name text,
  strength text NOT NULL DEFAULT '',
  form text,
  reorder_level integer NOT NULL DEFAULT 10 CHECK (reorder_level >= 0),
  publish boolean NOT NULL DEFAULT true,   -- false = never shown to customers
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pharmacy_id, name, strength)
);

CREATE TABLE batches (
  id serial PRIMARY KEY,
  medicine_id integer NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  batch_no text NOT NULL,
  expiry_date date NOT NULL,
  qty_received integer NOT NULL CHECK (qty_received > 0),
  qty_remaining integer NOT NULL CHECK (qty_remaining >= 0),
  cost_price numeric(10,2) NOT NULL DEFAULT 0,
  sell_price numeric(10,2) NOT NULL CHECK (sell_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (medicine_id, batch_no)       -- AC-01: every batch is one unique record
);
CREATE INDEX batches_fefo_idx ON batches (medicine_id, expiry_date) WHERE qty_remaining > 0;
CREATE INDEX medicines_name_idx ON medicines (lower(name));