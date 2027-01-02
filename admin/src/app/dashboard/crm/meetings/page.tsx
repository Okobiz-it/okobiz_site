import type { Metadata } from "next";
import CrmMeetingsClient from "@/features/crm/meetings/CrmMeetingsClient";

export const metadata: Metadata = {
  title: "Meet Schedule & Re-touch | Okobiz Admin",
};

export default function Page() {
  return <CrmMeetingsClient />;
}
