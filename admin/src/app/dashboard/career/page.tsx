import type { Metadata } from "next";
import CareerClient from "@/features/cms/career/CareerClient";

export const metadata: Metadata = {
  title: "Career | Okobiz Admin",
};

export default function Page() {
  return <CareerClient />;
}
