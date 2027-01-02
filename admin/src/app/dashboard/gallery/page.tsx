import type { Metadata } from "next";
import GalleryClient from "@/features/cms/gallery/GalleryClient";

export const metadata: Metadata = {
  title: "Gallery | Okobiz Admin",
};

export default function Page() {
  return <GalleryClient />;
}
