import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === "production"
    ? (() => {
        console.warn("[security] JWT_SECRET is not set in production environment.");
        return "okobiz_admin_super_secret_jwt_key_2026_secure";
      })()
    : "okobiz_admin_super_secret_jwt_key_2026_secure");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@okobiz.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

export interface AdminPayload {
  email: string;
  role: string;
  name: string;
}

export function signToken(payload: AdminPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AdminPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AdminPayload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAdmin(): Promise<
  { session: AdminPayload; errorResponse?: never } | { session?: never; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session };
}

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function checkDefaultCredentials(email: string, pass: string): boolean {
  return safeEqual(email.trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase()) && safeEqual(pass, ADMIN_PASSWORD);
}

export { bcrypt };
