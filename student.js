/* ============================================================================
   student.js — وحدة الطالب (overlay) لمنصة «المهندس في البرمجة»
   ----------------------------------------------------------------------------
   صفحات:  #/progress  لوحة تقدم الطالب
           #/plan      خطة المذاكرة اليومية
           #/practice  بنك التدريب (تقييم ذاتي)
           #/certificate شهادات قابلة للطباعة

   طريقة الدمج: تُحمَّل بعد app.js (defer بنفس الترتيب) مع student.css.
   تعتمد على globals الموجودة أصلاً: sb, me, esc, GR, R, app, route.
   لا تعدّل أي ملف قائم: تسجّل routes جديدة داخل R، وتحقن روابط تنقّل
   في #menu و #more .sheet بشكل آمن ومتكرر (idempotent).

   أمان البيانات:
   - لا تقرأ p_keys ولا p_rubrics ولا عمود answer من p_bank إطلاقاً،
     فلا تتسرّب أي إجابة صحيحة للمتصفح. التدريب تقييم ذاتي لهذا السبب.
   - أسئلة p_questions المستخدمة في التدريب تأتي فقط من اختبارات سلّمها
     الطالب فعلاً، حتى لا تنكشف أسئلة اختبار لم يؤدِّه بعد.
   - كل نص قادم من قاعدة البيانات أو من الطالب يمرّ على esc() قبل الحقن،
     ولا توجد inline handlers تحمل بيانات مستخدم (event delegation فقط).
   - خطة المذاكرة وتقدّم التدريب في localStorage مفصولة برقم كل طالب.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__studentV1) return;
  window.__studentV1 = 1;

  /* ---------- الوصول الآمن للـ globals (قد لا تكون جاهزة لحظة التحميل) ---------- */
  function gSB()  { try { return (typeof sb  !== 'undefined') ? sb  : null; } catch (e) { return null; } }
  function gMe()  { try { return (typeof me  !== 'undefined') ? me  : null; } catch (e) { return null; } }
  function gR()   { try { return (typeof R   !== 'undefined') ? R   : null; } catch (e) { return null; } }
  function gApp() { try { return (typeof app !== 'undefined' && app) ? app : document.getElementById('app'); }
                    catch (e) { return document.getElementById('app'); } }
  function esc(s) {
    try { if (typeof window.esc === 'function') return window.esc(s); } catch (e) {}
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function gradeLabel(k) {
    try { if (typeof GR !== 'undefined' && GR && GR[k]) return GR[k]; } catch (e) {}
    return { g1: 'الصف الأول الثانوي', bac: 'الصف الثاني بكالوريا', all: 'كل الصفوف' }[k] || '';
  }
  function reroute() {
    try { if (typeof route === 'function') { route(); return; } } catch (e) {}
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }

  /* ---------- أدوات عامة ---------- */
  var TZ = 'Africa/Cairo';
  function todayKey(d) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d || new Date()); }
    catch (e) { var x = d || new Date(); return x.getFullYear() + '-' +
      String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  }
  function shiftDay(key, n) {
    var p = key.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
    return d.toISOString().slice(0, 10);
  }
  function fmtDate(s) {
    if (!s) return '—';
    try { return new Date(s).toLocaleDateString('ar-EG',
      { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return String(s).slice(0, 10); }
  }
  function fmtDateShort(s) {
    if (!s) return '—';
    try { return new Date(s).toLocaleDateString('ar-EG',
      { timeZone: TZ, day: '2-digit', month: '2-digit' }); }
    catch (e) { return String(s).slice(0, 10); }
  }
  function num(n) { return Number(n || 0).toLocaleString('en', { maximumFractionDigits: 1 }); }
  function clampPct(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* localStorage آمن (وضع التصفح الخاص / امتلاء المساحة لا يكسر الصفحة) */
  function lsGet(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function planKey()     { var m = gMe(); return 'stu_plan_'     + (m ? m.id : 'anon'); }
  function practiceKey() { var m = gMe(); return 'stu_practice_' + (m ? m.id : 'anon'); }

  /* ---------- بوابة الدخول / الاعتماد (نفس قواعد باقي الصفحات) ---------- */
  function gate() {
    var m = gMe();
    if (!m) return '<div class="stu-root"><div class="stu-card stu-center">' +
      '<div class="stu-bigic">🔐</div><h2>سجّل الدخول أولاً</h2>' +
      '<p class="stu-mut">هذه الصفحة خاصة بالطلاب المسجلين في المنصة.</p>' +
      '<a class="stu-btn" href="#/login">تسجيل الدخول</a></div></div>';
    if (!m.admin && !m.approved) return '<div class="stu-root"><div class="stu-card stu-center">' +
      '<div class="stu-bigic">⏳</div><h2>حسابك قيد المراجعة</h2>' +
      '<p class="stu-mut">بعد موافقة المدرّس على حسابك هتقدر تتابع تقدمك وخطتك وتدريبك من هنا.</p>' +
      '<p class="stu-phone" dir="ltr">01068664775</p></div></div>';
    return null;
  }

  /* ---------- جلب البيانات (أعمدة صريحة قليلة، وأخطاء لا تكسر الصفحة) ---------- */
  function safeQuery(build) {
    var client = gSB();
    if (!client) return Promise.resolve({ data: null, error: { message: 'no-client' } });
    try {
      return Promise.resolve(build(client)).then(
        function (r) { return { data: (r && r.data) || null, error: (r && r.error) || null }; },
        function (e) { return { data: null, error: e || { message: 'query-failed' } }; });
    } catch (e) { return Promise.resolve({ data: null, error: e }); }
  }

  var coreCache = { uid: null, at: 0, data: null };
  function fetchCore(force) {
    var m = gMe();
    if (!m) return Promise.resolve({ attempts: [], exams: [], error: null });
    if (!force && coreCache.uid === m.id && coreCache.data &&
        Date.now() - coreCache.at < 60000) return Promise.resolve(coreCache.data);
    var attQ = safeQuery(function (c) {
      return c.from('p_attempts')
        .select('id,exam_id,auto_score,manual_score,max_score,submitted_at,started_at')
        .eq('student_id', m.id).order('submitted_at', { ascending: false });
    });
    var exQ = safeQuery(function (c) {
      return c.from('p_exams')
        .select('id,title,grade,duration_min,opens_at,closes_at,pass_pct')
        .order('id', { ascending: false });
    }).then(function (r) {
      if (!r.error) return r;
      /* لو عمود pass_pct غير موجود في نسخة أقدم من المخطط، أعد المحاولة بدونه */
      return safeQuery(function (c) {
        return c.from('p_exams')
          .select('id,title,grade,duration_min,opens_at,closes_at')
          .order('id', { ascending: false });
      });
    });
    return Promise.all([attQ, exQ]).then(function (rs) {
      var out = {
        attempts: (rs[0].data || []).filter(function (a) { return !!a.submitted_at; }),
        exams: rs[1].data || [],
        error: rs[0].error || rs[1].error || null
      };
      coreCache = { uid: m.id, at: Date.now(), data: out };
      return out;
    });
  }

  function examById(exams, id) {
    for (var i = 0; i < exams.length; i++) if (String(exams[i].id) === String(id)) return exams[i];
    return null;
  }
  function myExams(exams) {
    var m = gMe();
    if (!m || m.admin) return exams.slice();
    return exams.filter(function (e) {
      return !e.grade || e.grade === 'all' || e.grade === m.grade;
    });
  }
  /* النتيجة النهائية موجودة فقط بعد تصحيح المقالي (نفس منطق total() في app.js) */
  function attemptPct(a) {
    if (!a || a.manual_score == null || !(+a.max_score > 0)) return null;
    return clampPct(100 * ((+a.auto_score || 0) + (+a.manual_score || 0)) / (+a.max_score));
  }
  function passPctOf(exam) {
    var p = exam && +exam.pass_pct;
    return (p > 0 && p <= 100) ? p : 50;
  }
  function stats(core) {
    var graded = core.attempts.map(function (a) {
      return { a: a, exam: examById(core.exams, a.exam_id), pct: attemptPct(a) };
    }).filter(function (x) { return x.pct != null; });
    var pending = core.attempts.filter(function (a) { return a.manual_score == null; }).length;
    var avg = graded.length
      ? Math.round(graded.reduce(function (s, x) { return s + x.pct; }, 0) / graded.length) : null;
    var best = graded.length ? Math.max.apply(null, graded.map(function (x) { return x.pct; })) : null;
    var mine = myExams(core.exams);
    var doneIds = {};
    core.attempts.forEach(function (a) { doneIds[a.exam_id] = 1; });
    var upcoming = mine.filter(function (e) {
      if (doneIds[e.id]) return false;
      if (e.closes_at && new Date(e.closes_at) < new Date()) return false;
      return true;
    }).sort(function (x, y) {
      return String(x.closes_at || '9999').localeCompare(String(y.closes_at || '9999'));
    });
    return { graded: graded, pending: pending, avg: avg, best: best,
             mine: mine, doneIds: doneIds, upcoming: upcoming };
  }

  /* ---------- الخطة والتدرّب من localStorage (للحسابات المشتركة) ---------- */
  function loadPlan() {
    var p = lsGet(planKey(), null);
    if (!p || typeof p !== 'object') p = {};
    if (!p.days || typeof p.days !== 'object') p.days = {};
    if (!p.settings || typeof p.settings !== 'object') p.settings = {};
    if (!p.settings.mins) p.settings.mins = 45;
    if (!p.settings.practice) p.settings.practice = 10;
    return p;
  }
  function savePlan(p) { lsSet(planKey(), p); }
  function dayTasks(plan, key) { return Array.isArray(plan.days[key]) ? plan.days[key] : []; }
  function dayRatio(plan, key) {
    var t = dayTasks(plan, key);
    if (!t.length) return null;
    return t.filter(function (x) { return x.done; }).length / t.length;
  }
  function planStreak(plan) {
    var today = todayKey(), streak = 0, key = today;
    if ((dayRatio(plan, key) || 0) < 0.5) key = shiftDay(key, -1); /* اليوم لسه ما خلصش */
    while ((dayRatio(plan, key) || 0) >= 0.5) { streak++; key = shiftDay(key, -1); }
    return streak;
  }
  function planDoneTotal(plan) {
    return Object.keys(plan.days).reduce(function (s, k) {
      return s + dayTasks(plan, k).filter(function (x) { return x.done; }).length;
    }, 0);
  }
  function loadPractice() {
    var p = lsGet(practiceKey(), null);
    if (!p || typeof p !== 'object') p = {};
    if (!p.q || typeof p.q !== 'object') p.q = {};
    return p;
  }
  function practiceTotals() {
    var q = loadPractice().q, seen = 0, known = 0, review = 0;
    Object.keys(q).forEach(function (k) {
      seen++;
      if (q[k] && q[k].v === 'known') known++;
      else if (q[k] && q[k].v === 'review') review++;
    });
    return { seen: seen, known: known, review: review };
  }

  /* ---------- مكوّنات عرض مشتركة ---------- */
  function head(title, sub) {
    return '<div class="stu-head"><div><h2>' + esc(title) + '</h2>' +
      (sub ? '<p class="stu-mut">' + esc(sub) + '</p>' : '') + '</div>' +
      '<nav class="stu-tabs" aria-label="أقسام الطالب">' +
      [['#/progress', '📈 تقدمي'], ['#/plan', '🗓 خطتي'],
       ['#/practice', '🎯 تدريب'], ['#/certificate', '🏆 شهاداتي']].map(function (t) {
        var on = (location.hash || '') === t[0] ? ' class="on"' : '';
        return '<a href="' + t[0] + '"' + on + '>' + t[1] + '</a>';
      }).join('') + '</nav></div>';
  }
  function bar(pct, cls) {
    return '<div class="stu-bar' + (cls ? ' ' + cls : '') + '" role="progressbar" ' +
      'aria-valuenow="' + clampPct(pct) + '" aria-valuemin="0" aria-valuemax="100">' +
      '<i style="width:' + clampPct(pct) + '%"></i></div>';
  }
  function errBanner() {
    return '<div class="stu-alert">⚠️ تعذّر تحميل بعض البيانات من الخادم، ' +
      'فالمعروض قد يكون ناقصاً. <button type="button" class="stu-linkbtn" ' +
      'data-stu="retry">إعادة المحاولة</button></div>';
  }
  function pctClass(p) { return p >= 85 ? 'excellent' : p >= 70 ? 'good' : p >= 50 ? 'mid' : 'low'; }

  /* حماية من سباق التنقّل: لو الطالب غادر الصفحة أثناء الجلب لا نمسح الصفحة الجديدة */
  function stillOn(hash) { return (location.hash || '#/') === hash; }
  function staleHtml() { var a = gApp(); return a ? a.innerHTML : ''; }

  /* ==========================================================================
     1) لوحة التقدم  #/progress
     ========================================================================== */
  function levelOf(avg, done) {
    if (avg != null && avg >= 90 && done >= 3) return '🌟 نجم المنصة';
    if (avg != null && avg >= 85) return '🏆 متفوق';
    if (avg != null && avg >= 70) return '💪 مجتهد';
    if (done >= 1) return '🚀 في الطريق';
    return '🌱 بداية موفقة';
  }
  function badges(core, st) {
    var pr = practiceTotals(), plan = loadPlan(), streak = planStreak(plan);
    var list = [
      { ic: '🎬', t: 'أول اختبار', d: 'سلّمت أول اختبار لك', ok: core.attempts.length >= 1 },
      { ic: '🔥', t: 'خمسة اختبارات', d: 'أكملت 5 اختبارات', ok: core.attempts.length >= 5 },
      { ic: '🎯', t: 'دقة عالية', d: 'متوسطك 85% أو أكثر', ok: st.avg != null && st.avg >= 85 },
      { ic: '👑', t: 'العلامة الكاملة', d: 'حققت 100% في اختبار', ok: st.best === 100 },
      { ic: '🗓', t: 'استمرارية', d: 'خطة 3 أيام متتالية', ok: streak >= 3 },
      { ic: '🧠', t: 'متدرب نشيط', d: 'أتقنت 20 سؤال تدريب', ok: pr.known >= 20 }
    ];
    return '<div class="stu-badges">' + list.map(function (b) {
      return '<div class="stu-badge' + (b.ok ? ' earned' : '') + '" title="' + esc(b.d) + '">' +
        '<span class="stu-badge-ic">' + b.ic + '</span><b>' + esc(b.t) + '</b>' +
        '<small>' + esc(b.ok ? '✓ تم تحقيقها' : b.d) + '</small></div>';
    }).join('') + '</div>';
  }

  async function pageProgress() {
    var g = gate(); if (g) return g;
    var m = gMe(), core = await fetchCore(false);
    if (!stillOn('#/progress')) return staleHtml();
    var st = stats(core), plan = loadPlan(), pr = practiceTotals();
    var streak = planStreak(plan);
    var points = st.graded.reduce(function (s, x) { return s + x.pct; }, 0) +
                 pr.known * 5 + planDoneTotal(plan) * 10;
    var completion = st.mine.length
      ? clampPct(100 * Object.keys(st.doneIds).filter(function (id) {
          return st.mine.some(function (e) { return String(e.id) === String(id); });
        }).length / st.mine.length) : 0;

    var chart = st.graded.slice().reverse().slice(-12);
    var chartHtml = chart.length
      ? '<div class="stu-chart" aria-label="رسم بياني لآخر النتائج">' + chart.map(function (x) {
          return '<div class="stu-col" title="' + esc(x.exam ? x.exam.title : 'اختبار') +
            ' — ' + x.pct + '%"><span class="stu-col-v">' + x.pct + '%</span>' +
            '<i class="' + pctClass(x.pct) + '" style="height:' + Math.max(6, x.pct) + '%"></i>' +
            '<span class="stu-col-d">' + esc(fmtDateShort(x.a.submitted_at)) + '</span></div>';
        }).join('') + '</div>'
      : '<p class="stu-mut">لسه مفيش نتائج نهائية مرسومة. أول اختبار تصحّح نتيجته هيظهر هنا.</p>';

    var recent = core.attempts.slice(0, 8).map(function (a) {
      var e = examById(core.exams, a.exam_id), p = attemptPct(a);
      var right = p != null
        ? '<span class="stu-pct ' + pctClass(p) + '">' + p + '%</span>' +
          '<span class="stu-mut">' + num((+a.auto_score || 0) + (+a.manual_score || 0)) +
          ' / ' + num(a.max_score) + '</span>'
        : '<span class="stu-tag warn">⏳ بانتظار تصحيح المقالي</span>' +
          '<span class="stu-mut">موضوعي: ' + num(a.auto_score) + ' / ' + num(a.max_score) + '</span>';
      return '<a class="stu-row" href="#/exam/' + encodeURIComponent(a.exam_id) + '">' +
        '<span class="stu-row-main"><b>' + esc(e ? e.title : 'اختبار') + '</b>' +
        '<small class="stu-mut">' + esc(fmtDate(a.submitted_at)) + '</small>' +
        (p != null ? bar(p, pctClass(p)) : '') + '</span>' +
        '<span class="stu-row-side">' + right + '</span></a>';
    }).join('') || '<p class="stu-mut">لم تؤدِّ أي اختبار بعد. ابدأ من صفحة الاختبارات، ' +
      'ونتيجتك هتظهر هنا فوراً.</p><a class="stu-btn" href="#/exams">اذهب للاختبارات</a>';

    var next = st.upcoming.slice(0, 3).map(function (e) {
      var when = e.closes_at ? 'يُغلق ' + fmtDate(e.closes_at)
               : e.opens_at ? 'يفتح ' + fmtDate(e.opens_at) : 'متاح الآن';
      return '<a class="stu-row" href="#/exam/' + encodeURIComponent(e.id) + '">' +
        '<span class="stu-row-main"><b>' + esc(e.title) + '</b>' +
        '<small class="stu-mut">' + esc(when) +
        (e.duration_min ? ' · ' + num(e.duration_min) + ' دقيقة' : '') + '</small></span>' +
        '<span class="stu-tag">ابدأ ←</span></a>';
    }).join('') || '<p class="stu-mut">لا توجد اختبارات قادمة لصفك حالياً. ' +
      'استغل الوقت في <a href="#/practice">التدريب</a>.</p>';

    var todayRatio = dayRatio(plan, todayKey());
    return '<div class="stu-root">' +
      head('📈 تقدمي', 'أهلاً ' + (m.name || '') +
        (m.grade ? ' · ' + gradeLabel(m.grade) : '') + ' · مستواك: ' +
        levelOf(st.avg, core.attempts.length)) +
      (core.error ? errBanner() : '') +
      '<div class="stu-stats">' +
        statCard('📝', core.attempts.length, 'اختبار تم تسليمه') +
        statCard('📊', st.avg != null ? st.avg + '%' : '—', 'متوسط النتائج النهائية') +
        statCard('🏅', st.best != null ? st.best + '%' : '—', 'أفضل نتيجة') +
        statCard('⏳', st.pending, 'بانتظار تصحيح المقالي') +
        statCard('🔥', streak, 'يوم استمرارية في الخطة') +
        statCard('⭐', points, 'نقطة تقدم') +
      '</div>' +
      '<div class="stu-grid2">' +
        '<section class="stu-card"><h3>تطور نتائجك</h3>' + chartHtml +
          '<div class="stu-sep"></div><h3>إنجاز اختبارات صفك</h3>' + bar(completion) +
          '<p class="stu-mut">أكملت ' + completion + '% من اختبارات ' +
          esc(m.admin ? 'المنصة' : gradeLabel(m.grade) || 'صفك') + ' المتاحة (' +
          st.mine.length + ' اختبار).</p></section>' +
        '<section class="stu-card"><h3>يومك اليوم</h3>' +
          (todayRatio == null
            ? '<p class="stu-mut">لسه ما عملتش خطة لليوم.</p>' +
              '<a class="stu-btn" href="#/plan">اعمل خطة اليوم</a>'
            : bar(todayRatio * 100) + '<p class="stu-mut">أنجزت ' +
              Math.round(todayRatio * 100) + '% من مهام اليوم.</p>' +
              '<a class="stu-btn ghost" href="#/plan">افتح خطتي</a>') +
          '<div class="stu-sep"></div><h3>تدريبك</h3>' +
          '<p class="stu-mut">تدرّبت على ' + pr.seen + ' سؤال · أتقنت ' + pr.known +
          ' · تحتاج مراجعة ' + pr.review + '.</p>' +
          '<a class="stu-btn ghost" href="#/practice">تابع التدريب 🎯</a></section>' +
      '</div>' +
      '<section class="stu-card"><h3>أوسمتك</h3>' + badges(core, st) + '</section>' +
      '<div class="stu-grid2">' +
        '<section class="stu-card"><h3>أحدث نتائجك</h3>' + recent + '</section>' +
        '<section class="stu-card"><h3>اختبارات قادمة لك</h3>' + next +
          '<div class="stu-sep"></div>' +
          '<a class="stu-btn ghost" href="#/certificate">🏆 شهاداتي القابلة للطباعة</a>' +
        '</section>' +
      '</div></div>';
  }
  function statCard(ic, v, label) {
    return '<div class="stu-stat"><span class="stu-stat-ic">' + ic + '</span>' +
      '<b>' + esc(v) + '</b><small>' + esc(label) + '</small></div>';
  }

  /* ==========================================================================
     2) خطة المذاكرة اليومية  #/plan   (localStorage لكل طالب)
     ========================================================================== */
  function seedTasks(core, plan) {
    var st = stats(core), tasks = [];
    var nextExam = st.upcoming[0];
    if (nextExam) tasks.push({ id: uid(), kind: 'exam', done: false,
      text: 'حل اختبار: ' + nextExam.title, href: '#/exam/' + nextExam.id });
    var weak = st.graded.filter(function (x) { return x.pct < 70; })
      .sort(function (a, b) { return a.pct - b.pct; })[0];
    if (weak && weak.exam) tasks.push({ id: uid(), kind: 'review', done: false,
      text: 'راجع أخطاء اختبار: ' + weak.exam.title + ' (' + weak.pct + '%)',
      href: '#/exam/' + weak.exam.id });
    if (st.pending) tasks.push({ id: uid(), kind: 'check', done: false,
      text: 'تابع نتيجة المقالي (' + st.pending + ' اختبار بانتظار التصحيح)',
      href: '#/progress' });
    tasks.push({ id: uid(), kind: 'practice', done: false,
      text: 'تدريب على ' + plan.settings.practice + ' أسئلة من بنك التدريب',
      href: '#/practice' });
    tasks.push({ id: uid(), kind: 'study', done: false,
      text: 'مذاكرة مركّزة ' + plan.settings.mins + ' دقيقة بدون موبايل', href: '' });
    return tasks.slice(0, 5);
  }
  function ensureToday(plan, core) {
    var today = todayKey();
    if (!Array.isArray(plan.days[today])) {
      /* ترحيل مهام أمس غير المنتهية (مرة واحدة عند إنشاء يوم جديد) */
      var carried = dayTasks(plan, shiftDay(today, -1))
        .filter(function (t) { return !t.done && t.kind === 'custom'; })
        .map(function (t) { return { id: uid(), kind: 'custom', done: false,
                                     text: t.text, href: t.href || '' }; });
      plan.days[today] = seedTasks(core, plan).concat(carried);
      /* تنظيف: الاحتفاظ بآخر 60 يوماً فقط */
      var keys = Object.keys(plan.days).sort();
      while (keys.length > 60) delete plan.days[keys.shift()];
      savePlan(plan);
    }
    return plan.days[today];
  }

  async function pagePlan() {
    var g = gate(); if (g) return g;
    var core = await fetchCore(false);
    if (!stillOn('#/plan')) return staleHtml();
    var plan = loadPlan();
    ensureToday(plan, core);
    return '<div class="stu-root">' +
      head('🗓 خطة المذاكرة اليومية',
        'خطة صغيرة كل يوم أحسن من مذاكرة كتير مرة واحدة. مهامك محفوظة على جهازك.') +
      (core.error ? errBanner() : '') +
      '<div id="stuPlanBody">' + planBody(plan) + '</div></div>';
  }
  function planBody(plan) {
    var today = todayKey(), tasks = dayTasks(plan, today);
    var done = tasks.filter(function (t) { return t.done; }).length;
    var ratio = tasks.length ? done / tasks.length : 0;
    var week = [];
    for (var i = 6; i >= 0; i--) {
      var k = shiftDay(today, -i), r = dayRatio(plan, k);
      var label = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
        [new Date(k + 'T12:00:00Z').getUTCDay()];
      week.push('<div class="stu-day' + (k === today ? ' today' : '') + '">' +
        '<span class="stu-day-dot' + (r == null ? '' : r >= 0.5 ? ' ok' : ' part') + '">' +
        (r == null ? '·' : Math.round(r * 100) + '%') + '</span>' +
        '<small>' + (k === today ? 'اليوم' : label) + '</small></div>');
    }
    var icons = { exam: '📝', review: '🔍', practice: '🎯', study: '📚',
                  check: '⏳', custom: '✏️' };
    var list = tasks.map(function (t) {
      return '<li class="stu-task' + (t.done ? ' done' : '') + '">' +
        '<label><input type="checkbox" data-stu="task-toggle" data-id="' + esc(t.id) + '"' +
        (t.done ? ' checked' : '') + '><span class="stu-task-ic">' +
        (icons[t.kind] || '•') + '</span><span class="stu-task-tx">' + esc(t.text) +
        '</span></label>' +
        (t.href ? '<a class="stu-tag" href="' + esc(t.href) + '">افتح ←</a>' : '') +
        '<button type="button" class="stu-x" data-stu="task-del" data-id="' + esc(t.id) +
        '" aria-label="حذف المهمة">✕</button></li>';
    }).join('') || '<li class="stu-mut">لا توجد مهام اليوم. أضف مهمة أو أعد توليد الخطة.</li>';

    return '<div class="stu-stats stu-stats-sm">' +
        statCard('✅', done + ' / ' + tasks.length, 'مهام منجزة اليوم') +
        statCard('🔥', planStreak(plan), 'يوم استمرارية') +
        statCard('⭐', planDoneTotal(plan) * 10, 'نقطة من الخطط') +
      '</div>' +
      '<section class="stu-card"><h3>مهام اليوم — ' + esc(fmtDate(new Date())) + '</h3>' +
        bar(ratio * 100) +
        '<p class="stu-mut">' + (ratio === 1 && tasks.length
          ? '🎉 برافو! خلّصت خطة اليوم كلها.'
          : 'أنجزت ' + Math.round(ratio * 100) + '% — كمّل، قربت.') + '</p>' +
        '<ul class="stu-tasks">' + list + '</ul>' +
        '<form class="stu-addrow" data-stu-form="task-add">' +
          '<input id="stuTaskInput" type="text" maxlength="120" ' +
          'placeholder="أضف مهمة من عندك… مثال: مراجعة الوحدة الأولى" autocomplete="off">' +
          '<button class="stu-btn" type="submit">إضافة</button></form>' +
      '</section>' +
      '<section class="stu-card"><h3>أسبوعك</h3><div class="stu-week">' + week.join('') +
        '</div><p class="stu-mut">اليوم يتحسب في سلسلة الاستمرارية لو أنجزت نص مهامه على الأقل.</p></section>' +
      '<section class="stu-card"><h3>إعدادات الخطة</h3>' +
        '<div class="stu-formgrid">' +
          '<label>دقائق المذاكرة المركّزة يومياً' +
            '<select id="stuPlanMins">' + [25, 45, 60, 90, 120].map(function (n) {
              return '<option value="' + n + '"' +
                (plan.settings.mins === n ? ' selected' : '') + '>' + n + ' دقيقة</option>';
            }).join('') + '</select></label>' +
          '<label>أسئلة التدريب يومياً' +
            '<select id="stuPlanPractice">' + [5, 10, 15, 20, 30].map(function (n) {
              return '<option value="' + n + '"' +
                (plan.settings.practice === n ? ' selected' : '') + '>' + n + ' سؤال</option>';
            }).join('') + '</select></label>' +
        '</div>' +
        '<div class="stu-btnrow">' +
          '<button type="button" class="stu-btn ghost" data-stu="plan-save-settings">حفظ الإعدادات</button>' +
          '<button type="button" class="stu-btn ghost" data-stu="plan-regen">↻ إعادة توليد مهام اليوم</button>' +
        '</div>' +
        '<p class="stu-mut">إعادة التوليد تستبدل المهام التلقائية فقط، ومهامك الخاصة تفضل موجودة.</p>' +
      '</section>';
  }
  function refreshPlan() {
    var el = document.getElementById('stuPlanBody');
    if (el) el.innerHTML = planBody(loadPlan());
  }

  /* ==========================================================================
     3) بنك التدريب  #/practice   (تقييم ذاتي — لا إجابات صحيحة في المتصفح)
     المصدر الأول: p_bank بدون عمود answer (قد يكون مقفولاً بـ RLS).
     المصدر البديل: أسئلة اختبارات سلّمها الطالب من p_questions.
     ========================================================================== */
  var PR = { pool: [], session: [], idx: 0, answers: {}, finished: false,
             filters: { subject: '', difficulty: '', type: '', mode: 'all', count: 10 },
             notice: '' };

  function normOptions(o) {
    if (Array.isArray(o)) return o.map(String);
    if (typeof o === 'string') {
      try { var p = JSON.parse(o); if (Array.isArray(p)) return p.map(String); } catch (e) {}
      return o.split(/[؛;]/).map(function (x) { return x.trim(); }).filter(Boolean);
    }
    return null;
  }
  function normType(t) {
    t = String(t || '').toLowerCase();
    return ['mcq', 'tf', 'short', 'essay', 'code'].indexOf(t) >= 0 ? t : 'short';
  }
  var TYPE_AR = { mcq: 'اختيار من متعدد', tf: 'صح / خطأ', short: 'إجابة قصيرة',
                  essay: 'مقالي', code: 'كتابة كود' };
  var DIFF_AR = { easy: 'سهل', medium: 'متوسط', hard: 'صعب' };

  async function fetchPracticePool() {
    var m = gMe(), pool = [], notices = [];
    /* أ) بنك الأسئلة — بدون answer عمداً */
    var bank = await safeQuery(function (c) {
      return c.from('p_bank')
        .select('id,body,type,options,subject,unit,difficulty,grade,points')
        .order('id', { ascending: false }).limit(300);
    });
    if (bank.error) {
      bank = await safeQuery(function (c) {
        return c.from('p_bank').select('id,body,type,options')
          .order('id', { ascending: false }).limit(300);
      });
    }
    if (bank.error) {
      notices.push('بنك التدريب العام غير متاح لحسابك حالياً، فبنعرض لك أسئلة اختبارات سلّمتها قبل كده للمراجعة.');
    } else {
      (bank.data || []).forEach(function (b) {
        if (!b.body) return;
        if (!m.admin && b.grade && b.grade !== 'all' && m.grade && b.grade !== m.grade) return;
        pool.push({ key: 'bank:' + b.id, body: b.body, type: normType(b.type),
          options: normOptions(b.options), subject: b.subject || '', unit: b.unit || '',
          difficulty: b.difficulty || '', source: 'بنك التدريب', prev: null });
      });
    }
    /* ب) أسئلة اختبارات الطالب المسلَّمة فقط (لا كشف لاختبار قادم) */
    var core = await fetchCore(false);
    var submittedIds = core.attempts.map(function (a) { return a.exam_id; });
    if (submittedIds.length) {
      var attQ = await safeQuery(function (c) {
        return c.from('p_attempts').select('exam_id,answers')
          .eq('student_id', m.id).not('submitted_at', 'is', null);
      });
      var prevByExam = {};
      (attQ.data || []).forEach(function (a) { prevByExam[a.exam_id] = a.answers || {}; });
      var qs = await safeQuery(function (c) {
        return c.from('p_questions')
          .select('id,exam_id,pos,type,body,options,points')
          .in('exam_id', submittedIds).order('exam_id').order('pos').limit(400);
      });
      if (!qs.error) {
        (qs.data || []).forEach(function (q) {
          if (!q.body) return;
          var e = examById(core.exams, q.exam_id);
          pool.push({ key: 'exam:' + q.id, body: q.body, type: normType(q.type),
            options: normOptions(q.options), subject: '', unit: '', difficulty: '',
            source: e ? ('من اختبار: ' + e.title) : 'من اختبار سابق',
            prev: (prevByExam[q.exam_id] || {})[q.id] });
        });
      }
    }
    return { pool: pool, notice: notices.join(' ') };
  }

  function practiceSubjects() {
    var s = {};
    PR.pool.forEach(function (q) { if (q.subject) s[q.subject] = 1; });
    return Object.keys(s).sort();
  }
  function startSession() {
    var f = PR.filters, saved = loadPractice().q;
    var list = PR.pool.filter(function (q) {
      if (f.subject && q.subject !== f.subject) return false;
      if (f.difficulty && q.difficulty !== f.difficulty) return false;
      if (f.type && q.type !== f.type) return false;
      var st = saved[q.key];
      if (f.mode === 'review' && !(st && st.v === 'review')) return false;
      if (f.mode === 'new' && st) return false;
      return true;
    });
    /* خلط Fisher–Yates */
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t;
    }
    PR.session = f.count > 0 ? list.slice(0, f.count) : list;
    PR.idx = 0; PR.answers = {}; PR.finished = false;
  }

  async function pagePractice() {
    var g = gate(); if (g) return g;
    var res = await fetchPracticePool();
    if (!stillOn('#/practice')) return staleHtml();
    PR.pool = res.pool; PR.notice = res.notice;
    startSession();
    return '<div class="stu-root">' +
      head('🎯 بنك التدريب',
        'جاوب بنفسك الأول، وبعدين قيّم نفسك بصدق: أتقنتها ولا محتاج تراجعها؟') +
      (PR.notice ? '<div class="stu-alert">ℹ️ ' + esc(PR.notice) + '</div>' : '') +
      '<div id="stuPracticeBody">' + practiceBody() + '</div></div>';
  }
  function refreshPractice() {
    var el = document.getElementById('stuPracticeBody');
    if (el) el.innerHTML = practiceBody();
  }
  function practiceFiltersHtml() {
    var f = PR.filters, subs = practiceSubjects();
    function opts(list, cur) {
      return list.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' +
          (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('');
    }
    return '<section class="stu-card stu-filters"><div class="stu-formgrid">' +
      (subs.length ? '<label>المادة<select id="stuPrSubject">' +
        opts([['', 'كل المواد']].concat(subs.map(function (s) { return [s, s]; })), f.subject) +
        '</select></label>' : '') +
      '<label>النوع<select id="stuPrType">' + opts([['', 'كل الأنواع'],
        ['mcq', TYPE_AR.mcq], ['tf', TYPE_AR.tf], ['short', TYPE_AR.short],
        ['essay', TYPE_AR.essay], ['code', TYPE_AR.code]], f.type) + '</select></label>' +
      '<label>المستوى<select id="stuPrDiff">' + opts([['', 'كل المستويات'],
        ['easy', 'سهل'], ['medium', 'متوسط'], ['hard', 'صعب']], f.difficulty) + '</select></label>' +
      '<label>الأسئلة<select id="stuPrMode">' + opts([['all', 'الكل'],
        ['review', 'اللي محتاج مراجعة'], ['new', 'جديدة عليّ']], f.mode) + '</select></label>' +
      '<label>عدد الجلسة<select id="stuPrCount">' + opts([[5, '5'], [10, '10'],
        [20, '20'], [0, 'الكل']], f.count) + '</select></label>' +
      '</div><div class="stu-btnrow">' +
      '<button type="button" class="stu-btn" data-stu="pr-start">▶ جلسة تدريب جديدة</button>' +
      '<span class="stu-mut">متاح لك ' + PR.pool.length + ' سؤال تدريب.</span></div></section>';
  }
  function prevAnswerText(q) {
    if (q.prev == null || q.prev === '') return '';
    var v = q.prev;
    if (q.options && /^\d+$/.test(String(v)) && q.options[+v] != null) v = q.options[+v];
    return '<div class="stu-prev">📝 إجابتك في الاختبار كانت: <b>' + esc(v) + '</b></div>';
  }
  function practiceBody() {
    var totals = practiceTotals();
    var summary = '<div class="stu-stats stu-stats-sm">' +
      statCard('🧠', totals.seen, 'سؤال تدرّبت عليه') +
      statCard('✅', totals.known, 'أتقنته') +
      statCard('↻', totals.review, 'يحتاج مراجعة') + '</div>';
    if (!PR.pool.length) {
      return summary + '<section class="stu-card stu-center"><div class="stu-bigic">🎯</div>' +
        '<h3>لا توجد أسئلة تدريب متاحة بعد</h3>' +
        '<p class="stu-mut">بنك التدريب لم يُفتح لحسابك بعد، ولسه ما سلّمتش اختبارات تراجع أسئلتها. ' +
        'سلّم أول اختبار وهتلاقي أسئلته هنا للمراجعة والتدريب.</p>' +
        '<a class="stu-btn" href="#/exams">اذهب للاختبارات</a></section>';
    }
    if (PR.finished || !PR.session.length) {
      var known = PR.session.filter(function (q) {
        return PR.answers[q.key] && PR.answers[q.key].v === 'known';
      }).length;
      return summary + practiceFiltersHtml() +
        '<section class="stu-card stu-center"><div class="stu-bigic">' +
        (PR.session.length ? '🎉' : '🔍') + '</div><h3>' +
        (PR.session.length
          ? 'خلّصت الجلسة: أتقنت ' + known + ' من ' + PR.session.length
          : 'لا توجد أسئلة مطابقة للفلاتر') + '</h3>' +
        '<p class="stu-mut">' + (PR.session.length
          ? 'الأسئلة اللي علّمتها «أحتاج مراجعة» محفوظة، وتقدر ترجع لها من فلتر المراجعة.'
          : 'جرّب تخفف الفلاتر أو اختر «الكل».') + '</p>' +
        '<div class="stu-btnrow stu-center-row">' +
        '<button type="button" class="stu-btn" data-stu="pr-start">جلسة جديدة</button>' +
        '<button type="button" class="stu-btn ghost" data-stu="pr-review-only">راجع اللي محتاج مراجعة</button>' +
        '</div></section>';
    }
    var q = PR.session[PR.idx], ans = PR.answers[q.key] || {};
    var tags = [TYPE_AR[q.type], DIFF_AR[q.difficulty], q.subject, q.unit, q.source]
      .filter(Boolean).map(function (t) {
        return '<span class="stu-tag">' + esc(t) + '</span>';
      }).join(' ');
    var input = '';
    if (q.type === 'mcq' && q.options && q.options.length) {
      input = '<div class="stu-opts">' + q.options.map(function (o, i) {
        return '<button type="button" class="stu-opt' +
          (ans.choice === i ? ' picked' : '') + '" data-stu="pr-choice" data-i="' + i + '">' +
          '<span class="stu-opt-ar">' + ['أ', 'ب', 'ج', 'د', 'هـ', 'و'][i] + '</span>' +
          '<span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'tf') {
      input = '<div class="stu-opts stu-opts2">' + ['صح', 'خطأ'].map(function (o, i) {
        return '<button type="button" class="stu-opt' +
          (ans.choice === i ? ' picked' : '') + '" data-stu="pr-choice" data-i="' + i + '">' +
          '<span>' + (i === 0 ? '✓ صح' : '✕ خطأ') + '</span></button>';
      }).join('') + '</div>';
    } else {
      input = '<textarea id="stuPrText" rows="' + (q.type === 'essay' || q.type === 'code' ? 5 : 2) +
        '" placeholder="اكتب إجابتك هنا بنفسك قبل ما تقيّم نفسك…" ' +
        (q.type === 'code' ? 'dir="ltr" class="stu-code"' : '') + '>' +
        esc(ans.text || '') + '</textarea>' +
        '<div class="stu-btnrow"><button type="button" class="stu-btn ghost" ' +
        'data-stu="pr-save-text">حفظ إجابتي</button></div>';
    }
    var answered = ans.choice != null || (ans.text && ans.text.trim());
    var verdict = answered
      ? '<div class="stu-verdict"><p>قيّم نفسك بصدق — ده اللي بيخلي التدريب يفيدك فعلاً:</p>' +
        '<div class="stu-btnrow">' +
        '<button type="button" class="stu-btn' + (ans.v === 'known' ? '' : ' ghost') +
        '" data-stu="pr-verdict" data-v="known">✅ أتقنتها</button>' +
        '<button type="button" class="stu-btn' + (ans.v === 'review' ? '' : ' ghost') +
        '" data-stu="pr-verdict" data-v="review">↻ أحتاج أراجعها</button></div></div>'
      : '<p class="stu-mut">اختر أو اكتب إجابتك الأول، وبعدين قيّم نفسك.</p>';
    return summary + practiceFiltersHtml() +
      '<section class="stu-card">' +
        '<div class="stu-qhead"><b>سؤال ' + (PR.idx + 1) + ' من ' + PR.session.length +
        '</b><span>' + tags + '</span></div>' +
        bar(100 * (PR.idx + 1) / PR.session.length) +
        '<p class="stu-qbody">' + esc(q.body) + '</p>' + input + prevAnswerText(q) + verdict +
        '<div class="stu-btnrow stu-navrow">' +
          '<button type="button" class="stu-btn ghost" data-stu="pr-prev"' +
          (PR.idx === 0 ? ' disabled' : '') + '>→ السابق</button>' +
          (PR.idx < PR.session.length - 1
            ? '<button type="button" class="stu-btn" data-stu="pr-next">التالي ←</button>'
            : '<button type="button" class="stu-btn" data-stu="pr-finish">إنهاء الجلسة ✓</button>') +
        '</div></section>';
  }

  /* ==========================================================================
     4) الشهادات  #/certificate   (قابلة للطباعة — A4 أفقي)
     ========================================================================== */
  var CERT = { selected: null }; /* 'att:<id>' أو 'overall' */
  function eligibleCerts(core, st) {
    return st.graded.filter(function (x) { return x.pct >= passPctOf(x.exam); })
      .sort(function (a, b) { return b.pct - a.pct; });
  }
  async function pageCertificate() {
    var g = gate(); if (g) return g;
    var core = await fetchCore(false);
    if (!stillOn('#/certificate')) return staleHtml();
    document.body.classList.add('stu-print-cert');
    var st = stats(core), elig = eligibleCerts(core, st);
    var overallOk = st.graded.length >= 3 && st.avg != null && st.avg >= 75;
    if (!CERT.selected ||
        (CERT.selected !== 'overall' && !elig.some(function (x) {
          return 'att:' + x.a.id === CERT.selected; })) ||
        (CERT.selected === 'overall' && !overallOk)) {
      CERT.selected = elig.length ? 'att:' + elig[0].a.id : (overallOk ? 'overall' : null);
    }
    var picker = '';
    if (elig.length || overallOk) {
      picker = '<section class="stu-card stu-noprint"><h3>اختر شهادتك</h3><div class="stu-certlist">' +
        elig.map(function (x) {
          var id = 'att:' + x.a.id;
          return '<button type="button" class="stu-certitem' +
            (CERT.selected === id ? ' on' : '') + '" data-stu="cert-pick" data-id="' +
            esc(id) + '"><b>' + esc(x.exam ? x.exam.title : 'اختبار') + '</b>' +
            '<span class="stu-pct ' + pctClass(x.pct) + '">' + x.pct + '%</span>' +
            '<small class="stu-mut">' + esc(fmtDate(x.a.submitted_at)) + '</small></button>';
        }).join('') +
        (overallOk
          ? '<button type="button" class="stu-certitem' +
            (CERT.selected === 'overall' ? ' on' : '') +
            '" data-stu="cert-pick" data-id="overall"><b>شهادة تفوق عامة</b>' +
            '<span class="stu-pct excellent">' + st.avg + '%</span>' +
            '<small class="stu-mut">متوسط ' + st.graded.length + ' اختبارات</small></button>'
          : '') +
        '</div><div class="stu-btnrow">' +
        '<button type="button" class="stu-btn" data-stu="cert-print">🖨 طباعة / حفظ PDF</button>' +
        '<span class="stu-mut">من نافذة الطباعة اختر «حفظ كـ PDF» لو عايز نسخة إلكترونية.</span>' +
        '</div></section>';
    }
    var cert = '';
    if (CERT.selected === 'overall' && overallOk) {
      cert = certificateHtml({ title: 'شهادة تفوق', pct: st.avg,
        reason: 'لتحقيقه متوسط ' + st.avg + '% في ' + st.graded.length +
                ' اختبارات على منصة المهندس في البرمجة',
        date: new Date().toISOString(), ref: 'ALM-AVG-' + st.graded.length });
    } else if (CERT.selected) {
      var sel = elig.filter(function (x) { return 'att:' + x.a.id === CERT.selected; })[0];
      if (sel) cert = certificateHtml({
        title: sel.pct >= 85 ? 'شهادة تفوق' : 'شهادة إتمام بنجاح', pct: sel.pct,
        reason: 'لاجتيازه اختبار «' + (sel.exam ? sel.exam.title : '') +
                '» بنسبة ' + sel.pct + '%',
        date: sel.a.submitted_at, ref: 'ALM-' + sel.a.id });
    }
    if (!cert) {
      var closest = st.graded.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
      cert = '<section class="stu-card stu-center stu-noprint"><div class="stu-bigic">🏆</div>' +
        '<h3>شهادتك الأولى قربت!</h3><p class="stu-mut">' +
        (closest
          ? 'أعلى نتيجة نهائية لك حتى الآن ' + closest.pct + '% في «' +
            esc(closest.exam ? closest.exam.title : 'اختبار') +
            '». اجتز أي اختبار بنسبة النجاح المطلوبة وهتظهر شهادتك هنا جاهزة للطباعة.'
          : 'اجتز أول اختبار لك بنسبة النجاح المطلوبة، وهتظهر شهادتك هنا جاهزة للطباعة باسمك.') +
        '</p><a class="stu-btn" href="#/exams">اذهب للاختبارات</a> ' +
        '<a class="stu-btn ghost" href="#/practice">تدرّب الأول 🎯</a></section>';
    }
    return '<div class="stu-root">' +
      head('🏆 شهاداتي', 'شهاداتك باسمك، جاهزة للطباعة أو الحفظ PDF.') +
      (core.error ? errBanner() : '') + picker + cert + '</div>';
  }
  function certificateHtml(c) {
    var m = gMe();
    return '<div class="stu-cert" dir="rtl">' +
      '<div class="stu-cert-frame"><div class="stu-cert-inner">' +
        '<div class="stu-cert-brand"><span class="stu-cert-mark">&lt;/&gt;</span>' +
          '<span>المهندس في البرمجة</span></div>' +
        '<h2 class="stu-cert-title">' + esc(c.title) + '</h2>' +
        '<p class="stu-cert-lead">تُمنح هذه الشهادة إلى الطالب</p>' +
        '<p class="stu-cert-name">' + esc(m ? m.name : '') + '</p>' +
        (m && m.grade ? '<p class="stu-cert-grade">' + esc(gradeLabel(m.grade)) + '</p>' : '') +
        '<p class="stu-cert-reason">' + esc(c.reason) + '</p>' +
        '<div class="stu-cert-score">' + c.pct + '%</div>' +
        '<div class="stu-cert-foot">' +
          '<div><small>التاريخ</small><b>' + esc(fmtDate(c.date)) + '</b></div>' +
          '<div class="stu-cert-seal" aria-hidden="true">🏅</div>' +
          '<div><small>مدرّس المنصة</small><b>Eng. Mohamed Meselhy</b>' +
          '<span dir="ltr">01068664775</span></div>' +
        '</div>' +
        '<p class="stu-cert-ref">رقم مرجعي: <span dir="ltr">' + esc(c.ref) + '</span></p>' +
      '</div></div></div>';
  }

  /* ==========================================================================
     الأحداث (delegation واحدة — لا inline handlers، لا بيانات داخل كود)
     ========================================================================== */
  function readPracticeFilters() {
    var v = function (id) { var el = document.getElementById(id); return el ? el.value : null; };
    if (v('stuPrSubject') != null) PR.filters.subject = v('stuPrSubject');
    if (v('stuPrType') != null) PR.filters.type = v('stuPrType');
    if (v('stuPrDiff') != null) PR.filters.difficulty = v('stuPrDiff');
    if (v('stuPrMode') != null) PR.filters.mode = v('stuPrMode');
    if (v('stuPrCount') != null) PR.filters.count = +v('stuPrCount') || 0;
  }
  function currentQ() { return PR.session[PR.idx] || null; }
  function saveVerdict(q, verdict) {
    var p = loadPractice();
    p.q[q.key] = { v: verdict, at: todayKey() };
    lsSet(practiceKey(), p);
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-stu]') : null;
    if (!btn || btn.disabled) return;
    if (!btn.closest('.stu-root')) return;
    var act = btn.getAttribute('data-stu'), id = btn.getAttribute('data-id');
    var plan, today, q;

    if (act === 'retry') { coreCache.at = 0; reroute(); }

    /* --- الخطة --- */
    else if (act === 'task-del') {
      plan = loadPlan(); today = todayKey();
      plan.days[today] = dayTasks(plan, today).filter(function (t) { return t.id !== id; });
      savePlan(plan); refreshPlan();
    } else if (act === 'plan-save-settings') {
      plan = loadPlan();
      var mins = document.getElementById('stuPlanMins');
      var prac = document.getElementById('stuPlanPractice');
      if (mins) plan.settings.mins = +mins.value || 45;
      if (prac) plan.settings.practice = +prac.value || 10;
      savePlan(plan); refreshPlan();
    } else if (act === 'plan-regen') {
      fetchCore(false).then(function (core) {
        plan = loadPlan(); today = todayKey();
        var keep = dayTasks(plan, today).filter(function (t) { return t.kind === 'custom'; });
        plan.days[today] = seedTasks(core, plan).concat(keep);
        savePlan(plan); refreshPlan();
      });
    }

    /* --- التدريب --- */
    else if (act === 'pr-start') { readPracticeFilters(); startSession(); refreshPractice(); }
    else if (act === 'pr-review-only') {
      PR.filters.mode = 'review'; startSession(); refreshPractice();
    } else if (act === 'pr-choice') {
      q = currentQ(); if (!q) return;
      PR.answers[q.key] = PR.answers[q.key] || {};
      PR.answers[q.key].choice = +btn.getAttribute('data-i');
      refreshPractice();
    } else if (act === 'pr-save-text') {
      q = currentQ(); if (!q) return;
      var ta = document.getElementById('stuPrText');
      PR.answers[q.key] = PR.answers[q.key] || {};
      PR.answers[q.key].text = ta ? ta.value : '';
      refreshPractice();
    } else if (act === 'pr-verdict') {
      q = currentQ(); if (!q) return;
      var verdict = btn.getAttribute('data-v');
      if (verdict !== 'known' && verdict !== 'review') return;
      PR.answers[q.key] = PR.answers[q.key] || {};
      PR.answers[q.key].v = verdict;
      saveVerdict(q, verdict);
      if (PR.idx < PR.session.length - 1) PR.idx++; else PR.finished = true;
      refreshPractice();
      window.scrollTo(0, 0);
    } else if (act === 'pr-prev') { if (PR.idx > 0) PR.idx--; refreshPractice(); }
    else if (act === 'pr-next') {
      if (PR.idx < PR.session.length - 1) PR.idx++; refreshPractice(); window.scrollTo(0, 0);
    } else if (act === 'pr-finish') { PR.finished = true; refreshPractice(); window.scrollTo(0, 0); }

    /* --- الشهادات --- */
    else if (act === 'cert-pick') {
      CERT.selected = id;
      pageCertificate().then(function (html) {
        var a = gApp();
        if (a && stillOn('#/certificate')) a.innerHTML = html;
      });
    } else if (act === 'cert-print') {
      document.body.classList.add('stu-print-cert');
      window.print();
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el.getAttribute || el.getAttribute('data-stu') !== 'task-toggle') return;
    if (!el.closest || !el.closest('.stu-root')) return;
    var plan = loadPlan(), today = todayKey(), id = el.getAttribute('data-id');
    plan.days[today] = dayTasks(plan, today).map(function (t) {
      if (t.id === id) t.done = !!el.checked;
      return t;
    });
    savePlan(plan); refreshPlan();
  });

  document.addEventListener('submit', function (ev) {
    var form = ev.target;
    if (!form.getAttribute || form.getAttribute('data-stu-form') !== 'task-add') return;
    ev.preventDefault();
    var input = document.getElementById('stuTaskInput');
    var text = input ? input.value.trim().slice(0, 120) : '';
    if (!text) return;
    var plan = loadPlan(), today = todayKey();
    plan.days[today] = dayTasks(plan, today).concat(
      [{ id: uid(), kind: 'custom', done: false, text: text, href: '' }]);
    savePlan(plan); refreshPlan();
    var again = document.getElementById('stuTaskInput');
    if (again) again.focus();
  });

  /* ==========================================================================
     روابط التنقّل: تُحقن بعد كل إعادة بناء للقائمة من menu() في app.js.
     #menu (سطح المكتب): تقدّمي + تدريب فقط حتى لا تزحم الشريط.
     #more .sheet (الموبايل): الأقسام الأربعة. كلها idempotent.
     ========================================================================== */
  var NAV = [
    { h: '#/progress',    t: 'تقدمي',   e: '📈', menu: true },
    { h: '#/plan',        t: 'خطتي',    e: '🗓', menu: false },
    { h: '#/practice',    t: 'تدريب',   e: '🎯', menu: true },
    { h: '#/certificate', t: 'شهاداتي', e: '🏆', menu: false }
  ];
  function makeLink(item, withEmoji) {
    var a = document.createElement('a');
    a.href = item.h;
    a.className = 'stu-navlink';
    a.setAttribute('data-stu-nav', item.h);
    a.textContent = withEmoji ? (item.e + ' ' + item.t) : item.t;
    if ((location.hash || '#/') === item.h) a.classList.add('on');
    return a;
  }
  function injectNav() {
    var m = gMe(), show = !!(m && (m.admin || m.approved));
    var menu = document.getElementById('menu');
    if (menu) {
      NAV.forEach(function (item) {
        var found = menu.querySelector('[data-stu-nav="' + item.h + '"]');
        if (!show || !item.menu) { if (found) found.remove(); return; }
        if (!found) menu.appendChild(makeLink(item, false));
        else found.classList.toggle('on', (location.hash || '#/') === item.h);
      });
    }
    var sheet = document.querySelector('#more .sheet');
    if (sheet) {
      NAV.forEach(function (item) {
        var found = sheet.querySelector('[data-stu-nav="' + item.h + '"]');
        if (!show) { if (found) found.remove(); return; }
        if (!found) {
          var anchor = sheet.querySelector('a[href="#dark"]');
          var link = makeLink(item, true);
          link.addEventListener('click', function () {
            var more = document.getElementById('more');
            if (more) more.classList.remove('on');
            try { if (typeof MOREOPEN !== 'undefined') MOREOPEN = false; } catch (e) {}
          });
          if (anchor) sheet.insertBefore(link, anchor); else sheet.appendChild(link);
        }
      });
    }
  }

  /* ==========================================================================
     تسجيل المسارات والإقلاع
     ========================================================================== */
  var PAGES = {
    '/progress': pageProgress,
    '/plan': pagePlan,
    '/practice': pagePractice,
    '/certificate': pageCertificate
  };
  function registerRoutes() {
    var routes = gR();
    if (!routes) return false;
    Object.keys(PAGES).forEach(function (k) {
      if (routes[k] !== PAGES[k]) routes[k] = PAGES[k];
    });
    return true;
  }
  /* احتياطي: لو app.js لم يُحمَّل/تعطّل، اعرض صفحاتنا مباشرة بدل صفحة فارغة */
  function fallbackRender() {
    var hash = location.hash || '#/';
    var fn = PAGES[hash.replace(/^#/, '')];
    if (!fn) return;
    fn().then(function (html) {
      var a = gApp();
      if (a && stillOn(hash)) a.innerHTML = html;
    }).catch(function () {});
  }
  function onHash() {
    if ((location.hash || '') !== '#/certificate') {
      document.body.classList.remove('stu-print-cert');
    }
    var registered = registerRoutes();
    /* menu() تُبنى داخل route() قبل await، فالحقن بعدها مباشرة آمن؛
       ونعيد الحقن بعد مهلة قصيرة لالتقاط اكتمال loadMe عند أول تحميل. */
    injectNav();
    setTimeout(injectNav, 60);
    setTimeout(injectNav, 600);
    if (!registered) fallbackRender();
  }
  window.addEventListener('hashchange', onHash);

  /* menu() تعيد بناء #menu عند كل route حتى بدون hashchange (دخول/خروج)،
     فنراقب التغيير ونعيد الحقن. الحارس يمنع حلقة المراقب مع حقننا نفسه. */
  var observing = false;
  function watchNav() {
    var menu = document.getElementById('menu');
    var more = document.getElementById('more');
    if (!window.MutationObserver || (!menu && !more)) return;
    var obs = new MutationObserver(function () {
      if (observing) return;
      observing = true;
      try { injectNav(); } finally { setTimeout(function () { observing = false; }, 0); }
    });
    if (menu) obs.observe(menu, { childList: true });
    if (more) obs.observe(more, { childList: true, subtree: true });
  }

  function boot() {
    registerRoutes();
    watchNav();
    injectNav();
    /* لو الطالب فتح رابطاً مباشراً لصفحة من صفحاتنا قبل تسجيلها، أعد التوجيه */
    var hash = location.hash || '';
    if (PAGES[hash.replace(/^#/, '')]) {
      if (gR()) reroute(); else fallbackRender();
    }
    /* me قد تصل متأخرة بعد loadMe() في app.js */
    [400, 1200, 3000].forEach(function (ms) { setTimeout(injectNav, ms); });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else boot();
})();
