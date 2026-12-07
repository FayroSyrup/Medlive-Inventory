"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import MapView from "@/components/MapView";

const color = { available: "bg-green-100 text-green-900", low: "bg-yellow-100 text-yellow-900", out: "bg-red-100 text-red-900" };

export default function SearchClient({ t, isCustomer }) {
  const [q, setQ] = useState("");
  const [radius, setRadius] = useState(5);
  const [me, setMe] = useState(null);
  const [results, setResults] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showMap, setShowMap] = useState(false);

  function locate() {
    setMsg("");
    navigator.geolocation.getCurrentPosition(
      (p) => setMe({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMsg(t["search.locating"])
    );
  }

  async function search(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const sp = new URLSearchParams({ q, radius });
    if (me) {
      sp.set("lat", me.lat);
      sp.set("lng", me.lng);
    }
    const res = await fetch(`/api/search?${sp}`);
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg(data.error);
    setResults(data.results);
  }

  // one map point per pharmacy
  const markers = useMemo(() => {
    const seen = new Map();
    (results || []).forEach((r) => {
      if (!seen.has(r.pharmacy_id)) seen.set(r.pharmacy_id, { lat: r.lat, lng: r.lng, title: r.pharmacy_name, text: r.address });
    });
    return [...seen.values()];
  }, [results]);

  return (
    <div>
      <form onSubmit={search} autoComplete="off" className="card mb-4">
        <label htmlFor="q" className="label">{t["search.title"]}</label>
        <input
          id="q"
          name="medicine-query"
          type="search"
          autoComplete="off"
          spellCheck={false}
          className="input mb-3"
          placeholder={t["search.placeholder"]}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          required
          minLength={2}
        />
        <div className="flex flex-wrap gap-3 items-end">
          <button type="button" onClick={locate} className="btn btn-light">{t["search.locate"]}{me ? " \u2713" : ""}</button>
          <div>
            <label htmlFor="radius" className="label">{t["search.radius"]}</label>
            <select id="radius" className="input" value={radius} onChange={(e) => setRadius(e.target.value)}>
              {[1, 2, 5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <button className="btn" disabled={busy}>{t["search.button"]}</button>
        </div>
        {msg && <p role="alert" className="mt-3 text-red-700">{msg}</p>}
      </form>

      <div aria-live="polite">
        {results && (
          <p className="mb-2 font-bold">{results.length} {t["search.found"]}</p>
        )}
        {results && results.length === 0 && <p>{t["search.none"]}</p>}
      </div>

      {results && results.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-4">
          <ul>
            {results.map((r, i) => (
              <li key={i} className="card mb-3">
                <p className="font-bold">{r.medicine} {r.strength} {r.medicine_bn && <span>({r.medicine_bn})</span>}</p>
                <p><span className={`px-2 py-1 rounded ${color[r.status]}`}>{t[`status.${r.status}`]}</span></p>
                {r.qty !== undefined && <p>{t["search.qty"]}: {r.qty} | {t["search.price"]}: BDT {r.price}</p>}
                <p className="mt-1">{r.pharmacy_name}, {r.area}</p>
                <p className="text-sm">{r.address}</p>
                {r.distance_m !== null && <p className="text-sm">{(r.distance_m / 1000).toFixed(1)} {t["search.away"]}</p>}
                <div className="flex gap-2 mt-2">
                  <a href={`tel:${r.phone}`} className="btn btn-light">{t["search.call"]}</a>
                  <Link href={isCustomer ? `/subscribe/${r.pharmacy_id}` : "/login"} className="btn">{t["search.subscribe"]}</Link>
                </div>
              </li>
            ))}
          </ul>
          <div>
            {showMap ? (
              <MapView markers={markers} me={me} height={420} />
            ) : (
              <button type="button" onClick={() => setShowMap(true)} className="btn btn-light">{t["search.map"]}</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}