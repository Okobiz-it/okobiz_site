import type { Metadata } from "next";
import CreateStaffClient from "@/features/okobiz-software/bizpharma/staffs/create/CreateStaffClient";

export const metadata: Metadata = {
  title: "BizPharma Create Staff | Okobiz Admin",
};

export default function Page() {
  return <CreateStaffClient />;
}
