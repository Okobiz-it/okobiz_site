import type { Metadata } from "next";
import BlogsClient from "@/features/cms/blogs/BlogsClient";

export const metadata: Metadata = {
  title: "Blog Posts | Okobiz Admin",
};

export default function Page() {
  return <BlogsClient />;
}
