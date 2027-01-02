import { requireAdmin } from "@/lib/server/auth";
import { getPublicCmsCacheHeaders } from "@/lib/server/cache-headers";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import SiteSetting from "@/models/SiteSetting";

function stripSensitiveSettings(settings: any) {
  if (!settings) return settings;
  const plain = typeof settings.toObject === "function" ? settings.toObject() : { ...settings };
  if (plain.email && typeof plain.email === "object") {
    const safeEmail = { ...plain.email };
    delete safeEmail.smtpPass;
    plain.email = safeEmail;
  }
  return plain;
}

function pickAllowedSettings(body: Record<string, any>) {
  const safe: Record<string, any> = {};
  const stringFields = [
    "siteName",
    "tagline",
    "contactPhone",
    "contactEmail",
    "contactAddress",
    "whatsappNumber",
    "defaultTermsAndConditions",
  ];
  for (const field of stringFields) {
    if (typeof body[field] === "string") {
      safe[field] = body[field].slice(0, field === "defaultTermsAndConditions" ? 20000 : 500);
    }
  }
  if (body.stats && typeof body.stats === "object") {
    safe.stats = {
      journeyStarted: String(body.stats.journeyStarted ?? "2018").slice(0, 40),
      happyClients: String(body.stats.happyClients ?? "150").slice(0, 40),
      teamMembers: String(body.stats.teamMembers ?? "20").slice(0, 40),
      yearsOfExcellence: String(body.stats.yearsOfExcellence ?? "6+").slice(0, 40),
    };
  }
  if (body.portfolioPdf && typeof body.portfolioPdf === "object") {
    safe.portfolioPdf = {
      heading: String(body.portfolioPdf.heading ?? "").slice(0, 200),
      subheading: String(body.portfolioPdf.subheading ?? "").slice(0, 400),
      pdfUrl: String(body.portfolioPdf.pdfUrl ?? "").slice(0, 1000),
      badge: String(body.portfolioPdf.badge ?? "").slice(0, 80),
    };
  }
  return safe;
}

export async function GET(req: Request) {
  const headers = getPublicCmsCacheHeaders(req, 120, 600);
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();
    const setting = await SiteSetting.findOne().lean();
    return NextResponse.json(
      { success: true, data: stripSensitiveSettings(setting || {}) },
      { headers }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const safeUpdate = pickAllowedSettings(body || {});
    if (Object.keys(safeUpdate).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid settings fields provided" },
        { status: 400 }
      );
    }

    const updated = await SiteSetting.findOneAndUpdate(
      {},
      { $set: safeUpdate },
      { returnDocument: "after", upsert: true }
    ).lean();

    return NextResponse.json({ success: true, data: stripSensitiveSettings(updated) });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update settings" }, { status: 500 });
  }
}
