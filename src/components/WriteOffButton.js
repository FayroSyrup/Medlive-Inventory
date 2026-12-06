"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function WriteOffButton({ id }) {
  const router = useRouter();
  async function go() {
    if (!window.confirm("Remove the remaining stock of this batch?")) return;
    await send(`/api/batches/${id}/writeoff`);
    router.refresh();
  }
  return <button onClick={go} className="btn btn-light">Remove stock</button>;
}