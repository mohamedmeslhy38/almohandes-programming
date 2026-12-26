/* =============================================================================
   examplus.js — خلط ثابت لكل طالب + تصحيح ذاتي لأسئلة الكود + تقرير أخطاء
   منصة «المهندس في البرمجة»

   يعتمد على الـ globals الموجودة أصلاً في app.js:  sb , me , esc
   (واختيارياً لو موجودة: R الراوتر، need، fmt، TY، askAI — كلها بتتفحص قبل الاستخدام)

   التحميل: بعد app.js (ويفضّل بعد review.js عشان رابط التقرير يظهر في المراجعة)
     <script defer src="examplus.js"></script>

   اللي بيقدمه:
   1) ExamPlus.shuffleQuestions / shuffleOptions — خلط حتمي (seeded):
      نفس الطالب + نفس الامتحان = نفس الترتيب كل مرة يفتح أو يعمل تحديث،
      وطالب تاني ياخد ترتيب تاني. مفيش تعديل على البيانات الأصلية.
      ملحوظة أمان: الخلط من المتصفح تجميلي بس؛ الترتيب المعتمد للتصحيح
      هو اللي جاي من السيرفر (qorder/optorder في p_start) لو موجود.
   2) تطبيق تلقائي على DOM الامتحان القديم (.q[data-id] جوه #/exam/:id):
      بيحرّك عناصر الأسئلة واختيارات MCQ بس، وبيحافظ على data-id
      وعلى value كل اختيار (التصحيح بيقرأ الـ value الأصلي)، وبيعاير
      ترقيم الأسئلة الظاهر. صفحة الامتحان الحالية (.xq) مش بتتلمس لأن
      ترتيبها جاي مخلوط من السيرفر أصلاً.
   3) ExamPlus.gradeCode(code, question) — تصحيح ذاتي لأسئلة JavaScript فقط،
      في iframe معزول (sandbox="allow-scripts" من غير allow-same-origin)
      وجواه Worker، بمهلة زمنية (timeout) وحد لطول الكود والمخرجات.
      حالات الاختبار بتتاخد من question.meta لو موجودة (شكلها تحت).
      ده تصحيح تدريبي للطالب بس: مبيكتبش أي درجة في قاعدة البيانات،
      والدرجة الرسمية تفضل عند السيرفر/المدرّس. أي حالات اختبار توصل
      للمتصفح الطالب يقدر يشوفها من الشبكة، فحط في meta حالات تجريبية
      ظاهرة بس، والحالات السرية تفضل على السيرفر.
   4) صفحة #/report/:examId — تقرير أخطاء بالعربي: ملخص الدرجة،
      أكتر أنواع أسئلة غلط فيها، شرح كل غلطة، وخطة مراجعة قصيرة.
      البيانات من p_review (نفس مصدر صفحة المراجعة الحالية)، فمفيش
      مفاتيح إجابة بتظهر غير اللي المراجعة بتظهره أصلاً بعد التسليم؛
      ولو p_review مش متاح، بيقرأ محاولة الطالب نفسه (answers) والأسئلة
      من غير ما يطلب p_keys خالص، وساعتها الصح/الغلط بيبقى "غير محدد".

   شكل حالات الاختبار في question.meta (object أو JSON string):
     meta: {
       lang: "js",                 // اختياري؛ غير js = مش هيتصحح هنا
       fn: "sum",                  // اختياري: اسم الدالة المطلوب اختبارها
       tolerance: 0.001,           // اختياري: سماحية مقارنة الأرقام
       timeout: 3000,              // اختياري: مهلة بالمللي ثانية
       tests: [
         { name: "جمع رقمين", args: [2, 3], expected: 5 },
         { name: "طباعة", input: "5\n3", output: "8" },
         { name: "سرية", args: [0, 0], expected: 0, hidden: true }
       ]
     }
     بدائل مقبولة: testCases / test_cases / cases بدل tests،
     و expectedOutput / stdout بدل output، و fn لكل حالة لوحدها.
     في وضع الطباعة الطالب يقدر يستخدم console.log و input()/readline()/prompt()
     لقراءة سطور الإدخال. الدالة ممكن ترجع Promise وهيتستناها.
   ========================================================================== */
(function () {
  'use strict';
  var root = (typeof window !== 'undefined') ? window : globalThis;
  if (root.__almExamPlus) return;
  root.__almExamPlus = true;

  /* ---------- globals حية (me بتتغير بعد تسجيل الدخول، فمنقراهاش مرة واحدة) ---------- */
  function myMe() { return (typeof me !== 'undefined') ? me : null; }
  function mySb() { return (typeof sb !== 'undefined') ? sb : null; }
  function E(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtN(n) {
    if (typeof fmt === 'function') return fmt(n);
    var v = Number(n == null ? 0 : n);
    return isFinite(v) ? String(Math.round(v * 100) / 100) : '0';
  }
  var TY_FALLBACK = { mcq: 'اختيار من متعدد', tf: 'صح / خطأ', short: 'إجابة قصيرة', fill: 'إكمال', match: 'توصيل', essay: 'مقالي', code: 'كتابة كود' };
  function typeName(t) {
    try { if (typeof TY !== 'undefined' && TY && TY[t]) return TY[t]; } catch (e) {}
    return TY_FALLBACK[t] || String(t || 'سؤال');
  }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  /* =========================================================================
     1) خلط حتمي seeded
     ========================================================================= */

  /* FNV-1a + خلط أخير (finalizer) عشان seeds قريبة تدّي ترتيبات مختلفة فعلاً */
  function hashSeed(str) {
    var s = String(str == null ? '' : str), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b);
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b);
    h ^= h >>> 16;
    return h >>> 0;
  }

  /* mulberry32: مولّد أرقام شبه عشوائية سريع وحتمي من seed رقمي */
  function rng(seed) {
    var a = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* بذرة الطالب: ثابتة لنفس الطالب والامتحان، مختلفة من طالب للتاني.
     opts: {seed} صريحة تكسب، أو {examId, studentId, salt}. */
  function seedFor(opts) {
    opts = opts || {};
    if (opts.seed != null && opts.seed !== '') return String(opts.seed);
    var m = myMe();
    var sid = opts.studentId != null ? opts.studentId
      : (m ? (m.id != null ? m.id : (m.user || m.name || 'طالب')) : 'زائر');
    var eid = opts.examId != null ? opts.examId : '';
    return 'alm-examplus|' + sid + '|' + eid + '|' + (opts.salt || '');
  }

  /* Fisher–Yates على نسخة؛ الأصلية مش بتتلمس */
  function shuffle(arr, seed) {
    var out = (arr || []).slice(), rand = rng(seed == null ? seedFor() : seed);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  /* ترتيب مؤشرات [0..n) مخلوط — مفيد لو عايز optorder بنفس شكل السيرفر */
  function permutation(n, seed) {
    var idx = [];
    for (var i = 0; i < (n || 0); i++) idx.push(i);
    return shuffle(idx, seed);
  }

  /* خلط أسئلة: بيرجع نسخة جديدة من المصفوفة (نفس كائنات الأسئلة).
     لو مفيش seed صريحة، بتتولد من الطالب الحالي + exam_id أول سؤال. */
  function shuffleQuestions(questions, opts) {
    var qs = questions || [];
    opts = (opts && typeof opts === 'object') ? opts : { seed: opts };
    if (opts.examId == null && qs.length && qs[0] && qs[0].exam_id != null) opts.examId = qs[0].exam_id;
    return shuffle(qs, seedFor(Object.assign({ salt: 'questions' }, opts)));
  }

  /* خلط اختيارات:
     - لو اديتها مصفوفة اختيارات: بترجع نسخة مخلوطة منها.
     - لو اديتها سؤال: بترجع نسخة من السؤال options مخلوطة، ومعاها
       optionOrder = المؤشر الأصلي لكل اختيار ظاهر (عشان الـ value اللي
       يتبعت للتصحيح يفضل هو المؤشر الأصلي، زي ما السيرفر بيعمل).
     البذرة مربوطة برقم السؤال، فترتيب اختيارات سؤال مش بيتلخبط لو
     ترتيب الأسئلة نفسه اتغير. */
  function shuffleOptions(questionOrOptions, opts) {
    opts = (opts && typeof opts === 'object') ? opts : { seed: opts };
    if (Array.isArray(questionOrOptions)) {
      return shuffle(questionOrOptions, seedFor(Object.assign({ salt: 'options' }, opts)));
    }
    var q = questionOrOptions || {};
    var options = Array.isArray(q.options) ? q.options : [];
    if (opts.examId == null && q.exam_id != null) opts.examId = q.exam_id;
    var seed = seedFor(Object.assign({ salt: 'options:q' + (q.id != null ? q.id : '') }, opts));
    var order = permutation(options.length, seed);
    var copy = Object.assign({}, q);
    copy.options = order.map(function (j) { return options[j]; });
    copy.optionOrder = order;
    return copy;
  }

  /* =========================================================================
     2) تطبيق الخلط على DOM الامتحان (.q[data-id])
     بيحرّك العناصر نفسها، فـ data-id و value الاختيارات وحالة الاختيار
     وأي إجابة مكتوبة بتفضل زي ما هي. آمن يتنده أكتر من مرة: نفس البذرة
     على نفس الحاوية = مفيش شغل تاني.
     ========================================================================= */
  function examIdFromHash() {
    var m = String((typeof location !== 'undefined' && location.hash) || '').match(/^#\/exam\/(\d+)/);
    return m ? +m[1] : null;
  }
  function isExamRoute() { return examIdFromHash() != null; }

  function renumber(el, i) {
    var qn = el.querySelector('.qn');
    if (qn) { qn.textContent = String(i + 1); return; }
    var head = el.querySelector(':scope > b, :scope > strong, b, strong');
    if (head && head.childNodes.length) {
      var first = head.childNodes[0];
      if (first.nodeType === 3 && /^\s*\d+\s*[.)\-:]/.test(first.nodeValue)) {
        first.nodeValue = first.nodeValue.replace(/^\s*\d+(\s*[.)\-:])/, (i + 1) + '$1');
      }
    }
  }

  function shuffleOptionLabels(qEl, seedBase) {
    var type = qEl.getAttribute('data-t');
    var labels = Array.prototype.slice.call(qEl.querySelectorAll('label')).filter(function (l) {
      return l.querySelector('input[type="radio"]');
    });
    if (labels.length < 2) return;
    /* صح/خطأ ترتيبها ثابت ومقصود؛ بنخلط MCQ بس (أو قيم رقمية لو النوع مش مكتوب) */
    var numeric = labels.every(function (l) { return /^\d+$/.test(l.querySelector('input[type="radio"]').value); });
    if (type ? type !== 'mcq' : !numeric) return;
    var parent = labels[0].parentNode;
    if (!parent || labels.some(function (l) { return l.parentNode !== parent; })) return;
    var checked = qEl.querySelector('input[type="radio"]:checked');
    var checkedVal = checked ? checked.value : null;
    /* ترتيب قانوني حسب الـ value الأول، فالنتيجة ثابتة مهما كان ترتيب البداية */
    var canonical = labels.slice().sort(function (a, b) {
      return (+a.querySelector('input').value) - (+b.querySelector('input').value);
    });
    var order = permutation(canonical.length, seedBase + ':options:q' + qEl.getAttribute('data-id'));
    order.forEach(function (j) { parent.appendChild(canonical[j]); });
    if (checkedVal != null) {
      var again = qEl.querySelector('input[type="radio"][value="' + checkedVal + '"]');
      if (again) again.checked = true;
    }
  }

  function applyShuffle(rootEl, opts) {
    if (typeof document === 'undefined') return { applied: false, reason: 'no-dom' };
    opts = opts || {};
    var scope = rootEl && rootEl.querySelector ? rootEl : document;
    var container = scope.querySelector('#qs') || scope;
    var qs = Array.prototype.slice.call(container.querySelectorAll('.q[data-id]')).filter(function (el) {
      if (el.closest('[data-ep-noshuffle]')) return false;
      /* أسئلة العرض/المراجعة مفيهاش حقول مفعّلة — منخلطش غير امتحان شغال */
      return !!el.querySelector('input:not([disabled]), textarea:not([disabled]), select:not([disabled])');
    });
    if (qs.length < 2 && !opts.force) {
      /* سؤال واحد: اختياراته لسه تستاهل خلط */
      if (qs.length === 1 && qs[0].getAttribute('data-ep-shuffled') !== '1') {
        qs[0].setAttribute('data-ep-shuffled', '1');
        shuffleOptionLabels(qs[0], seedFor({ examId: opts.examId != null ? opts.examId : examIdFromHash() }));
      }
      return { applied: qs.length === 1, count: qs.length };
    }
    if (!qs.length) return { applied: false, reason: 'no-questions' };

    var seedBase = seedFor({ seed: opts.seed, examId: opts.examId != null ? opts.examId : examIdFromHash(), studentId: opts.studentId });
    var key = String(hashSeed(seedBase));
    var parent = qs[0].parentNode;
    if (!parent) return { applied: false, reason: 'no-parent' };
    if (parent.getAttribute && parent.getAttribute('data-ep-shuffled') === key && !opts.force) {
      return { applied: false, reason: 'already', count: qs.length };
    }

    qs.forEach(function (el) { shuffleOptionLabels(el, seedBase); });

    /* ترتيب قانوني حسب data-id الأول: نفس الطالب يشوف نفس الترتيب
       حتى لو الصفحة اترسمت من جديد أو اتعمل تحديث في النص */
    var canonical = qs.slice().sort(function (a, b) {
      var x = a.getAttribute('data-id'), y = b.getAttribute('data-id');
      return (isFinite(+x) && isFinite(+y)) ? (+x) - (+y) : String(x).localeCompare(String(y));
    });
    var order = permutation(canonical.length, seedBase + ':questions');
    order.forEach(function (j) { parent.appendChild(canonical[j]); });
    order.forEach(function (j, i) { renumber(canonical[j], i); });
    if (parent.setAttribute) parent.setAttribute('data-ep-shuffled', key);
    return { applied: true, count: qs.length, order: order.map(function (j) { return canonical[j].getAttribute('data-id'); }) };
  }

  /* =========================================================================
     3) تصحيح ذاتي لأسئلة الكود (JavaScript فقط) في iframe معزول + Worker
     ========================================================================= */
  function parseMeta(q) {
    if (!q || typeof q !== 'object') return {};
    var m = q.meta != null ? q.meta : (q.metadata != null ? q.metadata : q.extra);
    if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { m = null; } }
    return (m && typeof m === 'object') ? m : {};
  }

  function normalizeTest(t, i, meta) {
    t = (t && typeof t === 'object') ? t : {};
    var fn = t.fn || t.function || t.callFn || meta.fn || meta.function || null;
    var hasOutput = t.output != null || t.expectedOutput != null || t.stdout != null;
    var output = t.output != null ? t.output : (t.expectedOutput != null ? t.expectedOutput : t.stdout);
    var hasReturn = false, expected = null;
    if (Object.prototype.hasOwnProperty.call(t, 'expected')) {
      /* expected من غير output ودالة معروفة = قيمة مرجعة؛ غير كده = مخرجات مطبوعة */
      if (!hasOutput && (fn || Array.isArray(t.args))) { hasReturn = true; expected = t.expected; }
      else if (!hasOutput) { hasOutput = true; output = t.expected; }
      else { hasReturn = true; expected = t.expected; }
    }
    if (Object.prototype.hasOwnProperty.call(t, 'return')) { hasReturn = true; expected = t.return; }
    return {
      name: String(t.name || t.title || ('حالة ' + (i + 1))),
      fn: fn ? String(fn) : null,
      args: Array.isArray(t.args) ? t.args : null,
      input: t.input != null ? t.input : (t.stdin != null ? t.stdin : null),
      hasReturn: hasReturn,
      expected: expected,
      hasOutput: hasOutput,
      output: hasOutput ? String(output) : null,
      hidden: !!t.hidden
    };
  }

  function extractTests(question) {
    var meta = parseMeta(question);
    var raw = meta.tests || meta.testCases || meta.test_cases || meta.cases
      || (question && (question.tests || question.testCases)) || [];
    if (!Array.isArray(raw)) raw = [];
    return raw.slice(0, 50).map(function (t, i) { return normalizeTest(t, i, meta); });
  }

  /* جوه الـ Worker: مفيش DOM، ومفيش شبكة (fetch/XHR/WebSocket/importScripts مقفولة).
     الكود بيتنفذ في نطاق دالة لكل حالة، فـ let/const مش بتتصادم بين الحالات. */
  function epWorkerMain() {
    'use strict';
    function blocked() { throw new Error('مقفول أثناء تصحيح الكود'); }
    /* بنحتفظ بـ postMessage الأصلية في closure وبنقفل اللي على self،
       عشان كود الطالب ميقدرش يبعت نتائج مزيفة ولا يفتح الشبكة بحذف الخاصية */
    var realPost = self.postMessage.bind(self);
    ['fetch', 'XMLHttpRequest', 'WebSocket', 'importScripts', 'postMessage'].forEach(function (k) {
      try { Object.defineProperty(self, k, { value: blocked, writable: false, configurable: false }); }
      catch (e) { try { self[k] = blocked; } catch (e2) {} }
    });

    function ser(v, depth) {
      depth = depth || 0;
      if (v === undefined) return 'undefined';
      if (v === null) return 'null';
      if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint') return String(v);
      if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
      if (typeof v === 'function') return '[دالة]';
      if (depth > 4) return '[...]';
      try {
        if (Array.isArray(v)) return '[' + v.slice(0, 50).map(function (x) { return ser(x, depth + 1); }).join(', ') + ']';
        var keys = Object.keys(v).slice(0, 50);
        return '{' + keys.map(function (k) { return k + ': ' + ser(v[k], depth + 1); }).join(', ') + '}';
      } catch (e) { return String(v); }
    }
    function cap(s) { s = String(s == null ? '' : s); return s.length > 4000 ? s.slice(0, 4000) + '\n…(اتقصت المخرجات)' : s; }
    function deepEq(a, b, tol) {
      if (typeof a === 'number' && typeof b === 'number') {
        if (Number.isNaN(a) && Number.isNaN(b)) return true;
        return Math.abs(a - b) <= tol;
      }
      if (a === b) return true;
      if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every(function (k) { return Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k], tol); });
    }
    function normOut(s) {
      return String(s == null ? '' : s).replace(/\r\n/g, '\n')
        .split('\n').map(function (l) { return l.replace(/\s+$/, ''); }).join('\n').trim();
    }

    async function runOne(code, test, tol) {
      var out = [];
      var lines = [];
      if (typeof test.input === 'string') lines = test.input.split(/\r?\n/);
      else if (Array.isArray(test.input) && !test.args) lines = test.input.map(String);
      var li = 0;
      function input() { return li < lines.length ? lines[li++] : ''; }
      var con = {};
      ['log', 'info', 'warn', 'error', 'debug'].forEach(function (k) {
        con[k] = function () {
          out.push(Array.prototype.slice.call(arguments).map(function (a) { return ser(a, 0); }).join(' '));
          if (out.length > 500) out.length = 500;
        };
      });
      var moduleObj = { exports: {} };
      var fnName = (test.fn && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(test.fn)) ? test.fn : null;
      var tail = fnName
        ? '\n;return (typeof ' + fnName + ' !== "undefined") ? ' + fnName
          + ' : ((module.exports && module.exports.' + fnName + ') || module.exports);'
        : '\n;return module.exports;';
      var factory = new Function('console', 'input', 'readline', 'prompt', 'print', 'module', 'exports', code + tail);
      var fn = factory(con, input, input, input, con.log, moduleObj, moduleObj.exports);
      var loadOut = out.slice(); out.length = 0;

      var shouldCall = !!fnName && (test.args != null || test.hasReturn);
      var returned, hasReturned = false;
      if (shouldCall) {
        if (typeof fn !== 'function') throw new Error('الدالة ' + fnName + ' مش موجودة في الكود — اتأكد من اسمها');
        var args = test.args != null ? test.args : (Array.isArray(test.input) ? test.input : []);
        returned = await fn.apply(null, args);
        hasReturned = true;
      }
      var stdout = loadOut.concat(out).join('\n');
      var pass = true, why = '';
      if (test.hasReturn) {
        if (!hasReturned || !deepEq(returned, test.expected, tol)) { pass = false; why = 'القيمة المرجعة مختلفة عن المتوقع'; }
      }
      if (test.hasOutput && normOut(stdout) !== normOut(test.output)) {
        pass = false; why = why || 'المخرجات المطبوعة مختلفة عن المتوقع';
      }
      if (!test.hasReturn && !test.hasOutput) { pass = true; why = ''; }
      return {
        name: test.name, hidden: !!test.hidden, pass: pass, why: why, error: null,
        expected: test.hasReturn ? cap(ser(test.expected, 0)) : (test.hasOutput ? cap(test.output) : null),
        actual: test.hasReturn ? cap(ser(returned, 0)) : cap(stdout),
        stdout: cap(stdout)
      };
    }

    self.onmessage = async function (e) {
      var d = e.data || {};
      if (d.t !== 'grade') return;
      var tol = (typeof d.tolerance === 'number' && d.tolerance >= 0) ? d.tolerance : 1e-9;
      for (var i = 0; i < d.tests.length; i++) {
        var r;
        try { r = await runOne(d.code, d.tests[i], tol); }
        catch (err) {
          r = {
            name: d.tests[i].name, hidden: !!d.tests[i].hidden, pass: false, why: 'الكود وقع بخطأ',
            error: String((err && err.name ? err.name + ': ' : '') + (err && err.message ? err.message : err)),
            expected: d.tests[i].hasReturn ? cap(ser(d.tests[i].expected, 0))
              : (d.tests[i].hasOutput ? cap(d.tests[i].output) : null),
            actual: null, stdout: ''
          };
        }
        realPost({ ep: d.ep, t: 'progress', index: i, result: r });
      }
      realPost({ ep: d.ep, t: 'done' });
    };
  }

  var runSeq = 0;
  /* بيشغّل payload في iframe معزول جواه Worker؛ المهلة بتقتل الـ iframe
     كله (وبالتالي الـ Worker) حتى لو الكود في حلقة لا نهائية. */
  function runInSandbox(code, tests, tolerance, timeoutMs) {
    return new Promise(function (resolve) {
      if (typeof document === 'undefined') {
        resolve({ results: [], timedOut: false, error: 'التصحيح الذاتي بيشتغل في المتصفح بس' });
        return;
      }
      var id = 'ep' + (++runSeq) + '_' + Date.now().toString(36);
      var results = [], settled = false;
      var frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('aria-hidden', 'true');
      frame.style.display = 'none';
      var workerSrc = '(' + epWorkerMain.toString() + ')();';
      var boot = '<!doctype html><html><body><script>'
        + 'var w=new Worker(URL.createObjectURL(new Blob(['
        + JSON.stringify(workerSrc).replace(/</g, '\\u003c')
        + '],{type:"text/javascript"})));'
        + 'window.addEventListener("message",function(e){w.postMessage(e.data)});'
        + 'w.onmessage=function(e){parent.postMessage(e.data,"*")};'
        + 'w.onerror=function(e){parent.postMessage({ep:' + JSON.stringify(id)
        + ',t:"fatal",error:String(e.message||"خطأ في بيئة التشغيل")},"*")};'
        + '<\/script></body></html>';
      var timer = setTimeout(function () { finish(true, null); }, timeoutMs);
      function finish(timedOut, error) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        window.removeEventListener('message', onMsg);
        setTimeout(function () { if (frame.parentNode) frame.parentNode.removeChild(frame); }, 30);
        resolve({ results: results, timedOut: !!timedOut, error: error || null });
      }
      function onMsg(e) {
        if (e.source !== frame.contentWindow) return;
        var d = e.data || {};
        if (d.ep !== id) return;
        if (d.t === 'progress') results[d.index] = d.result;
        else if (d.t === 'done') finish(false, null);
        else if (d.t === 'fatal') finish(false, d.error);
      }
      window.addEventListener('message', onMsg);
      frame.addEventListener('load', function () {
        try {
          frame.contentWindow.postMessage(
            { ep: id, t: 'grade', code: code, tests: tests, tolerance: tolerance }, '*');
        } catch (err) { finish(false, String(err && err.message || err)); }
      });
      frame.srcdoc = boot;
      document.body.appendChild(frame);
    });
  }

  function maskHidden(results) {
    return results.map(function (r) {
      if (!r || !r.hidden) return r;
      return {
        name: 'حالة سرية', hidden: true, pass: !!r.pass,
        why: r.pass ? '' : (r.error ? 'الكود وقع بخطأ في حالة سرية' : 'النتيجة مختلفة في حالة سرية'),
        error: r.error ? 'خطأ أثناء التشغيل' : null,
        expected: null, actual: null, stdout: ''
      };
    });
  }

  /* تشغيل حر (من غير تصحيح): بيرجع المخرجات أو الخطأ */
  async function runCode(code, opts) {
    opts = opts || {};
    var timeout = Math.min(10000, Math.max(300, +opts.timeout || 3000));
    var test = normalizeTest({ name: 'تشغيل', input: opts.input != null ? opts.input : null }, 0, {});
    var r = await runInSandbox(String(code == null ? '' : code).slice(0, 50000), [test], 1e-9, timeout);
    var one = r.results[0] || {};
    return {
      ok: !r.timedOut && !r.error && !one.error,
      stdout: one.stdout || '', error: r.error || one.error || null,
      timedOut: r.timedOut,
      message: r.timedOut ? 'الكود اتوقف بعد ' + Math.round(timeout / 100) / 10 + ' ثانية — غالبًا حلقة مالهاش نهاية، راجع شرط الحلقة.' : null
    };
  }

  /* التصحيح الذاتي. questionOrTests: سؤال فيه meta، أو مصفوفة حالات جاهزة.
     بيرجع دايماً Promise بيتحل (مش بيرفض): {graded, passed, total, score, results, ...}
     graded=false معناها مفيش تصحيح حقيقي حصل (مفيش حالات / لغة غير JS). */
  async function gradeCode(code, questionOrTests, opts) {
    opts = opts || {};
    var started = Date.now();
    var src = String(code == null ? '' : code);
    var meta = Array.isArray(questionOrTests) ? {} : parseMeta(questionOrTests);
    var tests = Array.isArray(questionOrTests)
      ? questionOrTests.slice(0, 50).map(function (t, i) { return normalizeTest(t, i, meta); })
      : extractTests(questionOrTests);
    var points = (!Array.isArray(questionOrTests) && questionOrTests && +questionOrTests.points) || null;
    var base = { passed: 0, total: tests.length, score: 0, results: [], timedOut: false, error: null };

    var lang = String(meta.lang || meta.language || 'js').toLowerCase();
    if (['js', 'javascript', 'node'].indexOf(lang) < 0) {
      return Object.assign(base, {
        graded: false, reason: 'unsupported-language',
        message: 'التصحيح الذاتي هنا لأسئلة JavaScript بس، والسؤال ده لغته ' + lang + ' — هيتصحح عند المدرّس.',
        durationMs: Date.now() - started
      });
    }
    if (!src.trim()) {
      return Object.assign(base, {
        graded: tests.length > 0, reason: 'empty',
        message: 'مكتبتش كود لسه — اكتب الحل الأول وبعدين جرّب التصحيح الذاتي.',
        results: tests.map(function (t) {
          return { name: t.hidden ? 'حالة سرية' : t.name, hidden: t.hidden, pass: false, why: 'مفيش كود', error: null, expected: null, actual: null, stdout: '' };
        }),
        durationMs: Date.now() - started
      });
    }
    if (src.length > 50000) {
      return Object.assign(base, {
        graded: false, reason: 'too-long',
        message: 'الكود طويل زيادة عن اللازم للتصحيح الذاتي (أكتر من ٥٠ ألف حرف).',
        durationMs: Date.now() - started
      });
    }
    if (!tests.length) {
      var run = await runCode(src, { timeout: opts.timeout || meta.timeout, input: opts.input });
      return Object.assign(base, {
        graded: false, reason: 'no-tests', run: run,
        message: 'السؤال ده مفيهوش حالات اختبار للتصحيح الذاتي، فشغّلنا الكود بس عشان تتأكد إنه بيشتغل من غير أخطاء. الدرجة عند المدرّس.',
        durationMs: Date.now() - started
      });
    }
    var timeout = Math.min(10000, Math.max(300, +opts.timeout || +meta.timeout || 3000));
    var tol = (typeof meta.tolerance === 'number') ? meta.tolerance : 1e-9;
    var r = await runInSandbox(src, tests, tol, timeout);
    var results = tests.map(function (t, i) {
      return r.results[i] || {
        name: t.name, hidden: t.hidden, pass: false,
        why: r.timedOut ? 'الوقت خلص قبل ما الحالة دي تخلص' : 'الحالة دي ماكملتش',
        error: r.timedOut ? 'timeout' : (r.error || null),
        expected: null, actual: null, stdout: ''
      };
    });
    var passed = results.filter(function (x) { return x.pass; }).length;
    var score = tests.length ? passed / tests.length : 0;
    return {
      graded: true, passed: passed, total: tests.length, score: score,
      points: points, earned: points != null ? Math.round(score * points * 100) / 100 : null,
      results: maskHidden(results), timedOut: r.timedOut, error: r.error,
      message: r.timedOut
        ? 'الكود اتوقف بعد ' + Math.round(timeout / 100) / 10 + ' ثانية — غالبًا حلقة مالهاش نهاية. الحالات اللي خلصت قبل الوقوف محسوبة تحت.'
        : null,
      durationMs: Date.now() - started
    };
  }

  /* HTML جاهز لعرض نتيجة التصحيح (كل حاجة متعقّمة بـ esc) */
  function gradeHtml(res) {
    if (!res) return '';
    var h = '<div class="ep-grade">';
    if (res.message) h += '<p class="ep-note">' + E(res.message) + '</p>';
    if (res.graded) {
      h += '<p class="ep-gsum">' + (res.passed === res.total ? '🎉' : '🧪')
        + ' عدّيت <b>' + arNum(res.passed) + '</b> من <b>' + arNum(res.total) + '</b> حالة اختبار'
        + (res.earned != null ? ' · تقدير ذاتي: <b>' + E(fmtN(res.earned)) + '</b> من ' + E(fmtN(res.points)) + ' (مش الدرجة الرسمية)' : '')
        + '</p>';
      h += res.results.map(function (t) {
        var s = '<div class="ep-test ' + (t.pass ? 'ok' : 'no') + '"><b>'
          + (t.pass ? '✔' : '✖') + ' ' + E(t.name) + '</b>';
        if (!t.pass && t.why) s += '<span class="ep-why">' + E(t.why) + '</span>';
        if (t.error && t.error !== 'timeout') s += '<pre dir="ltr">' + E(t.error) + '</pre>';
        if (!t.hidden && !t.pass && t.expected != null) {
          s += '<div class="ep-diff"><span>المتوقع</span><pre dir="ltr">' + E(t.expected) + '</pre>'
            + '<span>اللي طلع من كودك</span><pre dir="ltr">' + E(t.actual == null ? '—' : t.actual) + '</pre></div>';
        }
        return s + '</div>';
      }).join('');
    } else if (res.run) {
      if (res.run.timedOut) h += '<p class="ep-note">' + E(res.run.message || 'الكود اتوقف عشان الوقت.') + '</p>';
      else if (res.run.error) h += '<p class="ep-note">الكود وقع بخطأ:</p><pre dir="ltr" class="ep-pre">' + E(res.run.error) + '</pre>';
      else h += '<p class="ep-note">✔ الكود اشتغل من غير أخطاء. المخرجات:</p><pre dir="ltr" class="ep-pre">'
        + E(res.run.stdout || '(مفيش مخرجات مطبوعة)') + '</pre>';
    }
    return h + '</div>';
  }

  /* =========================================================================
     4) تقرير الأخطاء #/report/:examId
     المصدر الأساسي p_review (نفس اللي صفحة المراجعة بتستخدمه)، فالمفتاح
     والشرح بيظهروا بنفس حدود المراجعة الحالية بالظبط — ولا أكتر.
     البديل لو p_review مش متاح: محاولة الطالب نفسه + الأسئلة، من غير p_keys.
     ========================================================================= */
  var reportCache = {};   /* examId -> {title, items, metaById} لزرار الشرح وإعادة اختبار الكود */
  var questionsCache = {}; /* examId -> Promise<map id->question (meta بس اللي بيستخدم)> */

  function fetchQuestionsMeta(examId) {
    if (questionsCache[examId]) return questionsCache[examId];
    var client = mySb();
    if (!client) return Promise.resolve({});
    questionsCache[examId] = client.from('p_questions').select('*').eq('exam_id', examId)
      .then(function (r) {
        var map = {};
        ((r && r.data) || []).forEach(function (q) {
          /* قائمة بيضاء: بناخد meta وبيانات العرض بس، وأي حقل تاني في الصف
             (لو وجد) مش بيترسم ولا بيستخدم هنا */
          map[q.id] = { id: q.id, exam_id: q.exam_id, type: q.type, body: q.body, options: q.options, points: q.points, meta: q.meta };
        });
        return map;
      })
      .catch(function () { return {}; });
    return questionsCache[examId];
  }

  function shownAnswer(q, v) {
    v = (v == null ? '' : String(v)).trim();
    if (v === '') return '';
    if (q.type === 'mcq') {
      var o = q.options || [];
      if (/^\d+$/.test(v) && o[+v] != null) return String(o[+v]);
      return v;
    }
    if (q.type === 'tf') return v === 'true' ? 'صح' : (v === 'false' ? 'خطأ' : v);
    return v;
  }
  function shownKey(q) {
    var k = q.key;
    if (k == null || k === '') return '';
    if (q.type === 'tf') return k === 'true' ? 'صح' : (k === 'false' ? 'خطأ' : String(k));
    if (q.type === 'mcq') {
      var o = q.options || [];
      if (/^\d+$/.test(String(k)) && o[+k] != null) return String(o[+k]);
      return String(k);
    }
    if (q.type === 'short' || q.type === 'fill') return String(k).split('|').join(' / ');
    return String(k);
  }
  function fbText(q) {
    var fb = q.fb;
    if (fb && typeof fb === 'object') return String(fb.feedback || fb.note || '');
    return fb ? String(fb) : '';
  }
  function fbScore(q) {
    return (q.fb && typeof q.fb === 'object' && q.fb.score != null) ? +q.fb.score : null;
  }
  function isPending(q) {
    return q.ok == null || ((q.type === 'essay' || q.type === 'code') && fbScore(q) == null && q.ok !== true && q.ok !== false);
  }

  /* شرح مولّد من نوع السؤال وإجابتك — نصيحة مراجعة، مش ادعاء إنه شرح المدرّس.
     شرح المدرّس (expl) وملاحظته (fb) بيظهروا لوحدهم وبعنوانهم لو موجودين. */
  var TYPE_TIPS = {
    mcq: 'في الاختيار من متعدد: استبعد الاختيارات المستحيلة الأول، وبعدين قارن الباقيين بكلمة كلمة — الغلطة غالبًا في كلمة واحدة مبدّلة المعنى.',
    tf: 'في صح/خطأ: دور على الكلمات المطلقة زي «دائمًا» و«أبدًا» و«كل»، لأنها بتخلي العبارة غلط في أغلب الأحيان لو فيه استثناء واحد.',
    short: 'في الإجابة القصيرة: اكتب المصطلح نفسه بالظبط من غير شرح زيادة، وراجع إملاء الكلمات الإنجليزية لو الإجابة بيها.',
    fill: 'في الإكمال: اقرأ الجملة كلها بعد ما تحط الكلمة، وتأكد إنها راكبة نحويًا ومعنويًا.',
    match: 'في التوصيل: ابدأ بالأزواج اللي متأكد منها، وكل زوج بيقلل احتمالات الباقي.',
    essay: 'في المقالي: اكتب تعريف، وبعده مثال، وبعده الفرق أو الاستخدام — التلاتة دول بيغطوا أغلب عناصر التصحيح.',
    code: 'في الكود: جرّب الحالات الحدّية (صفر، رقم سالب، قائمة فاضية) قبل التسليم، واتأكد إن اسم الدالة والمخرجات زي المطلوب بالظبط.'
  };
  function mistakeAdvice(q) {
    var mine = shownAnswer(q, q.ans), key = shownKey(q);
    var lines = [];
    if (!mine) lines.push('سبت السؤال ده فاضي، فخسرت درجته حتى لو كنت عارف جزء من الحل. في الامتحان الجاي جاوب على الكل الأول، وسيب الصعب للآخر بدل ما يفضل فاضي.');
    else if (q.type === 'mcq' && key) lines.push('اخترت «' + mine + '» والصح «' + key + '». قارن بين الاختيارين دول بالذات: إيه الكلمة أو الفكرة اللي فرّقت بينهم؟ دي هي نقطة السؤال.');
    else if (q.type === 'tf' && key) lines.push('قلت «' + mine + '» والعبارة أصلًا «' + key + '». ارجع لنص العبارة ودور على الجزء اللي قلب الحكم.');
    else if ((q.type === 'short' || q.type === 'fill') && key) lines.push('كتبت «' + mine + '» والمطلوب «' + key + '». لو المعنى قريب، الغلطة غالبًا في الصياغة أو الإملاء — راجع المصطلح بصورته المكتوبة في المنهج.');
    else if (q.type === 'code') lines.push('راجع الكود اللي كتبته تحت، وشغّل التصحيح الذاتي لو متاح عشان تشوف أنهي حالة وقعت وليه.');
    else if (key) lines.push('إجابتك كانت «' + mine + '» والإجابة الصحيحة «' + key + '» — قارن بينهم وشوف العنصر الناقص عندك.');
    if (q.expl_map && q.ans != null && q.expl_map[String(q.ans)]) lines.push(String(q.expl_map[String(q.ans)]));
    if (TYPE_TIPS[q.type]) lines.push(TYPE_TIPS[q.type]);
    return lines.join('\n');
  }

  function reportCard(q, i, examId, metaById, canAI) {
    var mine = shownAnswer(q, q.ans), key = shownKey(q);
    var pending = isPending(q);
    var cls = pending ? 'pe' : (q.ok === true ? 'ok' : (q.ok === false ? 'no' : 'pe'));
    var tag = pending ? '⏳ بانتظار تصحيح المدرّس'
      : (q.ok === true ? '✔ إجابتك صحيحة' : (q.ok === false ? '✖ إجابتك غلط' : '— الحالة غير محددة'));
    var score = fbScore(q);
    var h = '<div class="ep-q ' + cls + '"><div class="ep-qh"><span class="ep-n">' + arNum(i + 1) + '</span>'
      + '<div class="ep-qb">' + E(q.body) + '<div class="ep-qt">' + E(typeName(q.type)) + ' · ' + arNum(fmtN(q.points)) + ' درجة'
      + (score != null ? ' · خدت ' + arNum(fmtN(score)) : '') + '</div></div></div>'
      + '<span class="ep-tag ' + cls + '">' + tag + '</span>'
      + '<div class="ep-line ' + (q.ok === true ? 'good' : (q.ok === false ? 'bad' : '')) + '"><span>إجابتك</span><b'
      + (q.type === 'code' ? ' dir="ltr" class="ep-code"' : '') + '>' + (mine ? E(mine) : 'لم تجب على السؤال') + '</b></div>';
    /* المفتاح بيظهر بس لو p_review رجّعه أصلاً (نفس حدود صفحة المراجعة) */
    if (key && q.ok !== true) {
      h += '<div class="ep-line good"><span>' + ((q.type === 'essay' || q.type === 'code') ? 'الإجابة النموذجية' : 'الإجابة الصحيحة')
        + '</span><b' + (q.type === 'code' ? ' dir="ltr" class="ep-code"' : '') + '>' + E(key) + '</b></div>';
    }
    var fb = fbText(q);
    if (fb) h += '<div class="ep-expl"><em>ملاحظة المدرّس</em>' + E(fb) + '</div>';
    if (q.expl) h += '<div class="ep-expl"><em>💡 شرح المدرّس</em>' + E(q.expl) + '</div>';
    if (q.ok === false || (!mine && !pending)) {
      h += '<div class="ep-expl ep-advice"><em>🧭 ليه غلطت وتراجع إزاي</em>' + E(mistakeAdvice(q)) + '</div>';
    }
    var metaQ = metaById && metaById[q.id];
    if (q.type === 'code' && metaQ && extractTests(metaQ).length) {
      h += '<div class="ep-actions"><button type="button" class="btn ghost sm" data-ep-retest="' + E(q.id)
        + '" onclick="ExamPlus.retest(this)">🧪 شغّل التصحيح الذاتي على كودك</button>'
        + '<div class="ep-retest-out"></div></div>';
    }
    if (canAI && q.ok === false) {
      h += '<div class="ep-actions"><button type="button" class="btn ghost sm" data-ep-explain="' + E(q.id)
        + '" onclick="ExamPlus.explain(this)">🤖 اشرحلي أكتر بالمساعد</button>'
        + '<div class="ep-expl ep-ai-out" style="display:none"></div></div>';
    }
    return h + '</div>';
  }

  function renderReport(examId, title, items, metaById, scores) {
    var ok = 0, no = 0, pe = 0, blank = 0, lost = 0;
    var byType = {};
    items.forEach(function (q) {
      var t = byType[q.type] || (byType[q.type] = { total: 0, wrong: 0, pending: 0 });
      t.total++;
      if (!shownAnswer(q, q.ans)) blank++;
      if (isPending(q)) { pe++; t.pending++; }
      else if (q.ok === true) ok++;
      else if (q.ok === false) { no++; t.wrong++; lost += (+q.points || 0); }
      else pe++;
    });
    var wrong = items.filter(function (q) { return q.ok === false || (!shownAnswer(q, q.ans) && !isPending(q)); });
    var rest = items.filter(function (q) { return wrong.indexOf(q) < 0; });
    var weak = Object.keys(byType).filter(function (k) { return byType[k].wrong > 0; })
      .sort(function (a, b) { return byType[b].wrong - byType[a].wrong; });
    var canAI = (typeof askAI === 'function');
    var idx = {};
    items.forEach(function (q, i) { idx[q.id] = i; });

    var h = '<div class="crumbs"><a href="#/me">نتائجي</a> ‹ <a href="#/review/' + examId + '">مراجعة إجاباتي</a> ‹ <b>تقرير الأخطاء</b></div>'
      + '<div class="card ep-report"><h2 style="margin:0 0 4px">📋 تقرير أخطاء: ' + E(title || 'الامتحان') + '</h2>';
    if (scores && scores.total != null) {
      var pct = scores.max ? Math.round((scores.total / scores.max) * 100) : null;
      h += '<h3 style="margin:6px 0">النتيجة النهائية: ' + E(fmtN(scores.total)) + ' / ' + E(fmtN(scores.max))
        + (pct != null ? ' (' + arNum(pct) + '٪)' : '') + '</h3>';
    } else if (scores && scores.auto != null) {
      h += '<p style="margin:6px 0">الأسئلة الموضوعية: <b>' + E(fmtN(scores.auto)) + '</b>'
        + (pe ? ' · ولسه فيه أسئلة بانتظار تصحيح المدرّس' : '') + '</p>';
    }
    h += '<div class="ep-sum"><span>✔ صح: ' + arNum(ok) + '</span><span>✖ غلط: ' + arNum(no) + '</span>'
      + (pe ? '<span>⏳ بانتظار التصحيح: ' + arNum(pe) + '</span>' : '')
      + (blank ? '<span>⬜ سبت فاضي: ' + arNum(blank) + '</span>' : '')
      + (lost ? '<span>📉 درجات راحت في الغلط: ' + arNum(fmtN(lost)) + '</span>' : '')
      + '</div>';

    if (!items.length) {
      h += '<p class="ep-mut">مفيش أسئلة في الامتحان ده لسه.</p>';
    } else if (!wrong.length && !pe) {
      h += '<div class="ep-expl">🎉 مفيش أخطاء في الامتحان ده — كل إجاباتك صحيحة. كمّل بنفس المستوى، وراجع الأسئلة تحت لو عايز تثبّت المعلومة.</div>';
    } else {
      h += '<h3 class="ep-h">🎯 خطة مراجعة سريعة</h3><ul class="ep-plan">';
      if (weak.length) {
        h += '<li>أكتر غلطاتك في <b>' + E(typeName(weak[0])) + '</b> (' + arNum(byType[weak[0]].wrong)
          + ' من ' + arNum(byType[weak[0]].total) + ') — ابدأ بيها. ' + E(TYPE_TIPS[weak[0]] || '') + '</li>';
        if (weak[1]) h += '<li>بعدها <b>' + E(typeName(weak[1])) + '</b> (' + arNum(byType[weak[1]].wrong)
          + ' من ' + arNum(byType[weak[1]].total) + ').</li>';
      }
      if (blank) h += '<li>سبت <b>' + arNum(blank) + '</b> سؤال فاضي — دي درجات راحت من غير محاولة. جاوب على الكل، حتى لو بتخمين مدروس.</li>';
      if (pe) h += '<li>فيه <b>' + arNum(pe) + '</b> سؤال لسه بانتظار تصحيح المدرّس، فالتقرير ده هيكمل بعد ما يتصححوا.</li>';
      h += '<li>اقرأ شرح كل غلطة تحت، وبعدين حل سؤال شبهها من نفس النوع قبل ما تنقل للي بعده.</li></ul>';
    }

    if (wrong.length) {
      h += '<h3 class="ep-h">✖ أخطاءك بالتفصيل (' + arNum(wrong.length) + ')</h3>'
        + wrong.map(function (q) { return reportCard(q, idx[q.id], examId, metaById, canAI); }).join('');
    }
    if (rest.length) {
      h += '<details class="ep-details"><summary>باقي الأسئلة (' + arNum(rest.length) + ') — الصح واللي بانتظار التصحيح</summary>'
        + rest.map(function (q) { return reportCard(q, idx[q.id], examId, metaById, canAI); }).join('') + '</details>';
    }
    h += '<div style="margin-top:14px;text-align:center"><a class="btn" href="#/review/' + examId + '">مراجعة إجاباتي</a> '
      + '<a class="btn ghost" href="#/me">رجوع لنتائجي</a></div></div>';
    return h;
  }

  async function reportPage(p) {
    var m = myMe();
    if (!m) return (typeof need === 'function') ? need()
      : '<form class="box"><h2>سجّل الدخول أولاً</h2><br><a class="btn" href="#/login">دخول</a></form>';
    if (m.admin) return '<div class="card"><p>تقرير الأخطاء ده للطالب عن محاولته هو. شوف محاولات الطلاب من ملف الاختبار.</p><a class="btn" href="#/admin">لوحة التحكم</a></div>';
    var examId = +(p && p[0]);
    if (!examId) return '<div class="card"><p>رقم الامتحان مش صحيح.</p><a class="btn" href="#/me">نتائجي</a></div>';
    var client = mySb();
    if (!client) return '<div class="card"><p>مش قادرين نوصل للبيانات دلوقتي، جرّب تاني.</p></div>';

    var metaById = await fetchQuestionsMeta(examId);

    /* المصدر الأساسي: p_review — نفس حدود صفحة المراجعة الحالية */
    try {
      var r = await client.rpc('p_review', { eid: examId });
      if (r && !r.error && r.data) {
        var d = r.data;
        if (d.hidden) {
          return '<div class="card ep-report" style="max-width:560px;margin:40px auto;text-align:center"><h2>' + E(d.title || '')
            + '</h2><p>اتسلّم اختبارك ✔<br>تقرير الأخطاء هيظهر بعد ما المدرّس يراجع الإجابات، زي صفحة المراجعة بالظبط.</p>'
            + '<a class="btn" href="#/me">نتائجي</a></div>';
        }
        var items = d.items || [];
        reportCache[examId] = { title: d.title || '', items: items, metaById: metaById };
        var scores = {
          auto: d.auto,
          max: d.max,
          total: (d.manual == null) ? null : ((+d.auto || 0) + (+d.manual || 0))
        };
        return renderReport(examId, d.title, items, metaById, scores);
      }
    } catch (e) { /* نكمل بالبديل تحت */ }

    /* بديل: محاولة الطالب نفسه + الأسئلة — من غير أي مفاتيح إجابة */
    try {
      var res = await Promise.all([
        client.from('p_exams').select('id,title').eq('id', examId).maybeSingle(),
        client.from('p_attempts').select('*').eq('exam_id', examId).eq('student_id', m.id)
          .order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
        client.from('p_questions').select('*').eq('exam_id', examId).order('pos').order('id')
      ]);
      var exam = res[0] && res[0].data, attempt = res[1] && res[1].data, qs = (res[2] && res[2].data) || [];
      if (!attempt || !attempt.submitted_at) {
        return '<div class="card ep-report" style="max-width:560px;margin:40px auto;text-align:center"><h3>مفيش محاولة مسلّمة للاختبار ده</h3>'
          + '<p class="ep-mut">لما تسلّم الاختبار هتلاقي تقرير أخطاءك هنا.</p><a class="btn" href="#/me">نتائجي</a></div>';
      }
      var answers = attempt.answers || {}, feedback = attempt.feedback || {};
      var items2 = qs.map(function (q) {
        return {
          id: q.id, type: q.type, body: q.body, options: q.options, points: q.points,
          ans: answers[q.id], ok: null, fb: feedback[q.id] || null
          /* مفيش key هنا قصداً: البديل ده مش بيطلب مفاتيح إجابة */
        };
      });
      reportCache[examId] = { title: (exam && exam.title) || '', items: items2, metaById: metaById };
      var scores2 = {
        auto: attempt.auto_score, max: attempt.max_score,
        total: (attempt.manual_score == null) ? null : ((+attempt.auto_score || 0) + (+attempt.manual_score || 0))
      };
      return '<p class="ep-note" style="max-width:760px;margin:14px auto 0">المراجعة التفصيلية مش متاحة دلوقتي، فده تقرير من إجاباتك وملاحظات المدرّس بس، وحالة الصح/الغلط لكل سؤال غير محددة هنا.</p>'
        + renderReport(examId, exam && exam.title, items2, metaById, scores2);
    } catch (e2) {
      return '<div class="card"><p>تعذر تحميل تقرير الأخطاء دلوقتي، جرّب تاني بعد شوية.</p><a class="btn" href="#/me">نتائجي</a></div>';
    }
  }

  function currentReport() {
    var m = String(location.hash || '').match(/^#\/report\/(\d+)/);
    return m ? reportCache[+m[1]] : null;
  }

  /* إعادة اختبار كود الطالب من التقرير (نفس gradeCode، على إجابته المسلمة) */
  async function retest(btn) {
    var rep = currentReport();
    if (!rep || !btn) return;
    var qid = btn.getAttribute('data-ep-retest');
    var item = rep.items.filter(function (q) { return String(q.id) === String(qid); })[0];
    var metaQ = rep.metaById && rep.metaById[qid];
    var out = btn.parentNode.querySelector('.ep-retest-out');
    if (!item || !metaQ || !out) return;
    btn.disabled = true;
    out.innerHTML = '<p class="ep-note"><span class="pulse">بنشغّل حالات الاختبار على كودك…</span></p>';
    var res = await gradeCode(String(item.ans || ''), metaQ);
    out.innerHTML = gradeHtml(res);
    btn.disabled = false;
  }

  /* شرح إضافي بالمساعد لو موجود (نفس أسلوب rvExplain في review.js) */
  async function explain(btn) {
    var rep = currentReport();
    if (!rep || !btn || typeof askAI !== 'function') return;
    var qid = btn.getAttribute('data-ep-explain');
    var q = rep.items.filter(function (x) { return String(x.id) === String(qid); })[0];
    var box = btn.parentNode.querySelector('.ep-ai-out');
    if (!q || !box) return;
    box.style.display = 'block';
    btn.disabled = true;
    box.innerHTML = '<span class="pulse">المساعد بيكتب الشرح…</span>';
    var opts = (q.options && q.options.length)
      ? 'الاختيارات: ' + q.options.map(function (o, j) { return (j + 1) + ') ' + o; }).join(' | ') : '';
    try {
      var d = await askAI([
        { role: 'system', content: 'انت مدرس برمجة مصري ودود. اشرح بالعربي البسيط وبدون مقدمات، في أقل من 100 كلمة: ليه إجابة الطالب غلط، وليه الإجابة الصح هي الصح، وازاي يفتكرها المرة الجاية. لا تغيّر الإجابة الصحيحة المعطاة.' },
        { role: 'user', content: 'السؤال: ' + q.body + '\n' + opts + '\nإجابة الطالب: ' + (shownAnswer(q, q.ans) || 'لم يجب')
          + (shownKey(q) ? '\nالإجابة الصحيحة: ' + shownKey(q) : '') }
      ], 'explain');
      var txt = String((d && d.answer) || '').trim();
      if (!txt) throw new Error('empty');
      box.innerHTML = '<em>🤖 شرح المساعد</em>' + E(txt);
      btn.style.display = 'none';
      if (d.used != null) try { localStorage.aiu = d.used; } catch (e) {}
    } catch (e) {
      box.innerHTML = 'المساعد مش متاح في اللحظة دي — الشرح اللي فوق كفاية تبدأ بيه، وجرّب تاني بعد شوية.';
      btn.disabled = false;
    }
  }

  /* =========================================================================
     5) زرار «اختبر كودك» جوه أسئلة الكود في الامتحان (.q[data-t=code])
     بيظهر بس لو السؤال فيه حالات اختبار في meta؛ ولو مفيش، بيقول كده
     صراحة بدل ما يوهّم الطالب بتصحيح مش حقيقي.
     ========================================================================= */
  async function testCode(btn) {
    var qEl = btn && btn.closest ? btn.closest('.q[data-id]') : null;
    if (!qEl) return;
    var out = qEl.querySelector('.ep-code-out');
    var area = qEl.querySelector('textarea');
    if (!out || !area) return;
    btn.disabled = true;
    out.innerHTML = '<p class="ep-note"><span class="pulse">بنشغّل كودك في بيئة معزولة…</span></p>';
    try {
      var examId = examIdFromHash();
      var map = examId ? await fetchQuestionsMeta(examId) : {};
      var q = map[qEl.getAttribute('data-id')] || { id: qEl.getAttribute('data-id'), type: 'code' };
      var res = await gradeCode(area.value, q);
      out.innerHTML = gradeHtml(res)
        + '<p class="ep-note">ده تصحيح ذاتي للتجربة بس ومش بيأثر على درجتك — الدرجة الرسمية عند المدرّس.</p>';
    } catch (e) {
      out.innerHTML = '<p class="ep-note">تعذر تشغيل التصحيح الذاتي دلوقتي، كمّل إجابتك عادي.</p>';
    }
    btn.disabled = false;
  }

  function attachCodeButtons(scope) {
    if (typeof document === 'undefined') return;
    var rootEl = scope && scope.querySelectorAll ? scope : document;
    Array.prototype.forEach.call(rootEl.querySelectorAll('.q[data-id][data-t="code"]'), function (qEl) {
      if (qEl.querySelector('.ep-codebox')) return;
      if (!qEl.querySelector('textarea:not([disabled])')) return;
      var box = document.createElement('div');
      box.className = 'ep-codebox';
      box.innerHTML = '<button type="button" class="btn ghost sm" onclick="ExamPlus.testCode(this)">🧪 اختبر كودك (JavaScript)</button>'
        + '<div class="ep-code-out"></div>';
      qEl.appendChild(box);
    });
  }

  /* =========================================================================
     6) التنسيق والربط مع الراوتر
     ========================================================================= */
  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('examplus-css')) return;
    var st = document.createElement('style');
    st.id = 'examplus-css';
    st.textContent =
      '.ep-report{color:#0d1020}.ep-report h2,.ep-report h3{color:#0d1020}.ep-mut{color:#5b6178}'
      + '.ep-sum{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.ep-sum span{border-radius:99px;padding:6px 12px;font-size:.88rem;font-weight:700;background:#eef0fb;color:#2b2f55}'
      + '.ep-h{margin:18px 0 6px}.ep-plan{margin:6px 0;padding-inline-start:20px;line-height:1.9}'
      + '.ep-q{border:1px solid #dfe2ee;border-radius:14px;padding:14px;margin:12px 0;background:#fff;color:#0d1020}'
      + '.ep-q.ok{border-color:#a8dcc0;background:#f3fbf6}.ep-q.no{border-color:#f0b4b4;background:#fff6f6}.ep-q.pe{border-color:#e3d9a8;background:#fffdf3}'
      + '.ep-qh{display:flex;gap:10px;align-items:flex-start}.ep-n{flex:none;min-width:30px;height:30px;border-radius:50%;background:#eef0fb;color:#3b2a8f;display:grid;place-items:center;font-weight:700;font-size:.9rem}'
      + '.ep-qb{font-weight:700;line-height:1.7;flex:1}.ep-qt{font-size:.8rem;color:#5b6178;margin-top:2px;font-weight:400}'
      + '.ep-tag{display:inline-block;padding:3px 10px;border-radius:99px;font-size:.8rem;font-weight:700;margin-top:8px}'
      + '.ep-tag.ok{background:#d9f3e3;color:#12643f}.ep-tag.no{background:#fbdcdc;color:#9b1c1c}.ep-tag.pe{background:#fbf0c6;color:#7a5b00}'
      + '.ep-line{margin-top:10px;font-size:.93rem;line-height:1.7}.ep-line span{color:#5b6178;display:block;font-size:.8rem}'
      + '.ep-line b{display:block;padding:8px 10px;border-radius:10px;background:#f4f5fb;white-space:pre-wrap;word-break:break-word}'
      + '.ep-line.good b{background:#e3f6ea;color:#12643f}.ep-line.bad b{background:#fde8e8;color:#9b1c1c}'
      + '.ep-line b.ep-code{font-family:Consolas,Menlo,monospace;font-size:.88rem;text-align:left}'
      + '.ep-expl{margin-top:10px;padding:10px 12px;border-radius:12px;background:#eef0fb;color:#2b2f55;line-height:1.8;font-size:.92rem;white-space:pre-wrap}'
      + '.ep-expl em{display:block;font-style:normal;font-weight:700;margin-bottom:3px}'
      + '.ep-advice{background:#fff7e6;color:#4a3a12}.ep-actions{margin-top:10px}'
      + '.ep-details{margin-top:16px}.ep-details summary{cursor:pointer;font-weight:700;padding:8px 0}'
      + '.ep-note{color:#5b6178;font-size:.9rem;line-height:1.8;margin:8px 0}'
      + '.ep-codebox{margin-top:10px}.ep-gsum{font-weight:700;margin:8px 0}'
      + '.ep-test{border:1px solid #dfe2ee;border-radius:10px;padding:8px 10px;margin:6px 0;background:#fff;color:#0d1020}'
      + '.ep-test.ok{border-color:#a8dcc0}.ep-test.no{border-color:#f0b4b4}'
      + '.ep-why{display:block;color:#9b1c1c;font-size:.88rem;margin-top:2px}'
      + '.ep-test pre,.ep-pre{background:#0f1424;color:#e6edff;border-radius:10px;padding:10px;overflow:auto;font-size:.85rem;line-height:1.6;white-space:pre-wrap;word-break:break-word;margin:6px 0}'
      + '.ep-diff span{font-size:.8rem;color:#5b6178}';
    document.head.appendChild(st);
  }

  function addReportLinks(html) {
    if (typeof html !== 'string' || html.indexOf('#/report/') > -1) return html;
    /* جنب رابط المراجعة في «نتائجي» */
    html = html.replace(/(<a href="#\/review\/(\d+)"[^>]*>[^<]*<\/a>)/g,
      '$1 <a href="#/report/$2" style="color:var(--gold)">📋 تقرير أخطائي</a>');
    return html;
  }

  function registerRoutes() {
    if (typeof R === 'undefined' || !R) return false;
    if (!R['/report']) R['/report'] = reportPage;
    if (R['/me'] && !R['/me'].__epWrapped) {
      var origMe = R['/me'];
      var wrappedMe = async function (p) { return addReportLinks(await origMe(p)); };
      wrappedMe.__epWrapped = true;
      R['/me'] = wrappedMe;
    }
    if (R['/review'] && !R['/review'].__epWrapped) {
      var origReview = R['/review'];
      var wrappedReview = async function (p) {
        var h = await origReview(p);
        try {
          if (typeof h === 'string' && h.indexOf('#/report/') < 0 && h.indexOf('rvsum') > -1) {
            h = h.replace('<div style="margin-top:12px;text-align:center">',
              '<div style="margin-top:12px;text-align:center"><a class="btn ghost" href="#/report/' + (+p[0]) + '">📋 تقرير أخطائي وخطة المراجعة</a> ');
          }
        } catch (e) {}
        return h;
      };
      wrappedReview.__epWrapped = true;
      R['/review'] = wrappedReview;
    }
    return true;
  }

  function onRouteDom() {
    try {
      var hash = String(location.hash || '');
      if (/^#\/report\//.test(hash)) document.body.classList.add('onlight');
      if (isExamRoute()) {
        applyShuffle(document);
        attachCodeButtons(document);
      }
    } catch (e) {}
  }

  function initDom() {
    injectCss();
    registerRoutes();
    var tries = 0;
    var iv = setInterval(function () {
      if (registerRoutes() || ++tries > 50) clearInterval(iv);
    }, 100);
    window.addEventListener('hashchange', function () {
      setTimeout(onRouteDom, 0); setTimeout(onRouteDom, 200); setTimeout(onRouteDom, 700);
    });
    /* الامتحان بيترسم بعد ما الراوتر يخلص؛ بنراقب #app وبنطبق الخلط
       أول ما الأسئلة تظهر. applyShuffle نفسه بيمنع التكرار بنفس البذرة،
       فالمراقب مش بيعمل حلقة. */
    var appEl = document.getElementById('app') || document.body;
    var scheduled = false;
    try {
      new MutationObserver(function () {
        if (scheduled || !isExamRoute()) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; onRouteDom(); }, 60);
      }).observe(appEl, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(onRouteDom, 0);
    setTimeout(onRouteDom, 400);
  }

  var ExamPlus = {
    /* خلط */
    hashSeed: hashSeed,
    rng: rng,
    seedFor: seedFor,
    shuffle: shuffle,
    permutation: permutation,
    shuffleQuestions: shuffleQuestions,
    shuffleOptions: shuffleOptions,
    applyShuffle: applyShuffle,
    /* كود */
    parseMeta: parseMeta,
    extractTests: extractTests,
    runCode: runCode,
    gradeCode: gradeCode,
    gradeQuestion: function (question, code, opts) { return gradeCode(code, question, opts); },
    gradeHtml: gradeHtml,
    testCode: testCode,
    attachCodeButtons: attachCodeButtons,
    /* تقرير */
    reportPage: reportPage,
    renderReport: renderReport,
    retest: retest,
    explain: explain
  };
  root.ExamPlus = ExamPlus;
  if (typeof module !== 'undefined' && module.exports) module.exports = ExamPlus;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDom);
    else initDom();
  }
})();
