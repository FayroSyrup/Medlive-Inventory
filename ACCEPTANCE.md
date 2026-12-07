# Acceptance sheet (from the Project Update, Section 2)

| ID | How to test in this app | Evidence to keep |
|---|---|---|
| AC-01 | Add 30 batches in the medicines page (or by SQL). Run: `SELECT count(*), count(DISTINCT (medicine_id, batch_no)) FROM batches;` both numbers equal | screenshot of the query |
| AC-02 | Make batches expiring in 29, 30, 31, 45 and 100 days. Run the cron. Run: `SELECT kind, count(*) FROM notifications GROUP BY kind;` the `expiry_30` rows match only batches within 30 days | cron result and query |
| AC-03 | Search 20 times with the pharmacy set to "status only": JSON has no `qty` or `price`. Set "hidden": pharmacy not found. Compare 20 spot checks of status with the real shelf | 20 row checklist |
| AC-04 | Ask 10 customers to find a medicine without help. Time each one | timed sheet, need 8 of 10 under 60 seconds |
| AC-05 | Customer plan makes a plan with a regular list and a monthly reminder. Pharmacy: trial, then billing from month 2. Expired plan earns nothing. Unpaid pharmacy hidden: run `UPDATE pharmacies SET trial_ends_at = now() - interval '8 days', paid_until = NULL WHERE id = 1;` then search | screenshots |
| AC-06 | `npm test` and 25 real bills at BDT 99, 100, 350, 1,999 | test output, bills page |
| AC-07 | With exactly 50 points use them: BDT 50 off. With 49 points the point box refuses | screenshots |
| AC-08 | `npm test` for the 6 month rule. Return a bill and check points reverse at once | test output, ledger rows |
| AC-09 | Run: `SELECT table_name, column_name FROM information_schema.columns WHERE table_name IN ('points_ledger','otp_codes');` no medicine name column. HTTPS on the live link. Save the axe report (commit 25) | query, axe reports |
| AC-10 | Printed acceptance form signed by the owner after the pilot | signed form |