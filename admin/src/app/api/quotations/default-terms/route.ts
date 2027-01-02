import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import SiteSetting from "@/models/SiteSetting";
import { DEFAULT_UNIFIED_TERMS_AND_CONDITIONS } from "@/features/quotations/components/quotation-defaults";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const setting = await SiteSetting.findOne().lean() as any;
    const savedTerms = setting?.defaultTermsAndConditions;

    return NextResponse.json({
      success: true,
      defaultTerms: savedTerms || DEFAULT_UNIFIED_TERMS_AND_CONDITIONS,
      isCustom: Boolean(savedTerms),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to fetch default terms" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const defaultTerms = body.defaultTerms;

    if (typeof defaultTerms !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid defaultTerms: expected string" },
        { status: 400 }
      );
    }

    await SiteSetting.findOneAndUpdate(
      {},
      { $set: { defaultTermsAndConditions: defaultTerms } },
      { returnDocument: "after", upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Default terms & conditions saved successfully",
      defaultTerms,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to save default terms" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return POST(req);
}
