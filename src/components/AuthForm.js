"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import { send } from "@/lib/client";

export default function AuthForm({ mode, t }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const isReg = mode === "register";

  async function submit(e) {
    e.preventDefault();
    setError("");
    const body = Object.fromEntries(new FormData(e.target));
    const { ok, data } = await send(`/api/auth/${mode}`, body);
    if (!ok) return setError(data.error);
    router.push(data.home);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card max-w-md mx-auto">
      {isReg ? (
        <>
          <Field label={t["auth.name"]} name="name" required autoComplete="name" />
          <Field label={t["auth.phone"]} name="phone" required inputMode="tel" autoComplete="tel" />
          <Field label={t["auth.email"]} name="email" type="email" autoComplete="email" />
        </>
      ) : (
        <Field label={t["auth.login_label"]} name="login" required autoComplete="username" />
      )}
      <Field
        label={t["auth.password"]}
        name="password"
        type="password"
        required
        minLength={isReg ? 8 : undefined}
        autoComplete={isReg ? "new-password" : "current-password"}
      />
      {isReg && (
        <fieldset className="mb-3">
          <legend className="label">{t["auth.iam"]}</legend>
          <label className="mr-4"><input type="radio" name="role" value="customer" defaultChecked /> {t["auth.customer"]}</label>
          <label><input type="radio" name="role" value="owner" /> {t["auth.owner"]}</label>
        </fieldset>
      )}
      {error && <p role="alert" className="text-red-700 mb-3">{error}</p>}
      <button className="btn">{isReg ? t["auth.register_btn"] : t["auth.login_btn"]}</button>
    </form>
  );
}