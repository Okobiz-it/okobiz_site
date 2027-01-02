import type { Metadata } from "next";
import LoginClient from "@/features/auth/LoginClient";

export const metadata: Metadata = {
  title: "Admin Login | Okobiz",
  description: "Sign in to the Okobiz Admin Portal.",
};

export default function LoginPage() {
  return <LoginClient />;
}
