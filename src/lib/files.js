// the real type is found from the first bytes of the file, not from the name the browser sends
export function sniff(buf) {
  if (buf.length > 4 && buf.subarray(0, 4).toString("latin1") === "%PDF") return "application/pdf";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 4 && buf[0] === 0x89 && buf.subarray(1, 4).toString("latin1") === "PNG") return "image/png";
  return null;
}

// Vercel stops requests bigger than about 4.5 MB, so we stay under it
export const MAX_BYTES = 3.5 * 1024 * 1024;