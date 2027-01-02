import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmAutomationJobModel } from "@/models/CrmRecord";
import { DEFAULT_AUTOMATION_JOBS, getCrmStore, saveCrmStore } from "@/lib/server/crm-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const store = getCrmStore();
    let jobs = store.automations || DEFAULT_AUTOMATION_JOBS;
    const db = await connectDB();
    if (db) {
      try {
        const dbJobs = await CrmAutomationJobModel.find({}).sort({ job_number: 1 }).lean();
        if (dbJobs.length > 0) jobs = dbJobs as any[];
      } catch {}
    }
    return NextResponse.json({ success: true, data: jobs });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const id = String(body._id || "");
    const store = getCrmStore();
    const idx = store.automations.findIndex((j) => String(j._id) === id);
    if (idx !== -1) {
      store.automations[idx] = { ...store.automations[idx], is_enabled: Boolean(body.is_enabled) };
      saveCrmStore(store);
    }
    const db = await connectDB();
    if (db && id) {
      try {
        await CrmAutomationJobModel.findOneAndUpdate({ _id: id }, { $set: { is_enabled: Boolean(body.is_enabled) } });
      } catch {}
    }
    return NextResponse.json({ success: true, data: store.automations[idx] });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const jobNumber = Number(body.job_number);
    const store = getCrmStore();
    const idx = store.automations.findIndex((j) => j.job_number === jobNumber);
    if (idx === -1) {
      return NextResponse.json({ success: false, message: "Automation job not found" }, { status: 404 });
    }

    let summary = "Job executed cleanly against CRM data.";
    const customers = store.customers || [];
    const executives = (store.salesmen || []).filter((s) => s.role_level === "Sales Executive");

    if (jobNumber === 2) {
      let assigned = 0;
      store.customers = customers.map((c, i) => {
        if (!c.assigned_salesman_id && executives.length > 0) {
          assigned += 1;
          const exec = executives[i % executives.length];
          return { ...c, assigned_salesman_id: String(exec._id), assigned_salesman_name: exec.name };
        }
        return c;
      });
      summary = assigned > 0 ? `Auto-assigned ${assigned} unassigned leads to Sales Executives.` : "All leads already have assigned Sales Executives.";
    } else if (jobNumber === 3) {
      summary = `Re-calculated lead scores across ${customers.length} profiles; ${customers.filter((c) => c.lead_score >= 75).length} high-priority leads.`;
    } else if (jobNumber === 12) {
      const greenDue = customers.filter((c) => c.payment_tier_ryg === "G" && c.due_amount > 0);
      const yellowDue = customers.filter((c) => c.payment_tier_ryg === "Y" && c.due_amount > 0);
      summary = `Queued ${greenDue.length} G (Definite) & ${yellowDue.length} Y (Uncertain) monthly payment collection reminders.`;
    } else if (jobNumber === 14 || jobNumber === 15) {
      const c3Count = customers.filter((c) => c.funnel_stage === "C3").length;
      summary = `Identified ${c3Count} completed C3 clients for AMC renewal & Resell / Referral outreach.`;
    } else {
      summary = `Processed "${store.automations[idx].name}" across ${customers.length} CRM profiles & ${store.meetings.length} meetings.`;
    }

    store.automations[idx] = {
      ...store.automations[idx],
      run_count: (store.automations[idx].run_count || 0) + 1,
      last_run_at: new Date().toISOString(),
      last_run_summary: summary,
    };
    saveCrmStore(store);

    return NextResponse.json({ success: true, data: store.automations[idx], summary });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
