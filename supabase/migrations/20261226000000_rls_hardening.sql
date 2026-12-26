-- =============================================================================
-- 20261226000000_rls_hardening.sql
-- Row Level Security hardening for the Almohandes programming platform.
--
-- WHY: the browser (anon/publishable key + student JWTs) talks to PostgREST
-- directly, so RLS is the ONLY thing standing between a student and:
--   p_secrets  (API keys — app.js orKey() used to read the OpenRouter key!)
--   p_keys     (correct answers for mcq/tf/short)
--   p_rubrics  (model answers for essay/code)
--   p_bank     (question bank incl. its `answer` column)
--   p_exams    (incl. any access-code column — students use a view instead)
-- Hiding buttons in the UI does not stop `sb.from('p_keys').select('*')`
-- from the console. These policies do.
--
-- -----------------------------------------------------------------------------
-- ASSUMPTIONS (verify before running — see VERIFY block at the bottom):
--   * Tables live in schema `public` with these columns (from app.js/bank.js):
--       p_profiles(id uuid PK = auth.users.id, username, full_name,
--                  role text 'admin'|'student', grade text 'g1'|'bac'|null,
--                  approved boolean, phone ...)
--       p_exams   (id, title, description, duration_min, grade
--                  'g1'|'bac'|'all', opens_at, closes_at, [code/access_code])
--       p_questions(id, exam_id -> p_exams.id, type, body, options jsonb,
--                  points, pos)          -- NO answer column here by design
--       p_keys    (question_id -> p_questions.id, answer)
--       p_rubrics (question_id -> p_questions.id, answer)
--       p_bank    (id, type, body, options, answer, rubric, points, subject,
--                  unit, difficulty, grade)
--       p_files   (id, title/name, grade 'g1'|'bac'|'all', size, url/path ...)
--       p_attempts(id, exam_id, student_id uuid, answers jsonb, auto_score,
--                  manual_score, max_score, feedback jsonb, submitted_at)
--       p_secrets (name text PK, value text)
--   * public.p_isadm() already exists, takes no arguments, returns boolean,
--     is SECURITY DEFINER, and checks auth.uid() (keys.js calls it via RPC).
--   * Exam submission goes through the SECURITY DEFINER RPC p_submit(eid,ans),
--     profile creation through a signup trigger or RPC, grade change through
--     p_set_grade(g), platform open/close through p_set_open(v), AI key
--     storage through p_key_set/p_key_has. SECURITY DEFINER functions owned
--     by `postgres` bypass RLS (we deliberately do NOT use FORCE ROW LEVEL
--     SECURITY, which would break those RPCs) — so audit those functions:
--     each must check p_isadm()/ownership itself and pin search_path.
--   * Grades are exactly 'g1', 'bac', and 'all' (GR in app.js).
--
-- FRONTEND CHANGES REQUIRED TOGETHER WITH THIS MIGRATION (else pages break):
--   1. Students must read exams from public.p_exams_public, not p_exams
--      (admin screens may keep reading p_exams). Replace student-side
--      `sb.from('p_exams')` with `sb.from('p_exams_public')`.
--   2. Delete orKey()/ORKEY from app.js; ai() must call the ai-proxy Edge
--      Function (see supabase/functions/ai-proxy/index.ts header).
--   3. Students get NO direct INSERT/UPDATE on p_attempts (scores could be
--      forged) — submission must stay on the p_submit RPC.
--
-- IDEMPOTENCY: safe to re-run. Existing policies on the tables below are
-- dropped first, because Postgres ORs permissive policies together — one
-- leftover "allow all" policy would silently defeat everything here.
-- !!! That drop is destructive to any custom policy you added by hand.
--     Snapshot first (query in docs/SECURITY-SETUP-AR.md) and re-add any
--     policy you still need, in this file, so it stays versioned.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 0) Helper functions (SECURITY DEFINER so policies can look up the caller's
--    profile / an exam's grade without recursing into RLS on those tables).
--    search_path is pinned; they only ever expose the caller's own facts.
-- -----------------------------------------------------------------------------
create or replace function public.p_sec_my_grade()
returns text
language sql stable security definer set search_path = public, pg_temp
as $$ select grade from public.p_profiles where id = auth.uid() $$;

create or replace function public.p_sec_my_approved()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$ select coalesce(approved, false) from public.p_profiles where id = auth.uid() $$;

create or replace function public.p_sec_my_role()
returns text
language sql stable security definer set search_path = public, pg_temp
as $$ select role from public.p_profiles where id = auth.uid() $$;

-- May the caller see this exam's questions? Approved student of the exam's
-- grade (or 'all'), and either the exam has opened or they already submitted
-- (so post-exam review keeps working after closes_at).
create or replace function public.p_sec_can_see_exam(eid bigint)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.p_exams e
    join public.p_profiles p on p.id = auth.uid()
    where e.id = eid
      and p.approved
      and (e.grade = 'all' or e.grade = p.grade)
      and (
        e.opens_at is null
        or e.opens_at <= now()
        or exists (select 1 from public.p_attempts a
                   where a.exam_id = e.id and a.student_id = auth.uid())
      )
  )
$$;

-- Helpers are for policy evaluation, not a public API.
revoke all on function public.p_sec_my_grade()     from public, anon;
revoke all on function public.p_sec_my_approved()  from public, anon;
revoke all on function public.p_sec_my_role()      from public, anon;
revoke all on function public.p_sec_can_see_exam(bigint) from public, anon;
grant execute on function public.p_sec_my_grade()     to authenticated;
grant execute on function public.p_sec_my_approved()  to authenticated;
grant execute on function public.p_sec_my_role()      to authenticated;
grant execute on function public.p_sec_can_see_exam(bigint) to authenticated;

-- -----------------------------------------------------------------------------
-- 1) Enable RLS + drop every pre-existing policy on the protected tables.
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
  pol record;
begin
  foreach t in array array[
    'p_secrets','p_keys','p_rubrics','p_bank','p_exams',
    'p_questions','p_files','p_profiles','p_attempts'
  ] loop
    if to_regclass('public.' || t) is null then
      raise exception 'Table public.% does not exist — check assumptions at top of file', t;
    end if;
    execute format('alter table public.%I enable row level security', t);
    for pol in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = t
    loop
      execute format('drop policy if exists %I on public.%I', pol.policyname, t);
    end loop;
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- 2) Grants: anon gets NOTHING on these tables. authenticated gets the verbs,
--    RLS decides the rows. (No grant = PostgREST 401/403 before RLS even runs.)
-- -----------------------------------------------------------------------------
revoke all on table
  public.p_secrets, public.p_keys, public.p_rubrics, public.p_bank,
  public.p_exams, public.p_questions, public.p_files, public.p_profiles,
  public.p_attempts
from anon;

-- Admin-managed content: full verbs for authenticated, gated by p_isadm().
grant select, insert, update, delete on table
  public.p_keys, public.p_rubrics, public.p_bank, public.p_exams,
  public.p_questions, public.p_files
to authenticated;

-- Secrets: NO direct grant to anyone via the API. Only the service role and
-- SECURITY DEFINER RPCs (p_key_set/p_key_has) / Edge Functions may touch
-- them. Even the admin browser must never read a key back.
revoke all on table public.p_secrets from authenticated;

-- Profiles/attempts: verbs granted, row policies below restrict to own row
-- (attempt INSERT/UPDATE stays admin-only so scores cannot be forged;
-- students submit through p_submit).
grant select, insert, update on table public.p_profiles to authenticated;
grant select, insert, update, delete on table public.p_attempts to authenticated;

-- -----------------------------------------------------------------------------
-- 3) Admin-only tables: p_keys, p_rubrics, p_bank
--    (answers / model answers / bank answers — students and anon: no policy
--     = no access at all, including existence of rows.)
-- -----------------------------------------------------------------------------
drop policy if exists p_keys_admin_all on public.p_keys;
create policy p_keys_admin_all on public.p_keys
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_rubrics_admin_all on public.p_rubrics;
create policy p_rubrics_admin_all on public.p_rubrics
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_bank_admin_all on public.p_bank;
create policy p_bank_admin_all on public.p_bank
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

-- p_secrets: no policies at all + no grants (above) = API-inaccessible.
-- If you ever need admin read/write from SQL only, that already works as
-- the table owner / service role. Do NOT add a student or anon policy here.

-- -----------------------------------------------------------------------------
-- 4) p_exams: admin full access on the base table (it may hold an access
--    code). Students read the code-free view in section 5 instead, so there
--    is intentionally NO student policy on the base table.
-- -----------------------------------------------------------------------------
drop policy if exists p_exams_admin_all on public.p_exams;
create policy p_exams_admin_all on public.p_exams
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

-- -----------------------------------------------------------------------------
-- 5) p_exams_public: what students may see. Explicit column list — any
--    code/access_code/answer-ish column on p_exams is excluded by omission.
--    If p_exams gains a new SAFE column students need, add it here; if it
--    gains a sensitive one, do nothing (default is hidden).
--    security_invoker = off: the view runs as its owner and applies the
--    grade/approved filter itself, since students cannot read p_exams.
-- -----------------------------------------------------------------------------
drop view if exists public.p_exams_public;
create view public.p_exams_public
with (security_invoker = false) as
select
  e.id,
  e.title,
  e.description,
  e.duration_min,
  e.grade,
  e.opens_at,
  e.closes_at
from public.p_exams e
where public.p_isadm()
   or (
     public.p_sec_my_approved()
     and (e.grade = 'all' or e.grade = public.p_sec_my_grade())
   );

revoke all on table public.p_exams_public from anon;
grant select on table public.p_exams_public to authenticated;

-- -----------------------------------------------------------------------------
-- 6) p_questions: admin full; approved students read questions of their own
--    grade's exams once opened (or after submitting, for review).
--    Answers are not in this table — they live in p_keys/p_rubrics above.
-- -----------------------------------------------------------------------------
drop policy if exists p_questions_admin_all on public.p_questions;
create policy p_questions_admin_all on public.p_questions
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_questions_student_read on public.p_questions;
create policy p_questions_student_read on public.p_questions
  for select to authenticated
  using (public.p_sec_can_see_exam(exam_id));

-- -----------------------------------------------------------------------------
-- 7) p_files: admin full; approved students read their grade's files.
--    NOTE: this protects the metadata rows. The file BYTES live in Storage —
--    see the storage note in section 10, otherwise a public bucket / public
--    URL in p_files.url bypasses all of this.
-- -----------------------------------------------------------------------------
drop policy if exists p_files_admin_all on public.p_files;
create policy p_files_admin_all on public.p_files
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_files_student_read on public.p_files;
create policy p_files_student_read on public.p_files
  for select to authenticated
  using (
    public.p_sec_my_approved()
    and (grade = 'all' or grade = public.p_sec_my_grade())
  );

-- -----------------------------------------------------------------------------
-- 8) p_profiles: own row only. A student may edit their own profile but can
--    NEVER change role/approved (privilege escalation / self-approval):
--    the WITH CHECK pins both to their current server-side values.
--    Grade changes should keep going through p_set_grade(); if that RPC is
--    SECURITY DEFINER it bypasses this policy, so it must validate the
--    grade value itself ('g1'/'bac'/null).
-- -----------------------------------------------------------------------------
drop policy if exists p_profiles_admin_all on public.p_profiles;
create policy p_profiles_admin_all on public.p_profiles
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_profiles_own_read on public.p_profiles;
create policy p_profiles_own_read on public.p_profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists p_profiles_own_insert on public.p_profiles;
create policy p_profiles_own_insert on public.p_profiles
  for insert to authenticated
  with check (
    id = auth.uid()
    and coalesce(role, 'student') = 'student'
    and coalesce(approved, false) = false
  );

drop policy if exists p_profiles_own_update on public.p_profiles;
create policy p_profiles_own_update on public.p_profiles
  for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and coalesce(role, 'student') = coalesce(public.p_sec_my_role(), 'student')
    and coalesce(approved, false) = public.p_sec_my_approved()
  );
-- No student DELETE policy: accounts are removed by admin/service role only.

-- -----------------------------------------------------------------------------
-- 9) p_attempts: students read ONLY their own attempts. No student
--    insert/update/delete — submission and scoring happen in p_submit /
--    admin grading, so auto_score/manual_score/feedback cannot be forged
--    from the console. Admin full (grading, gradeAI writes manual_score).
-- -----------------------------------------------------------------------------
drop policy if exists p_attempts_admin_all on public.p_attempts;
create policy p_attempts_admin_all on public.p_attempts
  for all to authenticated
  using (public.p_isadm())
  with check (public.p_isadm());

drop policy if exists p_attempts_own_read on public.p_attempts;
create policy p_attempts_own_read on public.p_attempts
  for select to authenticated
  using (student_id = auth.uid());

commit;

-- =============================================================================
-- 10) STORAGE BUCKET — MANUAL STEP, read carefully (not auto-applied because
--     the bucket name/layout is unknown; guessing could break downloads).
--
--     RLS on p_files does NOT protect files in a PUBLIC Storage bucket:
--     anyone with the URL downloads them, logged in or not.
--     1. Check what exists:   select id, name, public from storage.buckets;
--     2. Make the files bucket PRIVATE (public = false) in the dashboard.
--     3. Serve downloads via short-lived signed URLs created after the
--        p_files row check, e.g. sb.storage.from('<bucket>')
--        .createSignedUrl(path, 300).
--     4. Then add storage.objects policies shaped like (adapt bucket id and
--        the grade-folder convention to your layout, e.g. paths 'g1/...',
--        'bac/...', 'all/...'):
--
--        -- drop policy if exists "files student read" on storage.objects;
--        -- create policy "files student read" on storage.objects
--        --   for select to authenticated
--        --   using (
--        --     bucket_id = '<bucket>'
--        --     and public.p_sec_my_approved()
--        --     and (storage.foldername(name))[1]
--        --           in ('all', public.p_sec_my_grade())
--        --   );
--        -- create policy "files admin all" on storage.objects
--        --   for all to authenticated
--        --   using (bucket_id = '<bucket>' and public.p_isadm())
--        --   with check (bucket_id = '<bucket>' and public.p_isadm());
--
--     Until this is done, treat every file URL as public knowledge.
-- =============================================================================

-- =============================================================================
-- VERIFY (run manually in the SQL editor before/after; not part of migration)
--
-- A. Real columns vs assumptions:
--    select table_name, column_name, data_type
--    from information_schema.columns
--    where table_schema = 'public'
--      and table_name in ('p_secrets','p_keys','p_rubrics','p_bank','p_exams',
--                         'p_questions','p_files','p_profiles','p_attempts')
--    order by table_name, ordinal_position;
--    -- Especially: p_exams code column name, p_files grade/url columns,
--    -- p_attempts.student_id type, p_questions.exam_id type (bigint assumed
--    -- in p_sec_can_see_exam — change to int/uuid if it differs).
--
-- B. p_isadm really is definer + pinned search_path:
--    select proname, prosecdef, proconfig from pg_proc
--    where proname in ('p_isadm','p_submit','p_set_grade','p_set_open',
--                      'p_key_set','p_key_has');
--    -- prosecdef must be true for the RPCs students call; proconfig should
--    -- contain search_path=public (or similar). Fix any that don't.
--
-- C. RLS actually on + final policy list:
--    select relname, relrowsecurity from pg_class
--    where relname like 'p\_%' and relnamespace = 'public'::regnamespace;
--    select tablename, policyname, cmd, roles, qual, with_check
--    from pg_policies where schemaname = 'public' order by tablename;
--
-- D. No leftover grants to anon:
--    select table_name, privilege_type, grantee
--    from information_schema.role_table_grants
--    where table_schema = 'public' and grantee in ('anon','authenticated')
--    order by table_name, grantee;
-- =============================================================================
