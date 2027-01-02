import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import {
  ALLOWED_DOCUMENT_HOSTS,
  fetchSafeDocument,
  isAllowedRemoteUrl,
  sanitizeDocumentFilename,
} from "@/lib/server/url-guard";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const rawUrl = req.nextUrl.searchParams.get("url") || "";
    const isDownload = req.nextUrl.searchParams.get("download") === "1";

    const parsedUrl = isAllowedRemoteUrl(rawUrl, ALLOWED_DOCUMENT_HOSTS);
    if (!parsedUrl) {
      return NextResponse.json(
        { success: false, message: "Invalid or disallowed document URL" },
        { status: 400 }
      );
    }

    const { response, buffer, contentType } = await fetchSafeDocument(parsedUrl.toString(), {
      cache: "no-store",
    });
    if (response.ok && buffer) {
      const fileName = sanitizeDocumentFilename(parsedUrl.pathname.split("/").pop() || "document.pdf");
      return new NextResponse(buffer, {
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
      (response.status === 401 || response.status === 403) &&
      parsedUrl.hostname === "res.cloudinary.com" &&
      parsedUrl.pathname.includes("/image/upload/")
    ) {
      const pngUrl = parsedUrl
        .toString()
        .replace("/image/upload/", "/image/upload/pg_1/")
        .replace(/\.pdf(\?.*)?$/i, ".png$1");
      const safePngUrl = isAllowedRemoteUrl(pngUrl, ALLOWED_DOCUMENT_HOSTS);
      if (safePngUrl) {
        const pngResult = await fetchSafeDocument(safePngUrl.toString(), { cache: "no-store" });
        if (pngResult.response.ok && pngResult.buffer) {
          const fileName = sanitizeDocumentFilename(
            (parsedUrl.pathname.split("/").pop() || "document").replace(/\.pdf$/i, ".png")
          );
          return new NextResponse(pngResult.buffer, {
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
    }

    return NextResponse.json(
      {
        success: false,
        message: `Document host returned HTTP ${response.status}.`,
      },
      { status: response.status }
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
