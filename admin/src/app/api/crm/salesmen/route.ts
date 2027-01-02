import { requireAdmin } from "@/lib/server/auth";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/server/mongodb";
import { CrmSalesmanModel } from "@/models/CrmRecord";
import { getCrmStore, saveCrmStore } from "@/lib/server/crm-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const store = getCrmStore();
    let salesmen: any[] = [];
    const db = await connectDB();
    if (db) {
      try {
        salesmen = await CrmSalesmanModel.find({}).lean();
      } catch {}
    }
    if (salesmen.length === 0) salesmen = store.salesmen || [];
    return NextResponse.json({ success: true, data: salesmen });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    if (!body.name?.trim()) {
      return NextResponse.json({ success: false, message: "Salesman name required" }, { status: 400 });
    }
    const store = getCrmStore();
    const newSalesman = {
      ...body,
      _id: `sm-${Date.now()}`,
      employee_code: `SLM-${String((store.salesmen?.length || 0) + 1).padStart(3, "0")}`,
      status: body.status || "Active",
      updated_at: new Date().toISOString(),
    };
    const db = await connectDB();
    if (db) {
      try {
        await CrmSalesmanModel.create(newSalesman);
      } catch {}
    }
    store.salesmen.unshift(newSalesman);
    saveCrmStore(store);
    return NextResponse.json({ success: true, data: newSalesman, message: "Salesman added" });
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
      return NextResponse.json({ success: false, message: "Salesman ID required" }, { status: 400 });
    }
    const store = getCrmStore();
    const updateData = { ...body, updated_at: new Date().toISOString() };
    delete updateData._id;

    const db = await connectDB();
    if (db) {
      try {
        await CrmSalesmanModel.findOneAndUpdate({ _id: id }, { $set: updateData });
      } catch {}
    }

    const idx = store.salesmen.findIndex((s) => String(s._id) === id);
    if (idx !== -1) {
      store.salesmen[idx] = { ...store.salesmen[idx], ...updateData };
      // Propagate updated salesman name to owned customers
      if (updateData.name) {
        store.customers = store.customers.map((c) =>
          c.assigned_salesman_id === id ? { ...c, assigned_salesman_name: updateData.name } : c
        );
      }
      saveCrmStore(store);
    }

    return NextResponse.json({
      success: true,
      data: idx !== -1 ? store.salesmen[idx] : updateData,
      message: "Salesman profile updated",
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
        await CrmSalesmanModel.findOneAndDelete({ _id: id });
      } catch {}
    }
    store.salesmen = store.salesmen.filter((s) => String(s._id) !== id);
    saveCrmStore(store);
    return NextResponse.json({ success: true, message: "Salesman deleted" });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
