import PublicHome from "@/components/PublicHome";
import {
  FALLBACK_POSTS,
  FALLBACK_SETTINGS,
  FALLBACK_WORKS,
  getSupabaseServer,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { PostItem, SiteSettings, WorkItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function loadPublicData(): Promise<{
  settings: SiteSettings;
  posts: PostItem[];
  works: WorkItem[];
}> {
  if (!isSupabaseConfigured()) {
    return { settings: FALLBACK_SETTINGS, posts: FALLBACK_POSTS, works: FALLBACK_WORKS };
  }

  try {
    const sb = getSupabaseServer();
    const [settingsRes, postsRes, worksRes] = await Promise.all([
      sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      sb
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false }),
      sb
        .from("works")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

    return {
      settings: (settingsRes.data as SiteSettings) || FALLBACK_SETTINGS,
      posts: (postsRes.data as PostItem[]) || [],
      works: (worksRes.data as WorkItem[]) || [],
    };
  } catch {
    return { settings: FALLBACK_SETTINGS, posts: FALLBACK_POSTS, works: FALLBACK_WORKS };
  }
}

export default async function HomePage() {
  const { settings, posts, works } = await loadPublicData();
  return <PublicHome settings={settings} posts={posts} works={works} />;
}