import type { Metadata } from "next";
import CrmProjectsClient from "@/features/crm/projects/CrmProjectsClient";

export const metadata: Metadata = {
  title: "CRM Projects | Okobiz Admin",
};

export default function Page() {
  return <CrmProjectsClient />;
}
