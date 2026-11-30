import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { FALLBACK_SETTINGS, getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ settings: FALLBACK_SETTINGS, fallback: true });
  }

  try {
    const sb = getSupabaseServer();
    const { data, error } = await sb.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ settings: data || FALLBACK_SETTINGS });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sb = getSupabaseServer();
    const patch: Record<string, unknown> = { id: 1, updated_at: new Date().toISOString() };
    const allowed = ["brand_ar", "founder", "headline", "subheadline", "about", "email", "github", "location", "hero_image_url"];
    for (const k of allowed) {
      if (k in body) patch[k] = body[k];
    }

    const { data, error } = await sb
      .from("site_settings")
      .upsert(patch, { onConflict: "id" })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ settings: data });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}