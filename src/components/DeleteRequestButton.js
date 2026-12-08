"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function DeleteRequestButton({ id }) {
  const router = useRouter();
  async function go() {
    if (!window.confirm("Delete this request and its photo?")) return;
    await send(`/api/requests/${id}`, null, "DELETE");
    router.refresh();
  }
  return <button onClick={go} className="btn btn-light">Delete</button>;
}