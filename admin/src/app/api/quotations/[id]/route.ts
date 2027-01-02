import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import Quotation from "@/models/Quotation";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Missing quotation ID" }, { status: 400 });
    }

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const decodedId = decodeURIComponent(id).trim();
    const quotation = await Quotation.findOne({
      $or: [{ _id: decodedId }, { ref_no: decodedId }],
    }).lean() as any;

    if (!quotation) {
      return NextResponse.json({ success: false, message: "Quotation not found" }, { status: 404 });
    }

    let isRevised = Boolean(quotation.is_revised);
    if (!isRevised) {
      const hasChild = await Quotation.exists({ parent_id: String(quotation._id) });
      if (hasChild) isRevised = true;
    }

    return NextResponse.json({
      success: true,
      data: {
        ...quotation,
        is_revised: isRevised,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch quotation" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Missing quotation ID" }, { status: 400 });
    }

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const decodedId = decodeURIComponent(id).trim();
    const body = await req.json();

    const existingDoc = await Quotation.findOne({
      $or: [{ _id: decodedId }, { ref_no: decodedId }],
    }).lean() as any;

    const updateData: any = {
      ref_no: (body.ref_no || "").trim(),
      doc_type: body.doc_type || existingDoc?.doc_type || "QUOTATION",
      parent_id: body.parent_id !== undefined ? body.parent_id : existingDoc?.parent_id ?? null,
      root_ref_no: body.root_ref_no !== undefined ? body.root_ref_no : existingDoc?.root_ref_no || "",
      revision_number:
        body.revision_number !== undefined
          ? Number(body.revision_number)
          : existingDoc?.revision_number ?? 0,
      is_revised:
        body.is_revised !== undefined ? Boolean(body.is_revised) : Boolean(existingDoc?.is_revised),
      revised_to_id:
        body.revised_to_id !== undefined ? body.revised_to_id : existingDoc?.revised_to_id ?? null,
      bill_rows: body.bill_rows || [],
      sub_total: Number(body.sub_total || 0),
      has_advance_payment: Boolean(body.has_advance_payment),
      advance_amount: Number(body.advance_amount || 0),
      advance_label: body.advance_label || "Already Paid / Advance",
      quote_date: body.quote_date ? new Date(body.quote_date) : new Date(),
      client_name: (body.client_name || "").trim(),
      organization_name: (body.organization_name || "").trim(),
      address: (body.address || "").trim(),
      phone: (body.phone || "").trim(),
      email: (body.email || "").trim(),
      subject: (body.subject || "").trim(),
      software_columns: body.software_columns || [],
      software_rows: body.software_rows || [],
      software_amount: Number(body.software_amount || 0),
      plan_name: body.plan_name || "",
      billing_cycle: body.billing_cycle || "",
      license_fee_title: body.license_fee_title || "",
      license_fee_amount: Number(body.license_fee_amount || 0),
      subscription_amount: Number(body.subscription_amount || 0),
      recurring_note: body.recurring_note || "",
      has_hardware: Boolean(body.has_hardware),
      hardware_columns: body.hardware_columns || [],
      hardware_rows: body.hardware_rows || [],
      hardware_amount: Number(body.hardware_amount || 0),
      grand_total: Number(body.grand_total || 0),
      in_words: body.in_words || "",
      project_breakdown: body.project_breakdown || "",
      terms_conditions: body.terms_conditions || "",
      client_requirements: body.client_requirements || "",
      deliverables: body.deliverables || "",
      additional_notes: body.additional_notes || "",
      company_signatory_name: body.company_signatory_name || "Md. Sorower Jahan",
      company_signatory_title: body.company_signatory_title || "CEO | Okobiz",
      company_phone: body.company_phone || "+880 1973590937",
      company_email: body.company_email || "info@okobiz.com",
      status: body.status || "SENT",
      updated_at: new Date(),
    };

    const queryOr: any[] = [{ _id: decodedId }, { ref_no: decodedId }];
    if (body.id && body.id !== decodedId) {
      queryOr.push({ _id: body.id });
    }

    const updatedDoc = await Quotation.findOneAndUpdate(
      { $or: queryOr },
      { $set: updateData },
      { returnDocument: "after", upsert: true }
    ).lean();

    return NextResponse.json({
      success: true,
      data: updatedDoc,
      message: "Quotation updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update quotation" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Missing quotation ID" }, { status: 400 });
    }

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const decodedId = decodeURIComponent(id).trim();
    const body = await req.json();
    const patchData: any = { ...body, updated_at: new Date() };
    delete patchData._id;

    const queryOr: any[] = [{ _id: decodedId }, { ref_no: decodedId }];
    if (body.ref_no) queryOr.push({ ref_no: body.ref_no });
    if (body.id) queryOr.push({ _id: body.id });

    const updatedDoc = await Quotation.findOneAndUpdate(
      { $or: queryOr },
      { $set: patchData },
      { returnDocument: "after" }
    ).lean();

    if (!updatedDoc) {
      return NextResponse.json({ success: false, message: "Quotation not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: updatedDoc,
      message: "Quotation updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update quotation" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "Missing quotation ID" }, { status: 400 });
    }

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const decodedId = decodeURIComponent(id).trim();
    const deletedDoc = await Quotation.findOneAndDelete({
      $or: [{ _id: decodedId }, { ref_no: decodedId }],
    }).lean() as any;

    const parentId = deletedDoc?.parent_id ? String(deletedDoc.parent_id) : null;
    if (parentId) {
      const dbSiblingExists = Boolean(await Quotation.exists({ parent_id: parentId }));
      if (!dbSiblingExists) {
        await Quotation.findOneAndUpdate(
          { $or: [{ _id: parentId }, { ref_no: parentId }] },
          { $set: { is_revised: false, revised_to_id: null } }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Quotation deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete quotation" },
      { status: 500 }
    );
  }
}
