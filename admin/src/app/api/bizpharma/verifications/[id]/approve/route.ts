import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildBizPharmaProxyPayload, bizpharmaFetch } from "@/lib/integrations/bizpharma-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const result = await bizpharmaFetch(
      `/api/super-admin/verifications/${encodeURIComponent(id)}/approve`,
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Approval failed" },
      { status: 500 }
    );
  }
}
