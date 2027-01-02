import type { Metadata } from "next";
import SupportTicketsClient from "@/features/okobiz-software/bizpharma/support-tickets/SupportTicketsClient";

export const metadata: Metadata = {
  title: "BizPharma Support Tickets | Okobiz Admin",
};

export default function Page() {
  return <SupportTicketsClient />;
}
