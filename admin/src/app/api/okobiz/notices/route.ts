import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { okobizFetch } from "@/lib/okobiz-client";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const qs = req.nextUrl.search || "";
    const result = await okobizFetch(`/api/super-admin/notices${qs}`, { method: "GET" });
    return NextResponse.json(
      result.ok
        ? { success: true, data: result.data }
        : { success: false, message: result.error, data: result.data },
      { status: result.status }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to fetch notices" },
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
    const result = await okobizFetch("/api/super-admin/notices", {
      method: "POST",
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
      { success: false, message: error instanceof Error ? error.message : "Failed to create notice" },
      { status: 500 }
    );
  }
}
