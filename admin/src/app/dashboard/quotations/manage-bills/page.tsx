import type { Metadata } from "next";
import ManageBillsClient from "@/features/quotations/manage-bills/ManageBillsClient";

export const metadata: Metadata = {
  title: "Manage Bills | Okobiz Admin",
};

export default function Page() {
  return <ManageBillsClient />;
}
