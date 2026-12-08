"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function VerifyButton({ id, verified }) {
  const router = useRouter();
  async function toggle() {
    const { ok, data } = await send(`/api/admin/pharmacies/${id}`, { verified: !verified });
    if (!ok) window.alert(data.error);
    router.refresh();
  }
  return <button onClick={toggle} className={`btn ${verified ? "btn-light" : ""}`}>{verified ? "Remove approval" : "Approve"}</button>;
}