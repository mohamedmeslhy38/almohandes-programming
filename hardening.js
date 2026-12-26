/* hardening.js — loaded AFTER app.js (defer order in index.html) so it can
   override the globals app.js defines.
   Goals:
   1. No AI key in the browser: ai() goes through the Supabase Edge
      Function "ai-proxy" (key stays server-side); direct calls to
      openrouter.ai are blocked at the fetch layer.
   2. Safe delete confirmations: names/titles are shown via textContent in
      a modal, never interpolated into inline handlers or innerHTML.
   3. Upload validation (type/size allowlist) before the original upFile.
   4. Router error boundary + 404 fallback for unknown hashes.
   5. Small hardening: escAttr/escHtml helpers, javascript: URL blocking,
      register-password minlength, canvas background pause when the tab is
      hidden, prefers-reduced-motion respect, lazy Tesseract loader. */
(function () {
  'use strict';
  if (window.__hardening) return;
  window.__hardening = 1;

  function getSb() {
    if (window.sb) return window.sb;
    try { if (typeof sb !== 'undefined') return sb; } catch (e) {}
    return null;
  }

  /* ---------- escaping helpers ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  window.escHtml = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"'`]/g, function (c) { return ESC[c]; });
  };
  /* For attribute values: same escaping is sufficient when the value is
     always placed inside double quotes. Never use unquoted attributes. */
  window.escAttr = window.escHtml;

  /* ---------- 1. AI through the server, never direct ---------- */
  window.ai = async function (content, models, say) {
    var client = getSb();
    if (!client || !client.functions) throw new Error('الذكاء الاصطناعي مش متاح دلوقتي، جرّب تاني.');
    var r = await client.functions.invoke('ai-proxy', { body: { content: content, models: models } });
    if (r.error) {
      var msg = (r.data && r.data.error) || r.error.message || 'فشل طلب الذكاء الاصطناعي';
      throw new Error(msg);
    }
    var text = (r.data && (r.data.text != null ? r.data.text : r.data.content)) || '';
    return String(text);
  };
  /* The OpenRouter key must never reach the browser. Any legacy code path
     that asks for it fails loudly instead of leaking/using a client key. */
  window.orKey = async function () { throw new Error('المفتاح على السيرفر'); };

  /* Fetch guard: block direct browser -> openrouter.ai calls entirely.
     All AI traffic must go through ai() above -> Edge Function ai-proxy. */
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = '';
    try { url = typeof input === 'string' ? input : (input && input.url) || ''; } catch (e) {}
    if (/(^|\/\/)([a-z0-9-]+\.)*openrouter\.ai(\/|$|:)/i.test(url)) {
      return Promise.reject(new Error('الاتصال المباشر بـ OpenRouter ممنوع من المتصفح — استخدم ai() عبر السيرفر.'));
    }
    return nativeFetch(input, init);
  };

  /* ---------- lazy Tesseract (removed from initial page load) ---------- */
  var tessPromise = null;
  window.loadTesseract = function () {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tessPromise) return tessPromise;
    tessPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = function () { resolve(window.Tesseract); };
      s.onerror = function () { tessPromise = null; reject(new Error('مقدرتش أحمّل مكتبة قراءة الصور، اتأكد من النت وجرّب تاني.')); };
      document.head.appendChild(s);
    });
    return tessPromise;
  };

  /* ---------- 2. safe confirmation modal (textContent only) ---------- */
  function confirmModal(message) {
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(5,8,20,.65);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px';
      var box = document.createElement('div');
      box.style.cssText = 'background:#141a30;color:#e8ecff;border:1px solid #2b3a6b;border-radius:16px;padding:20px;max-width:420px;width:100%;font-family:inherit';
      var p = document.createElement('p');
      p.style.cssText = 'margin:0 0 16px;line-height:1.9;font-weight:600;word-break:break-word';
      p.textContent = message; /* name/title land here as text, never HTML */
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:flex-start';
      var yes = document.createElement('button');
      yes.type = 'button'; yes.textContent = 'أيوه، احذف';
      yes.style.cssText = 'background:#dc2626;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer;font-family:inherit';
      var no = document.createElement('button');
      no.type = 'button'; no.textContent = 'إلغاء';
      no.style.cssText = 'background:#1b2550;color:#e8ecff;border:1px solid #2b3a6b;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer;font-family:inherit';
      function done(v) {
        document.removeEventListener('keydown', onKey);
        overlay.remove();
        resolve(v);
      }
      function onKey(e) { if (e.key === 'Escape') done(false); }
      yes.addEventListener('click', function () { done(true); });
      no.addEventListener('click', function () { done(false); });
      overlay.addEventListener('click', function (e) { if (e.target === overlay) done(false); });
      document.addEventListener('keydown', onKey);
      row.appendChild(yes); row.appendChild(no);
      box.appendChild(p); box.appendChild(row);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      no.focus();
    });
  }
  window.confirmModal = confirmModal;

  /* Wrap the original delete functions: we show our own textContent modal
     (the label comes from the arguments already passed in — it is never
     interpolated into an inline handler or innerHTML by us), then call the
     original implementation with window.confirm stubbed to true so the
     actual deletion logic (tables/RPCs) stays exactly as app.js wrote it. */
  function labelFromArgs(args) {
    var label = '';
    for (var i = 0; i < args.length; i++) {
      if (typeof args[i] === 'string' && args[i].length > label.length) label = args[i];
    }
    return label;
  }
  function wrapDelete(name, messageFor) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__hardened) return;
    var wrapped = async function () {
      var args = Array.prototype.slice.call(arguments);
      var ok = await confirmModal(messageFor(labelFromArgs(args)));
      if (!ok) return;
      var realConfirm = window.confirm;
      window.confirm = function () { return true; };
      try {
        return await orig.apply(this, args);
      } finally {
        window.confirm = realConfirm;
      }
    };
    wrapped.__hardened = 1;
    wrapped.__orig = orig;
    window[name] = wrapped;
  }

  /* ---------- 3. upload validation ---------- */
  var UPLOAD_TYPES = {
    'image/png': 1, 'image/jpeg': 1, 'image/gif': 1, 'image/webp': 1,
    'application/pdf': 1, 'text/plain': 1, 'text/csv': 1, 'text/markdown': 1,
    'application/msword': 1,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 1,
    'application/vnd.ms-excel': 1,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 1,
    'application/vnd.ms-powerpoint': 1,
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 1,
    'application/zip': 1
  };
  var UPLOAD_EXTS = /\.(png|jpe?g|gif|webp|pdf|txt|csv|md|docx?|xlsx?|pptx?|zip)$/i;
  var MAX_UPLOAD = 10 * 1024 * 1024;      /* 10 MB hard cap */
  var MAX_IMAGE = 5 * 1024 * 1024;        /* 5 MB for images */
  /* Returns {ok:true} or {ok:false,error:'...'}. Note: client-side checks
     are UX only — the storage bucket / server must enforce the same rules. */
  window.validateUpload = function (file, opts) {
    opts = opts || {};
    if (!file) return { ok: false, error: 'اختار ملف الأول.' };
    var max = opts.maxBytes || (/^image\//.test(file.type || '') ? MAX_IMAGE : MAX_UPLOAD);
    if (file.size > max) {
      return { ok: false, error: 'الملف كبير قوي (' + Math.ceil(file.size / 1048576) + ' ميجا). الحد الأقصى ' + Math.round(max / 1048576) + ' ميجا.' };
    }
    if (file.size === 0) return { ok: false, error: 'الملف فاضي.' };
    var typeOk = !!UPLOAD_TYPES[file.type];
    var extOk = UPLOAD_EXTS.test(file.name || '');
    /* Require both signals to agree when both are present, so a renamed
       executable (e.g. evil.html with an image MIME) is rejected. */
    if (!extOk || (file.type && !typeOk)) {
      return { ok: false, error: 'نوع الملف ده مش مسموح. المسموح: صور، PDF، Word، Excel، PowerPoint، ملفات نصية، أو ZIP.' };
    }
    return { ok: true };
  };

  function wrapUpFile() {
    var orig = window.upFile;
    if (typeof orig !== 'function' || orig.__hardened) return;
    var wrapped = async function () {
      /* upFile may be called as upFile(file, ...) or upFile(inputEl, ...)
         or with no args reading a known input — validate every File /
         file-input we can find among the arguments. */
      for (var i = 0; i < arguments.length; i++) {
        var a = arguments[i];
        var files = [];
        if (a && typeof File !== 'undefined' && a instanceof File) files = [a];
        else if (a && a.files && a.files.length) files = Array.prototype.slice.call(a.files);
        for (var j = 0; j < files.length; j++) {
          var v = window.validateUpload(files[j]);
          if (!v.ok) { alert(v.error); return null; }
        }
      }
      return orig.apply(this, arguments);
    };
    wrapped.__hardened = 1;
    wrapped.__orig = orig;
    window.upFile = wrapped;
  }

  /* ---------- 4. router error boundary + 404 ---------- */
  function renderCard(title, body, withHome) {
    var app = document.getElementById('app');
    if (!app) return;
    app.textContent = '';
    var card = document.createElement('div');
    card.className = 'card';
    var h = document.createElement('h2');
    h.textContent = title;
    var p = document.createElement('p');
    p.className = 'mut';
    p.textContent = body;
    card.appendChild(h); card.appendChild(p);
    if (withHome) {
      var a = document.createElement('a');
      a.className = 'btn';
      a.href = '#/';
      a.textContent = 'ارجع للرئيسية';
      card.appendChild(a);
    }
    app.appendChild(card);
  }
  function knownRoute(path) {
    /* R may be a lexical `const R` in app.js (not on window); the bare
       identifier still resolves against the global lexical scope. */
    var reg = window.R || null;
    if (!reg) { try { reg = R; } catch (e) {} }
    if (!reg || typeof reg !== 'object') return true; /* registry not ready: don't guess */
    if (Object.prototype.hasOwnProperty.call(reg, path)) return true;
    var seg = path.split('/').filter(Boolean)[0] || '';
    var keys = Object.keys(reg);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === '/' ) continue;
      /* segment-boundary prefix (handler parses the rest itself) or a
         :param pattern whose first segment matches */
      if (path === k || path.indexOf(k.replace(/\/:[^/]+/g, '') + '/') === 0) return true;
      if ((k.split('/').filter(Boolean)[0] || '') === seg) return true;
    }
    return false;
  }
  function wrapRoute() {
    var orig = window.route;
    if (typeof orig !== 'function' || orig.__hardened) return;
    var wrapped = async function () {
      var path = (location.hash || '#/').replace(/^#/, '').split('?')[0] || '/';
      if (path !== '/' && !knownRoute(path)) {
        renderCard('الصفحة دي مش موجودة (404)', 'الرابط اللي فتحته مش موجود على المنصة. اتأكد من الرابط أو ارجع للرئيسية.', true);
        return;
      }
      try {
        return await orig.apply(this, arguments);
      } catch (e) {
        /* Error boundary: never leave a blank/broken page. The message is
           rendered with textContent, so error text can't inject HTML. */
        renderCard('حصلت مشكلة', 'الصفحة دي مقدرتش تفتح. جرّب تحدّث الصفحة، ولو المشكلة فضلت موجودة كلّم المهندس محمد.', true);
        if (window.console) console.error('[hardening] route error:', e);
      }
    };
    wrapped.__hardened = 1;
    wrapped.__orig = orig;
    window.route = wrapped;
  }

  /* Install wrappers now, and re-check a few times: some globals may be
     (re)defined by later deferred scripts. Each wrap is idempotent. */
  function install() {
    wrapDelete('exDelAttempt', function (label) {
      return 'هتحذف محاولة' + (label ? ' «' + label + '»' : '') + ' نهائيًا؟ مش هتقدر ترجعها.';
    });
    wrapDelete('exDelAll', function (label) {
      return 'هتحذف كل محاولات' + (label ? ' «' + label + '»' : ' الاختبار ده') + ' نهائيًا؟ مش هتقدر ترجعها.';
    });
    wrapUpFile();
    wrapRoute();
  }
  install();
  document.addEventListener('DOMContentLoaded', install);
  window.addEventListener('load', install);
  var tries = 0;
  var iv = setInterval(function () { install(); if (++tries >= 10) clearInterval(iv); }, 1000);

  /* ---------- 5. javascript: URLs, password length (observer) ---------- */
  function isDangerousUrl(v) {
    return /^\s*(javascript|vbscript|data\s*:\s*text\/html)/i.test(String(v || ''));
  }
  function scrubNode(node) {
    if (!node || node.nodeType !== 1) return;
    var els = [node];
    if (node.querySelectorAll) {
      var found = node.querySelectorAll('a[href],area[href],form[action],iframe[src]');
      for (var i = 0; i < found.length; i++) els.push(found[i]);
    }
    els.forEach(function (el) {
      ['href', 'action', 'src'].forEach(function (attr) {
        var v = el.getAttribute && el.getAttribute(attr);
        if (v && isDangerousUrl(v)) el.removeAttribute(attr);
      });
    });
    /* Register-password minimum length. Login forms are left alone so
       existing shorter passwords can still sign in (and then be changed).
       Server-side password policy in Supabase Auth must match this. */
    var pws = [];
    if (node.matches && node.matches('input[type="password"]')) pws.push(node);
    if (node.querySelectorAll) {
      var list = node.querySelectorAll('input[type="password"]');
      for (var j = 0; j < list.length; j++) pws.push(list[j]);
    }
    pws.forEach(function (inp) {
      var isRegister = /register|signup|sign-up/i.test(location.hash || '') ||
        inp.getAttribute('autocomplete') === 'new-password';
      if (isRegister && !inp.getAttribute('minlength')) {
        inp.setAttribute('minlength', '10');
        inp.setAttribute('autocomplete', 'new-password');
        if (!inp.title) inp.title = 'كلمة المرور لازم تكون 10 حروف على الأقل';
      }
    });
  }
  var mo = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(scrubNode);
    });
  });
  function startObserver() {
    if (document.body) { scrubNode(document.body); mo.observe(document.body, { childList: true, subtree: true }); }
  }
  if (document.body) startObserver();
  else document.addEventListener('DOMContentLoaded', startObserver);

  /* Belt-and-braces: block clicks on dangerous URLs even if injected
     after the observer ran. */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && isDangerousUrl(a.getAttribute('href'))) e.preventDefault();
  }, true);

  /* ---------- canvas background: pause when hidden / reduced motion ---------- */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function applyMotionPrefs() {
    var bg = document.getElementById('bg');
    if (reduced && reduced.matches) {
      document.documentElement.setAttribute('data-reduced-motion', '1');
      if (bg) bg.style.display = 'none';
      if (!document.getElementById('hardening-motion-css')) {
        var st = document.createElement('style');
        st.id = 'hardening-motion-css';
        st.textContent = '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}';
        document.head.appendChild(st);
      }
    }
  }
  document.addEventListener('visibilitychange', function () {
    var bg = document.getElementById('bg');
    if (!bg) return;
    /* Hiding the canvas stops its paint cost while the tab is in the
       background; the animation loop itself belongs to app.js/light2.js. */
    bg.style.visibility = document.hidden ? 'hidden' : '';
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyMotionPrefs);
  else applyMotionPrefs();
  if (reduced && reduced.addEventListener) reduced.addEventListener('change', applyMotionPrefs);
})();
