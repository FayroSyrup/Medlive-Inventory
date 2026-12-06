import AuthForm from "@/components/AuthForm";
import { getDict } from "@/lib/i18n";

export default async function LoginPage() {
  const t = await getDict();
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">{t["auth.login_btn"]}</h1>
      <AuthForm mode="login" t={t} />
    </div>
  );
}