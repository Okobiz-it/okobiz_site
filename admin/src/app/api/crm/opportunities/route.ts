import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmOpportunityModel, CrmProjectModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";
import { requireAdmin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customer_id") || "";
    const salespersonId = searchParams.get("salesperson_id") || "";
    const stage = searchParams.get("stage") || "";

    const store = getCrmStore();
    let opportunities: any[] = [];
    const db = await connectDB();
    if (db) {
      try {
        opportunities = await CrmOpportunityModel.find({}).sort({ created_at: -1 }).lean();
      } catch {}
    }
    if (opportunities.length === 0) opportunities = store.opportunities || [];

    const filtered = opportunities.filter((o) => {
      if (customerId && o.customer_id !== customerId) return false;
      if (salespersonId && salespersonId !== "ALL" && o.salesperson_id !== salespersonId) return false;
      if (stage && stage !== "ALL" && o.stage !== stage) return false;
      return true;
    });

    return NextResponse.json({ success: true, data: filtered });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const session = auth.session;
    const body = await req.json();
    if (!body.title?.trim() || !body.customer_id) {
      return NextResponse.json(
        { success: false, message: "Opportunity title and customer are required" },
        { status: 400 }
      );
    }

    const store = getCrmStore();
    const customer = store.customers.find((c) => String(c._id) === String(body.customer_id));

    // Automatically assign the logged-in salesperson who created this opportunity
    // NEVER overwrite the original customer owner!
    const sessionName = session?.name || "Super Admin";
    const matchedSalesman = (store.salesmen || []).find(
      (s) =>
        s.email?.toLowerCase() === String(session?.email || "").toLowerCase() ||
        s.name?.toLowerCase() === sessionName.toLowerCase()
    );
    const creatorId = body.salesperson_id || String(matchedSalesman?._id || session?.email || "");
    const creatorName = body.salesperson_name || matchedSalesman?.name || sessionName;

    const id = `opp-${Date.now()}`;
    const code = `OPP-${String((store.opportunities?.length || 200) + 201).padStart(6, "0")}`;

    const newOpp = {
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

    const db = await connectDB();
    if (db) {
      try {
        await CrmOpportunityModel.create(newOpp);
      } catch {}
    }

    store.opportunities.unshift(newOpp);
    saveCrmStore(store);

    return NextResponse.json({
      success: true,
      data: newOpp,
      message: "Opportunity created and added to Sales Pipeline",
    });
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
      return NextResponse.json({ success: false, message: "Opportunity ID required" }, { status: 400 });
    }

    const store = getCrmStore();
    const idx = store.opportunities.findIndex((o) => String(o._id) === id);
    const existing = idx !== -1 ? store.opportunities[idx] : null;

    const updateData: any = {
      ...body,
      updated_at: new Date().toISOString(),
    };
    delete updateData._id;

    let createdProject: any = null;
    const db = await connectDB();

    // Opportunity Conversion: When an opportunity reaches Closed Won,
    // automatically create an actual Project linked to the customer and opportunity!
    if (updateData.stage === "Closed Won" && existing && !existing.project_id) {
      const prjId = `prj-${Date.now()}`;
      const prjCode = `PRJ-${String((store.projects?.length || 300) + 301).padStart(6, "0")}`;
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

      if (db) {
        try {
          await CrmProjectModel.create(createdProject);
        } catch {}
      }
      store.projects.unshift(createdProject);
      updateData.project_id = prjId;
    }

    if (db) {
      try {
        await CrmOpportunityModel.findOneAndUpdate({ _id: id }, { $set: updateData });
      } catch {}
    }

    if (idx !== -1) {
      store.opportunities[idx] = { ...store.opportunities[idx], ...updateData };
      saveCrmStore(store);
    }

    return NextResponse.json({
      success: true,
      data: idx !== -1 ? store.opportunities[idx] : updateData,
      createdProject,
      message: createdProject
        ? `Opportunity Closed Won! Project ${createdProject.project_code} created.`
        : "Opportunity updated",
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
        await CrmOpportunityModel.findOneAndDelete({ _id: id });
      } catch {}
    }
    store.opportunities = store.opportunities.filter((o) => String(o._id) !== id);
    saveCrmStore(store);
    return NextResponse.json({ success: true, message: "Opportunity deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
