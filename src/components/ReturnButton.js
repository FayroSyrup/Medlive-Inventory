"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function ReturnButton({ id }) {
  const router = useRouter();
  async function go() {
    if (!window.confirm(`Return bill #${id}? Stock goes back and points are reversed.`)) return;
    const { ok, data } = await send(`/api/sales/${id}/return`);
    if (!ok) window.alert(data.error);
    router.refresh();
  }
  return <button onClick={go} className="btn btn-light">Return bill</button>;
}