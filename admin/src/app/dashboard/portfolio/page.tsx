import type { Metadata } from "next";
import PortfolioClient from "@/features/cms/portfolio/PortfolioClient";

export const metadata: Metadata = {
  title: "Portfolio Projects | Okobiz Admin",
};

export default function Page() {
  return <PortfolioClient />;
}
