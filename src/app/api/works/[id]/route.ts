import { NextResponse } from "next/server";
import { isAdminAuthenticated, sanitizeExternalUrl, sanitizeImageUrl } from "@/lib/auth";
import { getSupabaseServer } from "@/lib/supabase";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if ("live_url" in body) {
      const rawLink = String(body.live_url || "").trim();
      const safeLink = sanitizeExternalUrl(rawLink);
      if (rawLink && !safeLink) {
        return NextResponse.json(
          { error: "رابط المشروع غير صالح؛ يجب أن يبدأ بـ https:// أو http://" },
          { status: 400 }
        );
      }
      body.live_url = safeLink;
    }
    if ("image_url" in body) {
      body.image_url = sanitizeImageUrl(body.image_url);
    }

    const sb = getSupabaseServer();
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const allowed = ["title", "category", "year", "client", "summary", "details", "stack", "image_url", "live_url", "sort_order"];
    for (const k of allowed) {
      if (k in body) patch[k] = body[k];
    }

    const { data, error } = await sb
      .from("works")
      .update(patch)
      .eq("id", params.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ work: data });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const sb = getSupabaseServer();
    const { error } = await sb.from("works").delete().eq("id", params.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}