import type { Metadata } from "next";
import ClientsClient from "@/features/cms/clients/ClientsClient";

export const metadata: Metadata = {
  title: "Client Partners | Okobiz Admin",
};

export default function Page() {
  return <ClientsClient />;
}
