import Link from "next/link";
import { getDict } from "@/lib/i18n";

export default async function Home() {
  const t = await getDict();
  const features = [
    ["📍", t["home.f1.t"], t["home.f1.d"]],
    ["🛡️", t["home.f2.t"], t["home.f2.d"]],
    ["💊", t["home.f3.t"], t["home.f3.d"]],
  ];
  const steps = [t["home.s1"], t["home.s2"], t["home.s3"]];

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="pill">{t["home.badge"]}</span>
            <h1>{t["home.title"]}</h1>
            <p>{t["home.sub"]}</p>
            <div className="hero-actions">
              <Link href="/search" className="btn btn-white">{t["home.cta"]}</Link>
              <Link href="/register" className="btn btn-ghost">{t["nav.signup"]}</Link>
            </div>
          </div>

          {/* decorative preview card, not real data */}
          <div className="hero-card" aria-hidden="true">
            <strong>Napa 500 mg</strong>
            <div className="mini"><div>Modina Pharmacy<small>Aftabnagar</small></div><span className="tag tag-ok">Available</span></div>
            <div className="mini"><div>City Care Pharmacy<small>Rampura</small></div><span className="tag tag-warn">Low stock</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="grid3">
          {features.map(([icon, title, text]) => (
            <div key={title} className="card feature">
              <div className="feature-icon" aria-hidden="true">{icon}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">{t["home.how"]}</h2>
        <ol className="steps">
          {steps.map((s) => <li key={s} className="card"><span>{s}</span></li>)}
        </ol>
      </section>

      <section className="section">
        <div className="band">
          <div>
            <h2>{t["home.owner"]}</h2>
            <p>{t["home.owner.d"]}</p>
          </div>
          <Link href="/register" className="btn">{t["home.owner.cta"]}</Link>
        </div>
      </section>
    </>
  );
}