import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { buildRestobizProxyPayload, restobizFetch } from "@/lib/integrations/restobiz-client";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    const result = await restobizFetch("/api/super-admin/support-tickets/restaurants", {
      method: "GET",
    });
    return NextResponse.json(buildRestobizProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to load restaurants" },
      { status: 500 }
    );
  }
}
