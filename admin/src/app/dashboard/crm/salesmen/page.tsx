import type { Metadata } from "next";
import CrmSalesmenClient from "@/features/crm/salesmen/CrmSalesmenClient";

export const metadata: Metadata = {
  title: "Sales Hierarchy & Team | Okobiz Admin",
};

export default function Page() {
  return <CrmSalesmenClient />;
}
