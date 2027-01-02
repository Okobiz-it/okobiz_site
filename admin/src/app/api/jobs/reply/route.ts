import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import JobApplication from "@/models/JobApplication";
import { sendCandidateEmail } from "@/lib/server/email";

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const body = await req.json();
    const { applicationId, to, toName, jobTitle, subject, message } = body;

    if (!to || !subject || !message) {
      return NextResponse.json(
        { success: false, message: "Recipient email, subject, and message are required." },
        { status: 400 }
      );
    }

    const emailResult = await sendCandidateEmail({
      to: to.trim(),
      toName: (toName || "Candidate").trim(),
      jobTitle: jobTitle || "Role Application",
      subject: subject.trim(),
      messageHtml: message,
    });

    if (!emailResult.success) {
      return NextResponse.json({ success: false, message: emailResult.message }, { status: 500 });
    }

    if (applicationId) {
      const db = await connectDB();
      if (!db) return dbUnavailableResponse();

      const emailRecord = {
        subject: subject.trim(),
        message: message.trim(),
        sentAt: new Date().toISOString(),
        sentBy: "okobiz Recruitment",
        status: emailResult.mode === "smtp" ? "sent" : "simulated",
      };

      await JobApplication.findByIdAndUpdate(applicationId, {
        $push: { emailsSent: { $each: [emailRecord], $position: 0 } },
      });
    }

    return NextResponse.json({
      success: true,
      mode: emailResult.mode,
      message: emailResult.message,
      preview: emailResult.preview,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to send reply" }, { status: 500 });
  }
}
