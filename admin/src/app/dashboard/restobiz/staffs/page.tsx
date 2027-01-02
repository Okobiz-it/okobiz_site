import type { Metadata } from "next";
import StaffListClient from "@/features/okobiz-software/restobiz/staffs/StaffListClient";

export const metadata: Metadata = {
  title: "Restobiz Staff List | Okobiz Admin",
};

export default function Page() {
  return <StaffListClient />;
}
