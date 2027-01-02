import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import { CrmCampaignModel } from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const campaigns = await CrmCampaignModel.find({}).sort({ created_at: -1 }).lean();
    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch campaigns" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    if (!body.name?.trim()) {
      return NextResponse.json({ success: false, message: "Campaign name required" }, { status: 400 });
    }

    const newCampaign = {
      ...body,
      _id: `cmp-${Date.now()}`,
      status: body.status || "Active",
      reached_count: Number(body.reached_count || 0),
      converted_count: Number(body.converted_count || 0),
      budget: Number(body.budget || 0),
      created_at: new Date().toISOString(),
    };
    const created = await CrmCampaignModel.create(newCampaign);
    return NextResponse.json({
      success: true,
      data: created.toObject ? created.toObject() : created,
      message: "Campaign launched",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to create campaign" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Campaign ID required" }, { status: 400 });
    }

    const updateData = { ...body };
    delete updateData._id;
    const updated = await CrmCampaignModel.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({ success: true, data: updated, message: "Campaign updated" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update campaign" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Campaign ID required" }, { status: 400 });
    }

    await CrmCampaignModel.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true, message: "Campaign deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete campaign" }, { status: 500 });
  }
}
