# موقع شركة آرت لايف | ART LIFE (Next.js + Supabase + Vercel)

منصة متكاملة لشركة آرت لايف تتكون من:
1. **الواجهة العامة (`/`)**: مساحة النشر الحر ومعرض أعمال آرت لايف والملف التعريفي للشركة.
2. **لوحة الإدارة (`/admin`)**: محمية بكلمة مرور فقط (`ADMIN_PASSWORD`) مع جلسة موقّعة بـ HMAC-SHA256، وتتيح نشر وتعديل وحذف المنشورات وإدارة معرض الأعمال ورفع الصور مباشرة إلى Supabase Storage وتعديل هوية الموقع.

---

## خطوات الرفع على Supabase و Vercel

### 1) إعداد قاعدة البيانات في Supabase
1. أنشئ مشروعاً جديداً في [Supabase](https://supabase.com).
2. افتح **SQL Editor** والصق محتوى الملف `supabase/schema.sql` بالكامل ثم اضغط **Run** (سينشئ الجداول، سياسات الأمان RLS، وحاوية الصور `artlife-media`، والبيانات التأسيسية).
3. من **Project Settings → API** انسخ:
   - `Project URL`
   - `anon public key`
   - `service_role secret key`

### 2) الرفع على Vercel
1. ارفع هذا المشروع إلى مستودع GitHub جديد (تأكد من تشغيل `npm run build` محلياً قبل `git push` إن كنت تطور على جهازك).
2. في [Vercel](https://vercel.com)، اختر **Add New Project** واستورد المستودع.
3. أضف متغيرات البيئة التالية في **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD` (كلمة مرور لوحة الإدارة الخاصة بك)
   - `SESSION_SECRET` (نص سري عشوائي طويل لتوقيع الجلسة)
4. اضغط **Deploy**.

بعد اكتمال النشر:
- الواجهة العامة تعمل على رابط موقعك الرئيسي `/`
- لوحة الإدارة تعمل على `/admin` بكلمة المرور التي حددتها في `ADMIN_PASSWORD`.
