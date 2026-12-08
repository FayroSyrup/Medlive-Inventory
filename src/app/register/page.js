import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
import { getDict } from "@/lib/i18n";

export default async function RegisterPage() {
  const t = await getDict();
  return (
    <AuthShell title={t["auth.register_btn"]} t={t}>
      <AuthForm mode="register" t={t} />
    </AuthShell>
  );
}