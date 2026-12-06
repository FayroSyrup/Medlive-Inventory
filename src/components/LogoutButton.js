"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function LogoutButton({ label }) {
  const router = useRouter();
  async function logout() {
    await send("/api/auth/logout");
    router.push("/");
    router.refresh();
  }
  return <button onClick={logout} className="btn btn-light">{label}</button>;
}