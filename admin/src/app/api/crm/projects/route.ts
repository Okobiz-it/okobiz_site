import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import { CrmProjectModel } from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const projects = await CrmProjectModel.find({}).sort({ created_at: -1 }).lean();
    return NextResponse.json({ success: true, data: projects });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch projects" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Project ID required" }, { status: 400 });
    }

    const updateData = { ...body, updated_at: new Date().toISOString() };
    delete updateData._id;

    const updated = await CrmProjectModel.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Project delivery stage updated",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update project" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Project ID required" }, { status: 400 });
    }

    await CrmProjectModel.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true, message: "Project deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete project" }, { status: 500 });
  }
}
