import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildRestobizProxyPayload, restobizFetch } from "@/lib/integrations/restobiz-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    const result = await restobizFetch(
      `/api/super-admin/live-chat/sessions/${encodeURIComponent(id)}`,
      { method: "GET" }
    );
    return NextResponse.json(buildRestobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to load session" },
      { status: 500 }
    );
  }
}
