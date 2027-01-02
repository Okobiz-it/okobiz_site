import type { Metadata } from "next";
import PrintQuotationClient from "@/features/quotations/[id]/print/PrintQuotationClient";

export const metadata: Metadata = {
  title: "Print Document | Okobiz Admin",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PrintQuotationClient id={id} />;
}
