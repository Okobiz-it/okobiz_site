import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";

function isAllowedDocumentUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local / cloud metadata, and private RFC1918 ranges (SSRF guard)
    if (
      host === "localhost" ||
      host === "0.0.0.0" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.includes(":")
    ) {
      return null;
    }
    const allowedHosts = ["res.cloudinary.com", "okobiz.com", "bizpos.okobiz.com", "bizpharma-api.okobiz.com"];
    const isAllowed = allowedHosts.some((h) => host === h || host.endsWith(`.${h}`));
    return isAllowed ? parsed : null;
  } catch {
    return null;
  }
}

function sanitizeFileName(rawName: string): string {
  return rawName.replace(/[^a-zA-Z0-9._-]/g, "_") || "document.pdf";
}

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const rawUrl = req.nextUrl.searchParams.get("url") || "";
    const isDownload = req.nextUrl.searchParams.get("download") === "1";

    const parsedUrl = isAllowedDocumentUrl(rawUrl);
    if (!parsedUrl) {
      return NextResponse.json(
        { success: false, message: "Invalid or disallowed document URL" },
        { status: 400 }
      );
    }

    const upstream = await fetch(parsedUrl.toString(), { cache: "no-store" });
    if (upstream.ok) {
      const arrayBuffer = await upstream.arrayBuffer();
      const contentType = upstream.headers.get("content-type") || "application/pdf";
      const fileName = sanitizeFileName(parsedUrl.pathname.split("/").pop() || "document.pdf");

      return new NextResponse(arrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${fileName}"`,
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    if (
      (upstream.status === 401 || upstream.status === 403) &&
      parsedUrl.hostname === "res.cloudinary.com" &&
      parsedUrl.pathname.includes("/image/upload/")
    ) {
      const pngUrl = parsedUrl
        .toString()
        .replace("/image/upload/", "/image/upload/pg_1/")
        .replace(/\.pdf(\?.*)?$/i, ".png$1");
      const pngRes = await fetch(pngUrl, { cache: "no-store" });
      if (pngRes.ok) {
        const pngBuf = await pngRes.arrayBuffer();
        const fileName = sanitizeFileName(
          (parsedUrl.pathname.split("/").pop() || "document").replace(/\.pdf$/i, ".png")
        );
        return new NextResponse(pngBuf, {
          status: 200,
          headers: {
            "Content-Type": "image/png",
            "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${fileName}"`,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: `Document host returned HTTP ${upstream.status}.`,
      },
      { status: upstream.status }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to proxy document",
      },
      { status: 500 }
    );
  }
}
