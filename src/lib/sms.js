// SMS stub. It prints to the terminal.
// Later replace the body with a real provider (our budget assumes BDT 0.40 per SMS).
export async function sendSms(phone, text) {
  console.log(`[SMS to ${phone}] ${text}`);
  return true;
}