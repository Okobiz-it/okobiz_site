import type { Metadata } from "next";
import CrmCustomerDetailClient from "@/features/crm/customers/[id]/CrmCustomerDetailClient";

export const metadata: Metadata = {
  title: "Customer Profile | Okobiz Admin",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CrmCustomerDetailClient id={id} />;
}
