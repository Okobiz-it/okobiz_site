import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildBizPharmaProxyPayload, bizpharmaFetch } from "@/lib/integrations/bizpharma-client";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const result = await bizpharmaFetch("/api/super-admin/roles", { method: "GET" });
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to fetch roles" },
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
    const result = await bizpharmaFetch("/api/super-admin/roles", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return NextResponse.json(buildBizPharmaProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to create role" },
      { status: 500 }
    );
  }
}
