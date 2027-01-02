import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import FaqItem from "@/models/FaqItem";

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 120, 600);
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();
    const faqs = await FaqItem.find().sort({ order: 1 }).lean();
    return NextResponse.json({ success: true, data: faqs }, { headers });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch FAQs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const count = await FaqItem.countDocuments();
    const newFaq = {
      _id: "faq-" + Date.now(),
      question: body.question || "New Question",
      answer: body.answer || "Answer here...",
      category: body.category || "General",
      order: body.order ?? count + 1,
    };

    const created = await FaqItem.create(newFaq);
    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create FAQ" }, { status: 500 });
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

    const res = await FaqItem.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update FAQ" }, { status: 500 });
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

    await FaqItem.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete FAQ" }, { status: 500 });
  }
}
