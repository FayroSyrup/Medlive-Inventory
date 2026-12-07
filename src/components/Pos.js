"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";
import { pointsForBill, discountForPoints } from "@/lib/points.mjs";

export default function Pos({ medicines }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [phone, setPhone] = useState("");
  const [sub, setSub] = useState(null); // { found, name, balance }
  const [redeem, setRedeem] = useState(0);
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [receipt, setReceipt] = useState(null);

  const matches = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return [];
    return medicines
      .filter((m) => m.total_qty > 0 && `${m.name} ${m.name_bn || ""} ${m.generic_name || ""}`.toLowerCase().includes(s))
      .slice(0, 8);
  }, [medicines, search]);

  function add(m) {
    setCart((c) =>
      c.find((x) => x.id === m.id)
        ? c.map((x) => (x.id === m.id ? { ...x, qty: Math.min(x.qty + 1, x.max) } : x))
        : [...c, { id: m.id, name: `${m.name} ${m.strength}`, price: m.next_price, qty: 1, max: m.total_qty }]
    );
    setSearch("");
  }
  const setQty = (id, v) =>
    setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(Number(v) || 1, x.max)) } : x)));
  const remove = (id) => setCart((c) => c.filter((x) => x.id !== id));

  const subtotal = cart.reduce((s, x) => s + x.price * x.qty, 0);
  const useDiscount = sub?.found && redeem > 0 ? discountForPoints(redeem) : 0;
  const total = Math.max(0, subtotal - useDiscount);
  const willEarn = sub?.found ? pointsForBill(total) : 0;
  const badBlock = redeem > 0 && redeem % 50 !== 0;

  async function lookup() {
    setMsg("");
    const { ok, data } = await send(`/api/pharmacy/subscriber?phone=${encodeURIComponent(phone)}`, null, "GET");
    if (!ok) return setMsg(data.error);
    setSub(data);
    setRedeem(0);
    if (!data.found) setMsg("No active subscriber with this number. The bill will be a normal bill.");
  }

  async function sendOtp() {
    const { ok, data } = await send("/api/pharmacy/otp", { phone });
    setMsg(ok ? `Code sent to the customer.${data.dev_code ? ` (dev code: ${data.dev_code})` : ""}` : data.error);
  }

  async function checkout() {
    setMsg("");
    const body = {
      items: cart.map((x) => ({ medicine_id: x.id, qty: x.qty })),
      phone: sub?.found ? phone : undefined,
      redeem_points: useDiscount > 0 ? redeem : 0,
      otp: useDiscount > 0 ? otp : undefined,
    };
    const { ok, data } = await send("/api/sales", body);
    if (!ok) return setMsg(data.error);
    setReceipt(data);
    setCart([]); setSub(null); setPhone(""); setRedeem(0); setOtp("");
    router.refresh(); // reload stock numbers
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <section className="card">
        <label htmlFor="find" className="label">Find medicine</label>
        <input id="find" className="input" value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" autoFocus />
        <ul className="mt-2">
          {matches.map((m) => (
            <li key={m.id}>
              <button onClick={() => add(m)} className="w-full text-left p-2 hover:bg-blue-50 rounded">
                {m.name} {m.strength} | stock {m.total_qty} | BDT {m.next_price}
              </button>
            </li>
          ))}
        </ul>

        <h2 className="font-bold mt-4 mb-2">Bill</h2>
        {cart.length === 0 ? <p>Empty.</p> : (
          <table className="table">
            <caption className="sr-only">Current bill</caption>
            <thead><tr><th>Medicine</th><th>Qty</th><th>Price</th><th></th></tr></thead>
            <tbody>
              {cart.map((x) => (
                <tr key={x.id}>
                  <td>{x.name}</td>
                  <td><input aria-label={`Quantity of ${x.name}`} type="number" min="1" max={x.max} className="input" style={{ width: "5rem" }} value={x.qty} onChange={(e) => setQty(x.id, e.target.value)} /></td>
                  <td>{(x.price * x.qty).toFixed(2)}</td>
                  <td><button onClick={() => remove(x.id)} className="btn btn-light">Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-sm mt-2">Prices shown use the batch that expires first. The receipt shows the final amount.</p>
      </section>

      <section className="card">
        <h2 className="font-bold mb-2">Subscriber (optional)</h2>
        <label htmlFor="phone" className="label">Customer mobile number</label>
        <div className="flex gap-2">
          <input id="phone" className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button onClick={lookup} className="btn btn-light">Look up</button>
        </div>
        {sub?.found && (
          <div className="mt-3">
            <p><strong>{sub.name}</strong> has <strong>{sub.balance}</strong> points.</p>
            <label htmlFor="redeem" className="label mt-2">Points to use (blocks of 50)</label>
            <input id="redeem" type="number" min="0" step="50" max={sub.balance} className="input" value={redeem} onChange={(e) => setRedeem(Number(e.target.value) || 0)} />
            {badBlock && <p role="alert" className="text-red-700">Points are used in blocks of 50.</p>}
            {redeem > 0 && (
              <>
                <button onClick={sendOtp} className="btn btn-light my-2">Send code to customer</button>
                <label htmlFor="otp" className="label">Code from customer</label>
                <input id="otp" className="input" inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)} />
              </>
            )}
          </div>
        )}

        <div className="mt-4 border-t pt-3">
          <p>Subtotal: BDT {subtotal.toFixed(2)}</p>
          <p>Points discount: BDT {useDiscount.toFixed(2)}</p>
          <p className="text-xl font-bold">Total: BDT {total.toFixed(2)}</p>
          {sub?.found && <p>Points this bill will earn: {willEarn}</p>}
        </div>
        {msg && <p role="status" className="my-2">{msg}</p>}
        <button onClick={checkout} disabled={cart.length === 0 || badBlock} className="btn mt-2">Complete bill</button>

        {receipt && (
          <div role="status" className="mt-4 p-3 bg-green-50 border border-green-700 rounded">
            <p className="font-bold">Bill #{receipt.id} saved</p>
            <p>Total BDT {receipt.total} (discount {receipt.discount})</p>
            {receipt.balance !== null && <p>Points earned {receipt.points_earned}. New balance {receipt.balance}.</p>}
          </div>
        )}
      </section>
    </div>
  );
}