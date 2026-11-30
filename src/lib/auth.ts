import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "artlife_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, AttemptRecord>();

function getSecret(): string {
  return process.env.SESSION_SECRET || "artlife-dev-secret-change-in-vercel-env";
}

export function getConfiguredAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "artlife2026";
}

export function verifyPassword(input: string): boolean {
  const expected = getConfiguredAdminPassword();
  const hashA = crypto.createHash("sha256").update(input, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterMinutes: number } {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec) return { allowed: true, retryAfterMinutes: 0 };
  if (now > rec.resetAt) {
    loginAttempts.delete(ip);
    return { allowed: true, retryAfterMinutes: 0 };
  }
  if (rec.count >= MAX_LOGIN_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((rec.resetAt - now) / 60000));
    return { allowed: false, retryAfterMinutes: mins };
  }
  return { allowed: true, retryAfterMinutes: 0 };
}

export function recordFailedLogin(ip: string): number {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec || now > rec.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOCKOUT_WINDOW_MS });
    return MAX_LOGIN_ATTEMPTS - 1;
  }
  rec.count += 1;
  loginAttempts.set(ip, rec);
  return Math.max(0, MAX_LOGIN_ATTEMPTS - rec.count);
}

export function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

export function signAdminToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `admin.${exp}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  const a = Buffer.from(parts[2], "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function sanitizeExternalUrl(raw: unknown): string {
  const val = String(raw || "").trim();
  if (!val) return "";
  try {
    const parsed = new URL(val);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function sanitizeImageUrl(raw: unknown): string {
  const val = String(raw || "").trim();
  if (!val) return "";
  if (val.startsWith("/images/")) return val;
  return sanitizeExternalUrl(val);
}