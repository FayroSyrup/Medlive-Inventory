"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import MapView from "@/components/MapView";
import { getPosition } from "@/lib/geo";

const color = { available: "bg-green-100 text-green-900", low: "bg-yellow-100 text-yellow-900", out: "bg-red-100 text-red-900" };

export default function SearchClient({ t, isCustomer }) {
  const [q, setQ] = useState("");
  const [radius, setRadius] = useState(5);
  const [me, setMe] = useState(null);
  const [results, setResults] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selected, setSelected] = useState(null); // the pharmacy whose route is shown
  const [route, setRoute] = useState(null);
  const [info, setInfo] = useState(null);
  const [routeMsg, setRouteMsg] = useState("");

  async function locate() {
    setMsg("");
    const p = await getPosition();
    if (p) setMe(p);
    else setMsg(t["search.locating"]);
  }

  async function search(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setSelected(null);
    setRoute(null);
    setInfo(null);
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

  // click on a pharmacy name: draw the road route from the customer to the shop
  async function showRoute(r) {
    setSelected(r);
    setRoute(null);
    setInfo(null);
    setRouteMsg("");
    setShowMap(true);
    const from = me || (await getPosition());
    if (!from) return setRouteMsg(t["search.need_loc"]);
    setMe(from);
    setRouteMsg(t["search.route_loading"]);
    try {
      // OSRM public demo server. fine for a demo, no guarantee for production
      const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${r.lng},${r.lat}?overview=full&geometries=geojson`;
      const data = await (await fetch(url)).json();
      const rt = data.routes && data.routes[0];
      if (data.code !== "Ok" || !rt) throw new Error("no route");
      setRoute(rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]));
      setInfo({ km: (rt.distance / 1000).toFixed(1), min: Math.max(1, Math.round(rt.duration / 60)) });
      setRouteMsg("");
    } catch {
      setRoute([[from.lat, from.lng], [r.lat, r.lng]]); // straight line if the route service is busy
      setRouteMsg(t["search.route_fail"]);
    }
  }

  // one map point per pharmacy (only the chosen one when a route is shown)
  const markers = useMemo(() => {
    const seen = new Map();
    (results || []).forEach((r) => {
      if (selected && r.pharmacy_id !== selected.pharmacy_id) return;
      if (!seen.has(r.pharmacy_id)) seen.set(r.pharmacy_id, { lat: r.lat, lng: r.lng, title: r.pharmacy_name, text: r.address });
    });
    return [...seen.values()];
  }, [results, selected]);

  const gmaps = selected
    ? `https://www.google.com/maps/dir/?api=1${me ? `&origin=${me.lat},${me.lng}` : ""}&destination=${selected.lat},${selected.lng}&travelmode=driving`
    : null;

  return (
    <div>
      <form onSubmit={search} className="card mb-4">
        <label htmlFor="q" className="label">{t["search.title"]}</label>
        <input id="q" className="input mb-3" placeholder={t["search.placeholder"]} value={q} onChange={(e) => setQ(e.target.value)} required minLength={2} />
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
        {msg && <p role="alert" className="mt-3 field-error">{msg}</p>}
      </form>

      <div aria-live="polite">
        {results && <p className="mb-2 font-bold">{results.length} {t["search.found"]}</p>}
        {results && results.length === 0 && <p>{t["search.none"]}</p>}
      </div>

      {results && results.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-4">
          <ul>
            {results.map((r, i) => (
              <li key={i} className={`card mb-3 ${selected?.pharmacy_id === r.pharmacy_id ? "ring-2 ring-indigo-500" : ""}`}>
                <p className="font-bold">{r.medicine} {r.strength} {r.medicine_bn && <span>({r.medicine_bn})</span>}</p>
                <p><span className={`px-2 py-1 rounded ${color[r.status]}`}>{t[`status.${r.status}`]}</span></p>
                {r.qty !== undefined && <p>{t["search.qty"]}: {r.qty} | {t["search.price"]}: BDT {r.price}</p>}
                <p className="mt-1">
                  <button type="button" className="linklike" onClick={() => showRoute(r)} title={t["search.route"]}>{r.pharmacy_name}</button>, {r.area}
                </p>
                <p className="text-sm">{r.address}</p>
                {r.distance_m !== null && <p className="text-sm">{(r.distance_m / 1000).toFixed(1)} {t["search.away"]}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  <button type="button" className="btn btn-light" onClick={() => showRoute(r)}>{t["search.route"]}</button>
                  <a href={`tel:${r.phone}`} className="btn btn-light">{t["search.call"]}</a>
                  <Link href={isCustomer ? `/subscribe/${r.pharmacy_id}` : "/login"} className="btn">{t["search.subscribe"]}</Link>
                </div>
              </li>
            ))}
          </ul>

          <div>
            {showMap ? (
              <>
                <MapView markers={markers} me={me} route={route} height={420} />
                <div aria-live="polite" className="mt-2">
                  {selected && <p className="font-bold">{selected.pharmacy_name}</p>}
                  {info && <p>{info.km} km, {t["search.by_road"]} {info.min} {t["search.min"]}</p>}
                  {routeMsg && <p>{routeMsg}</p>}
                  {gmaps && <a href={gmaps} target="_blank" rel="noreferrer" className="btn btn-light mt-1">{t["search.gmaps"]}</a>}
                </div>
              </>
            ) : (
              <button type="button" onClick={() => setShowMap(true)} className="btn btn-light">{t["search.map"]}</button>
            )}
          </div>
        </div>
      )}

      <p className="mt-6">
        <Link href={isCustomer ? "/request" : "/login"}>{t["search.ask"]}</Link>
      </p>
    </div>
  );
}