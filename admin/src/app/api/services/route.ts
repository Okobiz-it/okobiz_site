import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import ServiceItem from "@/models/ServiceItem";
import { CANONICAL_SERVICES } from "@/lib/seeds/canonicalServices";

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 60, 300);
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const id = searchParams.get("id");
    const all = searchParams.get("all") === "true";

    if (slug) {
      const found = await ServiceItem.findOne({ slug }).lean();
      if (!found) {
        return NextResponse.json({ success: false, data: null }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: found }, { headers });
    }
    if (id) {
      const found = await ServiceItem.findById(id).lean();
      if (!found) {
        return NextResponse.json({ success: false, data: null }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: found }, { headers });
    }

    const query = all ? {} : { isActive: { $ne: false } };
    const services = await ServiceItem.find(query).sort({ order: 1, _id: 1 }).lean();
    return NextResponse.json({ success: true, data: services }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch services" }, { status: 500 });
  }
}

export async function POST() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json(
    {
      success: false,
      message: "Creating new services has been disabled. The platform has 6 standardized core services that can be edited or toggled on/off.",
    },
    { status: 403 }
  );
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

    if (updates.features && typeof updates.features === "string") {
      updates.features = updates.features.split("\n").map((f: string) => f.trim()).filter(Boolean);
    }
    if (updates.techStack && typeof updates.techStack === "string") {
      updates.techStack = updates.techStack.split(",").map((t: string) => t.trim()).filter(Boolean);
    }
    delete updates.priceRange;

    if (updates.pricingPlans && Array.isArray(updates.pricingPlans)) {
      updates.pricingPlans = updates.pricingPlans.map((p: any) => ({
        name: p.name || "Standard Plan",
        price: Number(p.price) || 0,
        discountPrice: Number(p.discountPrice) || 0,
        period: p.period || "One-Time Setup",
        badge: p.badge || "",
        description: p.description || "",
        features: Array.isArray(p.features)
          ? p.features
          : p.featuresText
          ? p.featuresText.split("\n").map((f: string) => f.trim()).filter(Boolean)
          : [],
        isPopular: Boolean(p.isPopular),
      }));
    }

    if (updates.amenities && Array.isArray(updates.amenities)) {
      updates.amenities = updates.amenities.map((a: any) => ({
        id: a.id || a.title?.toLowerCase().replace(/[^a-z0-9]/g, "-") || "amenity",
        title: a.title || "Custom Amenity",
        tagline: a.tagline || "",
        description: a.description || "",
        image: a.image || "",
        features: Array.isArray(a.features)
          ? a.features
          : a.featuresText
          ? a.featuresText.split("\n").map((f: string) => f.trim()).filter(Boolean)
          : [],
        pricingPlans: Array.isArray(a.pricingPlans)
          ? a.pricingPlans.map((p: any) => ({
              name: p.name || "Standard Plan",
              price: Number(p.price) || 0,
              discountPrice: Number(p.discountPrice) || 0,
              period: p.period || "One-Time Setup",
              badge: p.badge || "",
              description: p.description || "",
              features: Array.isArray(p.features) ? p.features : [],
              isPopular: Boolean(p.isPopular),
            }))
          : [],
        techStack: Array.isArray(a.techStack) ? a.techStack : [],
      }));
    }

    const res = await ServiceItem.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update service" }, { status: 500 });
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

    const service = await ServiceItem.findById(id).lean() as any;
    if (service && CANONICAL_SERVICES.some((c) => c.slug === service.slug)) {
      await ServiceItem.findByIdAndUpdate(id, { isActive: false });
      return NextResponse.json({
        success: true,
        message: "Canonical service deactivated and hidden from client site.",
      });
    }

    await ServiceItem.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete service" }, { status: 500 });
  }
}
