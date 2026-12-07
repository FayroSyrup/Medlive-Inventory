import "./globals.css";
import { Noto_Sans_Bengali } from "next/font/google";
import Navbar from "@/components/Navbar";
import { getLang, getDict } from "@/lib/i18n";

const bn = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bn", display: "swap" });

export const metadata = {
  title: "Medlive Inventory",
  description: "Live medicine stock and expiry tracking for pharmacies",
};

export default async function RootLayout({ children }) {
  const lang = await getLang();
  const t = await getDict(lang);
  return (
    <html lang={lang}>
      <body className={bn.variable}>
        <a href="#main" className="skip-link">{t["nav.skip"]}</a>
        <Navbar lang={lang} t={t} />
        <main id="main">{children}</main>
        <footer className="footer">
          <p>&copy; Medlive Inventory | CSE495, East West University</p>
        </footer>
      </body>
    </html>
  );
}