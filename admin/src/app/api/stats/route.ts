import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import ClientPartner from "@/models/ClientPartner";
import ThemeItem from "@/models/ThemeItem";
import BlogItem from "@/models/BlogItem";
import MediaAsset from "@/models/MediaAsset";
import Inquiry from "@/models/Inquiry";
import ProductItem from "@/models/ProductItem";
import HeroSlide from "@/models/HeroSlide";
import ServiceItem from "@/models/ServiceItem";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const [clients, themes, products, blogs, media, inquiries, newInquiries, heroSlides, services] =
      await Promise.all([
        ClientPartner.countDocuments(),
        ThemeItem.countDocuments(),
        ProductItem.countDocuments(),
        BlogItem.countDocuments(),
        MediaAsset.countDocuments(),
        Inquiry.countDocuments(),
        Inquiry.countDocuments({ status: "new" }),
        HeroSlide.countDocuments(),
        ServiceItem.countDocuments(),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        clients,
        themes,
        products,
        blogs,
        media,
        inquiries,
        newInquiries,
        heroSlides,
        services,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to load stats" }, { status: 500 });
  }
}
