CREATE TABLE sales (
  id serial PRIMARY KEY,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id),
  staff_id integer NOT NULL REFERENCES users(id),
  subtotal numeric(10,2) NOT NULL,
  discount numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  points_earned integer NOT NULL DEFAULT 0,
  points_redeemed integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','returned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  returned_at timestamptz
);
CREATE INDEX sales_pharmacy_idx ON sales (pharmacy_id, created_at DESC);

CREATE TABLE sale_items (
  id serial PRIMARY KEY,
  sale_id integer NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  medicine_id integer NOT NULL REFERENCES medicines(id),
  batch_id integer NOT NULL REFERENCES batches(id),
  qty integer NOT NULL CHECK (qty > 0),
  unit_price numeric(10,2) NOT NULL
);

ALTER TABLE points_ledger
  ADD CONSTRAINT points_sale_fk FOREIGN KEY (sale_id) REFERENCES sales(id);