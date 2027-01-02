import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmCustomerModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";
import { requireAdmin } from "@/lib/server/auth";
import { FunnelStageCode } from "@/types/crm";

export const dynamic = "force-dynamic";

function generateCustomerCode(existing: any[], offset: number = 0): string {
  const nums = existing
    .map((c) => {
      const m = String(c?.customer_code || "").match(/OKB-C-(\d+)/i);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !isNaN(n));
  const next = (nums.length > 0 ? Math.max(...nums) : 106) + 1 + offset;
  return `OKB-C-${String(next).padStart(4, "0")}`;
}

function normalizePhone(phone: string): string {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

function findDuplicateCustomer(existing: any[], phone?: string, email?: string) {
  const normPhone = normalizePhone(phone || "");
  const normEmail = String(email || "").trim().toLowerCase();

  return existing.find((c) => {
    const cPhone = normalizePhone(c.phone || "");
    const cEmail = String(c.email || "").trim().toLowerCase();
    if (normPhone && normPhone.length >= 6 && cPhone === normPhone) return true;
    if (normEmail && cEmail && cEmail === normEmail) return true;
    return false;
  });
}

const VALID_STAGES: FunnelStageCode[] = [
  "Suspect",
  "Prospect",
  "C0",
  "C1",
  "C2",
  "C3",
  "Lost",
  "Fraud",
  "UM",
];

function normalizeStage(raw: string): FunnelStageCode {
  const cleaned = String(raw || "").trim().toLowerCase();
  const matched = VALID_STAGES.find((s) => s.toLowerCase() === cleaned);
  return matched || "Suspect";
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").toLowerCase().trim();
    const stage = searchParams.get("stage") || "";
    const ryg = searchParams.get("ryg") || "";
    const industry = searchParams.get("industry") || "";
    const salesmanId = searchParams.get("salesman_id") || "";

    const store = getCrmStore();
    let customers: any[] = [];

    const db = await connectDB();
    if (db) {
      try {
        customers = await CrmCustomerModel.find({}).sort({ created_at: -1 }).lean();
      } catch {}
    }
    if (customers.length === 0) customers = store.customers || [];

    const filtered = customers.filter((c) => {
      if (stage && stage !== "ALL" && c.funnel_stage !== stage) return false;
      if (ryg && ryg !== "ALL" && c.payment_tier_ryg !== ryg) return false;
      if (industry && industry !== "ALL" && c.industry !== industry) return false;
      if (salesmanId && salesmanId !== "ALL" && c.assigned_salesman_id !== salesmanId) return false;
      if (search) {
        const hay = [
          c.customer_code,
          c.customer_name,
          c.company_name,
          c.phone,
          c.email,
          c.city,
          c.address,
          c.industry,
          c.software_interest,
          c.assigned_salesman_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return NextResponse.json({
      success: true,
      data: filtered,
      nextCustomerCode: generateCustomerCode(customers),
    });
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
    const store = getCrmStore();

    // Resolve logged-in salesperson
    const sessionName = session?.name || "Super Admin";
    const matchedSalesman = (store.salesmen || []).find(
      (s) =>
        s.email?.toLowerCase() === String(session?.email || "").toLowerCase() ||
        s.name?.toLowerCase() === sessionName.toLowerCase()
    );
    const defaultSalesmanId = String(matchedSalesman?._id || session?.email || "");
    const defaultSalesmanName = matchedSalesman?.name || sessionName;

    // ── Bulk CSV Import ──
    if (Array.isArray(body.bulk_csv_rows)) {
      let importedCount = 0;
      let skippedCount = 0;
      const duplicates: string[] = [];
      const db = await connectDB();

      for (let i = 0; i < body.bulk_csv_rows.length; i++) {
        const row = body.bulk_csv_rows[i];
        const fullName = String(row.full_name || row.customer_name || "").trim();
        const phone = String(row.phone || "").trim();
        const email = String(row.email || "").trim();

        if (!fullName || (!phone && !email)) {
          skippedCount += 1;
          continue;
        }

        const stage = normalizeStage(row.lead_stage || row.funnel_stage || "Suspect");
        const id = `cus-${Date.now()}-${i}`;
        const newCustomer = {
          _id: id,
          customer_code: generateCustomerCode(store.customers, importedCount),
          customer_type: "Business" as const,
          customer_category: "Corporate",
          customer_tier: "Standard" as const,
          customer_status: "Active" as const,
          customer_tags: ["CSV Import"],
          customer_name: fullName,
          address: String(row.address || "").trim(),
          city: String(row.city || "Dhaka").trim(),
          phone,
          whatsapp: phone,
          email,
          contacts: [],
          addresses: [],
          decision_makers: [],
          documents: [],
          industry: "Software & SaaS" as const,
          business_type: "B2B" as const,
          funnel_stage: stage,
          payment_tier_ryg: "Y" as const,
          lead_score: 50,
          lead_source: "CSV Import",
          assigned_salesman_id: defaultSalesmanId,
          assigned_salesman_name: defaultSalesmanName,
          software_interest: String(row.project || row.requirements || "Custom Software").trim(),
          requirements_notes: String(row.project || row.requirements || "").trim(),
          credit_limit: 0,
          deal_value: 0,
          paid_amount: 0,
          due_amount: 0,
          recurring_amc_monthly: 0,
          payment_status: "Unpaid" as const,
          payment_history: [],
          resell_orders: [],
          stage_history: [
            {
              id: `sh-${Date.now()}-${i}`,
              from_stage: "NEW" as const,
              to_stage: stage,
              changed_at: new Date().toISOString(),
              changed_by: defaultSalesmanName,
              note: "Imported via CSV",
            },
          ],
          touch_count: 1,
          industry_fields: {},
          record_version: 1,
          data_source: "CSV Import",
          created_by: defaultSalesmanName,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        if (db) {
          try {
            await CrmCustomerModel.create(newCustomer);
          } catch {}
        }
        store.customers.unshift(newCustomer);
        importedCount += 1;
      }

      saveCrmStore(store);
      return NextResponse.json({
        success: true,
        importedCount,
        skippedCount,
        duplicates,
        message: `Imported ${importedCount} customer(s). Skipped ${skippedCount} duplicate/invalid row(s).`,
      });
    }

    // ── Single Customer Creation ──
    if (!body.customer_name?.trim()) {
      return NextResponse.json({ success: false, message: "Full Name is required" }, { status: 400 });
    }
    if (!body.phone?.trim()) {
      return NextResponse.json({ success: false, message: "Phone Number is required" }, { status: 400 });
    }

    const id = `cus-${Date.now()}`;
    const dealValue = Number(body.deal_value || 0);
    const paidAmount = Number(body.paid_amount || 0);
    const dueAmount = Math.max(0, dealValue - paidAmount);
    const stage = normalizeStage(body.funnel_stage || "Suspect");

    const newCustomer = {
      ...body,
      _id: id,
      customer_code: body.customer_code?.trim() || generateCustomerCode(store.customers),
      customer_type: body.customer_type || "Business",
      customer_category: body.customer_category || "Corporate",
      customer_tier: body.customer_tier || "Standard",
      customer_status: body.customer_status || "Active",
      customer_tags: Array.isArray(body.customer_tags) ? body.customer_tags : [],
      industry: body.industry || "Software & SaaS",
      business_type: body.business_type || "B2B",
      contacts: Array.isArray(body.contacts) ? body.contacts : [],
      addresses: Array.isArray(body.addresses) ? body.addresses : [],
      decision_makers: Array.isArray(body.decision_makers) ? body.decision_makers : [],
      documents: Array.isArray(body.documents) ? body.documents : [],
      industry_fields: body.industry_fields || {},
      funnel_stage: stage,
      payment_tier_ryg: body.payment_tier_ryg || "Y",
      lead_score: Number(body.lead_score ?? 50),
      credit_limit: Number(body.credit_limit || 0),
      // Auto-assign logged-in salesperson as lead owner
      assigned_salesman_id: body.assigned_salesman_id || defaultSalesmanId,
      assigned_salesman_name: body.assigned_salesman_name || defaultSalesmanName,
      software_interest: body.software_interest || body.requirements_notes || "Custom Software",
      stage_history: [
        {
          id: `sh-${Date.now()}`,
          from_stage: "NEW",
          to_stage: stage,
          changed_at: new Date().toISOString(),
          changed_by: defaultSalesmanName,
          note: "Customer profile created",
        },
      ],
      deal_value: dealValue,
      paid_amount: paidAmount,
      due_amount: dueAmount,
      recurring_amc_monthly: Number(body.recurring_amc_monthly || 0),
      payment_status:
        dealValue > 0 && dueAmount === 0 ? "Paid" : paidAmount > 0 ? "Partial" : "Unpaid",
      payment_history: Array.isArray(body.payment_history) ? body.payment_history : [],
      resell_orders: Array.isArray(body.resell_orders) ? body.resell_orders : [],
      touch_count: Number(body.touch_count || 1),
      record_version: 1,
      data_source: "CRM Manual Entry",
      created_by: defaultSalesmanName,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const db = await connectDB();
    if (db) {
      try {
        await CrmCustomerModel.create(newCustomer);
      } catch {}
    }

    store.customers.unshift(newCustomer);
    saveCrmStore(store);

    return NextResponse.json({ success: true, data: newCustomer, message: "Customer profile created" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
