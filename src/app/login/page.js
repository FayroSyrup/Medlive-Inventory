import AuthShell from "@/components/AuthShell";
import AuthForm from "@/components/AuthForm";
import { getDict } from "@/lib/i18n";

export default async function LoginPage() {
  const t = await getDict();
  return (
    <AuthShell title={t["auth.login_btn"]} t={t}>
      <AuthForm mode="login" t={t} />
    </AuthShell>
  );
}