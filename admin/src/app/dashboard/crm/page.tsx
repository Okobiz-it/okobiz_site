import type { Metadata } from "next";
import CrmCustomersClient from "@/features/crm/CrmCustomersClient";

export const metadata: Metadata = {
  title: "CRM Customer Profiling | Okobiz Admin",
};

export default function Page() {
  return <CrmCustomersClient />;
}
