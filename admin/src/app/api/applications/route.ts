import { requireAdmin } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rate-limit";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import JobApplication from "@/models/JobApplication";
import JobOpening from "@/models/JobOpening";

export async function GET(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const status = searchParams.get("status");
    const id = searchParams.get("id");

    if (id) {
      const app = await JobApplication.findById(id).lean();
      return NextResponse.json({ success: Boolean(app), data: app || null });
    }

    const query: Record<string, any> = {};
    if (jobId && jobId !== "all") query.jobId = jobId;
    if (status && status !== "all") query.status = status;

    const apps = await JobApplication.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: apps || [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const rateLimitRes = checkRateLimit(req, {
      keyPrefix: "public-applications",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (rateLimitRes) return rateLimitRes;

    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const { name, email, phone, jobId, resumeUrl } = body;

    if (!name || !email || !phone || !jobId) {
      return NextResponse.json(
        { success: false, message: "Name, email, phone, and jobId are required." },
        { status: 400 }
      );
    }

    let jobTitle = body.jobTitle;
    if (!jobTitle) {
      const matchJob = await JobOpening.findOne({
        $or: [{ _id: jobId }, { slug: String(jobId).toLowerCase() }],
      }).lean() as any;
      jobTitle = matchJob?.title || "Position Application";
    }

    const created = await JobApplication.create({
      _id: body._id || `app-${Date.now()}`,
      jobId,
      jobTitle,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      portfolioUrl: (body.portfolioUrl || "").trim(),
      githubUrl: (body.githubUrl || "").trim(),
      linkedinUrl: (body.linkedinUrl || "").trim(),
      resumeUrl: (resumeUrl || "").trim(),
      coverNote: (body.coverNote || "").trim(),
      experienceYears: (body.experienceYears || "").trim(),
      currentCompany: (body.currentCompany || "").trim(),
      expectedSalary: (body.expectedSalary || "").trim(),
      noticePeriod: (body.noticePeriod || "").trim(),
      status: "new",
      notes: "",
      emailsSent: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully! Our talent acquisition team will review your credentials.",
      data: created.toObject ? created.toObject() : created,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to submit application" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const { _id } = body;
    if (!_id) return NextResponse.json({ success: false, message: "Application ID is required" }, { status: 400 });

    const ALLOWED_STATUSES = ["new", "reviewing", "shortlisted", "interview", "offered", "rejected", "hired"];
    const updates: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };
    if (typeof body.status === "string" && ALLOWED_STATUSES.includes(body.status)) {
      updates.status = body.status;
    }
    if (typeof body.notes === "string") {
      updates.notes = body.notes.slice(0, 5000);
    }

    const res = await JobApplication.findByIdAndUpdate(_id, updates, { returnDocument: "after" }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update application" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });

    await JobApplication.deleteOne({ _id: id });
    return NextResponse.json({ success: true, message: "Application deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete application" }, { status: 500 });
  }
}
