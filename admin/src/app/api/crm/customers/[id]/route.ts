import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import { CrmCustomerModel } from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { id } = await params;
    const decodedId = decodeURIComponent(id).trim();
    const customer = await CrmCustomerModel.findOne({
      $or: [{ _id: decodedId }, { customer_code: decodedId }],
    }).lean();

    if (!customer) {
      return NextResponse.json({ success: false, message: "Customer not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: customer });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch customer" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { id } = await params;
    const decodedId = decodeURIComponent(id).trim();
    const body = await req.json();

    const existing = await CrmCustomerModel.findOne({
      $or: [{ _id: decodedId }, { customer_code: decodedId }],
    }).lean() as any;

    if (!existing) {
      return NextResponse.json({ success: false, message: "Customer not found" }, { status: 404 });
    }

    const stageHistory = [...(body.stage_history || existing.stage_history || [])];
    let unmaturedOrigin = body.unmatured_origin ?? existing.unmatured_origin;

    if (body.funnel_stage && existing.funnel_stage !== body.funnel_stage) {
      if (body.funnel_stage === "UM" && (existing.funnel_stage === "C1" || existing.funnel_stage === "C2")) {
        unmaturedOrigin = existing.funnel_stage;
      }
      stageHistory.unshift({
        id: `sh-${Date.now()}`,
        from_stage: existing.funnel_stage,
        to_stage: body.funnel_stage,
        changed_at: new Date().toISOString(),
        changed_by: body.updated_by || body.assigned_salesman_name || "Super Admin",
        note: body.stage_note || `Moved ${existing.funnel_stage} → ${body.funnel_stage}`,
      });
    }

    const dealValue = body.deal_value !== undefined ? Number(body.deal_value) : Number(existing.deal_value || 0);
    const paidAmount = body.paid_amount !== undefined ? Number(body.paid_amount) : Number(existing.paid_amount || 0);
    const dueAmount = Math.max(0, dealValue - paidAmount);
    const stage = body.funnel_stage || existing.funnel_stage || "Prospect";
    const paymentStatus =
      (body.recurring_amc_monthly || existing.recurring_amc_monthly || 0) > 0 && dueAmount === 0 && stage === "C3"
        ? "Recurring"
        : dealValue > 0 && dueAmount === 0
        ? "Paid"
        : paidAmount > 0
        ? "Partial"
        : "Unpaid";

    const updateData: Record<string, any> = {
      ...body,
      unmatured_origin: unmaturedOrigin,
      stage_history: stageHistory,
      deal_value: dealValue,
      paid_amount: paidAmount,
      due_amount: dueAmount,
      payment_status: paymentStatus,
      record_version: (existing.record_version || 1) + 1,
      updated_at: new Date().toISOString(),
    };
    delete updateData._id;
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.created_by;
    delete updateData.stage_note;
    delete updateData.__v;

    const updated = await CrmCustomerModel.findOneAndUpdate(
      { $or: [{ _id: decodedId }, { customer_code: decodedId }] },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Customer profile updated",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { id } = await params;
    const decodedId = decodeURIComponent(id).trim();
    await CrmCustomerModel.findOneAndDelete({
      $or: [{ _id: decodedId }, { customer_code: decodedId }],
    });

    return NextResponse.json({ success: true, message: "Customer deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete customer" }, { status: 500 });
  }
}
