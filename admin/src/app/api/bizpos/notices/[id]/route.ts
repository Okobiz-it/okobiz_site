import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { bizposFetch } from "@/lib/integrations/bizpos-client";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const result = await bizposFetch(`/api/super-admin/notices/${encodeURIComponent(id)}`, {
      method: "GET",
    });

    return NextResponse.json(
      result.ok
        ? { success: true, data: result.data }
        : { success: false, message: result.error, data: result.data },
      { status: result.status }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to fetch notice" },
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
    const result = await bizposFetch(`/api/super-admin/notices/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });

    return NextResponse.json(
      result.ok
        ? { success: true, data: result.data }
        : { success: false, message: result.error, data: result.data },
      { status: result.status }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to update notice" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const result = await bizposFetch(`/api/super-admin/notices/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    return NextResponse.json(
      result.ok
        ? { success: true, data: result.data }
        : { success: false, message: result.error, data: result.data },
      { status: result.status }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to delete notice" },
      { status: 500 }
    );
  }
}
