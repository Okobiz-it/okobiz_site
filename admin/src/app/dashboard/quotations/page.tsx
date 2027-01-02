import type { Metadata } from "next";
import QuotationsListClient from "@/features/quotations/QuotationsListClient";

export const metadata: Metadata = {
  title: "Manage Quotations | Okobiz Admin",
};

export default function Page() {
  return <QuotationsListClient />;
}
