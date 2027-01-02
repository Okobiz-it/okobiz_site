import type { Metadata } from "next";
import InquiriesClient from "@/features/cms/inquiries/InquiriesClient";

export const metadata: Metadata = {
  title: "Inquiries | Okobiz Admin",
};

export default function Page() {
  return <InquiriesClient />;
}
