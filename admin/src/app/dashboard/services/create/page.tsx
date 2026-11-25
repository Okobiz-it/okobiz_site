import { redirect } from "next/navigation";

export const metadata = {
  title: "Service Management | Okobiz Admin",
};

export default function CreateServicePage() {
  redirect("/dashboard/services");
}


