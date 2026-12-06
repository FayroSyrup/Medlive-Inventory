import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { sendSms } from "@/lib/sms";

// db = pool or a client. makes a 6 digit code, stores only its hash, sends it by SMS
export async function sendRedeemOtp(db, customerId, phone, pharmacyId) {
  const code = String(randomInt(100000, 1000000));
  await db.query(
    "INSERT INTO otp_codes(customer_id, pharmacy_id, code_hash, expires_at) VALUES($1,$2,$3, now() + interval '5 minutes')",
    [customerId, pharmacyId, await bcrypt.hash(code, 8)]
  );
  await sendSms(phone, `Medlive code ${code} to use your points. Do not share it.`);
  return code;
}

// one try. true only if the code is right, fresh and never used. a right code is used up
// call this BEFORE the sale transaction, so a wrong try is still counted
export async function consumeOtp(db, customerId, pharmacyId, code) {
  const r = await db.query(
    `SELECT id, code_hash, attempts FROM otp_codes
     WHERE customer_id=$1 AND pharmacy_id=$2 AND used=false AND expires_at > now()
     ORDER BY id DESC LIMIT 1`,
    [customerId, pharmacyId]
  );
  const row = r.rows[0];
  if (!row || row.attempts >= 5 || !code) return false;
  if (!(await bcrypt.compare(String(code), row.code_hash))) {
    await db.query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id=$1", [row.id]);
    return false;
  }
  await db.query("UPDATE otp_codes SET used=true WHERE id=$1", [row.id]);
  return true;
}