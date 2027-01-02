import type { Metadata } from "next";
import ProductsClient from "@/features/cms/products/ProductsClient";

export const metadata: Metadata = {
  title: "Products | Okobiz Admin",
};

export default function Page() {
  return <ProductsClient />;
}
