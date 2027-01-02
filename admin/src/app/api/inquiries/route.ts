import { requireAdmin } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rate-limit";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import Inquiry from "@/models/Inquiry";

export async function GET(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const limitParam = Number(searchParams.get("limit") || 0);
    const safeLimit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 500) : 0;

    const query = Inquiry.find().sort({ createdAt: -1 });
    if (safeLimit > 0) query.limit(safeLimit);
    const inqs = await query.lean();
    return NextResponse.json({ success: true, data: inqs });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch inquiries" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const rateLimitRes = checkRateLimit(req, {
      keyPrefix: "public-inquiries",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (rateLimitRes) return rateLimitRes;

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const service = String(body.service || "General Inquiry").trim().slice(0, 120);
    const message = String(body.message || "").trim().slice(0, 4000) || service;

    if (!name || (!email && !phone)) {
      return NextResponse.json(
        { success: false, message: "Name and at least an email or phone number are required." },
        { status: 400 }
      );
    }

    const created = await Inquiry.create({
      _id: "inq-" + Date.now(),
      name,
      email,
      phone,
      service,
      message,
      status: "new",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to submit inquiry" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const { _id, status } = body;
    if (!_id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    const res = await Inquiry.findByIdAndUpdate(_id, { status }, { returnDocument: "after" }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update inquiry" }, { status: 500 });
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

    await Inquiry.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete inquiry" }, { status: 500 });
  }
}
