import type { Metadata } from "next";
import DashboardOverviewClient from "@/features/overview/DashboardOverviewClient";

export const metadata: Metadata = {
  title: "Overview | Okobiz Admin",
  description: "Control dashboard overview for Okobiz Admin.",
};

export default function DashboardPage() {
  return <DashboardOverviewClient />;
}
