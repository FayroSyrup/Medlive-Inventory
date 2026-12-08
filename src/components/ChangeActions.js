"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function ChangeActions({ id }) {
  const router = useRouter();
  async function act(action) {
    const { ok, data } = await send(`/api/admin/changes/${id}`, { action });
    if (!ok) window.alert(data.error);
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      <button onClick={() => act("approve")} className="btn">Approve</button>
      <button onClick={() => act("reject")} className="btn btn-light">Reject</button>
    </div>
  );
}