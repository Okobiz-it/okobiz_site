import mongoose, { Schema } from "mongoose";

export interface IThemeItem {
  _id: string;
  websiteTitle: string;
  slug?: string;
  category: string;
  clientName?: string;
  mediaType?: "image" | "video";
  price: number;
  discountPrice: number;
  websiteLink: string;
  photo?: string;
  images?: string[];
  video?: string;
  videoThumbnail?: string;
  popularBadge: boolean;
  featuredBadge: boolean;
  description: string;
  challenge?: string;
  solution?: string;
  features: string[];
  techStack?: string[];
  createdAt: Date;
}

const ThemeItemSchema = new Schema<IThemeItem>({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  websiteTitle: { type: String, required: true },
  slug: { type: String, default: "" },
  category: { type: String, default: "Business" },
  clientName: { type: String, default: "" },
  mediaType: { type: String, enum: ["image", "video"], default: "image" },
  price: { type: Number, default: 0 },
  discountPrice: { type: Number, default: 0 },
  websiteLink: { type: String, default: "" },
  photo: { type: String, default: "" },
  images: [{ type: String }],
  video: { type: String, default: "" },
  videoThumbnail: { type: String, default: "" },
  popularBadge: { type: Boolean, default: false },
  featuredBadge: { type: Boolean, default: false },
  description: { type: String, default: "" },
  challenge: { type: String, default: "" },
  solution: { type: String, default: "" },
  features: [{ type: String }],
  techStack: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

ThemeItemSchema.index({ slug: 1 });
ThemeItemSchema.index({ category: 1, createdAt: -1 });

export default mongoose.models.ThemeItem || mongoose.model<IThemeItem>("ThemeItem", ThemeItemSchema);
