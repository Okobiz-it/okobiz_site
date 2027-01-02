import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("[security] JWT_SECRET environment variable must be set in production.");
  }
  return "dev-only-jwt-secret-change-in-production";
}

export interface AdminPayload {
  email: string;
  role: string;
  name: string;
}

export function signToken(payload: AdminPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyToken(token: string): AdminPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as AdminPayload;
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
  // Never allow default fallback credentials in production unless explicitly configured via env
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "production") {
    if (!envEmail || !envPassword) return false;
    return safeEqual(email.trim().toLowerCase(), envEmail.toLowerCase()) && safeEqual(pass, envPassword);
  }
  const devEmail = envEmail || "admin@okobiz.com";
  const devPassword = envPassword || "";
  if (!devPassword) return false;
  return safeEqual(email.trim().toLowerCase(), devEmail.toLowerCase()) && safeEqual(pass, devPassword);
}

export { bcrypt };
