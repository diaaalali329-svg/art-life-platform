-- =========================================================
-- ART LIFE (آرت لايف) — Supabase PostgreSQL Schema & Seed
-- الصق هذا الملف كاملاً داخل Supabase SQL Editor واضغط Run
-- =========================================================

create extension if not exists "pgcrypto";

-- 1) جدول إعدادات الموقع والهوية (صف واحد فقط id = 1)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  brand_ar text not null default 'آرت لايف',
  founder text not null default 'م. ضياء العلي',
  headline text not null default 'نصنع المنصات الرقمية بروح هندسية وهوية لا تُشبه القوالب الجاهزة.',
  subheadline text not null default 'مساحة شركة آرت لايف الرسمية لنشر أخبارنا ومقالاتنا التقنية وإطلاقاتنا الجديدة، إلى جانب معرض أعمالنا المختارة.',
  about text not null default 'آرت لايف (ART LIFE) شركة واستوديو تقني متخصص في بناء المنصات العربية المتكاملة، متاجر الخدمات الرقمية، وحلول التجارة الإلكترونية السريعة.',
  email text not null default 'contact@artlife-studio.com',
  github text default '@diaaalali329-svg',
  location text default 'سوريا — أعمال عن بُعد',
  hero_image_url text default '/images/studio-hero.jpg',
  updated_at timestamptz not null default now()
);

-- 2) جدول المنشورات (مساحة النشر الحر)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'أخبار الشركة',
  excerpt text not null,
  content text not null,
  tags text[] not null default '{}',
  image_url text default '',
  status text not null default 'published' check (status in ('published', 'draft')),
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) جدول معرض أعمال آرت لايف
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'منصات وتجارة إلكترونية',
  year text default '2026',
  client text default 'شركة آرت لايف',
  summary text not null,
  details text not null,
  stack text[] not null default '{}',
  image_url text default '',
  live_url text default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- تفعيل Row Level Security (القراءة العامة فقط، والكتابة عبر خادم Next.js المحمي)
alter table public.site_settings enable row level security;
alter table public.posts enable row level security;
alter table public.works enable row level security;

drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings
  for select using (true);

drop policy if exists "Public read published posts" on public.posts;
create policy "Public read published posts" on public.posts
  for select using (status = 'published');

drop policy if exists "Public read works" on public.works;
create policy "Public read works" on public.works
  for select using (true);

-- إنشاء Bucket لرفع الصور في Supabase Storage
insert into storage.buckets (id, name, public)
values ('artlife-media', 'artlife-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read artlife-media" on storage.objects;
create policy "Public read artlife-media" on storage.objects
  for select using (bucket_id = 'artlife-media');

-- بيانات تأسيسية أولية
insert into public.site_settings (id) values (1)
on conflict (id) do nothing;

insert into public.posts (title, category, excerpt, content, tags, image_url, status, pinned)
select
  'إطلاق الموقع الرسمي الجديد لشركة آرت لايف بمساحة نشر حرة ومعرض أعمال متكامل',
  'أخبار الشركة',
  'خطوة جديدة في مسيرة آرت لايف: منصة تحريرية خاصة بنا ننشر فيها مستجدات مشاريعنا ورؤيتنا التقنية مباشرة.',
  E'يسعدنا الإعلان عن إطلاق الموقع الرسمي الجديد لشركة آرت لايف.

صُممت هذه المنصة لتكون مساحة النشر الخاصة بنا، بعيداً عن القوالب النمطية المكررة، مع لوحة إدارة مستقلة عبر /admin ومعرض أعمال متجدد يعرض أبرز مشاريع الشركة.',
  array['آرت لايف', 'إطلاق', 'الهوية الرقمية'],
  '/images/studio-hero.jpg',
  'published',
  true
where not exists (select 1 from public.posts);

insert into public.works (title, category, year, client, summary, details, stack, image_url, sort_order)
select
  'متجر آرت لايف للخدمات الرقمية (ART-LIFE Store)',
  'تطبيقات وخدمات رقمية',
  '2026',
  'منتج داخلي — شركة آرت لايف',
  'منصة شحن ألعاب وخدمات رقمية سريعة بنظام محفظة مزدوجة العملة وجلسات مؤمّنة بتوقيع HMAC.',
  E'منصة متكاملة لبيع البطاقات وشحن الألعاب والخدمات الرقمية بواجهة عربية كاملة (RTL) وسرعة استجابة عالية.

تعتمد على نظام محفظة مزدوجة (USD / SYP) تحافظ على ثبات الأرصدة مع إعادة تسعير آلي للمنتجات وفق سعر الصرف.',
  array['Node.js', 'Express', 'SQLite', 'Tailwind CSS', 'HMAC Auth'],
  '/images/work-store.jpg',
  1
where not exists (select 1 from public.works);

insert into public.works (title, category, year, client, summary, details, stack, image_url, sort_order)
select
  'منصة سلّتي للتسوق والتوصيل المنزلي (SALLTI)',
  'منصات وتجارة إلكترونية',
  '2026',
  'منظومة تجارة وتوصيل — آرت لايف',
  'منظومة تسوق وتوصيل منزلي متعددة البوابات تربط العملاء والمتاجر ومندوبي التوصيل بإشعارات فورية.',
  E'مشروع متكامل لإدارة تجربة التسوق المنزلي من لحظة اختيار المنتجات وحتى وصول الطلب إلى باب العميل مع بوابات مستقلة للعميل والتاجر والمندوب والإدارة.',
  array['Next.js', 'RTL UI', 'Multi-Portal', 'Notifications'],
  '/images/work-delivery.jpg',
  2
where not exists (select 1 from public.works where title like '%سلّتي%');

insert into public.works (title, category, year, client, summary, details, stack, image_url, sort_order)
select
  'نظام الهوية البصرية والتصميم الموحد لآرت لايف',
  'هوية وتصميم واجهات',
  '2025',
  'الهوية المؤسسية — آرت لايف',
  'بنية بصرية ومكتبة مكونات عربية RTL تجمع بين الطابع التحريري المعاصر والوضوح الهندسي.',
  E'تصميم وتطوير نظام بصري موحد يضبط شكل جميع منتجات شركة آرت لايف الرقمية والمطبوعة باستخدام لوحة ألوان معمارية دافئة وخطوط عربية دقيقة.',
  array['Design System', 'Arabic Typography', 'UI Architecture'],
  '/images/work-brand.jpg',
  3
where not exists (select 1 from public.works where title like '%الهوية البصرية%');
