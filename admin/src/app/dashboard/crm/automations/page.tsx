import type { Metadata } from "next";
import CrmAutomationsClient from "@/features/crm/automations/CrmAutomationsClient";

export const metadata: Metadata = {
  title: "Sales Machine (15 Jobs) | Okobiz Admin",
};

export default function Page() {
  return <CrmAutomationsClient />;
}
