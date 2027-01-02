import type { Metadata } from "next";
import EditCareerClient from "@/features/cms/career/EditCareerClient";

export const metadata: Metadata = {
  title: "Edit Career | Okobiz Admin",
};

export default function Page() {
  return <EditCareerClient />;
}
