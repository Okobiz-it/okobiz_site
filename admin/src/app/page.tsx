import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/dashboard");
  }
  redirect("/login");
}
