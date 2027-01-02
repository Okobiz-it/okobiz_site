import type { Metadata } from "next";
import { BillForm } from "@/features/quotations/components/bill-form";

export const metadata: Metadata = {
  title: "Create Bill | Okobiz Admin",
};

export default function CreateBillPage() {
  return (
    <div className="w-full">
      <BillForm />
    </div>
  );
}
