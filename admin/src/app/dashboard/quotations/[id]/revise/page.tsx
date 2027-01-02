import type { Metadata } from "next";
import ReviseQuotationClient from "@/features/quotations/[id]/revise/ReviseQuotationClient";

export const metadata: Metadata = {
  title: "Revise Quotation | Okobiz Admin",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReviseQuotationClient id={id} />;
}
