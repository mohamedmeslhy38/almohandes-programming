/* =============================================================================
   adminplus.js — صفحة إحصائيات وتصدير وتنبيهات للمهندس (#/adminplus)
   منصة «المهندس في البرمجة»

   يعتمد على الـ globals الموجودة أصلاً في app.js:  sb , me , esc , R (الراوتر)
   - إحصائيات: طلاب / محاولات / متوسطات / آخر تسليمات / توزيع الصفوف.
   - تصدير المحاولات والطلاب CSV أو Excel (.xls) من المتصفح مباشرة.
   - تنبيهات Telegram / WhatsApp عبر Webhook URLs بيظبطها المهندس بنفسه
     وتتخزن في localStorage على جهازه بس. مفيش أي سر (token) في الكود ده،
     وممنوع تحط Bot Token هنا — الـ webhook لازم يكون رابط وسيط (relay)
     هو اللي يحتفظ بالسر عنده. فيه كمان روابط wa.me / t.me جاهزة للإرسال اليدوي.

   التحميل: بعد app.js  →  <script defer src="adminplus.js"></script>
   ========================================================================== */
(function () {
  'use strict';
  if (window.__almAdminPlus) return;
  window.__almAdminPlus = true;

  var escFn = (typeof esc === 'function') ? esc : function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function myMe() { return (typeof me !== 'undefined') ? me : null; }
  function mySb() { return (typeof sb !== 'undefined') ? sb : null; }
  var GR = { g1: 'الصف الأول الثانوي', bac: 'الصف الثاني بكالوريا', all: 'كل الصفوف' };
  var LS = {
    tgHook: 'alm_alert_tg_webhook',
    waHook: 'alm_alert_wa_webhook',
    waNum: 'alm_alert_wa_number',
    tgUser: 'alm_alert_tg_user'
  };
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }

  /* ---------- جلب كل الصفوف على دفعات (Supabase بيقف عند 1000 صف) ---------- */
  async function fetchAll(table, cols, orderCol) {
    var client = mySb(), out = [], from = 0, size = 1000;
    while (true) {
      var q = client.from(table).select(cols).range(from, from + size - 1);
      if (orderCol) q = q.order(orderCol, { ascending: false });
      var r = await q;
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < size) break;
      from += size;
    }
    return out;
  }

  function pct(a) {
    var max = +a.max_score || 0;
    if (!max) return null;
    var tot = (+a.auto_score || 0) + (+a.manual_score || 0);
    return Math.round((tot / max) * 1000) / 10;
  }
  function fmtDate(s) {
    if (!s) return '';
    try {
      return new Date(s).toLocaleString('ar-EG', {
        timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short'
      });
    } catch (e) { return String(s); }
  }

  /* ---------- التصدير ---------- */
  var cache = { attempts: null, profiles: null, exams: null };

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; /* منع CSV formula injection */
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function stamp() {
    var d = new Date();
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }
  function toCSV(headers, rows) {
    var lines = [headers.map(csvCell).join(',')];
    rows.forEach(function (r) { lines.push(r.map(csvCell).join(',')); });
    /* BOM عشان Excel يقرأ العربي صح */
    return new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  }
  function toExcel(title, headers, rows) {
    var h = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head>' +
      '<body dir="rtl"><h3>' + escFn(title) + '</h3><table border="1"><tr>' +
      headers.map(function (x) { return '<th>' + escFn(x) + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + escFn(c == null ? '' : c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table></body></html>';
    return new Blob(['\ufeff' + h], { type: 'application/vnd.ms-excel;charset=utf-8' });
  }

  function attemptRows() {
    var prof = {}, ex = {};
    (cache.profiles || []).forEach(function (p) { prof[p.id] = p; });
    (cache.exams || []).forEach(function (e) { ex[e.id] = e; });
    return (cache.attempts || []).map(function (a) {
      var p = prof[a.student_id] || {}, e = ex[a.exam_id] || {};
      return [
        p.full_name || p.username || a.student_id, p.username || '',
        GR[p.grade] || p.grade || '', e.title || a.exam_id,
        a.auto_score == null ? '' : a.auto_score,
        a.manual_score == null ? 'بانتظار التصحيح' : a.manual_score,
        a.max_score == null ? '' : a.max_score,
        pct(a) == null ? '' : pct(a) + '%', fmtDate(a.submitted_at)
      ];
    });
  }
  var ATT_HEADERS = ['الطالب', 'اسم المستخدم', 'الصف', 'الاختبار', 'الموضوعي', 'المقالي', 'النهاية العظمى', 'النسبة', 'وقت التسليم'];
  function profileRows() {
    var counts = {};
    (cache.attempts || []).forEach(function (a) { counts[a.student_id] = (counts[a.student_id] || 0) + 1; });
    return (cache.profiles || []).filter(function (p) { return p.role !== 'admin'; }).map(function (p) {
      return [p.full_name || '', p.username || '', GR[p.grade] || p.grade || '',
        p.approved ? 'مفعّل' : 'بانتظار الموافقة', counts[p.id] || 0, fmtDate(p.created_at)];
    });
  }
  var PROF_HEADERS = ['الاسم', 'اسم المستخدم', 'الصف', 'الحالة', 'عدد المحاولات', 'تاريخ التسجيل'];

  window.almExport = function (kind, format) {
    var msg = document.getElementById('apMsg');
    try {
      if (!cache.attempts) throw new Error('البيانات لسه بتتحمّل، استنى ثانية وحاول تاني.');
      var isAtt = kind === 'attempts';
      var headers = isAtt ? ATT_HEADERS : PROF_HEADERS;
      var rows = isAtt ? attemptRows() : profileRows();
      var base = (isAtt ? 'almohandes-attempts-' : 'almohandes-students-') + stamp();
      if (format === 'xls') download(base + '.xls', toExcel(isAtt ? 'محاولات الطلاب' : 'الطلاب', headers, rows));
      else download(base + '.csv', toCSV(headers, rows));
      if (msg) msg.textContent = 'تم تصدير ' + rows.length + ' صف ✓';
    } catch (e) { if (msg) msg.textContent = 'تعذر التصدير: ' + e.message; }
  };

  /* ---------- التنبيهات (Webhook + روابط يدوية) ---------- */
  function validHook(u) {
    if (!u) return true;
    try { return new URL(u).protocol === 'https:'; } catch (e) { return false; }
  }
  /* hook عام: أي كود تاني يقدر ينادي window.almAlert('exam_submitted','نص') */
  window.almAlert = async function (event, text) {
    var hooks = [lsGet(LS.tgHook), lsGet(LS.waHook)].filter(Boolean);
    var results = [];
    for (var i = 0; i < hooks.length; i++) {
      try {
        var r = await fetch(hooks[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'almohandes-adminplus', event: event, text: text, at: new Date().toISOString() })
        });
        results.push({ url: hooks[i], ok: r.ok, status: r.status });
      } catch (e) { results.push({ url: hooks[i], ok: false, error: String(e && e.message || e) }); }
    }
    return results;
  };

  window.almSaveAlertSettings = function () {
    var msg = document.getElementById('apMsg');
    var tg = (document.getElementById('apTgHook') || {}).value || '';
    var wa = (document.getElementById('apWaHook') || {}).value || '';
    var num = ((document.getElementById('apWaNum') || {}).value || '').replace(/[^\d]/g, '');
    var user = ((document.getElementById('apTgUser') || {}).value || '').replace(/^@/, '').trim();
    tg = tg.trim(); wa = wa.trim();
    if (!validHook(tg) || !validHook(wa)) {
      if (msg) msg.textContent = 'رابط الـ webhook لازم يكون https صحيح.';
      return;
    }
    if (/bot\d+:[A-Za-z0-9_-]+/.test(tg + wa)) {
      if (msg) msg.textContent = '⚠️ ده شكله Bot Token — ممنوع يتحط في المتصفح. استخدم رابط وسيط (relay) يحتفظ بالسر عنده.';
      return;
    }
    lsSet(LS.tgHook, tg); lsSet(LS.waHook, wa); lsSet(LS.waNum, num); lsSet(LS.tgUser, user);
    if (msg) msg.textContent = 'اتحفظت إعدادات التنبيه على الجهاز ده بس ✓';
    renderInto();
  };

  function summaryText() {
    var st = cache.profiles ? profileRows().length : 0;
    var at = cache.attempts ? cache.attempts.length : 0;
    var pend = (cache.profiles || []).filter(function (p) { return p.role !== 'admin' && !p.approved; }).length;
    return '📊 ملخص منصة المهندس في البرمجة\nالطلاب: ' + st + ' · المحاولات: ' + at +
      ' · بانتظار الموافقة: ' + pend + '\n' + fmtDate(new Date().toISOString());
  }
  window.almSendSummary = async function () {
    var msg = document.getElementById('apMsg');
    if (!lsGet(LS.tgHook) && !lsGet(LS.waHook)) {
      if (msg) msg.textContent = 'ظبّط رابط webhook الأول، أو استخدم روابط واتساب/تليجرام اليدوية تحت.';
      return;
    }
    if (msg) msg.textContent = 'بيتبعت الملخص...';
    var res = await window.almAlert('summary', summaryText());
    if (msg) msg.textContent = res.every(function (r) { return r.ok; })
      ? 'اتبعث الملخص ✓'
      : 'فيه webhook مردّش بنجاح: ' + res.filter(function (r) { return !r.ok; })
          .map(function (r) { return r.status || r.error; }).join('، ');
  };

  /* ---------- الصفحة ---------- */
  function statCard(n, label) {
    return '<div class="ap-stat"><b>' + escFn(n) + '</b><span>' + escFn(label) + '</span></div>';
  }

  async function page() {
    var m = myMe();
    if (!m || !m.admin) {
      return '<div class="card ap-wrap"><h2>📊 إحصائيات متقدمة</h2>' +
        '<p class="hint">الصفحة دي للمهندس بس. سجّل دخول بحساب الأدمن الأول.</p>' +
        '<a class="btn ghost" href="#/admin">‹ رجوع للوحة التحكم</a></div>';
    }
    if (!mySb()) return '<div class="card ap-wrap">تعذر الاتصال بقاعدة البيانات.</div>';

    var profiles, attempts, exams;
    try {
      var res = await Promise.all([
        fetchAll('p_profiles', 'id,username,full_name,role,grade,approved,created_at', 'created_at'),
        fetchAll('p_attempts', 'id,exam_id,student_id,auto_score,manual_score,max_score,submitted_at', 'submitted_at'),
        fetchAll('p_exams', 'id,title,grade')
      ]);
      profiles = res[0]; attempts = res[1]; exams = res[2];
    } catch (e) {
      return '<div class="card ap-wrap"><h2>📊 إحصائيات متقدمة</h2>' +
        '<p class="bad">تعذر تحميل البيانات: ' + escFn(e.message || e) + '</p></div>';
    }
    cache = { profiles: profiles, attempts: attempts, exams: exams };

    var students = profiles.filter(function (p) { return p.role !== 'admin'; });
    var pending = students.filter(function (p) { return !p.approved; }).length;
    var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    var todayAtt = attempts.filter(function (a) {
      return a.submitted_at &&
        new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date(a.submitted_at)) === today;
    }).length;
    var graded = attempts.filter(function (a) { return a.manual_score != null; }).length;
    var pcts = attempts.map(pct).filter(function (x) { return x != null; });
    var avg = pcts.length ? Math.round((pcts.reduce(function (s, x) { return s + x; }, 0) / pcts.length) * 10) / 10 : '—';
    var byGrade = { g1: 0, bac: 0, other: 0 };
    students.forEach(function (p) { byGrade[p.grade === 'g1' || p.grade === 'bac' ? p.grade : 'other']++; });

    var prof = {}, ex = {};
    profiles.forEach(function (p) { prof[p.id] = p; });
    exams.forEach(function (e) { ex[e.id] = e; });
    var recent = attempts.slice(0, 10).map(function (a) {
      var p = prof[a.student_id] || {}, e = ex[a.exam_id] || {};
      return '<tr><td>' + escFn(p.full_name || p.username || '—') + '</td><td>' + escFn(e.title || '—') +
        '</td><td>' + (pct(a) == null ? '—' : pct(a) + '%') + '</td><td>' + escFn(fmtDate(a.submitted_at)) + '</td></tr>';
    }).join('');

    var waNum = lsGet(LS.waNum), tgUser = lsGet(LS.tgUser);
    var txt = encodeURIComponent(summaryText());
    var manualLinks =
      (waNum ? '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/' + escFn(waNum) + '?text=' + txt + '">💬 ابعت الملخص واتساب</a> ' : '') +
      (tgUser ? '<a class="btn ghost" target="_blank" rel="noopener" href="https://t.me/' + escFn(tgUser) + '">✈️ افتح تليجرام</a>' : '');

    return '<div class="ap-wrap">' +
      '<h2 class="sec" style="text-align:right;margin-top:30px">📊 إحصائيات متقدمة</h2>' +
      '<div class="ap-grid">' +
        statCard(students.length, 'طالب مسجّل') +
        statCard(pending, 'بانتظار الموافقة') +
        statCard(attempts.length, 'محاولة إجمالاً') +
        statCard(todayAtt, 'تسليم النهاردة') +
        statCard(avg === '—' ? '—' : avg + '%', 'متوسط النسب') +
        statCard(graded + ' / ' + attempts.length, 'اتصحّح مقالياً') +
        statCard(byGrade.g1, GR.g1) +
        statCard(byGrade.bac, GR.bac) +
      '</div>' +

      '<div class="card ap-card"><h3>⬇️ تصدير البيانات</h3>' +
      '<p class="hint">ملف جاهز يفتح في Excel، والعربي سليم. التصدير بيتم من جهازك مباشرة.</p>' +
      '<div class="ap-row">' +
      '<button class="btn" type="button" onclick="almExport(\'attempts\',\'csv\')">المحاولات CSV</button>' +
      '<button class="btn ghost" type="button" onclick="almExport(\'attempts\',\'xls\')">المحاولات Excel</button>' +
      '<button class="btn" type="button" onclick="almExport(\'profiles\',\'csv\')">الطلاب CSV</button>' +
      '<button class="btn ghost" type="button" onclick="almExport(\'profiles\',\'xls\')">الطلاب Excel</button>' +
      '</div><div class="hint" id="apMsg" style="margin-top:8px"></div></div>' +

      '<div class="card ap-card"><h3>🔔 تنبيهات تليجرام / واتساب</h3>' +
      '<p class="hint">حط رابط Webhook وسيط (relay) من عندك — هو اللي يبعت لتليجرام/واتساب ويحتفظ بأي سر عنده. ' +
      'الإعدادات بتتخزن في متصفح الجهاز ده بس (localStorage) ومش بتطلع لأي حتة. ممنوع تحط Bot Token هنا.</p>' +
      '<label>Webhook تليجرام (https)</label><input id="apTgHook" dir="ltr" placeholder="https://your-relay.example/telegram" value="' + escFn(lsGet(LS.tgHook)) + '">' +
      '<label>Webhook واتساب (https)</label><input id="apWaHook" dir="ltr" placeholder="https://your-relay.example/whatsapp" value="' + escFn(lsGet(LS.waHook)) + '">' +
      '<div class="ap-row"><div style="flex:1"><label>رقم واتساب (لرابط wa.me)</label>' +
      '<input id="apWaNum" dir="ltr" inputmode="tel" placeholder="2010xxxxxxxx" value="' + escFn(waNum) + '"></div>' +
      '<div style="flex:1"><label>يوزر تليجرام (لرابط t.me)</label>' +
      '<input id="apTgUser" dir="ltr" placeholder="username" value="' + escFn(tgUser) + '"></div></div>' +
      '<div class="ap-row">' +
      '<button class="btn" type="button" onclick="almSaveAlertSettings()">حفظ الإعدادات</button>' +
      '<button class="btn ghost" type="button" onclick="almSendSummary()">ابعت ملخص دلوقتي (webhook)</button>' +
      manualLinks +
      '</div></div>' +

      '<div class="card ap-card"><h3>🕘 آخر ١٠ تسليمات</h3>' +
      (recent
        ? '<div class="ap-tablewrap"><table class="ap-table"><thead><tr><th>الطالب</th><th>الاختبار</th><th>النسبة</th><th>الوقت</th></tr></thead><tbody>' + recent + '</tbody></table></div>'
        : '<p class="hint">لسه مفيش تسليمات.</p>') +
      '</div>' +
      '<p style="margin-top:14px"><a class="btn ghost" href="#/admin">‹ رجوع للوحة التحكم</a></p>' +
      '</div>';
  }

  function renderInto() {
    if ((location.hash || '') !== '#/adminplus') return;
    page().then(function (h) {
      var app = document.getElementById('app');
      if (app && (location.hash || '') === '#/adminplus') app.innerHTML = h;
    });
  }

  /* التسجيل في راوتر المنصة لو موجود، وإلا fallback على hashchange */
  if (typeof R !== 'undefined' && R && typeof R === 'object') {
    R['/adminplus'] = function () { return page(); };
  } else {
    window.addEventListener('hashchange', renderInto);
    renderInto();
  }
})();
