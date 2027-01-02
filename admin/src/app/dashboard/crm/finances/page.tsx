import type { Metadata } from "next";
import CrmFinancesClient from "@/features/crm/finances/CrmFinancesClient";

export const metadata: Metadata = {
  title: "Finances & R/Y/G Split | Okobiz Admin",
};

export default function Page() {
  return <CrmFinancesClient />;
}
