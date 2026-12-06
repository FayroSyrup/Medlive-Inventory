"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import { send } from "@/lib/client";

export default function StaffManager({ staff }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    const { ok, data } = await send("/api/staff", Object.fromEntries(new FormData(form)));
    setMsg(ok ? "Staff account created" : data.error);
    if (ok) {
      form.reset();
      router.refresh();
    }
  }

  return (
    <section className="card mt-6">
      <h2 className="text-xl font-bold mb-2">Sales staff</h2>
      <ul className="mb-3">
        {staff.map((s) => <li key={s.id}>{s.name} ({s.phone})</li>)}
        {staff.length === 0 && <li>No staff yet.</li>}
      </ul>
      <form onSubmit={add}>
        <Field label="Staff name" name="name" id="st-name" required />
        <Field label="Staff mobile number" name="phone" id="st-phone" required />
        <Field label="Password (min 8 characters)" name="password" id="st-pass" type="password" minLength={8} required />
        {msg && <p role="status" className="mb-2">{msg}</p>}
        <button className="btn">Add staff</button>
      </form>
    </section>
  );
}