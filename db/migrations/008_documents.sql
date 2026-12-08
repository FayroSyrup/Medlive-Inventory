CREATE TABLE pharmacy_documents (
  id serial PRIMARY KEY,
  pharmacy_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('drug_license','trade_license','other')),
  file_name text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pharmacy_documents_idx ON pharmacy_documents (pharmacy_id);