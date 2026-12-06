"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function PaymentActions({ id }) {
  const router = useRouter();
  async function act(action) {
    const { ok, data } = await send(`/api/admin/payments/${id}`, { action });
    if (!ok) window.alert(data.error);
    router.refresh();
  }
  return (
    <span className="flex gap-2">
      <button onClick={() => act("confirm")} className="btn">Confirm</button>
      <button onClick={() => act("reject")} className="btn btn-light">Reject</button>
    </span>
  );
}