import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import ThemeItem from "@/models/ThemeItem";
import { deleteFromCloudinary } from "@/lib/server/cloudinary";
import { createSlug } from "@/lib/utils/slug";

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 60, 300);
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const slug = searchParams.get("slug");
  const target = id || slug;

  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    if (target) {
      const found = await ThemeItem.findOne({
        $or: [{ _id: target }, { slug: target.toLowerCase() }],
      }).lean();
      if (!found) {
        return NextResponse.json({ success: false, message: "Theme not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: found }, { headers });
    }

    const themes = await ThemeItem.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: themes }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch themes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const targetSlug = createSlug(body.slug || body.websiteTitle || "project") || `project-${Date.now()}`;
    const newTheme = {
      _id: "thm-" + Date.now(),
      websiteTitle: body.websiteTitle || "New Project",
      slug: targetSlug,
      category: body.category || "Web Applications",
      clientName: body.clientName || "",
      mediaType: body.mediaType || (body.video ? "video" : "image"),
      price: Number(body.price) || 0,
      discountPrice: Number(body.discountPrice) || 0,
      websiteLink: body.websiteLink || "",
      photo: body.photo || (Array.isArray(body.images) && body.images[0]) || "/assets/bdhajj-D468QQtK.png",
      images: Array.isArray(body.images) ? body.images : body.photo ? [body.photo] : [],
      video: body.video || "",
      videoThumbnail: body.videoThumbnail || "",
      popularBadge: Boolean(body.popularBadge),
      featuredBadge: Boolean(body.featuredBadge),
      description: body.description || "",
      challenge: body.challenge || "",
      solution: body.solution || "",
      features: Array.isArray(body.features)
        ? body.features
        : body.features
        ? body.features.split("\n").map((f: string) => f.trim()).filter(Boolean)
        : [],
      techStack: Array.isArray(body.techStack)
        ? body.techStack
        : body.techStack
        ? body.techStack.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [],
      createdAt: new Date().toISOString(),
    };

    const created = await ThemeItem.create(newTheme);
    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create theme" }, { status: 500 });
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

    if (updates.slug || updates.websiteTitle) {
      updates.slug = createSlug(updates.slug || updates.websiteTitle);
    }
    if (updates.features && typeof updates.features === "string") {
      updates.features = updates.features.split("\n").map((f: string) => f.trim()).filter(Boolean);
    }
    if (updates.techStack && typeof updates.techStack === "string") {
      updates.techStack = updates.techStack.split(",").map((t: string) => t.trim()).filter(Boolean);
    }
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.discountPrice !== undefined) updates.discountPrice = Number(updates.discountPrice);

    if (updates.images && Array.isArray(updates.images)) {
      if (!updates.photo && updates.images.length > 0) {
        updates.photo = updates.images[0];
      }
    } else if (updates.photo && !updates.images) {
      updates.images = [updates.photo];
    }

    const res = await ThemeItem.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update theme" }, { status: 500 });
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

    const dbDoc = await ThemeItem.findById(id);
    if (dbDoc) {
      if (dbDoc.photo) await deleteFromCloudinary(dbDoc.photo);
      if (dbDoc.video) await deleteFromCloudinary(dbDoc.video);
      if (dbDoc.videoThumbnail) await deleteFromCloudinary(dbDoc.videoThumbnail);
      await ThemeItem.findByIdAndDelete(id);
    }

    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete theme" }, { status: 500 });
  }
}
