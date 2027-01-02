import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmProjectModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const store = getCrmStore();
    let projects: any[] = [];
    const db = await connectDB();
    if (db) {
      try {
        projects = await CrmProjectModel.find({}).sort({ created_at: -1 }).lean();
      } catch {}
    }
    if (projects.length === 0) projects = store.projects || [];
    return NextResponse.json({ success: true, data: projects });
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
    if (!id) {
      return NextResponse.json({ success: false, message: "Project ID required" }, { status: 400 });
    }
    const store = getCrmStore();
    const updateData = { ...body, updated_at: new Date().toISOString() };
    delete updateData._id;

    const db = await connectDB();
    if (db) {
      try {
        await CrmProjectModel.findOneAndUpdate({ _id: id }, { $set: updateData });
      } catch {}
    }

    const idx = store.projects.findIndex((p) => String(p._id) === id);
    if (idx !== -1) {
      store.projects[idx] = { ...store.projects[idx], ...updateData };
      saveCrmStore(store);
    }
    return NextResponse.json({
      success: true,
      data: idx !== -1 ? store.projects[idx] : updateData,
      message: "Project delivery stage updated",
    });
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
        await CrmProjectModel.findOneAndDelete({ _id: id });
      } catch {}
    }
    store.projects = store.projects.filter((p) => String(p._id) !== id);
    saveCrmStore(store);
    return NextResponse.json({ success: true, message: "Project deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
