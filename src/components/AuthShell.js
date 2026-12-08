import AuthArt from "@/components/AuthArt";

export default function AuthShell({ title, t, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-art" aria-hidden="true">
        <AuthArt />
        <h2>{t["home.title"]}</h2>
        <p>{t["home.sub"]}</p>
      </aside>
      <section className="auth-panel">
        <div className="auth-card">
          <h1>{title}</h1>
          {children}
        </div>
      </section>
    </div>
  );
}