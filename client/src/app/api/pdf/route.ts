import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  ALLOWED_DOCUMENT_HOSTS,
  fetchWithValidatedRedirects,
  isAllowedContentType,
  isAllowedRemoteUrl,
  readResponseWithLimit,
  resolveSafeLocalPath,
  sanitizePdfFilename,
} from "@/lib/url-guard";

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
    const { searchParams } = new URL(req.url);
    const targetUrl = searchParams.get("url");
    const download = searchParams.get("download") === "1";

    if (!targetUrl) {
      return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    // Derive sanitized basename filename (prevents path traversal)
    let rawName = "okobiz_official_credentials.pdf";
    try {
      const cleanUrl = targetUrl.split("?")[0];
      const segment = cleanUrl.split("/").pop();
      if (segment && segment.trim()) {
        rawName = decodeURIComponent(segment);
      }
    } catch {}
    const filename = sanitizePdfFilename(rawName, "okobiz_official_credentials.pdf");
    const disposition = download
      ? `attachment; filename="${filename}"`
      : `inline; filename="${filename}"`;

    // 1. Check local file system safely within allowlisted directories
    const localBaseDirs = [
      path.join(process.cwd(), "public", "uploads"),
      path.join(process.cwd(), "public", "assets"),
      path.join(process.cwd(), "public"),
      path.resolve(process.cwd(), "..", "admin", "public", "uploads"),
      path.resolve(process.cwd(), "..", "admin", "public", "assets"),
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
              "Cache-Control": "public, max-age=3600, s-maxage=3600",
            },
          });
        } catch (readErr) {
          console.warn("Local file read error, falling back to network fetch:", readErr);
        }
      }
    }

    // 2. If targetUrl is a safe relative path (e.g. /uploads/file.pdf on Vercel), resolve against trusted admin origin
    let effectiveUrl = targetUrl;
    if (targetUrl.startsWith("/") && !targetUrl.startsWith("//")) {
      const trustedAdminBase = (
        process.env.NEXT_PUBLIC_ADMIN_URL || "https://okobizadmin.vercel.app"
      ).replace(/\/+$/, "");
      effectiveUrl = `${trustedAdminBase}${targetUrl}`;
    }

    // Strict remote HTTPS allowlist + private-IP SSRF guard (blocks Host-header SSRF too)
    const parsedUrl = isAllowedRemoteUrl(effectiveUrl, ALLOWED_DOCUMENT_HOSTS);
    if (!parsedUrl) {
      return NextResponse.json(
        { error: "Invalid or disallowed document URL" },
        { status: 400 }
      );
    }

    // 3. If it's a Cloudinary URL, fetch using authenticated signed download URL
    if (parsedUrl.hostname === "res.cloudinary.com") {
      try {
        const match = parsedUrl.pathname.match(/okobiz\/[^?]+/);
        const publicId = match ? match[0].replace(/^\/+/, "") : `okobiz/${filename}`;
        const signedUrl = getCloudinarySignedUrl(publicId);
        if (signedUrl) {
          const cloudRes = await fetchWithValidatedRedirects(signedUrl, ALLOWED_DOCUMENT_HOSTS);
          if (cloudRes.ok && isAllowedContentType(cloudRes.headers.get("content-type"))) {
            const buffer = await readResponseWithLimit(cloudRes);
            return new Response(buffer, {
              status: 200,
              headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": disposition,
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "public, max-age=3600, s-maxage=3600",
              },
            });
          }
        }
      } catch (cloudErr) {
        console.warn("Signed Cloudinary download attempt failed:", cloudErr);
      }
    }

    // 4. Hardened upstream fetch (validated redirects, timeout, byte cap, MIME check)
    const upstreamRes = await fetchWithValidatedRedirects(
      parsedUrl.toString(),
      ALLOWED_DOCUMENT_HOSTS
    );
    if (upstreamRes.ok) {
      const contentType = upstreamRes.headers.get("content-type") || "application/pdf";
      if (!isAllowedContentType(contentType)) {
        return NextResponse.json({ error: "Disallowed document content type" }, { status: 400 });
      }
      const buffer = await readResponseWithLimit(upstreamRes);
      return new Response(buffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": disposition,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      });
    }

    return NextResponse.json(
      { error: "Failed to fetch PDF document", details: `Upstream returned status ${upstreamRes.status}` },
      { status: upstreamRes.status }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process PDF" }, { status: 500 });
  }
}
