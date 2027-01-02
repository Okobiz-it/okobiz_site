import { requireAdmin } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rate-limit";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getDataStore, saveDatastore } from "@/lib/server/dataStore";
import { connectDB } from "@/lib/server/mongodb";
import Inquiry from "@/models/Inquiry";

export async function GET(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(req.url);
    const limitParam = Number(searchParams.get("limit") || 0);
    const safeLimit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 500) : 0;

    const db = await connectDB();
    if (db) {
      const query = Inquiry.find().sort({ createdAt: -1 });
      if (safeLimit > 0) query.limit(safeLimit);
      const inqs = await query.lean();
      return NextResponse.json({ success: true, data: inqs });
    }
  } catch (err: any) {
    console.warn("MongoDB GET inquiries error:", err.message);
  }
  const store = getDataStore();
  const list = store.inquiries || [];
  const { searchParams } = new URL(req.url);
  const limitParam = Number(searchParams.get("limit") || 0);
  const safeLimit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 500) : 0;
  return NextResponse.json({ success: true, data: safeLimit > 0 ? list.slice(0, safeLimit) : list });
}

export async function POST(req: Request) {
  try {
    const rateLimitRes = checkRateLimit(req, {
      keyPrefix: "public-inquiries",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (rateLimitRes) return rateLimitRes;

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

    const store = getDataStore();
    const newInq = {
      _id: "inq-" + Date.now(),
      name,
      email,
      phone,
      service,
      message,
      status: "new" as const,
      createdAt: new Date().toISOString()
    };

    if (!store.inquiries) store.inquiries = [];
    store.inquiries.unshift(newInq);
    saveDatastore(store);

    let finalDoc = newInq;
    const db = await connectDB();
    if (db) {
      try {
        const created = await Inquiry.create(newInq);
        if (created) finalDoc = created.toObject ? created.toObject() : created;
      } catch (dbErr: any) {
        console.error("MongoDB Inquiry create error:", dbErr.message);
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
    const { _id, status } = body;
    if (!_id) return NextResponse.json({ success: false, message: "ID required" }, { status: 400 });

    const store = getDataStore();
    const idx = store.inquiries.findIndex(i => i._id === _id);
    if (idx !== -1) {
      store.inquiries[idx].status = status;
      saveDatastore(store);
    }

    let updatedDoc = { _id, status };
    const db = await connectDB();
    if (db) {
      try {
        const res = await Inquiry.findByIdAndUpdate(_id, { status }, { new: true });
        if (res) updatedDoc = res.toObject ? res.toObject() : res;
      } catch (dbErr: any) {
        console.error("MongoDB Inquiry update error:", dbErr.message);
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
    store.inquiries = store.inquiries.filter(i => i._id !== id);
    saveDatastore(store);

    const db = await connectDB();
    if (db) {
      try {
        await Inquiry.findByIdAndDelete(id);
      } catch (dbErr: any) {
        console.error("MongoDB Inquiry delete error:", dbErr.message);
      }
    }

    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
