import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { getDataStore } from "@/lib/server/dataStore";
import Quotation from "@/models/Quotation";

export const dynamic = "force-dynamic";

function projectPublicQuotation(q: any) {
  if (!q) return null;
  return {
    _id: q._id,
    ref_no: q.ref_no,
    doc_type: q.doc_type || "QUOTATION",
    quote_date: q.quote_date,
    client_name: q.client_name,
    organization_name: q.organization_name || "",
    subject: q.subject,
    plan_name: q.plan_name,
    billing_cycle: q.billing_cycle,
    software_columns: q.software_columns || [],
    software_rows: q.software_rows || [],
    software_amount: q.software_amount || 0,
    license_fee_title: q.license_fee_title || "",
    license_fee_amount: q.license_fee_amount || 0,
    subscription_amount: q.subscription_amount || 0,
    recurring_note: q.recurring_note || "",
    has_hardware: Boolean(q.has_hardware),
    hardware_columns: q.hardware_columns || [],
    hardware_rows: q.hardware_rows || [],
    hardware_amount: q.hardware_amount || 0,
    bill_rows: q.bill_rows || [],
    sub_total: q.sub_total || 0,
    has_advance_payment: Boolean(q.has_advance_payment),
    advance_amount: q.advance_amount || 0,
    advance_label: q.advance_label || "",
    grand_total: q.grand_total || 0,
    in_words: q.in_words || "",
    project_breakdown: q.project_breakdown || "",
    terms_conditions: q.terms_conditions || "",
    deliverables: q.deliverables || "",
    company_signatory_name: q.company_signatory_name || "",
    company_signatory_title: q.company_signatory_title || "",
    company_phone: q.company_phone || "",
    company_email: q.company_email || "",
    status: q.status,
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || id.length > 100) {
      return NextResponse.json(
        { success: false, message: "Invalid quotation ID" },
        { status: 400 }
      );
    }

    const decodedId = decodeURIComponent(id).trim();
    let quotation: any = null;

    const db = await connectDB();
    if (db) {
      try {
        quotation = await Quotation.findOne({
          $or: [{ _id: decodedId }, { ref_no: decodedId }],
        }).lean();
      } catch (dbErr: any) {
        console.warn("MongoDB public GET quotation error:", dbErr.message);
      }
    }

    if (!quotation) {
      const store = getDataStore();
      const list = store.quotations || [];
      quotation = list.find(
        (q: any) =>
          String(q._id) === decodedId ||
          String(q.id) === decodedId ||
          q.ref_no === decodedId
      );
    }

    if (!quotation) {
      return NextResponse.json(
        { success: false, message: "Quotation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: projectPublicQuotation(quotation),
    });
  } catch (error: any) {
    console.error("GET /api/public/quotations/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch quotation" },
      { status: 500 }
    );
  }
}
