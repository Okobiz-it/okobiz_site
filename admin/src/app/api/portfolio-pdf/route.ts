import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import SiteSetting from "@/models/SiteSetting";
import { deleteFromCloudinary } from "@/lib/server/cloudinary";

const DEFAULT_PORTFOLIO_PDF = {
  heading: "okobiz Official Profile & Credentials 2024",
  subheading: "Corporate capabilities brochure, technology stack & verified client references • PDF (2.8 MB)",
  pdfUrl: "/assets/okobiz_profile-DvU1SuUS.pdf",
  badge: "",
};

export async function GET() {
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();
    const setting = await SiteSetting.findOne().lean() as any;
    const pdfData = setting?.portfolioPdf || DEFAULT_PORTFOLIO_PDF;
    return NextResponse.json({
      success: true,
      data: {
        heading: pdfData.heading || DEFAULT_PORTFOLIO_PDF.heading,
        subheading: pdfData.subheading || DEFAULT_PORTFOLIO_PDF.subheading,
        pdfUrl: pdfData.pdfUrl || DEFAULT_PORTFOLIO_PDF.pdfUrl,
        badge: pdfData.badge !== undefined ? pdfData.badge : "",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch portfolio PDF" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const updatedPdf = {
      heading: (body.heading || "").trim() || DEFAULT_PORTFOLIO_PDF.heading,
      subheading: (body.subheading || "").trim() || DEFAULT_PORTFOLIO_PDF.subheading,
      pdfUrl: (body.pdfUrl || "").trim() || DEFAULT_PORTFOLIO_PDF.pdfUrl,
      badge: body.badge !== undefined ? String(body.badge).trim() : "",
    };

    const existing = await SiteSetting.findOne().lean() as any;
    const oldPdfUrl = existing?.portfolioPdf?.pdfUrl;
    if (oldPdfUrl && oldPdfUrl !== updatedPdf.pdfUrl && !oldPdfUrl.includes("okobiz_profile-DvU1SuUS.pdf")) {
      deleteFromCloudinary(oldPdfUrl).catch((err) =>
        console.warn("Failed to delete old PDF from storage:", err.message)
      );
    }

    await SiteSetting.findOneAndUpdate(
      {},
      { $set: { portfolioPdf: updatedPdf } },
      { returnDocument: "after", upsert: true }
    );

    return NextResponse.json({
      success: true,
      data: updatedPdf,
      message: "Portfolio PDF settings updated successfully",
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update portfolio PDF" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return PUT(req);
}
