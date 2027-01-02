import type { Metadata } from "next";
import EditServicesClient from "@/features/cms/services/EditServicesClient";

export const metadata: Metadata = {
  title: "Edit Services | Okobiz Admin",
};

export default function Page() {
  return <EditServicesClient />;
}
