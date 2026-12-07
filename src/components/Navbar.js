import Link from "next/link";
import { getUser } from "@/lib/auth";
import { homeFor } from "@/lib/roles";
import LogoutButton from "./LogoutButton";
import LanguageToggle from "./LanguageToggle";

export default async function Navbar({ lang, t }) {
  const user = await getUser();
  return (
    <header className="site-header">
      <nav aria-label="Main" className="nav">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
              <path d="M12 4v16M4 12h16" />
            </svg>
          </span>
          Medlive
        </Link>
        <Link href="/search">{t["nav.find"]}</Link>
        <span className="spacer" />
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