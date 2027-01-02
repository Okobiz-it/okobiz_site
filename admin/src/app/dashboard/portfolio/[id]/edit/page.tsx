import type { Metadata } from "next";
import EditPortfolioClient from "@/features/cms/portfolio/EditPortfolioClient";

export const metadata: Metadata = {
  title: "Edit Portfolio Projects | Okobiz Admin",
};

export default function Page() {
  return <EditPortfolioClient />;
}
