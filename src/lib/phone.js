// make +8801712345678 and 8801712345678 become 01712345678
export function normalizePhone(p) {
  let s = String(p || "").replace(/[\s-]/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("880")) s = "0" + s.slice(3);
  return s;
}

export const isBdPhone = (s) => /^01[3-9]\d{8}$/.test(s);