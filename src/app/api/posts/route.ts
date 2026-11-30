import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { FALLBACK_POSTS, getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeDrafts = searchParams.get("all") === "1" && isAdminAuthenticated();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ posts: FALLBACK_POSTS, fallback: true });
  }

  try {
    const sb = getSupabaseServer();
    let query = sb
      .from("posts")
      .select("*")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ posts: data || [] });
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

    if (body.pinned) {
      await sb.from("posts").update({ pinned: false }).eq("pinned", true);
    }

    const { data, error } = await sb
      .from("posts")
      .insert({
        title: String(body.title || "").trim(),
        category: String(body.category || "عام").trim(),
        excerpt: String(body.excerpt || "").trim(),
        content: String(body.content || "").trim(),
        tags: Array.isArray(body.tags) ? body.tags : [],
        image_url: String(body.image_url || "").trim(),
        status: body.status === "draft" ? "draft" : "published",
        pinned: Boolean(body.pinned),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ post: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}