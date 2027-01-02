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
    const result = await bizposFetch(`/api/super-admin/staffs${qs}`, { method: "GET" });
    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to fetch staffs" },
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
    const result = await bizposFetch("/api/super-admin/staffs", {
      method: "POST",
      body: JSON.stringify(body),
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to create staff" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = await bizposFetch("/api/super-admin/staffs", {
      method: "PUT",
      body: JSON.stringify(body),
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to update staff" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = await bizposFetch("/api/super-admin/staffs", {
      method: "PATCH",
      body: JSON.stringify(body),
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to toggle staff status" },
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
    const result = await bizposFetch(`/api/super-admin/staffs${qs}`, {
      method: "DELETE",
    });

    return NextResponse.json(buildBizPosProxyPayload(result), { status: result.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Failed to delete staff" },
      { status: 500 }
    );
  }
}
