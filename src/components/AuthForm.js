"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import PasswordField from "@/components/PasswordField";
import { send } from "@/lib/client";
import { normalizePhone, isBdPhone } from "@/lib/phone";

export default function AuthForm({ mode, t }) {
  const router = useRouter();
  const isReg = mode === "register";
  const [error, setError] = useState("");
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);

  // checks every field before anything is sent to the server
  function validate(b) {
    const e = {};
    if (isReg) {
      if (!b.name || b.name.trim().length < 2) e.name = t["auth.err.name"];
      if (!isBdPhone(normalizePhone(b.phone))) e.phone = t["auth.err.phone"];
      if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) e.email = t["auth.err.email"];
      if (!b.password || b.password.length < 8) e.password = t["auth.err.password"];
    } else {
      if (!b.login || !b.login.trim()) e.login = t["auth.err.login"];
      if (!b.password) e.password = t["auth.err.password_any"];
    }
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const body = Object.fromEntries(new FormData(e.target));
    const found = validate(body);
    setErrs(found);
    if (Object.keys(found).length) return; // not valid, do not send
    setBusy(true);
    const { ok, data } = await send(`/api/auth/${mode}`, body);
    setBusy(false);
    if (!ok) return setError(data.error);
    router.push(data.home);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate>
      {isReg ? (
        <>
          <Field label={t["auth.name"]} name="name" required autoComplete="name" error={errs.name} />
          <Field label={t["auth.phone"]} name="phone" required inputMode="tel" autoComplete="tel" error={errs.phone} />
          <Field label={t["auth.email"]} name="email" type="email" autoComplete="email" error={errs.email} hint={t["auth.email_hint"]} />
        </>
      ) : (
        <Field label={t["auth.login_label"]} name="login" required autoComplete="username" error={errs.login} />
      )}
      <PasswordField
        label={t["auth.password"]}
        required
        autoComplete={isReg ? "new-password" : "current-password"}
        error={errs.password}
        showLabel={t["auth.show_pw"]}
        hideLabel={t["auth.hide_pw"]}
      />
      {isReg && (
        <fieldset className="mb-3">
          <legend className="label">{t["auth.iam"]}</legend>
          <label className="mr-4"><input type="radio" name="role" value="customer" defaultChecked /> {t["auth.customer"]}</label>
          <label><input type="radio" name="role" value="owner" /> {t["auth.owner"]}</label>
        </fieldset>
      )}
      <p className="hint mb-3"><span className="req">*</span> {t["auth.required_note"]}</p>
      {error && <p role="alert" className="field-error mb-3">{error}</p>}
      <button className="btn" disabled={busy}>{isReg ? t["auth.register_btn"] : t["auth.login_btn"]}</button>
    </form>
  );
}