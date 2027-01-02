import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildBizPosProxyPayload, bizposFetch } from "@/lib/integrations/bizpos-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const result = await bizposFetch(
      `/api/super-admin/support-tickets/${encodeURIComponent(id)}/replies`,
      {
        method: "POST",
        body: JSON.stringify(body),
      }
    );

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to post ticket reply",
      },
      { status: 500 }
    );
  }
}
