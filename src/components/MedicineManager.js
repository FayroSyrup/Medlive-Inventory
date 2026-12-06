"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import { send } from "@/lib/client";

const badge = { available: "bg-green-100 text-green-900", low: "bg-yellow-100 text-yellow-900", out: "bg-red-100 text-red-900" };
const words = { available: "Available", low: "Low", out: "Out of stock" };

export default function MedicineManager({ medicines }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("");

  // one handler for the add medicine form and every add stock form
  async function submit(e, url) {
    e.preventDefault();
    setMsg("");
    const form = e.target;
    const { ok, data } = await send(url, Object.fromEntries(new FormData(form)));
    if (!ok) return setMsg(data.error);
    form.reset();
    setMsg("Saved");
    router.refresh();
  }

  async function togglePublic(m) {
    await send(`/api/medicines/${m.id}`, { publish: !m.publish }, "PATCH");
    router.refresh();
  }

  const shown = medicines.filter((m) =>
    `${m.name} ${m.name_bn || ""} ${m.generic_name || ""}`.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <details className="card mb-4">
        <summary className="font-bold cursor-pointer">Add a new medicine</summary>
        <form onSubmit={(e) => submit(e, "/api/medicines")} className="mt-3 grid md:grid-cols-3 gap-x-3">
          <Field label="Brand name" name="name" id="m-name" required />
          <Field label="Bangla name (optional)" name="name_bn" id="m-bn" />
          <Field label="Generic name" name="generic_name" id="m-gen" />
          <Field label="Strength (500 mg)" name="strength" id="m-str" />
          <Field label="Form (tablet, syrup)" name="form" id="m-form" />
          <Field label="Low stock when at or below" name="reorder_level" id="m-re" type="number" min="0" defaultValue="10" />
          <div className="md:col-span-3"><button className="btn">Add medicine</button></div>
        </form>
      </details>

      {msg && <p role="status" className="mb-3">{msg}</p>}
      <Field label="Search my medicines" name="filter" id="filter" value={filter} onChange={(e) => setFilter(e.target.value)} />

      <div className="overflow-x-auto">
        <table className="table">
          <caption className="sr-only">Medicines and stock</caption>
          <thead><tr><th>Medicine</th><th>In stock</th><th>Status</th><th>Next expiry</th><th>Public</th><th>Add stock</th></tr></thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id}>
                <td><strong>{m.name}</strong> {m.strength}<br /><span className="text-sm">{m.name_bn} {m.generic_name}</span></td>
                <td>{m.total_qty}</td>
                <td><span className={`px-2 py-1 rounded ${badge[m.status]}`}>{words[m.status]}</span></td>
                <td>{m.next_expiry || "-"}</td>
                <td>
                  <button onClick={() => togglePublic(m)} className="btn btn-light" aria-pressed={m.publish}>
                    {m.publish ? "Shown" : "Hidden"}
                  </button>
                </td>
                <td>
                  <details>
                    <summary className="cursor-pointer text-blue-800">New batch</summary>
                    <form onSubmit={(e) => submit(e, `/api/medicines/${m.id}/batches`)} className="mt-2 w-64">
                      <Field label="Batch number" name="batch_no" id={`b-no-${m.id}`} required />
                      <Field label="Expiry date" name="expiry_date" id={`b-ex-${m.id}`} type="date" required />
                      <Field label="Quantity" name="qty_received" id={`b-q-${m.id}`} type="number" min="1" required />
                      <Field label="Cost price" name="cost_price" id={`b-c-${m.id}`} type="number" step="0.01" min="0" />
                      <Field label="Selling price" name="sell_price" id={`b-s-${m.id}`} type="number" step="0.01" min="0" required />
                      <button className="btn">Save batch</button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6}>No medicine yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}