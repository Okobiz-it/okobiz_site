import type { Metadata } from "next";
import CreateStaffClient from "@/features/okobiz-software/bizpos/staffs/create/CreateStaffClient";

export const metadata: Metadata = {
  title: "BizPos Create Staff | Okobiz Admin",
};

export default function Page() {
  return <CreateStaffClient />;
}
