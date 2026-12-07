CREATE TABLE notifications (
  id bigserial PRIMARY KEY,
  pharmacy_id integer REFERENCES pharmacies(id) ON DELETE CASCADE,
  customer_id integer REFERENCES users(id) ON DELETE CASCADE,   -- set for customer reminders
  kind text NOT NULL,        -- expiry_90, expiry_60, expiry_30, expired, refill
  batch_id integer REFERENCES batches(id) ON DELETE CASCADE,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- one alert per batch per window
CREATE UNIQUE INDEX notif_batch_kind_idx ON notifications (batch_id, kind) WHERE batch_id IS NOT NULL;