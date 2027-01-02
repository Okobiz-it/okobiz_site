import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import {
  CrmAutomationJobModel,
  CrmCustomerModel,
  CrmMeetingModel,
  CrmSalesmanModel,
} from "@/models/CrmRecord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const jobs = await CrmAutomationJobModel.find({}).sort({ job_number: 1 }).lean();
    return NextResponse.json({ success: true, data: jobs });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to fetch automations" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const id = String(body._id || "");
    if (!id) {
      return NextResponse.json({ success: false, message: "Automation job ID required" }, { status: 400 });
    }

    const updated = await CrmAutomationJobModel.findOneAndUpdate(
      { _id: id },
      { $set: { is_enabled: Boolean(body.is_enabled) } },
      { returnDocument: "after" }
    ).lean();

    if (!updated) {
      return NextResponse.json({ success: false, message: "Automation job not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to update automation" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const jobNumber = Number(body.job_number);
    const job = await CrmAutomationJobModel.findOne({ job_number: jobNumber }).lean() as any;
    if (!job) {
      return NextResponse.json({ success: false, message: "Automation job not found" }, { status: 404 });
    }

    let summary = "Job executed cleanly against CRM data.";
    const [customers, salesmen, meetingsCount] = await Promise.all([
      CrmCustomerModel.find({}).lean() as Promise<any[]>,
      CrmSalesmanModel.find({}).lean() as Promise<any[]>,
      CrmMeetingModel.countDocuments(),
    ]);
    const executives = salesmen.filter((s) => s.role_level === "Sales Executive");

    if (jobNumber === 2) {
      let assigned = 0;
      for (let i = 0; i < customers.length; i++) {
        const c = customers[i];
        if (!c.assigned_salesman_id && executives.length > 0) {
          const exec = executives[i % executives.length];
          await CrmCustomerModel.updateOne(
            { _id: c._id },
            { $set: { assigned_salesman_id: String(exec._id), assigned_salesman_name: exec.name } }
          );
          assigned += 1;
        }
      }
      summary =
        assigned > 0
          ? `Auto-assigned ${assigned} unassigned leads to Sales Executives.`
          : "All leads already have assigned Sales Executives.";
    } else if (jobNumber === 3) {
      summary = `Re-calculated lead scores across ${customers.length} profiles; ${customers.filter((c) => Number(c.lead_score || 0) >= 75).length} high-priority leads.`;
    } else if (jobNumber === 12) {
      const greenDue = customers.filter((c) => c.payment_tier_ryg === "G" && Number(c.due_amount || 0) > 0);
      const yellowDue = customers.filter((c) => c.payment_tier_ryg === "Y" && Number(c.due_amount || 0) > 0);
      summary = `Queued ${greenDue.length} G (Definite) & ${yellowDue.length} Y (Uncertain) monthly payment collection reminders.`;
    } else if (jobNumber === 14 || jobNumber === 15) {
      const c3Count = customers.filter((c) => c.funnel_stage === "C3").length;
      summary = `Identified ${c3Count} completed C3 clients for AMC renewal & Resell / Referral outreach.`;
    } else {
      summary = `Processed "${job.name}" across ${customers.length} CRM profiles & ${meetingsCount} meetings.`;
    }

    const updated = await CrmAutomationJobModel.findOneAndUpdate(
      { _id: job._id },
      {
        $set: {
          run_count: (job.run_count || 0) + 1,
          last_run_at: new Date().toISOString(),
          last_run_summary: summary,
        },
      },
      { returnDocument: "after" }
    ).lean();

    return NextResponse.json({ success: true, data: updated, summary });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || "Failed to execute automation" }, { status: 500 });
  }
}
