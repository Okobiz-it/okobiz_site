import { requireAdmin } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  ALLOWED_DOCUMENT_HOSTS,
  fetchSafeDocument,
  isAllowedRemoteUrl,
  resolveSafeLocalPath,
  sanitizeDocumentFilename,
} from "@/lib/server/url-guard";

function getCloudinarySignedUrl(publicId: string): string | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const expiresAt = timestamp + 3600;
  const toSign = `expires_at=${expiresAt}&format=pdf&public_id=${publicId}&timestamp=${timestamp}&type=upload${apiSecret}`;
  const signature = crypto.createHash("sha1").update(toSign).digest("hex");

  return `https://api.cloudinary.com/v1_1/${cloudName}/raw/download?timestamp=${timestamp}&public_id=${encodeURIComponent(
    publicId
  )}&format=pdf&type=upload&expires_at=${expiresAt}&signature=${signature}&api_key=${apiKey}`;
}

export async function GET(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(req.url);
    const targetUrl = searchParams.get("url");
    const download = searchParams.get("download") === "1";

    if (!targetUrl) {
      return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    // Derive sanitized basename filename (blocks path traversal)
    let rawName = "okobiz_official_credentials.pdf";
    try {
      const cleanUrl = targetUrl.split("?")[0];
      const segment = cleanUrl.split("/").pop();
      if (segment && segment.trim()) {
        rawName = decodeURIComponent(segment);
      }
    } catch {}
    const safeBase = sanitizeDocumentFilename(rawName, "okobiz_official_credentials.pdf");
    const filename = safeBase.toLowerCase().endsWith(".pdf") ? safeBase : `${safeBase}.pdf`;
    const disposition = download
      ? `attachment; filename="${filename}"`
      : `inline; filename="${filename}"`;

    // 1. Check local file system safely within allowlisted directories
    const localBaseDirs = [
      path.join(process.cwd(), "public", "uploads"),
      path.join(process.cwd(), "public", "assets"),
      path.join(process.cwd(), "public"),
      path.resolve(process.cwd(), "..", "client", "public", "uploads"),
      path.resolve(process.cwd(), "..", "client", "public", "assets"),
    ];

    for (const baseDir of localBaseDirs) {
      const candPath = resolveSafeLocalPath(baseDir, filename);
      if (candPath && fs.existsSync(candPath)) {
        try {
          const fileBuffer = fs.readFileSync(candPath);
          return new Response(fileBuffer, {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": disposition,
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "private, max-age=300",
            },
          });
        } catch (readErr) {
          console.warn("Local file read error, falling back to remote fetch:", readErr);
        }
      }
    }

    // 2. Remote URL must pass strict HTTPS + allowlist + private-IP guard
    const parsedUrl = isAllowedRemoteUrl(targetUrl, ALLOWED_DOCUMENT_HOSTS);
    if (!parsedUrl) {
      return NextResponse.json(
        { error: "Invalid or disallowed document URL" },
        { status: 400 }
      );
    }

    // 3. If it's a Cloudinary URL, try signed download URL first
    if (parsedUrl.hostname === "res.cloudinary.com") {
      try {
        const match = parsedUrl.pathname.match(/okobiz\/[^?]+/);
        const publicId = match ? match[0].replace(/^\/+/, "") : `okobiz/${filename}`;
        const signedUrl = getCloudinarySignedUrl(publicId);
        if (signedUrl) {
          const { response, buffer, contentType } = await fetchSafeDocument(signedUrl, {
            cache: "no-store",
          });
          if (response.ok && buffer) {
            return new Response(buffer, {
              status: 200,
              headers: {
                "Content-Type": contentType || "application/pdf",
                "Content-Disposition": disposition,
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, max-age=300",
              },
            });
          }
        }
      } catch (cloudErr) {
        console.warn("Signed Cloudinary download attempt failed:", cloudErr);
      }
    }

    // 4. Hardened upstream fetch (no redirects, timeout, byte cap, MIME check)
    const { response, buffer, contentType } = await fetchSafeDocument(parsedUrl.toString(), {
      cache: "no-store",
    });
    if (response.ok && buffer) {
      return new Response(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType || "application/pdf",
          "Content-Disposition": disposition,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, max-age=300",
        },
      });
    }

    return NextResponse.json(
      { error: "Failed to fetch PDF document", details: `Upstream returned status ${response.status}` },
      { status: response.status }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process PDF" }, { status: 500 });
  }
}
