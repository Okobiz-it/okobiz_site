import type { Metadata } from "next";
import FaqsClient from "@/features/cms/faqs/FaqsClient";

export const metadata: Metadata = {
  title: "FAQs | Okobiz Admin",
};

export default function Page() {
  return <FaqsClient />;
}
