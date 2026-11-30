import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    authenticated: isAdminAuthenticated(),
    supabaseConfigured: isSupabaseConfigured(),
  });
}
