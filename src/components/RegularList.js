"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function RegularList({ subscriptionId, initial, t }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.length ? initial : [{ medicine_name: "", qty: 1 }]);
  const [msg, setMsg] = useState("");
  const change = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  async function save() {
    const items = rows
      .filter((r) => r.medicine_name.trim())
      .map((r) => ({ medicine_name: r.medicine_name.trim(), qty: Number(r.qty) || 1 }));
    const { ok, data } = await send(`/api/account/subscriptions/${subscriptionId}/medicines`, { items }, "PUT");
    setMsg(ok ? t["acct.saved"] : data.error);
    if (ok) router.refresh();
  }

  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2 mb-2">
          <input aria-label={t["acct.medicine"]} placeholder={t["acct.medicine"]} className="input" value={r.medicine_name} onChange={(e) => change(i, "medicine_name", e.target.value)} />
          <input aria-label={t["acct.qty"]} type="number" min="1" max="99" className="input" style={{ width: "6rem" }} value={r.qty} onChange={(e) => change(i, "qty", e.target.value)} />
        </div>
      ))}
      <button type="button" className="btn btn-light mr-2" onClick={() => setRows([...rows, { medicine_name: "", qty: 1 }])}>{t["acct.add"]}</button>
      <button type="button" className="btn" onClick={save}>{t["acct.save"]}</button>
      {msg && <p role="status" className="mt-2">{msg}</p>}
    </div>
  );
}