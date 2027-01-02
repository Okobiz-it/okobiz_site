import { getYouTubeThumbnailUrl } from "@/lib/utils/youtube";
import type { AmenityData } from "./AmenitiesManager";

export interface WhyChooseItem {
  title: string;
  desc: string;
}

export interface PricingPlanForm {
  name: string;
  price: number;
  discountPrice?: number;
  period?: string;
  badge?: string;
  description?: string;
  featuresText: string;
  isPopular?: boolean;
}

export interface ServiceFormData {
  _id?: string;
  title: string;
  slug: string;
  isActive: boolean;
  image: string;
  thumbnail: string;
  mediaType: "image" | "video";
  images: string[];
  video: string;
  videoThumbnail: string;
  youtubeUrl: string;
  bannerImage: string;
  bannerSubtitle: string;
  shortDesc: string;
  fullDesc: string;
  featuresText: string;
  whyChooseUs: WhyChooseItem[];
  techStackText: string;
  techStack: string[];
  pricingPlans: PricingPlanForm[];
  amenities: AmenityData[];
  adMediaHighlights: any[];
  eventHighlights: any[];
  order: number;
}

export const DEFAULT_FORM: ServiceFormData = {
  title: "",
  slug: "",
  isActive: true,
  image: "",
  thumbnail: "",
  mediaType: "image",
  images: [],
  video: "",
  videoThumbnail: "",
  youtubeUrl: "",
  bannerImage: "",
  bannerSubtitle: "",
  shortDesc: "",
  fullDesc: "",
  featuresText: "",
  whyChooseUs: [
    { title: "Expert Engineering Team", desc: "Highly skilled developers with deep domain specialization and proven delivery records." },
    { title: "Tailored Architecture", desc: "Custom designed to align with your exact business operations and conversion goals." }
  ],
  techStackText: "React, Next.js, TypeScript, Node.js, Tailwind CSS",
  techStack: ["React", "Next.js", "TypeScript", "Node.js", "Tailwind CSS"],
  pricingPlans: [
    {
      name: "Starter Package",
      price: 15000,
      discountPrice: 12000,
      period: "One-Time Setup",
      badge: "Standard",
      description: "Ideal for startups and growing businesses looking to establish a reliable foundation.",
      featuresText: "Core Setup & Integration\nResponsive Modern Layout\nOn-Page SEO Optimization\n1 Month Complimentary Maintenance",
      isPopular: false
    }
  ],
  amenities: [],
  adMediaHighlights: [],
  eventHighlights: [],
  order: 1
};


export function buildServicePayload(form: ServiceFormData) {
  const activeVideo = form.youtubeUrl.trim() || form.video.trim();
  const ytThumb = form.youtubeUrl ? getYouTubeThumbnailUrl(form.youtubeUrl) || "" : "";
  const activeVideoThumb = form.videoThumbnail?.trim() || ytThumb;

  const primaryThumb =
    form.mediaType === "video" && activeVideoThumb
      ? activeVideoThumb
      : form.thumbnail || form.image || form.images[0] || "";

  return {
    _id: form._id,
    title: form.title.trim(),
    slug: form.slug.trim(),
    isActive: Boolean(form.isActive),
    image: primaryThumb,
    thumbnail: primaryThumb,
    mediaType: form.mediaType,
    images: form.images.length > 0 ? form.images : primaryThumb ? [primaryThumb] : [],
    video: activeVideo,
    videoThumbnail: activeVideoThumb,
    shortDesc: form.shortDesc.trim(),
    fullDesc: form.fullDesc,
    features: form.featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    whyChooseUs: form.whyChooseUs.filter((w) => w.title.trim() || w.desc.trim()),
    techStack: form.techStack || [],
    pricingPlans: form.pricingPlans.map((p) => ({
      name: p.name,
      price: Number(p.price) || 0,
      discountPrice: Number(p.discountPrice) || 0,
      period: p.period,
      badge: p.badge,
      description: p.description,
      features: p.featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      isPopular: p.isPopular,
    })),
    amenities: form.amenities,
    adMediaHighlights: form.adMediaHighlights,
    eventHighlights: form.eventHighlights,
    order: Number(form.order) || 1,
  };
}
