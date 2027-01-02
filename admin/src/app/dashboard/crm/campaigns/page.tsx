import type { Metadata } from "next";
import CrmCampaignsClient from "@/features/crm/campaigns/CrmCampaignsClient";

export const metadata: Metadata = {
  title: "Promotional Campaigns | Okobiz Admin",
};

export default function Page() {
  return <CrmCampaignsClient />;
}
