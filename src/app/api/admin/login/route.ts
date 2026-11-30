import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginAttempts,
  recordFailedLogin,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تم تجاوز عدد المحاولات المسموح. حاول بعد ${rate.retryAfterMinutes} دقيقة.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password : "";
    if (!verifyPassword(password)) {
      const remaining = recordFailedLogin(ip);
      return NextResponse.json(
        { error: remaining > 0 ? `كلمة المرور غير صحيحة (المتبقي: ${remaining} محاولات)` : "تم قفل المحاولات مؤقتاً لمدة 15 دقيقة" },
        { status: 401 }
      );
    }

    clearLoginAttempts(ip);
    const token = signAdminToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
}