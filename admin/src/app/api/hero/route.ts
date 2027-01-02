import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import HeroSlide from "@/models/HeroSlide";

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 60, 300);
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();
    const slides = await HeroSlide.find().sort({ order: 1 }).lean();
    return NextResponse.json({ success: true, data: slides }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch hero slides" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const count = await HeroSlide.countDocuments();
    const newSlide = {
      _id: "hero-" + Date.now(),
      title: body.title || "New Slide",
      img: body.img || "/assets/Untitled-10-C-7O9vGO.webp",
      order: body.order ?? count + 1,
      isActive: body.isActive !== undefined ? body.isActive : true,
      buttonText: body.buttonText || "More Information",
      buttonLink: body.buttonLink || "/contact-us",
    };

    const created = await HeroSlide.create(newSlide);
    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create hero slide" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const { _id, ...updates } = body;
    if (!_id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    const res = await HeroSlide.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update hero slide" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    await HeroSlide.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete hero slide" }, { status: 500 });
  }
}
