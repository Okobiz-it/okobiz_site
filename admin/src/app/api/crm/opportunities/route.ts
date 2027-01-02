import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import {
  CrmCustomerModel,
  CrmOpportunityModel,
  CrmProjectModel,
  CrmSalesmanModel,
} from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customer_id") || "";
    const salespersonId = searchParams.get("salesperson_id") || "";
    const stage = searchParams.get("stage") || "";

    const query: Record<string, any> = {};
    if (customerId) query.customer_id = customerId;
    if (salespersonId && salespersonId !== "ALL") query.salesperson_id = salespersonId;
    if (stage && stage !== "ALL") query.stage = stage;

    const opportunities = await CrmOpportunityModel.find(query).sort({ created_at: -1 }).lean();
    return NextResponse.json({ success: true, data: opportunities });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch opportunities" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const session = auth.session;
    const body = await req.json();
    if (!body.title?.trim() || !body.customer_id) {
      return NextResponse.json(
        { success: false, message: "Opportunity title and customer are required" },
        { status: 400 }
      );
    }

    const [customer, salesmen, oppCount] = await Promise.all([
      CrmCustomerModel.findOne({ _id: String(body.customer_id) }).lean() as Promise<any>,
      CrmSalesmanModel.find({}).lean() as Promise<any[]>,
      CrmOpportunityModel.countDocuments(),
    ]);

    const sessionName = session?.name || "Super Admin";
    const matchedSalesman = salesmen.find(
      (s) =>
        s.email?.toLowerCase() === String(session?.email || "").toLowerCase() ||
        s.name?.toLowerCase() === sessionName.toLowerCase()
    );
    const creatorId = body.salesperson_id || String(matchedSalesman?._id || session?.email || "");
    const creatorName = body.salesperson_name || matchedSalesman?.name || sessionName;

    const id = `opp-${Date.now()}`;
    const code = `OPP-${String(oppCount + 201).padStart(6, "0")}`;

    const newOpp: Record<string, any> = {
      _id: id,
      opportunity_code: code,
      title: body.title.trim(),
      customer_id: String(body.customer_id),
      customer_name: body.customer_name || customer?.customer_name || "",
      company_name: body.company_name || customer?.company_name || "",
      stage: body.stage || "Suspect",
      salesperson_id: creatorId,
      salesperson_name: creatorName,
      estimated_value: Number(body.estimated_value || 0),
      closing_date: body.closing_date || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      requirements: body.requirements || "",
      follow_ups: Array.isArray(body.follow_ups) ? body.follow_ups : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const created: any = await CrmOpportunityModel.create(newOpp);

    return NextResponse.json({
      success: true,
      data: created?.toObject ? created.toObject() : newOpp,
      message: "Opportunity created and added to Sales Pipeline",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to create opportunity" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Opportunity ID required" }, { status: 400 });
    }

    const existing = await CrmOpportunityModel.findOne({ _id: id }).lean() as any;
    const updateData: any = {
      ...body,
      updated_at: new Date().toISOString(),
    };
    delete updateData._id;

    let createdProject: any = null;
    if (updateData.stage === "Closed Won" && existing && !existing.project_id) {
      const prjCount = await CrmProjectModel.countDocuments();
      const prjId = `prj-${Date.now()}`;
      const prjCode = `PRJ-${String(prjCount + 301).padStart(6, "0")}`;
      createdProject = {
        _id: prjId,
        project_code: prjCode,
        project_name: existing.title,
        customer_id: existing.customer_id,
        customer_name: existing.customer_name,
        company_name: existing.company_name || "",
        opportunity_id: id,
        opportunity_code: existing.opportunity_code,
        delivery_stage: "Kickoff & Onboarding" as const,
        salesperson_name: existing.salesperson_name,
        project_value: Number(updateData.estimated_value ?? existing.estimated_value ?? 0),
        start_date: new Date().toISOString().slice(0, 10),
        target_delivery_date: existing.closing_date || "",
        assigned_team: "Software Delivery Team",
        notes: `Converted from Closed Won opportunity ${existing.opportunity_code}.`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      await CrmProjectModel.create(createdProject);
      updateData.project_id = prjId;
    }

    const updated = await CrmOpportunityModel.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({
      success: true,
      data: updated,
      createdProject,
      message: createdProject
        ? `Opportunity Closed Won! Project ${createdProject.project_code} created.`
        : "Opportunity updated",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update opportunity" }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Opportunity ID required" }, { status: 400 });
    }

    await CrmOpportunityModel.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true, message: "Opportunity deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to delete opportunity" }, { status: 500 });
  }
}
