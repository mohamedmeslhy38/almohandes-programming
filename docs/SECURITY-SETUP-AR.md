# إعداد الأمان — منصة المهندس في البرمجة

الهدف: المفتاح والإجابات ما يطلعوش برّه السيرفر أبداً. طالب فاتح الكونسول
وكاتب `sb.from('p_keys').select('*')` لازم يرجع له صفر صفوف، والمفتاح
ما يظهرش في أي رد من أي صفحة.

الترتيب مهم: امشِ بالخطوات دي بالترتيب، وما تطبقش الـ migration على
المشروع الحقيقي قبل ما تجرّبها (الخطوة ٥).

---

## ١) لفّ مفتاح OpenRouter (إلزامي، قبل أي حاجة)

المفتاح الحالي كان بيُقرأ في المتصفح (`orKey()` في `app.js` بيجيبه من
`p_secrets`)، يعني أي طالب مسجّل يقدر يشوفه. اعتبره مكشوفاً:

1. ادخل [openrouter.ai](https://openrouter.ai) ← **Keys** ← اعمل
   **Delete / Revoke** للمفتاح القديم.
2. اعمل مفتاح جديد، وحدّد له **Credit limit** صغير لو متاح، عشان لو
   حصل تسريب الخسارة تبقى محدودة.
3. المفتاح الجديد ما يتحطش في الكود ولا في `p_secrets` ولا في أي ملف
   في الريبو. مكانه الوحيد: Secret على Edge Function (الخطوة الجاية).
4. بعد ما الـ proxy يشتغل (خطوة ٣)، امسح الصف القديم من قاعدة البيانات:
   ```sql
   delete from public.p_secrets where name = 'openrouter';
   ```
   (مفاتيح Gemini اللي في `p_secrets` عن طريق `p_key_set` دي شغل
   السيرفر `ai9` وبتفضل زي ما هي — دي مش بتتقرأ في المتصفح.)

## ٢) حط المفتاح كـ Secret

من جهازك (Supabase CLI مربوطة بالمشروع):

```bash
supabase secrets set OPENROUTER_API_KEY=sk-or-...المفتاح-الجديد...
supabase secrets set ALLOWED_ORIGINS=https://mohamedmeslhy38.github.io
supabase secrets set APP_URL=https://mohamedmeslhy38.github.io
```

- `ALLOWED_ORIGINS`: دومين الموقع الحقيقي بس، مفصول بفواصل لو أكتر من
  دومين. ما تحطش `*` أبداً. لو الموقع على دومين تاني غير GitHub Pages
  غيّره هنا وفي القيمة الافتراضية جوه `index.ts`.
- أو من الداشبورد: **Edge Functions ← Secrets**.

## ٣) انشر الـ Edge Function

```bash
supabase functions deploy ai-proxy
```

الملف: `supabase/functions/ai-proxy/index.ts`. الدالة:

- بترفض أي طلب من غير JWT صالح (401)، وأي حساب مش أدمن (403) —
  التحقق بـ `p_isadm()` وبعده fallback على `p_profiles.role`.
- بتقبل نفس شكل `ai(content, models, say)`:
  `{ content, models }` وترجع `{ text, model }`.
- النماذج مقيدة بقائمة الموديلات المجانية (نفس `VM`/`TM` في `app.js`)،
  وفيه حد لحجم الطلب وعدد الطلبات في الدقيقة.
- المفتاح ما بيظهرش في أي رد، ولا حتى في رسائل الخطأ.

> ملحوظة: الدالة الموجودة `ai9` (مساعد الطلبة + OCR) بتفضل شغالة زي ما
> هي، دي دالة جديدة جنبها لشغل الأدمن (استخراج أسئلة من نص + تصحيح
> المقالي) اللي كان بيستخدم المفتاح في المتصفح.

## ٤) عدّل الفرونت (في نفس النشر مع الخطوة ٥)

في `app.js`:

1. امسح `orKey()` و `ORKEY` نهائياً، واستبدل جسم `ai()` بده
   (نفس التوقيع ونفس الرجوع — نص — فباقي الكود مش هيتغير):

   ```js
   async function ai(content, models, say) {
     say && say('🤖 جارٍ التحليل...');
     const { data, error } = await sb.functions.invoke('ai-proxy',
       { body: { content, models } });
     if (error) {
       let m = 'تعذر الاتصال بالسيرفر';
       try { const j = await error.context.json(); if (j?.error) m = j.error; }
       catch (_) { if (error.message) m = error.message; }
       throw new Error(m);
     }
     if (!data?.text) throw new Error(data?.error || 'رد غير مفهوم');
     return data.text;
   }
   ```

2. صفحات الطالب تقرأ الاختبارات من `p_exams_public` مش `p_exams`
   (الجدول الأساسي بقى للأدمن بس عشان كود الدخول ما يتسربش):
   استبدل `sb.from('p_exams')` بـ `sb.from('p_exams_public')` في
   مسارات الطالب (`/exams`، `/exam`، `/me`)، وسيب مسارات الأدمن زي ما هي.
3. اتأكد إن مفيش أي مكان تاني بيقرأ `p_secrets` أو `p_keys` أو
   `p_rubrics` أو `p_bank` بحساب طالب — دول بقوا أدمن فقط.

## ٥) طبّق Migration الـ RLS

الملف: `supabase/migrations/20261226000000_rls_hardening.sql`

قبل ما تشغّلها:

1. **خد نسخة من السياسات الحالية** (الـ migration بتمسح كل السياسات
   القديمة على الجداول التسعة، لأن Postgres بيجمع السياسات بـ OR —
   سياسة واحدة قديمة «اسمح للكل» تبوّظ كل حاجة):
   ```sql
   select tablename, policyname, cmd, roles, qual, with_check
   from pg_policies where schemaname = 'public' order by tablename;
   ```
   احفظ النتيجة، ولو فيه سياسة قديمة لسه محتاجها ضيفها في ملف
   الـ migration نفسه.
2. **اتأكد من أسماء الأعمدة** (الافتراضات مكتوبة في أول الملف):
   ```sql
   select table_name, column_name, data_type
   from information_schema.columns
   where table_schema = 'public'
     and table_name in ('p_secrets','p_keys','p_rubrics','p_bank','p_exams',
                        'p_questions','p_files','p_profiles','p_attempts')
   order by table_name, ordinal_position;
   ```
   أهم حاجة: عمود الكود في `p_exams` (مش لازم يكون اسمه `code` —
   الـ view بيختار أعمدة آمنة بالاسم، فأي عمود حساس بيبقى مخفي
   تلقائياً)، وعمود `grade` في `p_files`، ونوع `p_questions.exam_id`
   (مفترض رقم؛ لو UUID عدّل توقيع `p_sec_can_see_exam`).
3. **راجع دوال الـ RPC** اللي الطالب بيناديها (`p_submit`،
   `p_set_grade`، `p_isadm`، `p_key_set`...): لازم تكون
   `SECURITY DEFINER` مع `search_path` مثبت، وكل واحدة تتأكد بنفسها
   من الصلاحية — لأنها بتتخطى الـ RLS:
   ```sql
   select proname, prosecdef, proconfig from pg_proc
   where proname in ('p_isadm','p_submit','p_set_grade','p_set_open',
                     'p_key_set','p_key_has');
   ```
4. جرّب على نسخة تجريبية / فرع Supabase لو متاح، أو على الأقل في وقت
   مفيهوش امتحان شغال. بعدين:
   ```bash
   supabase db push
   ```
   أو الصق الملف في **SQL Editor** وشغّله (هو transaction واحدة، لو
   حصل خطأ مش هيتطبق نصه).
5. شغّل استعلامات الـ VERIFY اللي في آخر الملف واتأكد إن
   `relrowsecurity = true` للجداول التسعة ومفيش grants لـ `anon`.

## ٦) اقفل Storage Bucket الملفات

RLS على `p_files` بيحمي صفوف البيانات بس. لو الـ bucket **Public**،
أي حد معاه لينك الملف ينزّله من غير تسجيل دخول:

```sql
select id, name, public from storage.buckets;
```

1. خلّي bucket الملفات **Private** من الداشبورد.
2. التنزيل يبقى بـ Signed URL قصير العمر بعد التحقق من صف `p_files`:
   ```js
   const { data } = await sb.storage.from('<bucket>')
     .createSignedUrl(path, 300); // ٥ دقايق
   ```
3. ضيف سياسات `storage.objects` على نفس منطق الصف (طالب معتمد +
   نفس الصف) — قالب جاهز للتعديل موجود في آخر ملف الـ migration
   (قسم ١٠). عدّل اسم الـ bucket واتفاقية المجلدات (`g1/…`، `bac/…`،
   `all/…`) حسب تنظيمك الفعلي.

## ٧) مصفوفة الاختبار (حسابات تجريبية)

اعمل ٤ حسابات: **زائر** (من غير دخول)، **طالب قيد المراجعة**
(`approved=false`)، **طالب معتمد صف تاني**، **طالب معتمد نفس الصف**،
و**حسابك الأدمن**. جرّب من الكونسول في المتصفح (`sb.from(...)`) ومن
الواجهة نفسها:

| المحاولة | زائر | قيد المراجعة | معتمد صف تاني | معتمد نفس الصف | أدمن |
|---|---|---|---|---|---|
| قراءة `p_secrets` | ❌ | ❌ | ❌ | ❌ | ❌ من المتصفح (سيرفر بس) |
| قراءة `p_keys` / `p_rubrics` / `p_bank` | ❌ | ❌ | ❌ | ❌ | ✅ |
| قراءة `p_exams` (الجدول) | ❌ | ❌ | ❌ | ❌ | ✅ |
| قراءة `p_exams_public` | ❌ | فاضي | اختبارات صفه بس | اختبارات صفه | الكل |
| أسئلة اختبار لسه ما فتحش | ❌ | ❌ | ❌ | ❌ | ✅ |
| أسئلة اختبار مفتوح لصفه | ❌ | ❌ | ❌ | ✅ | ✅ |
| `p_files` لصف تاني | ❌ | ❌ | ❌ | ❌ | ✅ |
| ملف صفه + تنزيله | ❌ | ❌ | ❌ | ✅ | ✅ |
| بروفايل طالب تاني | ❌ | ❌ | ❌ | ❌ | ✅ |
| تعديل `role`/`approved` لنفسه | — | ❌ | ❌ | ❌ | ✅ |
| محاولات طالب تاني (`p_attempts`) | ❌ | ❌ | ❌ | ❌ | ✅ |
| إدخال/تعديل محاولة مباشرة (تزوير درجة) | ❌ | ❌ | ❌ | ❌ | ✅ |
| تسليم اختبار من الواجهة (`p_submit`) | ❌ | ❌ | ❌ | ✅ | — |
| نداء `ai-proxy` | 401 | 403 | 403 | 403 | ✅ ويرجع نص |
| استخراج أسئلة من نص + تصحيح مقالي (أدمن) | — | — | — | — | ✅ |
| مساعد الطلبة + OCR (`ai9`) | حسب إعداده | | | | ✅ |

أي خانة تطلع عكس الجدول = وقّف ومتكملش نشر لحد ما تتصلح. أهم ٣ خانات:
`p_secrets`، `p_keys`، وتعديل `approved` لنفسه.

## ٨) بعد النشر

- راقب **Edge Functions ← ai-proxy ← Logs** أول يومين (الأخطاء بتتسجل
  بالحالة والموديل بس، من غير مفاتيح ولا محتوى).
- لو غيّرت دومين الموقع، حدّث `ALLOWED_ORIGINS`.
- أي جدول جديد فيه بيانات حساسة: فعّل RLS من أول يوم واكتب سياساته في
  migration — الافتراضي من غير RLS يعني مفتوح لأي حد معاه المفتاح
  العام (وهو موجود في كود الموقع أصلاً).
- المفتاح العام (publishable/anon) وجوده في الفرونت طبيعي ومش سر —
  الحماية الحقيقية هي الـ RLS + الـ JWT. اللي ممنوع يظهر في الفرونت
  نهائياً: `service_role` key وأي مفتاح API خارجي.
