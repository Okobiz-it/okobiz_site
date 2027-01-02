import type { Metadata } from "next";
import LiveChatClient from "@/features/okobiz-software/restobiz/live-chat/LiveChatClient";

export const metadata: Metadata = {
  title: "Restobiz Live Chat Enquiries | Okobiz Admin",
};

export default function Page() {
  return <LiveChatClient />;
}
