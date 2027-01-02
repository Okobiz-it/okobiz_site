import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import { CrmMeetingModel } from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const meetings = await CrmMeetingModel.find({}).sort({ scheduled_date: 1 }).lean();
    return NextResponse.json({ success: true, data: meetings });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch meetings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    if (!body.title?.trim() || !body.customer_id) {
      return NextResponse.json({ success: false, message: "Customer and title required" }, { status: 400 });
    }

    const created = await CrmMeetingModel.create({
      ...body,
      _id: `mtg-${Date.now()}`,
      status: body.status || "Scheduled",
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({
      success: true,
      data: created.toObject ? created.toObject() : created,
      message: "Meeting scheduled",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to schedule meeting" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const id = String(body._id || body.id || "");
    if (!id) {
      return NextResponse.json({ success: false, message: "Meeting ID required" }, { status: 400 });
    }

    const updateData = { ...body };
    delete updateData._id;
    const updated = await CrmMeetingModel.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({ success: true, data: updated, message: "Meeting updated" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update meeting" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || "";
    if (!id) {
      return NextResponse.json({ success: false, message: "Meeting ID required" }, { status: 400 });
    }

    await CrmMeetingModel.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true, message: "Meeting deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete meeting" }, { status: 500 });
  }
}
