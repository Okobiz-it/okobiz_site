import type { Metadata } from "next";
import EditProductsClient from "@/features/cms/products/EditProductsClient";

export const metadata: Metadata = {
  title: "Edit Products | Okobiz Admin",
};

export default function Page() {
  return <EditProductsClient />;
}
