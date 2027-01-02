import type { Metadata } from "next";
import ServicesClient from "@/features/cms/services/ServicesClient";

export const metadata: Metadata = {
  title: "Services | Okobiz Admin",
};

export default function Page() {
  return <ServicesClient />;
}
