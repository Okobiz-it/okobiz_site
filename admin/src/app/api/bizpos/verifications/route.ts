import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildBizPosProxyPayload, bizposFetch } from "@/lib/integrations/bizpos-client";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const qs = req.nextUrl.search || "";
    const result = await bizposFetch(`/api/super-admin/verifications${qs}`, { method: "GET" });
    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to fetch verifications" },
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

    const body = await req.json();
    const result = await bizposFetch("/api/super-admin/verifications", {
      method: "POST",
      body: JSON.stringify(body),
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Verification action failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const qs = req.nextUrl.search || "";
    const result = await bizposFetch(`/api/super-admin/verifications${qs}`, {
      method: "DELETE",
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to delete business" },
      { status: 500 }
    );
  }
}
