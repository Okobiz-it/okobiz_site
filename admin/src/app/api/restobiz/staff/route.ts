import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildRestobizProxyPayload, restobizFetch } from "@/lib/integrations/restobiz-client";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    const result = await restobizFetch("/api/super-admin/staff", { method: "GET" });
    return NextResponse.json(buildRestobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to load staff" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const result = await restobizFetch("/api/super-admin/staff", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json(buildRestobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to create staff" },
      { status: 500 }
    );
  }
}
