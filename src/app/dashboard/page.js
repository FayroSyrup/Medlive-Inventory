import { getUser } from "@/lib/auth";

export default async function Page() {
  const user = await getUser();
  return <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>;
}