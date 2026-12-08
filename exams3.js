/* exams3 — قائمة الاختبارات للطالب: كل اختبار موجّه لصفه بيظهر، حتى لو لسه مفتحش أو وقته خلص،
   وكل واحد بحالته بالعربي وسبب واضح والميعاد. الامتحان الأسبوعي بيظهر هنا كمان مع إنه بيتاخد من صفحته.
   الدخول نفسه مرفوض من السيرفر (p_start / p_web_wk_start) مش من الزرار. */
(function () {
  if (window.__ex3) return; window.__ex3 = 1;
  var O = R['/exams'];
  var GR = { g1: 'الصف الأول الثانوي', bac: 'الصف الثاني بكالوريا', all: 'كل الصفوف' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }) }
  function when(iso) {
    if (!iso) return '';
    try { return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); }
    catch (e) { return String(iso); }
  }
  function stateOf(e) {
    var n = Date.now();
    if (e.opens_at && n < +new Date(e.opens_at)) return { k: 'soon', t: 'مقفول — لسه مفتحش', why: 'يفتح: ' + when(e.opens_at) };
    if (e.closes_at && n > +new Date(e.closes_at)) return { k: 'closed', t: 'مقفول — انتهى وقته', why: 'كان قفل: ' + when(e.closes_at) };
    return { k: 'open', t: 'مفتوح', why: e.closes_at ? 'يقفل: ' + when(e.closes_at) : 'متاح الآن' };
  }

  R['/exams'] = async function (p) {
    var me0 = (typeof me !== 'undefined') ? me : null;
    if (!me0 || me0.admin || !me0.grade) return O(p);

    var ex0 = [], at = [], qs = [], wk = null;
    try {
      var r1 = await sb.from('p_exams').select('id,title,grade,duration_min,opens_at,closes_at,attempts_allowed').order('id', { ascending: false });
      ex0 = (r1 && r1.data) || [];
    } catch (e) { return O(p); }
    try { var r2 = await sb.from('p_attempts').select('exam_id,submitted_at').eq('student_id', me0.id); at = (r2 && r2.data) || []; } catch (e) { }
    try { var r3 = await sb.from('p_questions').select('exam_id'); qs = (r3 && r3.data) || []; } catch (e) { }
    try { var r4 = await sb.rpc('p_web_wk_info'); wk = (r4 && r4.data) || null; } catch (e) { }

    var ex = ex0.filter(function (e) { return !e.grade || e.grade === 'all' || e.grade === me0.grade; });

    var cards = ex.map(function (e) {
      var mine = at.filter(function (a) { return a.exam_id == e.id; });
      var done = mine.filter(function (a) { return a.submitted_at; }).length;
      var openAtt = mine.filter(function (a) { return !a.submitted_at; })[0];
      var allowed = e.attempts_allowed || 1;
      var left = Math.max(0, allowed - done);
      var st = stateOf(e);
      var n = qs.filter(function (q) { return q.exam_id == e.id; }).length;
      var cta;
      if (st.k === 'open') {
        if (openAtt) cta = '<a class="btn sm" href="#/exam/' + e.id + '">أكمل الامتحان</a>';
        else if (left > 0) cta = '<a class="btn sm" href="#/exam/' + e.id + '">ابدأ الامتحان</a>';
        else cta = '<a class="btn sm ghost" href="#/me">شوف نتيجتك</a>';
      } else {
        cta = done > 0 ? '<a class="btn sm ghost" href="#/me">شوف نتيجتك</a>' : '<span class="tag bad">الدخول مقفول</span>';
      }
      return '<div class="card excard xcard">'
        + '<div class="exct"><b>' + esc(e.title) + '</b><span class="tag ' + (st.k === 'open' ? 'good' : 'bad') + '">' + st.t + '</span></div>'
        + '<div class="exmeta"><span>' + n + ' سؤال</span><span>' + (e.duration_min || 0) + ' دقيقة</span><span>محاولات: ' + left + ' من ' + allowed + '</span></div>'
        + '<div class="exfoot"><span class="mut">' + esc(st.why) + '</span>' + cta + '</div></div>';
    }).join('');

    var wkCard = '';
    if (wk && wk.ok) {
      var ws = stateOf({ opens_at: wk.opens, closes_at: wk.closes }), openNow = !!wk.open;
      wkCard = '<div class="card excard xcard">'
        + '<div class="exct"><b>امتحان الأسبوع</b><span class="tag ' + (openNow ? 'good' : 'bad') + '">' + ws.t + '</span></div>'
        + '<div class="exmeta"><span>10 اختيار + 5 مقالي</span><span>الدرجة من 20</span></div>'
        + '<div class="exfoot"><span class="mut">' + esc(ws.why) + '</span>'
        + (openNow ? '<a class="btn sm" href="#/weekly">ابدأ الامتحان</a>' : '<a class="btn sm ghost" href="#/weekly">تفاصيل الامتحان</a>')
        + '</div></div>';
    }

    var all = wkCard + cards;
    return '<div class="exhead"><div><h2 class="sec" style="margin:0">اختبارات ' + (GR[me0.grade] || '') + '</h2>'
      + '<p class="sub" style="margin:4px 0 0">كل اختبارات صفك ظاهرة هنا. اللي لسه مفتحش أو وقته خلص مكتوب عليه كده ومينفعش تدخله.</p></div>'
      + '<a class="btn ghost sm" href="#/files" title="ملفات وملازم صفك للتحميل">📁 ملفات صفك</a></div>'
      + '<div class="grid excards">' + (all || '<div class="card"><p class="mut">لا توجد اختبارات لصفك الآن.</p></div>') + '</div>';
  };
})();
