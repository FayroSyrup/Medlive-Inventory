import { query } from "@/lib/db";

// quick check that the database is connected
export async function GET() {
  const r = await query("SELECT now() AS time, postgis_version() AS postgis");
  return Response.json(r.rows[0]);
}