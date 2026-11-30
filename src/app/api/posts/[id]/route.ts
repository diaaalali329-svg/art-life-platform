import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSupabaseServer } from "@/lib/supabase";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sb = getSupabaseServer();

    if (body.pinned === true) {
      await sb.from("posts").update({ pinned: false }).neq("id", params.id);
    }

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const allowed = ["title", "category", "excerpt", "content", "tags", "image_url", "status", "pinned"];
    for (const k of allowed) {
      if (k in body) patch[k] = body[k];
    }

    const { data, error } = await sb
      .from("posts")
      .update(patch)
      .eq("id", params.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ post: data });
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
    const { error } = await sb.from("posts").delete().eq("id", params.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
