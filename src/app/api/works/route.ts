import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { FALLBACK_WORKS, getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ works: FALLBACK_WORKS, fallback: true });
  }

  try {
    const sb = getSupabaseServer();
    const { data, error } = await sb
      .from("works")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ works: data || [] });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sb = getSupabaseServer();

    const { data, error } = await sb
      .from("works")
      .insert({
        title: String(body.title || "").trim(),
        category: String(body.category || "مشاريع رقمية").trim(),
        year: String(body.year || "2026").trim(),
        client: String(body.client || "").trim(),
        summary: String(body.summary || "").trim(),
        details: String(body.details || "").trim(),
        stack: Array.isArray(body.stack) ? body.stack : [],
        image_url: String(body.image_url || "").trim(),
        live_url: String(body.live_url || "").trim(),
        sort_order: Number(body.sort_order || 0),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ work: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
