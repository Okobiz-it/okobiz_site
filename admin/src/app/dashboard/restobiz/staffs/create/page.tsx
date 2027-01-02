import type { Metadata } from "next";
import CreateStaffClient from "@/features/okobiz-software/restobiz/staffs/create/CreateStaffClient";

export const metadata: Metadata = {
  title: "Restobiz Create Staff | Okobiz Admin",
};

export default function Page() {
  return <CreateStaffClient />;
}
