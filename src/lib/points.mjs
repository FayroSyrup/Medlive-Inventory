// Medlive loyalty rules (CR-01). Money is in BDT.

// 1 point for every FULL 100 taka of the net bill (after discount)
export function pointsForBill(net) {
  return Math.floor(Math.max(0, Number(net)) / 100);
}

// points are used in blocks of 50. each block of 50 points = 50 taka off
export function discountForPoints(points) {
  return Math.floor(points / 50) * 50;
}

// returns an error text, or null when the redeem request is fine
export function checkRedeem({ points, balance, billTotal }) {
  if (!Number.isInteger(points) || points <= 0) return "Enter the points to use";
  if (points % 50 !== 0) return "Points are used in blocks of 50";
  if (points > balance) return "Not enough points";
  if (discountForPoints(points) > billTotal) return "The discount cannot be more than the bill";
  return null;
}

// points expire on the same day, 6 months after they were earned
export function pointsExpiry(earnedAt) {
  const d = new Date(earnedAt);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + 6);
  if (d.getUTCDate() !== day) d.setUTCDate(0); // 31 Aug + 6 months: use the last day of February
  return d;
}

export const isPointsValid = (expiresAt, now = new Date()) => new Date(now) < new Date(expiresAt);