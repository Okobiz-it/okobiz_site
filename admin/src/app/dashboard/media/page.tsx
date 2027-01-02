import type { Metadata } from "next";
import MediaClient from "@/features/cms/media/MediaClient";

export const metadata: Metadata = {
  title: "Media Library | Okobiz Admin",
};

export default function Page() {
  return <MediaClient />;
}
