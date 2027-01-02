import type { Metadata } from "next";
import VerificationsClient from "@/features/okobiz-software/bizpos/verifications/VerificationsClient";

export const metadata: Metadata = {
  title: "BizPos Pending Approvals & KYC | Okobiz Admin",
};

export default function Page() {
  return <VerificationsClient />;
}
