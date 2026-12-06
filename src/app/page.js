import Link from "next/link";
import { getDict } from "@/lib/i18n";

export default async function Home() {
  const t = await getDict();
  return (
    <section className="max-w-3xl mx-auto p-8 text-center">
      <h1 className="text-4xl font-bold mb-3">{t["home.title"]}</h1>
      <p className="text-lg mb-6">{t["home.sub"]}</p>
      <Link href="/search" className="btn">{t["home.cta"]}</Link>
    </section>
  );
}