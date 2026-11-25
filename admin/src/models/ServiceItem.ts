import mongoose, { Schema } from "mongoose";

export interface IWhyChooseUsItem {
  title: string;
  desc: string;
}

export interface IPricingPlan {
  name: string;
  price: number;
  discountPrice?: number;
  period?: string; // e.g. "One-time Setup", "/ month", "/ year"
  badge?: string; // e.g. "Most Popular", "Best Value"
  description?: string;
  features: string[];
  isPopular?: boolean;
}

export interface IAmenityItem {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  image?: string;
  features: string[];
  pricingPlans: IPricingPlan[];
  techStack?: string[];
}

export interface IAdMediaHighlight {
  title: string;
  category: string;
  videoUrl?: string;
  thumbnail?: string;
  description?: string;
}

export interface IEventHighlight {
  title: string;
  type: string;
  image?: string;
  description?: string;
}

export interface IServiceItem {
  _id: string;
  title: string;
  slug: string;
  isActive: boolean;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  image?: string;
  thumbnail?: string;
  bannerImage?: string;
  bannerSubtitle?: string;
  mediaType?: "image" | "video";
  images?: string[];
  video?: string;
  videoThumbnail?: string;
  features: string[];
  whyChooseUs?: IWhyChooseUsItem[];
  techStack?: string[];
  pricingPlans: IPricingPlan[];
  amenities?: IAmenityItem[];
  adMediaHighlights?: IAdMediaHighlight[];
  eventHighlights?: IEventHighlight[];
  order?: number;
}

const PricingPlanSchema = new Schema<IPricingPlan>(
  {
    name: { type: String, required: true },
    price: { type: Number, default: 0 },
    discountPrice: { type: Number, default: 0 },
    period: { type: String, default: "One-Time Setup" },
    badge: { type: String, default: "" },
    description: { type: String, default: "" },
    features: [{ type: String }],
    isPopular: { type: Boolean, default: false }
  },
  { _id: false }
);

const AmenitySchema = new Schema<IAmenityItem>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    features: [{ type: String }],
    pricingPlans: [PricingPlanSchema],
    techStack: [{ type: String }]
  },
  { _id: false }
);

const AdMediaHighlightSchema = new Schema<IAdMediaHighlight>(
  {
    title: { type: String, default: "" },
    category: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    description: { type: String, default: "" }
  },
  { _id: false }
);

const EventHighlightSchema = new Schema<IEventHighlight>(
  {
    title: { type: String, default: "" },
    type: { type: String, default: "" },
    image: { type: String, default: "" },
    description: { type: String, default: "" }
  },
  { _id: false }
);

const ServiceItemSchema = new Schema<IServiceItem>({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  shortDesc: { type: String, default: "" },
  fullDesc: { type: String, default: "" },
  icon: { type: String, default: "Monitor" },
  image: { type: String, default: "" },
  thumbnail: { type: String, default: "" },
  bannerImage: { type: String, default: "" },
  bannerSubtitle: { type: String, default: "" },
  mediaType: { type: String, enum: ["image", "video"], default: "image" },
  images: [{ type: String }],
  video: { type: String, default: "" },
  videoThumbnail: { type: String, default: "" },
  features: [{ type: String }],
  whyChooseUs: [
    {
      title: { type: String, default: "" },
      desc: { type: String, default: "" }
    }
  ],
  techStack: [{ type: String }],
  pricingPlans: [PricingPlanSchema],
  amenities: [AmenitySchema],
  adMediaHighlights: [AdMediaHighlightSchema],
  eventHighlights: [EventHighlightSchema],
  order: { type: Number, default: 0 }
});

export default mongoose.models.ServiceItem || mongoose.model<IServiceItem>("ServiceItem", ServiceItemSchema);
