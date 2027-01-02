import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import MediaAsset from "@/models/MediaAsset";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const media = await MediaAsset.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: media });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch media" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const newMedia = {
      _id: "med-" + Date.now(),
      name: body.name || "Media Asset",
      filename: body.filename || "file",
      path: body.url || body.path || "",
      type: (body.type || "image") as "image" | "pdf" | "video",
      size: Number(body.size) || 0,
      mimeType: body.mimeType || "",
      url: body.url || body.path || "",
      createdAt: new Date().toISOString(),
    };

    const created = await MediaAsset.create(newMedia);
    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create media asset" }, { status: 500 });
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

    await MediaAsset.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete media asset" }, { status: 500 });
  }
}
