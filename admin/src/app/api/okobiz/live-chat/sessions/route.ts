import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { buildOkobizProxyPayload, okobizFetch } from "@/lib/okobiz-client";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const qs = req.nextUrl.search || "";
    const result = await okobizFetch(`/api/super-admin/live-chat/sessions${qs}`, {
      method: "GET",
    });

    return NextResponse.json(buildOkobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to fetch live chat sessions",
      },
      { status: 500 }
    );
  }
}
