import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import JobOpening from "@/models/JobOpening";
import JobApplication from "@/models/JobApplication";
import { createSlug } from "@/lib/utils/slug";

export async function GET(req: Request) {
  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const { searchParams } = new URL(req.url);
    const idOrSlug = searchParams.get("id") || searchParams.get("slug");
    const activeOnly = searchParams.get("active") === "true";

    if (idOrSlug) {
      const job = await JobOpening.findOne({
        $or: [{ _id: idOrSlug }, { slug: idOrSlug.toLowerCase() }],
      }).lean() as any;
      if (!job) {
        return NextResponse.json({ success: false, data: null }, { status: 404 });
      }
      const applicantsCount = await JobApplication.countDocuments({ jobId: job._id });
      return NextResponse.json({ success: true, data: { ...job, applicantsCount } });
    }

    const filter = activeOnly ? { status: "active" } : {};
    const jobs = await JobOpening.find(filter).sort({ order: 1, createdAt: -1 }).lean();

    let countMap = new Map<string, number>();
    if (jobs.length > 0) {
      const jobIds = jobs.map((j: any) => j._id);
      const counts = await JobApplication.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: "$jobId", count: { $sum: 1 } } },
      ]);
      countMap = new Map(counts.map((c: any) => [c._id, c.count]));
    }

    const mapped = jobs.map((j: any) => ({
      ...j,
      applicantsCount: countMap.get(j._id) || 0,
    }));

    return NextResponse.json({ success: true, data: mapped });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    let rawSlug = createSlug(body.slug || body.title || "") || `job-${Date.now()}`;

    const existing = await JobOpening.findOne({
      $or: [{ slug: rawSlug }, { _id: rawSlug }],
    }).lean();
    if (existing) {
      rawSlug = `${rawSlug}-${Date.now().toString().slice(-4)}`;
    }

    const count = await JobOpening.countDocuments();
    const created = await JobOpening.create({
      _id: body._id || `job-${Date.now()}`,
      title: (body.title || "Untitled Role").trim(),
      slug: rawSlug,
      department: body.department || "Engineering",
      employmentType: body.employmentType || "Full-time",
      workplaceType: body.workplaceType || "On-site",
      location: body.location || "Mirpur, Dhaka 1216",
      experience: body.experience || "2-4 Years",
      salary: body.salary || "Negotiable",
      vacancies: Number(body.vacancies) || 1,
      deadline: body.deadline || "",
      description: body.description || "",
      responsibilities: Array.isArray(body.responsibilities)
        ? body.responsibilities
        : typeof body.responsibilities === "string"
        ? body.responsibilities.split("\n").map((r: string) => r.trim()).filter(Boolean)
        : [],
      requirements: Array.isArray(body.requirements)
        ? body.requirements
        : typeof body.requirements === "string"
        ? body.requirements.split("\n").map((r: string) => r.trim()).filter(Boolean)
        : [],
      benefits: Array.isArray(body.benefits)
        ? body.benefits
        : typeof body.benefits === "string"
        ? body.benefits.split("\n").map((b: string) => b.trim()).filter(Boolean)
        : [],
      status: body.status || "active",
      order: Number(body.order) || count + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data: created.toObject ? created.toObject() : created });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to create job" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const body = await req.json();
    const { _id, ...updates } = body;
    if (!_id) return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });

    if (!updates.slug && updates.title) {
      updates.slug = createSlug(updates.title);
    }

    if (updates.slug !== undefined) {
      const cleanSlug = createSlug(updates.slug);
      if (!cleanSlug) {
        return NextResponse.json({ success: false, message: "Job slug cannot be empty." }, { status: 400 });
      }
      const existing = await JobOpening.findOne({
        $or: [{ slug: cleanSlug }, { _id: cleanSlug }],
        _id: { $ne: _id },
      }).lean();
      if (existing) {
        return NextResponse.json(
          { success: false, message: `The slug "${cleanSlug}" is already in use by another job.` },
          { status: 400 }
        );
      }
      updates.slug = cleanSlug;
    }

    if (updates.responsibilities && typeof updates.responsibilities === "string") {
      updates.responsibilities = updates.responsibilities.split("\n").map((r: string) => r.trim()).filter(Boolean);
    }
    if (updates.requirements && typeof updates.requirements === "string") {
      updates.requirements = updates.requirements.split("\n").map((r: string) => r.trim()).filter(Boolean);
    }
    if (updates.benefits && typeof updates.benefits === "string") {
      updates.benefits = updates.benefits.split("\n").map((b: string) => b.trim()).filter(Boolean);
    }

    updates.updatedAt = new Date().toISOString();
    const res = await JobOpening.findByIdAndUpdate(_id, updates, { returnDocument: "after", upsert: true }).lean();
    return NextResponse.json({ success: true, data: res });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to update job" }, { status: 500 });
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

    await JobOpening.deleteOne({ _id: id });
    await JobApplication.deleteMany({ jobId: id });
    return NextResponse.json({ success: true, message: "Job deleted successfully" });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to delete job" }, { status: 500 });
  }
}
