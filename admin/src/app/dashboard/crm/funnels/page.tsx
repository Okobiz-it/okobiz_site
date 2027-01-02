import type { Metadata } from "next";
import CrmFunnelsClient from "@/features/crm/funnels/CrmFunnelsClient";

export const metadata: Metadata = {
  title: "Sales Pipeline | Okobiz Admin",
};

export default function Page() {
  return <CrmFunnelsClient />;
}
