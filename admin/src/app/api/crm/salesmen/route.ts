import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import { CrmCustomerModel, CrmSalesmanModel } from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const salesmen = await CrmSalesmanModel.find({}).lean();
    return NextResponse.json({ success: true, data: salesmen });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch salesmen" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Salesman name required" }, { status: 400 });
    }

    const count = await CrmSalesmanModel.countDocuments();
    const created = await CrmSalesmanModel.create({
      ...body,
      _id: `sm-${Date.now()}`,
      employee_code: `SLM-${String(count + 1).padStart(3, "0")}`,
      status: body.status || "Active",
      updated_at: new Date().toISOString(),
    });
    return NextResponse.json({
      success: true,
      data: created.toObject ? created.toObject() : created,
      message: "Salesman added",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to add salesman" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Salesman ID required" }, { status: 400 });
    }

    const updateData = { ...body, updated_at: new Date().toISOString() };
    delete updateData._id;

    const updated = await CrmSalesmanModel.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    if (updateData.name) {
      await CrmCustomerModel.updateMany(
        { assigned_salesman_id: id },
        { $set: { assigned_salesman_name: updateData.name } }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Salesman profile updated",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update salesman" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Salesman ID required" }, { status: 400 });
    }

    await CrmSalesmanModel.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true, message: "Salesman deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete salesman" }, { status: 500 });
  }
}
