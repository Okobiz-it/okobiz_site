export interface CanonicalService {
  _id: string;
  title: string;
  slug: string;
  isActive: boolean;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  image: string;
  thumbnail: string;
  bannerImage: string;
  bannerSubtitle: string;
  mediaType: "image" | "video";
  images: string[];
  video?: string;
  videoThumbnail?: string;
  features: string[];
  whyChooseUs: Array<{ title: string; desc: string }>;
  techStack: string[];
  pricingPlans: Array<{
    name: string;
    price: number;
    discountPrice?: number;
    period: string;
    badge?: string;
    description: string;
    features: string[];
    isPopular: boolean;
  }>;
  amenities?: Array<{
    id: string;
    title: string;
    tagline?: string;
    description: string;
    image?: string;
    features: string[];
    pricingPlans: Array<{
      name: string;
      price: number;
      discountPrice?: number;
      period: string;
      badge?: string;
      description: string;
      features: string[];
      isPopular: boolean;
    }>;
    techStack?: string[];
  }>;
  adMediaHighlights?: Array<{
    title: string;
    category: string;
    videoUrl?: string;
    thumbnail?: string;
    description?: string;
  }>;
  eventHighlights?: Array<{
    title: string;
    type: string;
    image?: string;
    description?: string;
  }>;
  order: number;
}

