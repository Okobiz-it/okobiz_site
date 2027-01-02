import type { Metadata } from "next";
import LiveChatClient from "@/features/okobiz-software/bizpharma/live-chat/LiveChatClient";

export const metadata: Metadata = {
  title: "BizPharma Live Chat Enquiries | Okobiz Admin",
};

export default function Page() {
  return <LiveChatClient />;
}
