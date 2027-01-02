import type { Metadata } from "next";
import SettingsClient from "@/features/cms/settings/SettingsClient";

export const metadata: Metadata = {
  title: "Site Settings | Okobiz Admin",
};

export default function Page() {
  return <SettingsClient />;
}
