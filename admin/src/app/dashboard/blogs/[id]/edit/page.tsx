import type { Metadata } from "next";
import EditBlogsClient from "@/features/cms/blogs/EditBlogsClient";

export const metadata: Metadata = {
  title: "Edit Blog Posts | Okobiz Admin",
};

export default function Page() {
  return <EditBlogsClient />;
}
