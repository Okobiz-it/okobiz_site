import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmMeetingModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const store = getCrmStore();
    let meetings: any[] = [];
    const db = await connectDB();
    if (db) {
      try {
        meetings = await CrmMeetingModel.find({}).sort({ scheduled_date: 1 }).lean();
      } catch {}
    }
    if (meetings.length === 0) meetings = store.meetings || [];
    return NextResponse.json({ success: true, data: meetings });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    if (!body.title?.trim() || !body.customer_id) {
      return NextResponse.json({ success: false, message: "Customer and title required" }, { status: 400 });
    }
    const store = getCrmStore();
    const newMeeting = {
      ...body,
      _id: `mtg-${Date.now()}`,
      status: body.status || "Scheduled",
      created_at: new Date().toISOString(),
    };
    const db = await connectDB();
    if (db) {
      try {
        await CrmMeetingModel.create(newMeeting);
      } catch {}
    }
    store.meetings.unshift(newMeeting);
    saveCrmStore(store);
    return NextResponse.json({ success: true, data: newMeeting, message: "Meeting scheduled" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const id = String(body._id || body.id || "");
    const store = getCrmStore();
    const updateData = { ...body };
    delete updateData._id;
    const db = await connectDB();
    if (db && id) {
      try {
        await CrmMeetingModel.findOneAndUpdate({ _id: id }, { $set: updateData });
      } catch {}
    }
    const idx = store.meetings.findIndex((m) => String(m._id) === id);
    if (idx !== -1) {
      store.meetings[idx] = { ...store.meetings[idx], ...updateData };
      saveCrmStore(store);
    }
    return NextResponse.json({ success: true, data: store.meetings[idx], message: "Meeting updated" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    const store = getCrmStore();
    const db = await connectDB();
    if (db && id) {
      try {
        await CrmMeetingModel.findOneAndDelete({ _id: id });
      } catch {}
    }
    store.meetings = store.meetings.filter((m) => String(m._id) !== id);
    saveCrmStore(store);
    return NextResponse.json({ success: true, message: "Meeting deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
