import type { Metadata } from "next";
import SupportTicketsClient from "@/features/okobiz-software/restobiz/support-tickets/SupportTicketsClient";

export const metadata: Metadata = {
  title: "Restobiz Support Tickets | Okobiz Admin",
};

export default function Page() {
  return <SupportTicketsClient />;
}
