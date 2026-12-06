"use client";
import { useRouter } from "next/navigation";
import { send } from "@/lib/client";

export default function LanguageToggle({ lang }) {
  const router = useRouter();
  async function pick(l) {
    await send("/api/lang", { lang: l });
    router.refresh();
  }
  return (
    <div role="group" aria-label="Language" className="flex gap-1">
      <button onClick={() => pick("bn")} aria-pressed={lang === "bn"} className={`btn ${lang === "bn" ? "" : "btn-light"}`} lang="bn">বাংলা</button>
      <button onClick={() => pick("en")} aria-pressed={lang === "en"} className={`btn ${lang === "en" ? "" : "btn-light"}`} lang="en">English</button>
    </div>
  );
}