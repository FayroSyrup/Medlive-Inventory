"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import MapView from "@/components/MapView";
import { send } from "@/lib/client";

const BLANK = { name: "", license_no: "", address: "", area: "", phone: "", lat: 23.8103, lng: 90.4125, visibility: "status" };
const names = { name: "name", license_no: "licence number", address: "address", area: "area", phone: "phone", lat: "map point", lng: "map point" };

export default function PharmacyForm({ initial, isNew, pending, verified }) {
  const router = useRouter();
  const [f, setF] = useState(initial || BLANK);
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const picked = { lat: Number(f.lat), lng: Number(f.lng) };

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (p) => setF({ ...f, lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMsg("Could not get your location. Click on the map instead.")
    );
  }

  async function save(e) {
    e.preventDefault();
    setMsg("");
    const body = { ...f, lat: Number(f.lat), lng: Number(f.lng) };
    const { ok, data } = await send("/api/pharmacy", body, isNew ? "POST" : "PATCH");
    if (!ok) return setMsg(data.error);
    if (isNew) {
      router.push("/dashboard/documents"); // next step: upload the licences
      router.refresh();
      return;
    }
    setMsg(data.pending ? "Sent to the admin for approval. Your current details stay until it is approved." : "Saved");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="card">
      {pending && (
        <p role="status" className="card mb-3">
          Waiting for admin approval: {[...new Set(Object.keys(pending).map((k) => names[k]))].join(", ")}.
        </p>
      )}
      {!isNew && verified && (
        <p className="hint mb-3">Changes to name, licence number, address, area, phone and map point need admin approval. Visibility changes apply at once.</p>
      )}
      <Field label="Pharmacy name" name="name" value={f.name} onChange={set("name")} required />
      <Field label="Drug licence number" name="license_no" value={f.license_no} onChange={set("license_no")} required />
      <Field label="Address" name="address" value={f.address} onChange={set("address")} required />
      <Field label="Area (for example Aftabnagar)" name="area" value={f.area} onChange={set("area")} required />
      <Field label="Shop phone" name="phone" value={f.phone} onChange={set("phone")} required />

      <fieldset className="mb-3">
        <legend className="label">What customers can see (you choose)</legend>
        {[
          ["off", "Hidden. Customers cannot find my shop."],
          ["status", "Status only: available, low or out of stock."],
          ["full", "Status plus exact quantity and price."],
        ].map(([v, text]) => (
          <label key={v} className="block">
            <input type="radio" name="visibility" value={v} checked={f.visibility === v} onChange={set("visibility")} /> {text}
          </label>
        ))}
      </fieldset>

      <p className="label">Shop location (click the exact shop on the map to move the red point)</p>
      <MapView picked={picked} onPick={(lat, lng) => setF((old) => ({ ...old, lat, lng }))} />
      <button type="button" onClick={useMyLocation} className="btn btn-light my-2">Use my current location</button>
      <p className="text-sm mb-3">Latitude {Number(f.lat).toFixed(5)}, longitude {Number(f.lng).toFixed(5)}</p>

      {msg && <p role="status" className="mb-3">{msg}</p>}
      <button className="btn">{isNew ? "Create pharmacy" : "Save changes"}</button>
    </form>
  );
}