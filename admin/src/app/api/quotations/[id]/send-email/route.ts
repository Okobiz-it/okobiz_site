import { requireAdmin } from "@/lib/server/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;return NextResponse.json(
    { success: false, message: "Quotation email dispatch has been permanently disabled." },
    { status: 410 }
  );
}
