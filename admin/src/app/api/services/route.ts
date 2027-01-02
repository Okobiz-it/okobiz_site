import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getDataStore, saveDatastore } from "@/lib/server/dataStore";
import { connectDB } from "@/lib/server/mongodb";
import ServiceItem from "@/models/ServiceItem";
import { createSlug } from "@/lib/utils/slug";
import { CANONICAL_SERVICES, CANONICAL_SERVICE_SLUGS } from "@/lib/seeds/canonicalServices";

// Helper to seed or sync the 6 canonical services
async function ensureCanonicalServicesInDbAndStore() {
  const store = getDataStore();
  if (!store.services) store.services = [];

  let storeChanged = false;
  for (const canonical of CANONICAL_SERVICES) {
    const existingIndex = store.services.findIndex(
      s => s.slug === canonical.slug || s._id === canonical._id
    );

    if (existingIndex === -1) {
      store.services.push({ ...canonical });
      storeChanged = true;
    } else {
      // Ensure amenities, isActive, etc. exist if missing
      const curr = store.services[existingIndex];
      let itemChanged = false;
      if (curr.isActive === undefined) {
        curr.isActive = true;
        itemChanged = true;
      }
      if ((!curr.amenities || curr.amenities.length === 0) && canonical.amenities) {
        curr.amenities = canonical.amenities;
        itemChanged = true;
      }
      if ((!curr.adMediaHighlights || curr.adMediaHighlights.length === 0) && canonical.adMediaHighlights) {
        curr.adMediaHighlights = canonical.adMediaHighlights;
        itemChanged = true;
      }
      if ((!curr.eventHighlights || curr.eventHighlights.length === 0) && canonical.eventHighlights) {
        curr.eventHighlights = canonical.eventHighlights;
        itemChanged = true;
      }
      if (itemChanged) storeChanged = true;
    }
  }

  // Remove legacy non-canonical services that don't match the 6 canonical slugs
  const initialLen = store.services.length;
  // Map old services if they match titles
  store.services = store.services.filter(s => {
    return CANONICAL_SERVICE_SLUGS.includes(s.slug) || CANONICAL_SERVICES.some(c => c._id === s._id);
  });
  if (store.services.length !== initialLen) {
    storeChanged = true;
  }

  if (storeChanged) {
    saveDatastore(store);
  }

  try {
    const db = await connectDB();
    if (db) {
      for (const canonical of CANONICAL_SERVICES) {
        const found = await ServiceItem.findOne({
          $or: [{ slug: canonical.slug }, { _id: canonical._id }]
        });
        if (!found) {
          await ServiceItem.create({ ...canonical }).catch(() => {});
        } else {
          // If found, ensure isActive and amenities are populated if missing
          const updates: any = {};
          if (found.isActive === undefined) updates.isActive = true;
          if ((!found.amenities || found.amenities.length === 0) && canonical.amenities) {
            updates.amenities = canonical.amenities;
          }
          if ((!found.adMediaHighlights || found.adMediaHighlights.length === 0) && canonical.adMediaHighlights) {
            updates.adMediaHighlights = canonical.adMediaHighlights;
          }
          if ((!found.eventHighlights || found.eventHighlights.length === 0) && canonical.eventHighlights) {
            updates.eventHighlights = canonical.eventHighlights;
          }
          if (Object.keys(updates).length > 0) {
            await ServiceItem.findByIdAndUpdate(found._id, updates).catch(() => {});
          }
        }
      }
      // Remove legacy non-canonical documents from DB
      await ServiceItem.deleteMany({
        slug: { $nin: CANONICAL_SERVICE_SLUGS },
        _id: { $nin: CANONICAL_SERVICES.map(c => c._id) }
      }).catch(() => {});
    }
  } catch (err: any) {
    console.warn("MongoDB sync warning for canonical services:", err.message);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const id = searchParams.get("id");
  const all = searchParams.get("all") === "true"; // admin requests pass all=true

  await ensureCanonicalServicesInDbAndStore();

  const PUBLIC_CACHE = getPublicCmsCacheHeaders(req, 60, 300);

  try {
    const db = await connectDB();
    if (db) {
      // If querying single service
      if (slug) {
        const found = await ServiceItem.findOne({ slug }).lean();
        if (found) return NextResponse.json({ success: true, data: found }, { headers: PUBLIC_CACHE });
      }
      if (id) {
        const found = await ServiceItem.findById(id).lean();
        if (found) return NextResponse.json({ success: true, data: found }, { headers: PUBLIC_CACHE });
      }

      const query = all ? {} : { isActive: { $ne: false } };
      const services = await ServiceItem.find(query).sort({ order: 1, _id: 1 }).lean();

      if (services.length > 0) {
        return NextResponse.json({ success: true, data: services }, { headers: PUBLIC_CACHE });
      }
    }
  } catch (err: any) {
    console.warn("MongoDB GET services error:", err.message);
  }

  const store = getDataStore();
  const list = store.services || [];

  if (slug) {
    const item = list.find(s => s.slug === slug);
    return NextResponse.json({ success: Boolean(item), data: item || null }, { headers: PUBLIC_CACHE });
  }
  if (id) {
    const item = list.find(s => s._id === id);
    return NextResponse.json({ success: Boolean(item), data: item || null }, { headers: PUBLIC_CACHE });
  }

  const filtered = all ? list : list.filter(s => s.isActive !== false);
  return NextResponse.json({ success: true, data: filtered }, { headers: PUBLIC_CACHE });
}

export async function POST(req: Request) {
  
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;// Creating arbitrary new services is disabled as per system requirements
  return NextResponse.json(
    {
      success: false,
      message: "Creating new services has been disabled. The platform has 6 standardized core services that can be edited or toggled on/off."
    },
    { status: 403 }
  );
}

export async function PUT(req: Request) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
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
          : (p.featuresText ? p.featuresText.split("\n").map((f: string) => f.trim()).filter(Boolean) : []),
        isPopular: Boolean(p.isPopular)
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
          : (a.featuresText ? a.featuresText.split("\n").map((f: string) => f.trim()).filter(Boolean) : []),
        pricingPlans: Array.isArray(a.pricingPlans)
          ? a.pricingPlans.map((p: any) => ({
              name: p.name || "Standard Plan",
              price: Number(p.price) || 0,
              discountPrice: Number(p.discountPrice) || 0,
              period: p.period || "One-Time Setup",
              badge: p.badge || "",
              description: p.description || "",
              features: Array.isArray(p.features) ? p.features : [],
              isPopular: Boolean(p.isPopular)
            }))
          : [],
        techStack: Array.isArray(a.techStack) ? a.techStack : []
      }));
    }

    if (typeof updates.isActive === "boolean") {
      updates.isActive = updates.isActive;
    }

    const store = getDataStore();
    if (!store.services) store.services = [];
    const idx = store.services.findIndex(s => s._id === _id);
    if (idx !== -1) {
      store.services[idx] = { ...store.services[idx], ...updates };
      saveDatastore(store);
    }

    let updatedDoc = { _id, ...updates };
    const db = await connectDB();
    if (db) {
      try {
        const res = await ServiceItem.findByIdAndUpdate(_id, updates, { new: true, upsert: true });
        if (res) updatedDoc = res.toObject ? res.toObject() : res;
      } catch (dbErr: any) {
        console.error("MongoDB ServiceItem update error:", dbErr.message);
      }
    }

    return NextResponse.json({ success: true, data: updatedDoc });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    // Canonical services should not be permanently deleted, toggle off instead
    const store = getDataStore();
    const service = (store.services || []).find(s => s._id === id);
    if (service && CANONICAL_SERVICES.some(c => c.slug === service.slug)) {
      service.isActive = false;
      saveDatastore(store);

      const db = await connectDB();
      if (db) {
        await ServiceItem.findByIdAndUpdate(id, { isActive: false }).catch(() => {});
      }
      return NextResponse.json({
        success: true,
        message: "Canonical service deactivated and hidden from client site."
      });
    }

    store.services = (store.services || []).filter(s => s._id !== id);
    saveDatastore(store);

    const db = await connectDB();
    if (db) {
      await ServiceItem.findByIdAndDelete(id).catch(() => {});
    }

    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
