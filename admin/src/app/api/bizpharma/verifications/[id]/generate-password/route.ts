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
    let body: Record<string, unknown> = { sendEmail: true };
    try {
      body = await req.json();
    } catch {
      body = { sendEmail: true };
    }

    const result = await bizpharmaFetch(
      `/api/super-admin/verifications/${encodeURIComponent(id)}/generate-password`,
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Password generation failed" },
      { status: 500 }
    );
  }
}
