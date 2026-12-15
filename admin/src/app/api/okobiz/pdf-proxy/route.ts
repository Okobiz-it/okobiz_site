import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const rawUrl = req.nextUrl.searchParams.get("url") || "";
    const isDownload = req.nextUrl.searchParams.get("download") === "1";

    if (!rawUrl || (!rawUrl.startsWith("https://") && !rawUrl.startsWith("http://"))) {
      return NextResponse.json({ success: false, message: "Invalid document URL" }, { status: 400 });
    }

    const upstream = await fetch(rawUrl, { cache: "no-store" });
    if (upstream.ok) {
      const arrayBuffer = await upstream.arrayBuffer();
      const contentType = upstream.headers.get("content-type") || "application/pdf";
      const fileName = rawUrl.split("/").pop()?.split("?")[0] || "document.pdf";

      return new NextResponse(arrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${fileName}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // Fallback for Cloudinary accounts where PDF delivery is restricted (401/403):
    // Try rendering page 1 as PNG via Cloudinary transformation
    if ((upstream.status === 401 || upstream.status === 403) && rawUrl.includes("res.cloudinary.com") && rawUrl.includes("/image/upload/")) {
      const pngUrl = rawUrl
        .replace("/image/upload/", "/image/upload/pg_1/")
        .replace(/\.pdf(\?.*)?$/i, ".png$1");
      const pngRes = await fetch(pngUrl, { cache: "no-store" });
      if (pngRes.ok) {
        const pngBuf = await pngRes.arrayBuffer();
        const fileName = (rawUrl.split("/").pop()?.split("?")[0] || "document").replace(/\.pdf$/i, ".png");
        return new NextResponse(pngBuf, {
          status: 200,
          headers: {
            "Content-Type": "image/png",
            "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${fileName}"`,
            "Cache-Control": "no-store",
          },
        });
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: `Document host returned HTTP ${upstream.status}. If this is a Cloudinary PDF, enable "Allow delivery of PDF and ZIP files" in Cloudinary Security Settings.`,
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
