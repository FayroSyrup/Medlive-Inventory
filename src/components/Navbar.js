import Link from "next/link";
import { getUser } from "@/lib/auth";
import { homeFor } from "@/lib/roles";
import LogoutButton from "./LogoutButton";
import LanguageToggle from "./LanguageToggle";

export default async function Navbar({ lang, t }) {
  const user = await getUser();
  return (
    <header className="bg-white border-b border-gray-300">
      <nav aria-label="Main" className="max-w-6xl mx-auto flex flex-wrap items-center gap-4 p-4">
        <Link href="/" className="font-bold text-blue-800 text-xl">Medlive</Link>
        <Link href="/search">{t["nav.find"]}</Link>
        <span className="flex-1" />
        <LanguageToggle lang={lang} />
        {user ? (
          <>
            <Link href={homeFor(user.role)}>{user.name}</Link>
            <LogoutButton label={t["nav.logout"]} />
          </>
        ) : (
          <>
            <Link href="/login">{t["nav.login"]}</Link>
            <Link href="/register" className="btn">{t["nav.signup"]}</Link>
          </>
        )}
      </nav>
    </header>
  );
}