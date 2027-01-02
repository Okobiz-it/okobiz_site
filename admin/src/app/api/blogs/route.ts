import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getDataStore, saveDatastore } from "@/lib/server/dataStore";
import { connectDB } from "@/lib/server/mongodb";
import BlogItem from "@/models/BlogItem";
import { createSlug } from "@/lib/utils/slug";

export async function GET(req: Request) {
  const PUBLIC_CACHE = getPublicCmsCacheHeaders(req, 60, 300);
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const slug = searchParams.get("slug");
  const target = id || slug;

  try {
    const db = await connectDB();
    if (db) {
      if (target) {
        const found = await BlogItem.findOne({
          $or: [{ _id: target }, { slug: target.toLowerCase() }]
        }).lean();
        if (found) {
          const obj: any = found;
          return NextResponse.json(
            { success: true, data: { ...obj, slug: obj.slug || createSlug(obj.title) } },
            { headers: PUBLIC_CACHE }
          );
        }
      } else {
        const blogs = await BlogItem.find().sort({ createdAt: -1 }).lean();
        const mapped = blogs.map((b: any) => ({
          ...b,
          slug: b.slug || createSlug(b.title)
        }));
        return NextResponse.json({ success: true, data: mapped }, { headers: PUBLIC_CACHE });
      }
    }
  } catch (err: any) {
    console.warn("MongoDB GET blogs error:", err.message);
  }

  const store = getDataStore();
  if (target) {
    const found = (store.blogs || []).find(
      (b: any) => b._id === target || (b.slug && b.slug.toLowerCase() === target.toLowerCase())
    );
    if (found) {
      return NextResponse.json(
        { success: true, data: { ...found, slug: found.slug || createSlug(found.title) } },
        { headers: PUBLIC_CACHE }
      );
    }
    return NextResponse.json({ success: false, message: "Blog not found" }, { status: 404 });
  }

  const blogs = (store.blogs || []).map((b: any) => ({
    ...b,
    slug: b.slug || createSlug(b.title)
  }));
  return NextResponse.json({ success: true, data: blogs }, { headers: PUBLIC_CACHE });
}

export async function POST(req: Request) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const store = getDataStore();
    const title = body.title || "Untitled Blog Post";
    const generatedSlug = createSlug(body.slug || title);

    const newBlog = {
      _id: "blg-" + Date.now(),
      title,
      slug: generatedSlug,
      content: body.content || "",
      category: body.category || "Technology",
      author: body.author || "okobiz Editorial",
      photo: body.photo || "/assets/website-app-DOXr3sR7.webp",
      createdAt: new Date().toISOString(),
      commentsCount: 0,
      isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : true
    };

    if (!store.blogs) store.blogs = [];
    store.blogs.unshift(newBlog);
    saveDatastore(store);

    let finalDoc = newBlog;
    const db = await connectDB();
    if (db) {
      try {
        const created = await BlogItem.create(newBlog);
        if (created) finalDoc = created.toObject ? created.toObject() : created;
      } catch (dbErr: any) {
        console.error("MongoDB BlogItem create error:", dbErr.message);
      }
    }

    return NextResponse.json({ success: true, data: finalDoc });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const { _id, ...updates } = body;
    if (!_id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    const store = getDataStore();
    const idx = store.blogs.findIndex(b => b._id === _id);
    const current = idx !== -1 ? store.blogs[idx] : null;

    if (updates.title || updates.slug) {
      updates.slug = createSlug(updates.slug || updates.title || current?.title || "blog");
    }

    if (idx !== -1) {
      store.blogs[idx] = { ...store.blogs[idx], ...updates };
      saveDatastore(store);
    }

    let updatedDoc = { _id, ...updates };
    const db = await connectDB();
    if (db) {
      try {
        const res = await BlogItem.findByIdAndUpdate(_id, updates, { new: true, upsert: true });
        if (res) updatedDoc = res.toObject ? res.toObject() : res;
      } catch (dbErr: any) {
        console.error("MongoDB BlogItem update error:", dbErr.message);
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

    const store = getDataStore();
    store.blogs = store.blogs.filter(b => b._id !== id);
    saveDatastore(store);

    const db = await connectDB();
    if (db) {
      try {
        await BlogItem.findByIdAndDelete(id);
      } catch (dbErr: any) {
        console.error("MongoDB BlogItem delete error:", dbErr.message);
      }
    }

    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
