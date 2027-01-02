import type { Metadata } from "next";
import LiveChatClient from "@/features/okobiz-software/bizpos/live-chat/LiveChatClient";

export const metadata: Metadata = {
  title: "BizPos Live Chat Enquiries | Okobiz Admin",
};

export default function Page() {
  return <LiveChatClient />;
}
