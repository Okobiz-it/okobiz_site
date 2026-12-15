import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { buildOkobizProxyPayload, okobizFetch } from "@/lib/okobiz-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const result = await okobizFetch(
      `/api/super-admin/support-tickets/${encodeURIComponent(id)}`,
      { method: "GET" }
    );

    return NextResponse.json(buildOkobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to fetch support ticket details",
      },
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
    const result = await okobizFetch(
      `/api/super-admin/support-tickets/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    );

    return NextResponse.json(buildOkobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to update support ticket",
      },
      { status: 500 }
    );
  }
}
