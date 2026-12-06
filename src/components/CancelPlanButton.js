"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function CancelPlanButton({ id, label }) {
  const router = useRouter();
  async function go() {
    if (!window.confirm("?")) return;
    await send(`/api/account/subscriptions/${id}/cancel`);
    router.refresh();
  }
  return <button onClick={go} className="btn btn-light">{label}</button>;
}