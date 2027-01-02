import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import ProductItem from "@/models/ProductItem";
import { deleteFromCloudinary } from "@/lib/server/cloudinary";
import { createSlug } from "@/lib/utils/slug";

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 60, 300);
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const product = await ProductItem.findOne({
        $or: [{ _id: id }, { slug: id.toLowerCase() }],
      }).lean() as any;
      if (!product) {
        return NextResponse.json({ success: false, data: null }, { status: 404 });
      }
      if (!product.slug) product.slug = product._id;
      return NextResponse.json({ success: true, data: product }, { headers });
    }

    const products: any[] = await ProductItem.find().sort({ order: 1, createdAt: -1 }).lean();
    const mapped = products.map((p: any) => ({
      ...p,
      slug: p.slug || p._id,
    }));
    return NextResponse.json({ success: true, data: mapped }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    let rawSlug = createSlug(body.slug || "") || (body.title ? createSlug(body.title) : "") || `prod-${Date.now()}`;

    const existing = await ProductItem.findOne({
      $or: [{ slug: rawSlug.toLowerCase() }, { _id: rawSlug }],
    }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, message: `The slug "${rawSlug}" is already in use by another product. Please choose a unique slug.` },
        { status: 400 }
      );
    }

    const count = await ProductItem.countDocuments();
    const statusVal: "active" | "draft" = body.status === "draft" ? "draft" : "active";
    const mediaTypeVal: "image" | "video" = body.mediaType === "video" || body.video ? "video" : "image";

    const created = await ProductItem.create({
      _id: "prod-" + Date.now(),
      title: body.title || "New Product",
      slug: rawSlug,
      tagline: body.tagline || "",
      category: body.category || "SaaS & ERP",
      mediaType: mediaTypeVal,
      thumbnail: body.thumbnail || body.images?.[0] || "/assets/web-2-DujjTO8C.webp",
      images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
      video: body.video || "",
      videoThumbnail: body.videoThumbnail || "",
      description: body.description || "",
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
      pricingPlans: Array.isArray(body.pricingPlans)
        ? body.pricingPlans.map((plan: any) => ({
            name: plan.name || "Standard Plan",
            price: Number(plan.price) || 0,
            discountPrice: Number(plan.discountPrice) || 0,
            period: plan.period || "One-Time Setup",
            badge: plan.badge || "",
            description: plan.description || "",
            features: Array.isArray(plan.features)
              ? plan.features
              : typeof plan.features === "string"
              ? plan.features.split("\n").map((f: string) => f.trim()).filter(Boolean)
              : [],
            isPopular: Boolean(plan.isPopular),
          }))
        : [],
      reviews: Array.isArray(body.reviews)
        ? body.reviews.map((r: any) => ({
            name: r.name || "Verified Client",
            designation: r.designation || "",
            company: r.company || "",
            location: r.location || "",
            rating: Number(r.rating) || 5,
            comment: r.comment || "",
            tag: r.tag || "",
          }))
        : [],
      liveUrl: body.liveUrl || "",
      whatsappNumber: body.whatsappNumber || "+8801973590937",
      popularBadge: Boolean(body.popularBadge),
      featuredBadge: Boolean(body.featuredBadge),
      order: Number(body.order) || count + 1,
      status: statusVal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create product" }, { status: 500 });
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
    if (!_id) return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });

    if (updates.slug !== undefined) {
      const cleanSlug = createSlug(updates.slug);
      if (!cleanSlug) {
        return NextResponse.json({ success: false, message: "Product slug cannot be empty." }, { status: 400 });
      }
      const existing = await ProductItem.findOne({
        $or: [{ slug: cleanSlug }, { _id: cleanSlug }],
        _id: { $ne: _id },
      }).lean();
      if (existing) {
        return NextResponse.json(
          { success: false, message: `The slug "${cleanSlug}" is already in use by another product. Please choose a unique slug.` },
          { status: 400 }
        );
      }
      updates.slug = cleanSlug;
    }

    if (updates.features && typeof updates.features === "string") {
      updates.features = updates.features.split("\n").map((f: string) => f.trim()).filter(Boolean);
    }
    if (updates.techStack && typeof updates.techStack === "string") {
      updates.techStack = updates.techStack.split(",").map((t: string) => t.trim()).filter(Boolean);
    }
    if (updates.images && Array.isArray(updates.images)) {
      updates.images = updates.images.filter(Boolean);
    }
    if (updates.pricingPlans && Array.isArray(updates.pricingPlans)) {
      updates.pricingPlans = updates.pricingPlans.map((plan: any) => ({
        ...plan,
        price: Number(plan.price) || 0,
        discountPrice: Number(plan.discountPrice) || 0,
        features: Array.isArray(plan.features)
          ? plan.features
          : typeof plan.features === "string"
          ? plan.features.split("\n").map((f: string) => f.trim()).filter(Boolean)
          : [],
        isPopular: Boolean(plan.isPopular),
      }));
    }
    if (updates.reviews && Array.isArray(updates.reviews)) {
      updates.reviews = updates.reviews.map((r: any) => ({
        name: r.name || "Verified Client",
        designation: r.designation || "",
        company: r.company || "",
        location: r.location || "",
        rating: Number(r.rating) || 5,
        comment: r.comment || "",
        tag: r.tag || "",
      }));
    }

    updates.updatedAt = new Date().toISOString();
    const res = await ProductItem.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update product" }, { status: 500 });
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
    if (!id) return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });

    const dbDoc = await ProductItem.findById(id).lean() as any;
    if (dbDoc) {
      if (dbDoc.thumbnail) await deleteFromCloudinary(dbDoc.thumbnail);
      if (Array.isArray(dbDoc.images)) {
        for (const img of dbDoc.images) {
          if (img && img !== dbDoc.thumbnail) await deleteFromCloudinary(img);
        }
      }
      if (dbDoc.video && !dbDoc.video.includes("youtube.com") && !dbDoc.video.includes("youtu.be")) {
        await deleteFromCloudinary(dbDoc.video);
      }
      if (dbDoc.videoThumbnail) await deleteFromCloudinary(dbDoc.videoThumbnail);
      await ProductItem.findByIdAndDelete(id);
    }

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete product" }, { status: 500 });
  }
}
