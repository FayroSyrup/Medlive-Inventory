import AuthForm from "@/components/AuthForm";
import { getDict } from "@/lib/i18n";

export default async function RegisterPage() {
  const t = await getDict();
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">{t["auth.register_btn"]}</h1>
      <AuthForm mode="register" t={t} />
    </div>
  );
}