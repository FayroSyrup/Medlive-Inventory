"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function RequestReply({ id, existing }) {
  const router = useRouter();
  const [message, setMessage] = useState(existing || "We have it. Please come to the shop.");
  const [msg, setMsg] = useState("");
  async function reply() {
    const { ok, data } = await send(`/api/requests/${id}/reply`, { message });
    setMsg(ok ? "Sent" : data.error);
    if (ok) router.refresh();
  }
  return (
    <div className="mt-2">
      <label htmlFor={`rp-${id}`} className="label">Your reply to the customer</label>
      <input id={`rp-${id}`} className="input mb-2" value={message} maxLength={200} onChange={(e) => setMessage(e.target.value)} />
      <button onClick={reply} className="btn">{existing ? "Update reply" : "We have it"}</button>
      {msg && <span role="status" className="ml-2">{msg}</span>}
    </div>
  );
}