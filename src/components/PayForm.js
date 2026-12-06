"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import { send } from "@/lib/client";

// kind: "pharmacy_fee" or "customer_plan". t = dictionary from getDict()
export default function PayForm({ kind, pharmacyId, amount, needConsent, t }) {
    const router = useRouter();
    const [method, setMethod] = useState("bkash");
    const [consent, setConsent] = useState(false);
    const [msg, setMsg] = useState("");

    async function submit(e) {
        e.preventDefault();
        setMsg("");
        const form = e.target;
        const trx_id = new FormData(form).get("trx_id") || undefined;
        const { ok, data } = await send("/api/payments", { kind, pharmacy_id: pharmacyId, method, trx_id, consent });
        if (!ok) return setMsg(data.error);
        form.reset();
        setMsg(t["pay.saved"]);
        router.refresh();
    }

    async function payByCard() {
        setMsg("");
        const { ok, data } = await send("/api/payments/stripe", { kind, pharmacy_id: pharmacyId, consent });
        if (!ok) return setMsg(data.error);
        window.location.href = data.url; // go to Stripe
    }

    return (
        <form onSubmit={submit} className="card max-w-md">
            <p className="font-bold mb-3">BDT {amount}</p>
            {needConsent && (
                <label className="block mb-3">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required /> {t["sub.consent"]}
                </label>
            )}
            <div className="mb-3">
                <label htmlFor="method" className="label">{t["pay.method"]}</label>
                <select id="method" className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="cash">Cash</option>
                </select>
            </div>
            {method !== "cash" && <Field label={t["pay.trx"]} name="trx_id" minLength={6} required />}
            {msg && <p role="status" className="mb-3">{msg}</p>}
            <button className="btn">{t["pay.submit"]}</button>
            <button type="button" onClick={payByCard} className="btn btn-light ml-2">{t["pay.card"]}</button>
        </form>
    );
}