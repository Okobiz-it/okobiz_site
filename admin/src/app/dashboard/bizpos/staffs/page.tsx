import type { Metadata } from "next";
import StaffListClient from "@/features/okobiz-software/bizpos/staffs/StaffListClient";

export const metadata: Metadata = {
  title: "BizPos Staff List | Okobiz Admin",
};

export default function Page() {
  return <StaffListClient />;
}
