CREATE TABLE customer_subscriptions (
  id serial PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES users(id),
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled')),
  consent_at timestamptz NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_reminded_at timestamptz,
  UNIQUE (customer_id, pharmacy_id)
);

-- health data. kept apart from the loyalty tables, only the chosen pharmacy can read it
CREATE TABLE regular_medicines (
  id serial PRIMARY KEY,
  subscription_id integer NOT NULL REFERENCES customer_subscriptions(id) ON DELETE CASCADE,
  medicine_name text NOT NULL,
  qty integer NOT NULL DEFAULT 1 CHECK (qty > 0)
);

CREATE TABLE payments (
  id serial PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('pharmacy_fee','customer_plan')),
  payer_id integer NOT NULL REFERENCES users(id),
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id),
  amount integer NOT NULL,
  method text NOT NULL CHECK (method IN ('bkash','nagad','cash','card_test')),
  trx_id text,
  stripe_session_id text UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz
);
-- the same wallet transaction id cannot be used twice
CREATE UNIQUE INDEX payments_trx_unique ON payments (method, trx_id) WHERE trx_id IS NOT NULL;