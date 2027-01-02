import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildBizPharmaProxyPayload, bizpharmaFetch } from "@/lib/integrations/bizpharma-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const result = await bizpharmaFetch(
      `/api/super-admin/live-chat/sessions/${encodeURIComponent(id)}`,
      { method: "GET" }
    );
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to load chat session" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const result = await bizpharmaFetch(
      `/api/super-admin/live-chat/sessions/${encodeURIComponent(id)}`,
      { method: "POST", body: JSON.stringify(body) }
    );
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to send message" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const result = await bizpharmaFetch(
      `/api/super-admin/live-chat/sessions/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(body) }
    );
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to update session" },
      { status: 500 }
    );
  }
}
