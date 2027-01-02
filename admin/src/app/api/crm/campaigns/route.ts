import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmCampaignModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const store = getCrmStore();
    let campaigns: any[] = [];
    const db = await connectDB();
    if (db) {
      try {
        campaigns = await CrmCampaignModel.find({}).sort({ created_at: -1 }).lean();
      } catch {}
    }
    if (campaigns.length === 0) campaigns = store.campaigns || [];
    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    if (!body.name?.trim()) {
      return NextResponse.json({ success: false, message: "Campaign name required" }, { status: 400 });
    }
    const store = getCrmStore();
    const newCampaign = {
      ...body,
      _id: `cmp-${Date.now()}`,
      status: body.status || "Active",
      reached_count: Number(body.reached_count || 0),
      converted_count: Number(body.converted_count || 0),
      budget: Number(body.budget || 0),
      created_at: new Date().toISOString(),
    };
    const db = await connectDB();
    if (db) {
      try {
        await CrmCampaignModel.create(newCampaign);
      } catch {}
    }
    store.campaigns.unshift(newCampaign);
    saveCrmStore(store);
    return NextResponse.json({ success: true, data: newCampaign, message: "Campaign launched" });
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
        await CrmCampaignModel.findOneAndUpdate({ _id: id }, { $set: updateData });
      } catch {}
    }
    const idx = store.campaigns.findIndex((c) => String(c._id) === id);
    if (idx !== -1) {
      store.campaigns[idx] = { ...store.campaigns[idx], ...updateData };
      saveCrmStore(store);
    }
    return NextResponse.json({ success: true, data: store.campaigns[idx], message: "Campaign updated" });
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
        await CrmCampaignModel.findOneAndDelete({ _id: id });
      } catch {}
    }
    store.campaigns = store.campaigns.filter((c) => String(c._id) !== id);
    saveCrmStore(store);
    return NextResponse.json({ success: true, message: "Campaign deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
