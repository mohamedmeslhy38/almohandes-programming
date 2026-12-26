-- =============================================================================
-- 20261226010000_developments.sql
-- جداول تطويرات منصة «المهندس في البرمجة»:
--   p_study_plans       خطط مذاكرة الطالب
--   p_practice_progress تقدّم التدريب/التمارين
--   p_certificates      شهادات (الأدمن بس اللي يصدرها)
--   p_code_tests        اختبارات/تجارب كود الطالب
--
-- RLS: كل طالب يشوف ويعدّل صفوفه هو بس (student_id = auth.uid())،
-- والأدمن (p_profiles.role = 'admin') يشوف ويدير الكل.
-- الشهادات: الطالب يقرأ شهاداته بس، والإصدار/التعديل/الحذف للأدمن فقط
-- عشان محدش يزوّر شهادة لنفسه.
--
-- IDEMPOTENT: آمن يتشغّل أكتر من مرة (if not exists / drop policy if exists).
-- افتراضات: schema public، وجدول p_profiles(id, role) موجود أصلاً.
-- =============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0) مساعد: هل المستخدم الحالي أدمن؟ SECURITY DEFINER عشان سياسات RLS
--    تقدر تبص على p_profiles من غير ما تلف في RLS بتاعته.
-- ----------------------------------------------------------------------------
create or replace function public.p_dev_is_admin()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.p_profiles
    where id = auth.uid() and role = 'admin'
  )
$$;

create or replace function public.p_dev_touch_updated_at()
returns trigger
language plpgsql set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

-- ----------------------------------------------------------------------------
-- 1) p_study_plans — خطط المذاكرة
-- ----------------------------------------------------------------------------
create table if not exists public.p_study_plans (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  grade       text check (grade in ('g1', 'bac')),
  subject     text not null default 'programming',
  goal        text,
  items       jsonb not null default '[]'::jsonb,   -- [{lesson, done, due_at, note}]
  starts_on   date,
  ends_on     date,
  status      text not null default 'active'
              check (status in ('active', 'paused', 'done', 'archived')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

-- ----------------------------------------------------------------------------
-- 2) p_practice_progress — تقدّم التدريب لكل درس/مهارة
-- ----------------------------------------------------------------------------
create table if not exists public.p_practice_progress (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references auth.users (id) on delete cascade,
  grade         text check (grade in ('g1', 'bac')),
  unit          text,
  lesson        text not null check (char_length(lesson) between 1 and 200),
  skill         text,
  attempts      integer not null default 0 check (attempts >= 0),
  correct       integer not null default 0 check (correct >= 0),
  best_score    numeric check (best_score is null or best_score >= 0),
  max_score     numeric check (max_score is null or max_score > 0),
  mastery       text not null default 'new'
                check (mastery in ('new', 'learning', 'good', 'mastered')),
  last_practiced_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (correct <= attempts),
  unique (student_id, lesson, skill)
);

-- ----------------------------------------------------------------------------
-- 3) p_certificates — الشهادات (إصدار أدمن فقط)
-- ----------------------------------------------------------------------------
create table if not exists public.p_certificates (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  grade         text check (grade in ('g1', 'bac')),
  reason        text,                                -- سبب/مناسبة الشهادة
  score         numeric check (score is null or score >= 0),
  max_score     numeric check (max_score is null or max_score > 0),
  serial        text unique,                         -- رقم تسلسلي للتحقق
  issued_by     uuid references auth.users (id) on delete set null,
  issued_at     timestamptz not null default now(),
  revoked_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4) p_code_tests — تجارب/اختبارات كود الطالب
-- ----------------------------------------------------------------------------
create table if not exists public.p_code_tests (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references auth.users (id) on delete cascade,
  title         text check (title is null or char_length(title) <= 200),
  language      text not null default 'python'
                check (language in ('python', 'javascript', 'html', 'css', 'other')),
  code          text not null default '',
  stdin         text,
  stdout        text,
  stderr        text,
  passed        boolean,
  score         numeric check (score is null or score >= 0),
  max_score     numeric check (max_score is null or max_score > 0),
  lesson        text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5) فهارس
-- ----------------------------------------------------------------------------
create index if not exists p_study_plans_student_idx
  on public.p_study_plans (student_id, status, created_at desc);
create index if not exists p_practice_progress_student_idx
  on public.p_practice_progress (student_id, last_practiced_at desc);
create index if not exists p_practice_progress_lesson_idx
  on public.p_practice_progress (grade, lesson);
create index if not exists p_certificates_student_idx
  on public.p_certificates (student_id, issued_at desc);
create index if not exists p_code_tests_student_idx
  on public.p_code_tests (student_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 6) updated_at تلقائياً
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['p_study_plans','p_practice_progress','p_certificates','p_code_tests']
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format(
      'create trigger %I before update on public.%I
         for each row execute function public.p_dev_touch_updated_at()',
      t || '_touch', t);
  end loop;
end
$$;

-- ----------------------------------------------------------------------------
-- 7) RLS — صفوف الطالب نفسه أو الأدمن
-- ----------------------------------------------------------------------------
alter table public.p_study_plans       enable row level security;
alter table public.p_practice_progress enable row level security;
alter table public.p_certificates      enable row level security;
alter table public.p_code_tests        enable row level security;

-- خطط المذاكرة + تقدّم التدريب + اختبارات الكود: CRUD لصاحب الصف أو الأدمن
do $$
declare t text;
begin
  foreach t in array array['p_study_plans','p_practice_progress','p_code_tests']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete', t);

    execute format(
      'create policy %I on public.%I for select to authenticated
         using (student_id = auth.uid() or public.p_dev_is_admin())',
      t || '_select', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated
         with check (student_id = auth.uid() or public.p_dev_is_admin())',
      t || '_insert', t);
    execute format(
      'create policy %I on public.%I for update to authenticated
         using (student_id = auth.uid() or public.p_dev_is_admin())
         with check (student_id = auth.uid() or public.p_dev_is_admin())',
      t || '_update', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated
         using (student_id = auth.uid() or public.p_dev_is_admin())',
      t || '_delete', t);
  end loop;
end
$$;

-- الشهادات: قراءة لصاحبها أو الأدمن — كتابة للأدمن بس
drop policy if exists p_certificates_select on public.p_certificates;
drop policy if exists p_certificates_insert on public.p_certificates;
drop policy if exists p_certificates_update on public.p_certificates;
drop policy if exists p_certificates_delete on public.p_certificates;

create policy p_certificates_select on public.p_certificates
  for select to authenticated
  using (student_id = auth.uid() or public.p_dev_is_admin());
create policy p_certificates_insert on public.p_certificates
  for insert to authenticated
  with check (public.p_dev_is_admin());
create policy p_certificates_update on public.p_certificates
  for update to authenticated
  using (public.p_dev_is_admin())
  with check (public.p_dev_is_admin());
create policy p_certificates_delete on public.p_certificates
  for delete to authenticated
  using (public.p_dev_is_admin());

-- ----------------------------------------------------------------------------
-- 8) صلاحيات الجداول (RLS هي الحارس الفعلي؛ anon مالوش حاجة هنا)
-- ----------------------------------------------------------------------------
revoke all on public.p_study_plans, public.p_practice_progress,
              public.p_certificates, public.p_code_tests
  from anon;
grant select, insert, update, delete
  on public.p_study_plans, public.p_practice_progress,
     public.p_certificates, public.p_code_tests
  to authenticated;

commit;

-- تحقق سريع بعد التشغيل (اختياري):
--   select tablename, rowsecurity from pg_tables
--    where tablename like 'p\_%' order by 1;
--   select polname, polrelid::regclass from pg_policy
--    where polrelid::regclass::text like 'p_%' order by 2,1;
