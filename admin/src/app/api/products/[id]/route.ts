export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, dbUnavailableResponse } from "@/lib/server/mongodb";
import ProductItem from "@/models/ProductItem";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });
  }

  try {
    const db = await connectDB();
    if (!db) return dbUnavailableResponse();

    const product = await ProductItem.findOne({
      $or: [{ _id: id }, { slug: id.toLowerCase() }],
    }).lean();

    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message || "Failed to fetch product" }, { status: 500 });
  }
}
