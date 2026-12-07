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
    <div role="group" aria-label="Language" className="lang">
      <button onClick={() => pick("bn")} aria-pressed={lang === "bn"} lang="bn">বাংলা</button>
      <button onClick={() => pick("en")} aria-pressed={lang === "en"} lang="en">English</button>
    </div>
  );
}