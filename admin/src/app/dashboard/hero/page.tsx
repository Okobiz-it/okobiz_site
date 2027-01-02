import type { Metadata } from "next";
import HeroClient from "@/features/cms/hero/HeroClient";

export const metadata: Metadata = {
  title: "Hero Slides | Okobiz Admin",
};

export default function Page() {
  return <HeroClient />;
}
