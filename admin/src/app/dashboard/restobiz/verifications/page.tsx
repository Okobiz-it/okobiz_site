import type { Metadata } from "next";
import VerificationsClient from "@/features/okobiz-software/restobiz/verifications/VerificationsClient";

export const metadata: Metadata = {
  title: "Restobiz Pending Approvals & KYC | Okobiz Admin",
};

export default function Page() {
  return <VerificationsClient />;
}
