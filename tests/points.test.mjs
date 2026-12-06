import test from "node:test";
import assert from "node:assert/strict";
import { pointsForBill, discountForPoints, checkRedeem, pointsExpiry, isPointsValid } from "../src/lib/points.mjs";

test("AC-06 earning boundaries", () => {
  const cases = [[0, 0], [99, 0], [99.99, 0], [100, 1], [350, 3], [1999, 19], [2000, 20]];
  for (const [bill, pts] of cases) assert.equal(pointsForBill(bill), pts, `bill ${bill}`);
});

test("AC-07 50 points give exactly 50 taka off", () => {
  assert.equal(checkRedeem({ points: 50, balance: 50, billTotal: 500 }), null);
  assert.equal(discountForPoints(50), 50);
  assert.equal(discountForPoints(100), 100);
});

test("AC-07 49 points cannot be used", () => {
  assert.ok(checkRedeem({ points: 49, balance: 100, billTotal: 500 }));
});

test("cannot use more than the balance or more than the bill", () => {
  assert.ok(checkRedeem({ points: 100, balance: 50, billTotal: 500 }));
  assert.ok(checkRedeem({ points: 100, balance: 100, billTotal: 80 }));
});

test("AC-08 points last 6 months", () => {
  assert.equal(pointsExpiry("2026-01-15T10:00:00Z").toISOString().slice(0, 10), "2026-07-15");
  assert.equal(pointsExpiry("2026-08-31T10:00:00Z").toISOString().slice(0, 10), "2027-02-28");
  const exp = pointsExpiry("2026-01-15T10:00:00Z");
  assert.equal(isPointsValid(exp, "2026-07-14T23:00:00Z"), true);
  assert.equal(isPointsValid(exp, "2026-07-15T10:00:00Z"), false);
});