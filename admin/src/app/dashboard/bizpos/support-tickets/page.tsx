import type { Metadata } from "next";
import SupportTicketsClient from "@/features/okobiz-software/bizpos/support-tickets/SupportTicketsClient";

export const metadata: Metadata = {
  title: "BizPos Support Tickets | Okobiz Admin",
};

export default function Page() {
  return <SupportTicketsClient />;
}
