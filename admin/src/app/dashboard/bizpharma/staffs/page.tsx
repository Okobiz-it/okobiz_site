import type { Metadata } from "next";
import StaffListClient from "@/features/okobiz-software/bizpharma/staffs/StaffListClient";

export const metadata: Metadata = {
  title: "BizPharma Staff List | Okobiz Admin",
};

export default function Page() {
  return <StaffListClient />;
}
