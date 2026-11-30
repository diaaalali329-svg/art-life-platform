"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, ExternalLink, KeyRound, LogOut, PenSquare, Sliders, Upload } from "lucide-react";
import type { PostItem, SiteSettings, WorkItem } from "@/lib/types";

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [supabaseReady, setSupabaseReady] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<"posts" | "works" | "settings">("posts");
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [works, setWorks] = useState<WorkItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState("");

  // Post form state
  const [editPostId, setEditPostId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postCat, setPostCat] = useState("أخبار الشركة");
  const [postStatus, setPostStatus] = useState<"published" | "draft">("published");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postTags, setPostTags] = useState("");
  const [postImg, setPostImg] = useState("");
  const [postPinned, setPostPinned] = useState(false);

  // Work form state
  const [editWorkId, setEditWorkId] = useState<string | null>(null);
  const [workTitle, setWorkTitle] = useState("");
  const [workCat, setWorkCat] = useState("منصات وتجارة إلكترونية");
  const [workYear, setWorkYear] = useState("2026");
  const [workClient, setWorkClient] = useState("");
  const [workSummary, setWorkSummary] = useState("");
  const [workDetails, setWorkDetails] = useState("");
  const [workStack, setWorkStack] = useState("");
  const [workImg, setWorkImg] = useState("");
  const [workLink, setWorkLink] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchAll = useCallback(async () => {
    const [pRes, wRes, sRes] = await Promise.all([
      fetch("/api/posts?all=1", { cache: "no-store" }),
      fetch("/api/works", { cache: "no-store" }),
      fetch("/api/settings", { cache: "no-store" }),
    ]);
    if (pRes.ok) {
      const d = await pRes.json();
      setPosts(d.posts || []);
    }
    if (wRes.ok) {
      const d = await wRes.json();
      setWorks(d.works || []);
    }
    if (sRes.ok) {
      const d = await sRes.json();
      setSettings(d.settings || null);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setSupabaseReady(Boolean(d.supabaseConfigured));
        if (d.authenticated) fetchAll();
      })
      .finally(() => setChecking(false));
  }, [fetchAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
      setPassword("");
      await fetchAll();
      notify("تم تسجيل الدخول إلى لوحة التحكم");
    } else {
      const err = await res.json().catch(() => ({}));
      setLoginError(err.error || "كلمة المرور غير صحيحة");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  async function uploadImageFile(file: File, onUrl: (url: string) => void) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const d = await res.json();
      onUrl(d.url);
      notify("تم رفع الصورة إلى Supabase Storage");
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || "تعذر رفع الصورة");
    }
  }

  function resetPostForm() {
    setEditPostId(null);
    setPostTitle("");
    setPostCat("أخبار الشركة");
    setPostStatus("published");
    setPostExcerpt("");
    setPostContent("");
    setPostTags("");
    setPostImg("");
    setPostPinned(false);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: postTitle,
      category: postCat,
      status: postStatus,
      excerpt: postExcerpt,
      content: postContent,
      tags: postTags.split(/[,،]/).map((t) => t.trim()).filter(Boolean),
      image_url: postImg,
      pinned: postPinned,
    };
    const url = editPostId ? `/api/posts/${editPostId}` : "/api/posts";
    const method = editPostId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetPostForm();
      await fetchAll();
      notify(editPostId ? "تم تحديث المنشور" : "تم نشر المحتوى بنجاح");
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || "حدث خطأ أثناء الحفظ");
    }
  }

  async function handleDeletePost(id: string) {
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchAll();
      notify("تم حذف المنشور");
    }
  }

  function resetWorkForm() {
    setEditWorkId(null);
    setWorkTitle("");
    setWorkCat("منصات وتجارة إلكترونية");
    setWorkYear("2026");
    setWorkClient("");
    setWorkSummary("");
    setWorkDetails("");
    setWorkStack("");
    setWorkImg("");
    setWorkLink("");
  }

  async function handleSaveWork(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: workTitle,
      category: workCat,
      year: workYear,
      client: workClient,
      summary: workSummary,
      details: workDetails,
      stack: workStack.split(/[,،]/).map((t) => t.trim()).filter(Boolean),
      image_url: workImg,
      live_url: workLink,
    };
    const url = editWorkId ? `/api/works/${editWorkId}` : "/api/works";
    const method = editWorkId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetWorkForm();
      await fetchAll();
      notify(editWorkId ? "تم تحديث المشروع" : "تمت إضافة المشروع لمعرض الأعمال");
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || "حدث خطأ أثناء الحفظ");
    }
  }

  async function handleDeleteWork(id: string) {
    const res = await fetch(`/api/works/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchAll();
      notify("تم حذف المشروع");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify("تم حفظ إعدادات الموقع");
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || "حدث خطأ أثناء حفظ الإعدادات");
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-studio text-alabaster flex items-center justify-center text-sm">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-studio text-alabaster flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-studiocard border border-studioline p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono text-copper uppercase tracking-widest">
              <KeyRound className="w-3.5 h-3.5" />
              <span>ART LIFE / ADMIN</span>
            </div>
            <h1 className="text-xl font-bold text-paper">الدخول إلى إدارة آرت لايف</h1>
            <p className="text-xs text-alabaster/60">أدخل كلمة مرور الإدارة للمتابعة إلى لوحة النشر ومعرض الأعمال.</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-alabaster/80 mb-2">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="••••••••"
                className="w-full bg-studio border border-studioline px-4 py-3 text-sm text-paper focus:outline-none focus:border-copper"
              />
              {loginError && <p className="text-xs text-red-400 mt-2">{loginError}</p>}
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-copper hover:bg-copperdark text-paper text-sm font-semibold transition-colors"
            >
              فتح لوحة التحكم
            </button>
          </form>
          <div className="pt-4 border-t border-studioline text-center">
            <Link href="/" className="text-xs text-alabaster/60 hover:text-paper underline underline-offset-4">
              العودة إلى الواجهة العامة
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-studio text-alabaster flex flex-col">
      <header className="sticky top-0 z-40 bg-studiocard border-b border-studioline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border border-copper flex items-center justify-center text-copper font-mono text-xs font-bold">
              AL
            </div>
            <div>
              <div className="text-sm font-bold text-paper">استوديو إدارة آرت لايف</div>
              <div className="text-[11px] text-alabaster/50 font-mono">/admin</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="px-3.5 py-2 text-xs border border-studioline hover:border-alabaster/50 inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>الموقع العام</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 text-xs bg-red-950/60 border border-red-900/70 text-red-200 hover:bg-red-900/70 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 border-t border-studioline flex gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab("posts")}
            className={`px-4 py-3 text-xs sm:text-sm border-b-2 inline-flex items-center gap-2 ${
              tab === "posts" ? "border-copper text-paper" : "border-transparent text-alabaster/60"
            }`}
          >
            <PenSquare className="w-4 h-4" />
            <span>المنشورات ({posts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("works")}
            className={`px-4 py-3 text-xs sm:text-sm border-b-2 inline-flex items-center gap-2 ${
              tab === "works" ? "border-copper text-paper" : "border-transparent text-alabaster/60"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>معرض الأعمال ({works.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`px-4 py-3 text-xs sm:text-sm border-b-2 inline-flex items-center gap-2 ${
              tab === "settings" ? "border-copper text-paper" : "border-transparent text-alabaster/60"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>هوية الموقع</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 flex-1 space-y-6">
        {!supabaseReady && (
          <div className="p-4 bg-amber-950/50 border border-amber-800/70 text-amber-200 text-xs leading-relaxed">
            تنبيه: لم يتم ضبط متغيرات بيئة Supabase بعد. أضف{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> و{" "}
            <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> في Vercel لحفظ التغييرات في قاعدة البيانات.
          </div>
        )}

        {tab === "posts" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleSavePost} className="lg:col-span-5 bg-studiocard border border-studioline p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-studioline pb-3">
                <h2 className="text-base font-bold text-paper">{editPostId ? "تعديل المنشور" : "نشر محتوى جديد"}</h2>
                {editPostId && (
                  <button type="button" onClick={resetPostForm} className="text-xs underline text-alabaster/60">
                    إلغاء
                  </button>
                )}
              </div>
              <input
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                required
                placeholder="عنوان المنشور *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={postCat}
                  onChange={(e) => setPostCat(e.target.value)}
                  required
                  placeholder="التصنيف"
                  className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
                />
                <select
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value as "published" | "draft")}
                  className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
                >
                  <option value="published">منشور للجميع</option>
                  <option value="draft">مسودة</option>
                </select>
              </div>
              <textarea
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                required
                rows={2}
                placeholder="ملخص قصير *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <textarea
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                required
                rows={6}
                placeholder="المحتوى الكامل *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <input
                value={postTags}
                onChange={(e) => setPostTags(e.target.value)}
                placeholder="الوسوم (مفصولة بفاصلة)"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <div className="flex gap-2">
                <input
                  value={postImg}
                  onChange={(e) => setPostImg(e.target.value)}
                  placeholder="رابط صورة الغلاف أو ارفع من جهازك"
                  className="flex-1 bg-studio border border-studioline px-3 py-2 text-xs text-paper"
                />
                <label className="px-3 py-2 bg-studio border border-studioline hover:border-copper text-xs cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-copper" />
                  <span>رفع</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImageFile(f, setPostImg);
                    }}
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={postPinned}
                  onChange={(e) => setPostPinned(e.target.checked)}
                  className="accent-copper"
                />
                <span>تثبيت كمنشور رئيسي في أعلى الصفحة</span>
              </label>
              <button type="submit" className="w-full py-3 bg-copper hover:bg-copperdark text-paper text-sm font-semibold">
                {editPostId ? "حفظ التعديلات" : "نشر الآن"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {posts.map((p) => (
                <div key={p.id} className="bg-studiocard border border-studioline p-4 flex flex-col sm:flex-row justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] text-alabaster/60">
                      <span className="text-copper">{p.status === "published" ? "منشور" : "مسودة"}</span>
                      {p.pinned && <span>• مثبّت</span>}
                      <span>• {p.category}</span>
                    </div>
                    <div className="text-sm font-bold text-paper truncate">{p.title}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditPostId(p.id);
                        setPostTitle(p.title);
                        setPostCat(p.category);
                        setPostStatus(p.status);
                        setPostExcerpt(p.excerpt);
                        setPostContent(p.content);
                        setPostTags((p.tags || []).join("، "));
                        setPostImg(p.image_url || "");
                        setPostPinned(Boolean(p.pinned));
                      }}
                      className="px-3 py-1.5 text-xs bg-studio border border-studioline hover:border-copper"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(p.id)}
                      className="px-3 py-1.5 text-xs bg-red-950/50 border border-red-900/60 text-red-300"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "works" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleSaveWork} className="lg:col-span-5 bg-studiocard border border-studioline p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-studioline pb-3">
                <h2 className="text-base font-bold text-paper">{editWorkId ? "تعديل المشروع" : "إضافة مشروع للمعرض"}</h2>
                {editWorkId && (
                  <button type="button" onClick={resetWorkForm} className="text-xs underline text-alabaster/60">
                    إلغاء
                  </button>
                )}
              </div>
              <input
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                required
                placeholder="اسم المشروع *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={workCat}
                  onChange={(e) => setWorkCat(e.target.value)}
                  required
                  placeholder="التصنيف"
                  className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
                />
                <input
                  value={workYear}
                  onChange={(e) => setWorkYear(e.target.value)}
                  placeholder="السنة"
                  className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper font-mono"
                />
              </div>
              <input
                value={workClient}
                onChange={(e) => setWorkClient(e.target.value)}
                placeholder="الجهة / نوع المشروع"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <textarea
                value={workSummary}
                onChange={(e) => setWorkSummary(e.target.value)}
                required
                rows={2}
                placeholder="نبذة مختصرة *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <textarea
                value={workDetails}
                onChange={(e) => setWorkDetails(e.target.value)}
                required
                rows={4}
                placeholder="التفاصيل الكاملة *"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <input
                value={workStack}
                onChange={(e) => setWorkStack(e.target.value)}
                placeholder="التقنيات (Node.js, Next.js, Supabase)"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-xs font-mono text-paper"
              />
              <input
                value={workLink}
                onChange={(e) => setWorkLink(e.target.value)}
                placeholder="رابط المشروع (اختياري)"
                className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-xs font-mono text-paper"
              />
              <div className="flex gap-2">
                <input
                  value={workImg}
                  onChange={(e) => setWorkImg(e.target.value)}
                  placeholder="رابط صورة المشروع أو ارفع صورة"
                  className="flex-1 bg-studio border border-studioline px-3 py-2 text-xs text-paper"
                />
                <label className="px-3 py-2 bg-studio border border-studioline hover:border-copper text-xs cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-copper" />
                  <span>رفع</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImageFile(f, setWorkImg);
                    }}
                  />
                </label>
              </div>
              <button type="submit" className="w-full py-3 bg-copper hover:bg-copperdark text-paper text-sm font-semibold">
                {editWorkId ? "حفظ التعديلات" : "إضافة للمعرض"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {works.map((w) => (
                <div key={w.id} className="bg-studiocard border border-studioline p-4 flex flex-col sm:flex-row justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] text-alabaster/60">
                      {w.category} • <span className="font-mono text-copper">{w.year}</span>
                    </div>
                    <div className="text-sm font-bold text-paper truncate">{w.title}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditWorkId(w.id);
                        setWorkTitle(w.title);
                        setWorkCat(w.category);
                        setWorkYear(w.year || "");
                        setWorkClient(w.client || "");
                        setWorkSummary(w.summary);
                        setWorkDetails(w.details);
                        setWorkStack((w.stack || []).join(", "));
                        setWorkImg(w.image_url || "");
                        setWorkLink(w.live_url || "");
                      }}
                      className="px-3 py-1.5 text-xs bg-studio border border-studioline hover:border-copper"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWork(w.id)}
                      className="px-3 py-1.5 text-xs bg-red-950/50 border border-red-900/60 text-red-300"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "settings" && settings && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl bg-studiocard border border-studioline p-6 space-y-4">
            <h2 className="text-base font-bold text-paper border-b border-studioline pb-3">إعدادات هوية الموقع</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                value={settings.brand_ar}
                onChange={(e) => setSettings({ ...settings, brand_ar: e.target.value })}
                placeholder="اسم الشركة"
                className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
              <input
                value={settings.founder}
                onChange={(e) => setSettings({ ...settings, founder: e.target.value })}
                placeholder="المؤسس"
                className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
            </div>
            <textarea
              rows={2}
              value={settings.headline}
              onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
              placeholder="العنوان الرئيسي"
              className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
            />
            <textarea
              rows={2}
              value={settings.subheadline}
              onChange={(e) => setSettings({ ...settings, subheadline: e.target.value })}
              placeholder="النص التعريفي"
              className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
            />
            <textarea
              rows={3}
              value={settings.about}
              onChange={(e) => setSettings({ ...settings, about: e.target.value })}
              placeholder="عن الشركة"
              className="w-full bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                placeholder="البريد الإلكتروني"
                className="bg-studio border border-studioline px-3.5 py-2.5 text-xs font-mono text-paper"
              />
              <input
                value={settings.github}
                onChange={(e) => setSettings({ ...settings, github: e.target.value })}
                placeholder="GitHub"
                className="bg-studio border border-studioline px-3.5 py-2.5 text-xs font-mono text-paper"
              />
              <input
                value={settings.location}
                onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                placeholder="الموقع"
                className="bg-studio border border-studioline px-3.5 py-2.5 text-sm text-paper"
              />
            </div>
            <button type="submit" className="px-6 py-2.5 bg-copper hover:bg-copperdark text-paper text-sm font-semibold">
              حفظ الإعدادات
            </button>
          </form>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 px-4 py-3 bg-studiocard border border-copper text-paper text-xs shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}