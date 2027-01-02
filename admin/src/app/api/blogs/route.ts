import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import BlogItem from "@/models/BlogItem";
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
      const found = await BlogItem.findOne({
        $or: [{ _id: target }, { slug: target.toLowerCase() }],
      }).lean();
      if (!found) {
        return NextResponse.json({ success: false, message: "Blog not found" }, { status: 404 });
      }
      const obj: any = found;
      return NextResponse.json(
        { success: true, data: { ...obj, slug: obj.slug || createSlug(obj.title) } },
        { headers }
      );
    }

    const blogs = await BlogItem.find().sort({ createdAt: -1 }).lean();
    const mapped = blogs.map((b: any) => ({
      ...b,
      slug: b.slug || createSlug(b.title),
    }));
    return NextResponse.json({ success: true, data: mapped }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch blogs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const title = body.title || "Untitled Blog Post";
    const newBlog = {
      _id: "blg-" + Date.now(),
      title,
      slug: createSlug(body.slug || title),
      content: body.content || "",
      category: body.category || "Technology",
      author: body.author || "okobiz Editorial",
      photo: body.photo || "/assets/website-app-DOXr3sR7.webp",
      createdAt: new Date().toISOString(),
      commentsCount: 0,
      isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : true,
    };

    const created = await BlogItem.create(newBlog);
    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create blog" }, { status: 500 });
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

    if (updates.title || updates.slug) {
      updates.slug = createSlug(updates.slug || updates.title || "blog");
    }

    const res = await BlogItem.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update blog" }, { status: 500 });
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

    await BlogItem.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete blog" }, { status: 500 });
  }
}
