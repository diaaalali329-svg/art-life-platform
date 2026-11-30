import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { PostItem, SiteSettings, WorkItem } from "./types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function getSupabaseServer(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("إعدادات Supabase غير مكتملة في متغيرات البيئة.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  brand_ar: "آرت لايف",
  founder: "م. ضياء العلي",
  headline: "نصنع المنصات الرقمية بروح هندسية وهوية لا تُشبه القوالب الجاهزة.",
  subheadline:
    "مساحة شركة آرت لايف الرسمية لنشر أخبارنا ومقالاتنا التقنية وإطلاقاتنا الجديدة، إلى جانب معرض أعمالنا المختارة.",
  about:
    "آرت لايف (ART LIFE) شركة واستوديو تقني متخصص في بناء المنصات العربية المتكاملة، متاجر الخدمات الرقمية، وحلول التجارة الإلكترونية السريعة.",
  email: "contact@artlife-studio.com",
  github: "@diaaalali329-svg",
  location: "سوريا — أعمال عن بُعد",
  hero_image_url: "/images/studio-hero.jpg",
};

export const FALLBACK_POSTS: PostItem[] = [
  {
    id: "seed-post-1",
    title: "إطلاق الموقع الرسمي الجديد لشركة آرت لايف بمساحة نشر حرة ومعرض أعمال متكامل",
    category: "أخبار الشركة",
    excerpt:
      "خطوة جديدة في مسيرة آرت لايف: منصة تحريرية خاصة بنا ننشر فيها مستجدات مشاريعنا ورؤيتنا التقنية مباشرة.",
    content:
      "يسعدنا الإعلان عن إطلاق الموقع الرسمي الجديد لشركة آرت لايف.\n\nاربط قاعدة بيانات Supabase وأضف متغيرات البيئة في Vercel لتبدأ النشر الفوري عبر المسار /admin.",
    tags: ["آرت لايف", "إطلاق"],
    image_url: "/images/studio-hero.jpg",
    status: "published",
    pinned: true,
    created_at: new Date().toISOString(),
  },
];

export const FALLBACK_WORKS: WorkItem[] = [
  {
    id: "seed-work-1",
    title: "متجر آرت لايف للخدمات الرقمية (ART-LIFE Store)",
    category: "تطبيقات وخدمات رقمية",
    year: "2026",
    client: "منتج داخلي — شركة آرت لايف",
    summary: "منصة شحن ألعاب وخدمات رقمية سريعة بنظام محفظة مزدوجة العملة وجلسات مؤمّنة بتوقيع HMAC.",
    details:
      "منصة متكاملة لبيع البطاقات وشحن الألعاب والخدمات الرقمية بواجهة عربية كاملة (RTL) وسرعة استجابة عالية.",
    stack: ["Node.js", "Express", "SQLite", "Tailwind CSS"],
    image_url: "/images/work-store.jpg",
    live_url: "",
    sort_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-work-2",
    title: "منصة سلّتي للتسوق والتوصيل المنزلي (SALLTI)",
    category: "منصات وتجارة إلكترونية",
    year: "2026",
    client: "منظومة تجارة وتوصيل — آرت لايف",
    summary: "منظومة تسوق وتوصيل منزلي متعددة البوابات تربط العملاء والمتاجر ومندوبي التوصيل بإشعارات فورية.",
    details:
      "مشروع متكامل لإدارة تجربة التسوق المنزلي ببوابات مستقلة للعميل والتاجر والمندوب والإدارة.",
    stack: ["Next.js", "RTL UI", "Multi-Portal"],
    image_url: "/images/work-delivery.jpg",
    live_url: "",
    sort_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-work-3",
    title: "نظام الهوية البصرية والتصميم الموحد لآرت لايف",
    category: "هوية وتصميم واجهات",
    year: "2025",
    client: "الهوية المؤسسية — آرت لايف",
    summary: "بنية بصرية ومكتبة مكونات عربية RTL تجمع بين الطابع التحريري المعاصر والوضوح الهندسي.",
    details:
      "تصميم وتطوير نظام بصري موحد يضبط شكل جميع منتجات شركة آرت لايف الرقمية والمطبوعة.",
    stack: ["Design System", "Arabic Typography", "UI Architecture"],
    image_url: "/images/work-brand.jpg",
    live_url: "",
    sort_order: 3,
    created_at: new Date().toISOString(),
  },
];