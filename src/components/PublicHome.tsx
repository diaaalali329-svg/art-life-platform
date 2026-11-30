"use client";

import React, { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowUpLeft, Copy, Menu, Search, X } from "lucide-react";
import type { PostItem, SiteSettings, WorkItem } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  posts: PostItem[];
  works: WorkItem[];
}

function formatArabicDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function PublicHome({ settings, posts, works }: Props) {
  const [postCategory, setPostCategory] = useState("الكل");
  const [postQuery, setPostQuery] = useState("");
  const [workCategory, setWorkCategory] = useState("الكل");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [activeWork, setActiveWork] = useState<WorkItem | null>(null);
  const [copiedMsg, setCopiedMsg] = useState("");

  const postCategories = useMemo(() => {
    const set = new Set<string>(["الكل"]);
    posts.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [posts]);

  const workCategories = useMemo(() => {
    const set = new Set<string>(["الكل"]);
    works.forEach((w) => w.category && set.add(w.category));
    return Array.from(set);
  }, [works]);

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (postCategory !== "الكل" && p.category !== postCategory) return false;
      if (!q) return true;
      return [p.title, p.excerpt, p.content, p.category, ...(p.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [posts, postCategory, postQuery]);

  const pinnedPost = useMemo(() => {
    if (postQuery.trim() || postCategory !== "الكل") return null;
    return filteredPosts.find((p) => p.pinned) || null;
  }, [filteredPosts, postQuery, postCategory]);

  const regularPosts = useMemo(() => {
    if (!pinnedPost) return filteredPosts;
    return filteredPosts.filter((p) => p.id !== pinnedPost.id);
  }, [filteredPosts, pinnedPost]);

  const filteredWorks = useMemo(() => {
    return works.filter((w) => workCategory === "الكل" || w.category === workCategory);
  }, [works, workCategory]);

  function copyText(val: string, msg: string) {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedMsg(msg);
    setTimeout(() => setCopiedMsg(""), 2500);
  }

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-ink">
      {/* Masthead */}
      <header className="sticky top-0 z-40 bg-alabaster/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3">
            <svg className="w-8 h-8 text-ink shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="34" height="34" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 26L18 10L26 26" stroke="currentColor" strokeWidth="1.5" />
              <line x1="13" y1="21" x2="23" y2="21" stroke="#B4532A" strokeWidth="1.8" />
            </svg>
            <div className="leading-tight">
              <div className="text-base font-bold tracking-tight">{settings.brand_ar}</div>
              <div className="text-[10px] font-mono tracking-[0.22em] text-slatewarm">ART LIFE STUDIO</div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#journal" className="hover:text-copper transition-colors flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-copper">01</span>
              <span>المنشورات</span>
            </a>
            <a href="#portfolio" className="hover:text-copper transition-colors flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-copper">02</span>
              <span>معرض الأعمال</span>
            </a>
            <a href="#about" className="hover:text-copper transition-colors flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-copper">03</span>
              <span>عن آرت لايف</span>
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 border border-hairline text-ink hover:bg-sand"
            aria-label="القائمة"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-paper border-t border-hairline px-4 py-3 space-y-1 text-sm">
            <a href="#journal" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 hover:bg-sand">
              01 — المنشورات والمستجدات
            </a>
            <a href="#portfolio" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 hover:bg-sand">
              02 — معرض أعمال آرت لايف
            </a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 hover:bg-sand">
              03 — عن الشركة والتواصل
            </a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="border-b border-hairline editorial-grid-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-7">
              <div className="flex items-center gap-3 text-xs font-mono text-slatewarm">
                <span className="px-2 py-0.5 bg-sand text-ink font-sans font-medium">المنصة الرسمية</span>
                <span>—</span>
                <span>ART LIFE · EST. 2024</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.2] tracking-tight">
                {settings.headline}
              </h1>
              <p className="text-base sm:text-lg text-slatewarm leading-relaxed max-w-xl">
                {settings.subheadline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#journal"
                  className="px-6 py-3 bg-ink text-paper text-sm font-medium hover:bg-copper transition-colors inline-flex items-center gap-2"
                >
                  <span>تصفح المنشورات</span>
                  <ArrowDownLeft className="w-4 h-4" />
                </a>
                <a
                  href="#portfolio"
                  className="px-6 py-3 border border-ink text-ink text-sm font-medium hover:bg-sand transition-colors"
                >
                  معرض الأعمال
                </a>
              </div>
              <div className="grid grid-cols-3 border-t border-hairline pt-6 gap-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono">{posts.length}</div>
                  <div className="text-xs text-slatewarm mt-1">منشور متاح</div>
                </div>
                <div className="border-r border-hairline pr-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono">{works.length}</div>
                  <div className="text-xs text-slatewarm mt-1">مشروع في المعرض</div>
                </div>
                <div className="border-r border-hairline pr-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-copper">100%</div>
                  <div className="text-xs text-slatewarm mt-1">تطوير مخصص</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border border-hairline bg-paper p-2.5 sm:p-3">
                <div className="overflow-hidden bg-sand aspect-[16/10]">
                  <img
                    src={settings.hero_image_url || "/images/studio-hero.jpg"}
                    alt="استوديو شركة آرت لايف"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-3 pb-1 px-1 flex items-center justify-between text-xs text-slatewarm">
                  <span>استوديو آرت لايف — هندسة برمجيات وتصميم منتجات رقمية</span>
                  <span className="font-mono text-[11px]">FIG. 01</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Journal */}
      <section id="journal" className="py-14 sm:py-20 border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div>
              <div className="text-xs font-mono text-copper tracking-widest mb-2">01 / JOURNAL &amp; FEED</div>
              <h2 className="text-2xl sm:text-3xl font-bold">مساحة النشر والمستجدات</h2>
              <p className="text-sm text-slatewarm mt-1.5">أحدث الإعلانات والمقالات التقنية وكواليس العمل في آرت لايف.</p>
            </div>
            <div className="w-full md:w-80 relative">
              <Search className="w-4 h-4 text-slatewarm absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={postQuery}
                onChange={(e) => setPostQuery(e.target.value)}
                placeholder="ابحث في المنشورات أو الوسوم..."
                className="w-full bg-paper border border-hairline pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:border-ink"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 py-5">
            {postCategories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPostCategory(c)}
                className={`px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  c === postCategory ? "bg-ink text-paper border-ink" : "bg-paper text-ink border-hairline hover:border-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {pinnedPost && (
            <article
              onClick={() => setActivePost(pinnedPost)}
              className="mb-8 group cursor-pointer border border-hairline bg-paper grid grid-cols-1 lg:grid-cols-12 overflow-hidden hover:border-ink transition-colors"
            >
              {pinnedPost.image_url && (
                <div className="lg:col-span-6 overflow-hidden bg-sand min-h-[240px]">
                  <img
                    src={pinnedPost.image_url}
                    alt={pinnedPost.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
              )}
              <div className={`${pinnedPost.image_url ? "lg:col-span-6" : "lg:col-span-12"} p-6 sm:p-10 flex flex-col justify-between gap-6`}>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 bg-copper text-paper font-medium">منشور مثبّت</span>
                    <span className="px-2.5 py-0.5 bg-sand">{pinnedPost.category}</span>
                    <span className="text-slatewarm font-mono">{formatArabicDate(pinnedPost.created_at)}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold leading-snug group-hover:text-copper transition-colors">
                    {pinnedPost.title}
                  </h3>
                  <p className="text-sm text-slatewarm leading-relaxed">{pinnedPost.excerpt}</p>
                </div>
                <div className="pt-4 border-t border-hairline text-xs font-semibold inline-flex items-center gap-1.5 group-hover:text-copper">
                  <span>اقرأ المنشور كاملاً</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </div>
            </article>
          )}

          {regularPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {regularPosts.map((p) => (
                <article
                  key={p.id}
                  onClick={() => setActivePost(p)}
                  className="group cursor-pointer border border-hairline bg-paper flex flex-col hover:border-ink transition-colors"
                >
                  {p.image_url ? (
                    <div className="aspect-[16/10] overflow-hidden bg-sand border-b border-hairline">
                      <img
                        src={p.image_url}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className="h-2 bg-ink" />
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="px-2 py-0.5 bg-sand font-medium">{p.category}</span>
                        <span className="font-mono text-slatewarm">{formatArabicDate(p.created_at)}</span>
                      </div>
                      <h3 className="text-lg font-bold leading-snug group-hover:text-copper transition-colors">{p.title}</h3>
                      <p className="text-xs sm:text-sm text-slatewarm leading-relaxed line-clamp-3">{p.excerpt}</p>
                    </div>
                    <div className="pt-4 border-t border-hairline text-xs font-semibold inline-flex items-center gap-1 group-hover:text-copper">
                      <span>قراءة المزيد</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : !pinnedPost ? (
            <div className="py-16 text-center border border-hairline bg-paper text-sm text-slatewarm">
              لا توجد منشورات مطابقة حالياً.
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 02: Portfolio */}
      <section id="portfolio" className="py-14 sm:py-20 bg-paper border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-hairline">
            <div>
              <div className="text-xs font-mono text-copper tracking-widest mb-2">02 / SELECTED WORKS</div>
              <h2 className="text-2xl sm:text-3xl font-bold">معرض أعمال آرت لايف</h2>
              <p className="text-sm text-slatewarm mt-1.5">مختارات من المنصات الرقمية والمتاجر والهويات التي هندسناها.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {workCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setWorkCategory(c)}
                  className={`px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    c === workCategory ? "bg-ink text-paper border-ink" : "bg-alabaster text-ink border-hairline hover:border-ink"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-8">
            {filteredWorks.map((w, i) => (
              <article
                key={w.id}
                onClick={() => setActiveWork(w)}
                className="group cursor-pointer border border-hairline bg-alabaster flex flex-col hover:border-ink transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-sand border-b border-hairline relative">
                  <img
                    src={w.image_url || "/images/work-brand.jpg"}
                    alt={w.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 px-2 py-0.5 bg-paper/95 font-mono text-[11px] border border-hairline">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slatewarm">
                      <span>{w.category}</span>
                      <span className="font-mono text-copper">{w.year}</span>
                    </div>
                    <h3 className="text-lg font-bold leading-snug group-hover:text-copper transition-colors">{w.title}</h3>
                    <p className="text-xs sm:text-sm text-slatewarm leading-relaxed">{w.summary}</p>
                  </div>
                  <div className="space-y-3 pt-4 border-t border-hairline">
                    <div className="flex flex-wrap gap-1.5">
                      {(w.stack || []).slice(0, 3).map((t) => (
                        <span key={t} className="px-2 py-0.5 text-[10px] font-mono bg-paper border border-hairline text-slatewarm">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs font-semibold inline-flex items-center gap-1.5 group-hover:text-copper">
                      <span>استعراض تفاصيل المشروع</span>
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03: About */}
      <section id="about" className="py-14 sm:py-20 bg-alabaster">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-mono text-copper tracking-widest">03 / STUDIO PROFILE</div>
            <h2 className="text-2xl sm:text-3xl font-bold">عن شركة {settings.brand_ar}</h2>
            <p className="text-base text-slatewarm leading-loose">{settings.about}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-hairline bg-paper p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-hairline pb-4 text-sm font-bold">
                <span>بيانات التواصل</span>
                <span className="text-xs font-mono text-slatewarm">DIRECT</span>
              </div>
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slatewarm">المؤسس</span>
                  <span className="font-semibold">{settings.founder}</span>
                </div>
                <div className="flex justify-between gap-4 border-t border-hairline pt-3">
                  <span className="text-slatewarm">البريد الإلكتروني</span>
                  <span className="font-mono text-xs">{settings.email}</span>
                </div>
                <div className="flex justify-between gap-4 border-t border-hairline pt-3">
                  <span className="text-slatewarm">GitHub</span>
                  <span className="font-mono text-xs text-copper">{settings.github}</span>
                </div>
                <div className="flex justify-between gap-4 border-t border-hairline pt-3">
                  <span className="text-slatewarm">الموقع</span>
                  <span>{settings.location}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText(settings.email, "تم نسخ البريد الإلكتروني")}
                className="w-full py-2.5 bg-ink text-paper text-xs font-medium hover:bg-copper transition-colors flex items-center justify-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ البريد الإلكتروني</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-hairline bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slatewarm">
          <div>
            <span className="font-bold text-ink">{settings.brand_ar} | ART LIFE</span> — جميع الحقوق محفوظة ©{" "}
            {new Date().getFullYear()}
          </div>
          <div className="flex items-center gap-5">
            <a href="#journal" className="hover:text-ink">المنشورات</a>
            <a href="#portfolio" className="hover:text-ink">معرض الأعمال</a>
          </div>
        </div>
      </footer>

      {/* Post Reader Modal */}
      {activePost && (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm overflow-y-auto p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl mx-auto my-6 bg-paper border border-hairline"
          >
            <div className="sticky top-0 bg-paper/95 border-b border-hairline px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 bg-sand font-medium">{activePost.category}</span>
                <span className="font-mono text-slatewarm">{formatArabicDate(activePost.created_at)}</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="p-1.5 border border-hairline hover:bg-ink hover:text-paper"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <article className="p-6 sm:p-10 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold leading-snug">{activePost.title}</h2>
              {activePost.image_url && (
                <div className="border border-hairline p-1.5 bg-alabaster">
                  <img src={activePost.image_url} alt={activePost.title} className="w-full max-h-[420px] object-cover" />
                </div>
              )}
              <div className="text-base leading-[2] space-y-4">
                {activePost.content.split(/\n+/).filter(Boolean).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {activePost.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-5 border-t border-hairline">
                  {activePost.tags.map((t) => (
                    <span key={t} className="px-2.5 py-1 text-xs bg-alabaster border border-hairline text-slatewarm">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>
        </div>
      )}

      {/* Work Detail Modal */}
      {activeWork && (
        <div
          onClick={() => setActiveWork(null)}
          className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm overflow-y-auto p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl mx-auto my-6 bg-paper border border-hairline"
          >
            <div className="sticky top-0 bg-paper/95 border-b border-hairline px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 bg-sand font-medium">{activeWork.category}</span>
                <span className="font-mono text-copper">{activeWork.year}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveWork(null)}
                className="p-1.5 border border-hairline hover:bg-ink hover:text-paper"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-10 space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold">{activeWork.title}</h2>
                {activeWork.client && <p className="text-sm text-slatewarm mt-1">{activeWork.client}</p>}
              </div>
              {activeWork.image_url && (
                <div className="border border-hairline p-1.5 bg-alabaster">
                  <img src={activeWork.image_url} alt={activeWork.title} className="w-full max-h-[400px] object-cover" />
                </div>
              )}
              <div className="text-base leading-[1.95] space-y-4">
                {activeWork.details.split(/\n+/).filter(Boolean).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {(activeWork.stack || []).map((t) => (
                    <span key={t} className="px-2.5 py-1 text-xs font-mono bg-alabaster border border-hairline">
                      {t}
                    </span>
                  ))}
                </div>
                {activeWork.live_url && (
                  <a
                    href={activeWork.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-ink text-paper text-xs font-medium hover:bg-copper inline-flex items-center gap-2"
                  >
                    <span>زيارة المشروع</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {copiedMsg && (
        <div className="fixed bottom-5 left-5 z-50 px-4 py-2.5 bg-ink text-paper text-xs border-r-2 border-copper">
          {copiedMsg}
        </div>
      )}
    </div>
  );
}
