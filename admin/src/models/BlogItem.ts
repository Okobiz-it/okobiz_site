import mongoose, { Schema } from "mongoose";

export interface IBlogItem {
  _id: string;
  title: string;
  slug?: string;
  content: string;
  category: string;
  author: string;
  photo: string;
  createdAt: Date;
  commentsCount: number;
  isPublished: boolean;
}

const BlogItemSchema = new Schema<IBlogItem>({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  title: { type: String, required: true },
  slug: { type: String, default: "" },
  content: { type: String, required: true },
  category: { type: String, default: "General" },
  author: { type: String, default: "okobiz Team" },
  photo: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
  commentsCount: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true }
});

BlogItemSchema.index({ slug: 1 });
BlogItemSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.models.BlogItem || mongoose.model<IBlogItem>("BlogItem", BlogItemSchema);
