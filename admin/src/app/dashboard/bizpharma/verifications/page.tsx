import type { Metadata } from "next";
import VerificationsClient from "@/features/okobiz-software/bizpharma/verifications/VerificationsClient";

export const metadata: Metadata = {
  title: "BizPharma Pending Approvals & KYC | Okobiz Admin",
};

export default function Page() {
  return <VerificationsClient />;
}
