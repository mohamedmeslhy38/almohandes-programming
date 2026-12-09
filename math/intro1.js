/* intro1 — login intro (variant C: energy / impact).
   Plays once per login: it hooks the real sign-in call, so a page reload or a
   return to the home page never replays it, and exam pages are skipped.
   Arabic animates as whole words only, so the cursive joining never breaks. */
(function () {
  var WORDS = ['المهندس', 'في', 'الرياضة'];
  var NAME = 'Eng.Mohamed Meselhy';
  var LANDS = [300, 760, 1220];
  var ELIGIBLE = { '/': 1, '/exams': 1, '/admin': 1 };
  var OUT_AT = 2600, GONE_AT = 2960;
  var pending = false, pendingAt = 0, running = false;

  function css() {
    if (document.getElementById('intro1css')) return;
    var s = document.createElement('style');
    s.id = 'intro1css';
    s.textContent = [
      '#intro1{position:fixed;inset:0;z-index:9999;max-width:none;margin:0;display:flex;align-items:center;justify-content:center;pointer-events:none;overflow:hidden;',
      'background:radial-gradient(760px 480px at 50% 46%,rgba(124,107,255,.22),transparent 70%),',
      'radial-gradient(640px 420px at 52% 62%,rgba(34,211,238,.13),transparent 72%),#080a16;background-color:#080a16;',
      'opacity:1;transform:translateZ(0);isolation:isolate}',
      '#intro1.on{opacity:1}',
      '#intro1.out{opacity:0;transition:opacity .34s ease}',
      '#intro1 .isym{position:absolute;left:-20%;top:-10%;width:140%;height:120%;opacity:.06;font:600 14px/2.3 monospace;',
      'color:#a9b6ff;white-space:pre-wrap;word-spacing:16px;letter-spacing:2px}',
      '#intro1 .istage{position:relative;width:100%;max-width:520px;padding:0 20px;text-align:center}',
      '#intro1 .ititle{position:relative;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:.2em;',
      "font-family:'IBM Plex Sans Arabic',Cairo,Tahoma,sans-serif;font-weight:800;line-height:1.22;",
      'font-size:clamp(23px,7.4vw,40px)}',
      '#intro1 .w{display:inline-block;position:relative;will-change:transform,opacity,filter;',
      'background:linear-gradient(100deg,#fff 0%,#d6d0ff 42%,#8be6f7 100%);-webkit-background-clip:text;background-clip:text;',
      'color:transparent;-webkit-text-fill-color:transparent}',
      '#intro1 .flash{position:absolute;left:50%;top:50%;width:150%;height:190%;transform:translate(-50%,-50%) scale(.5);pointer-events:none;',
      'background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(139,92,246,.55) 45%,rgba(34,211,238,0) 72%);opacity:0;filter:blur(2px)}',
      '#intro1 .iline{height:2px;width:min(260px,64%);margin:14px auto 0;border-radius:3px;transform:scaleX(0);',
      'background:linear-gradient(90deg,rgba(124,107,255,0),#7c6bff 30%,#22d3ee 70%,rgba(34,211,238,0))}',
      '#intro1 .iname{margin-top:12px;font-family:IBM Plex Sans Arabic,Cairo,Tahoma,sans-serif;font-weight:700;',
      'font-size:clamp(13px,3.9vw,17px);color:#8be6f7;direction:ltr;letter-spacing:.045em;opacity:0}',
      '@keyframes i1fly{0%{opacity:0;transform:translate3d(0,0,-820px) scale(.22);filter:blur(18px) brightness(.7)}',
      '52%{opacity:1;filter:blur(5px) brightness(1.5) drop-shadow(0 0 10px rgba(124,107,255,.5))}',
      '74%{transform:translate3d(0,0,0) scale(1.07);filter:blur(0) brightness(2.1) drop-shadow(0 0 26px rgba(34,211,238,.8))}',
      '100%{opacity:1;transform:translate3d(0,0,0) scale(1);filter:blur(0) brightness(1) drop-shadow(0 0 9px rgba(124,107,255,.42))}}',
      '@keyframes i1flash{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}12%{opacity:.95;transform:translate(-50%,-50%) scale(1.05)}',
      '100%{opacity:0;transform:translate(-50%,-50%) scale(1.75)}}',
      '@keyframes i1shake{0%{transform:translate3d(0,0,0)}28%{transform:translate3d(-3px,2px,0)}58%{transform:translate3d(2px,-2px,0)}',
      '80%{transform:translate3d(-1px,1px,0)}100%{transform:translate3d(0,0,0)}}',
      '@keyframes i1line{0%{transform:scaleX(0);box-shadow:0 0 16px 3px rgba(124,107,255,.6)}100%{transform:scaleX(1);box-shadow:0 0 6px 1px rgba(124,107,255,.18)}}',
      '@keyframes i1name{0%{opacity:0;clip-path:inset(0 100% 0 0);letter-spacing:.2em}100%{opacity:1;clip-path:inset(0 0 0 0);letter-spacing:.045em}}',
      '@keyframes i1trail{0%{transform:translateX(-40%);opacity:0}12%{opacity:1}100%{transform:translateX(340%);opacity:0}}',
      '@keyframes i1par1{0%{transform:translate3d(14%,0,0)}100%{transform:translate3d(-26%,0,0)}}',
      '@keyframes i1par2{0%{transform:translate3d(-18%,0,0)}100%{transform:translate3d(22%,0,0)}}',
      'html.i1hide>main,html.i1hide>.nav,html.i1hide>footer,html.i1hide>#bg,html.i1hide>#tabbar{visibility:hidden!important}',
      '@media (prefers-reduced-motion:reduce){#intro1 *{animation:none!important;opacity:1!important;transform:none!important;',
      'filter:none!important;clip-path:none!important}#intro1 .flash{display:none!important}#intro1 .iline{transform:scaleX(1)!important}}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function symbols(anim) {
    var t = '';
    for (var i = 0; i < 220; i++) t += ['</>', '01', 'fn', 'int', 'for', 'while', '[]', '()', 'def', 'if', '{}', '=>', '++'][i % 13] + ' ';
    return '<div class="isym" style="' + (anim || '') + '">' + t + '</div>';
  }

  function routePath() {
    var h = (location.hash || '#/').replace(/\/$/, '');
    return (h || '#/').replace(/^#/, '') || '/';
  }

  function uid() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k)) {
          var v = JSON.parse(localStorage.getItem(k) || 'null');
          var u = (v && (v.user || (v.currentSession && v.currentSession.user))) || null;
          if (u && u.id) return u.id;
        }
      }
    } catch (e) { }
    return null;
  }

  function play() {
    if (running) return;
    if (!uid()) return;
    running = true;
    pending = false;
    css();
    var rm = false;
    try { rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

    var words = WORDS.map(function (w, i) {
      var land = LANDS[i];
      return '<span class="w"' + (rm ? '' : ' style="animation:i1fly .58s cubic-bezier(.2,.9,.1,1) ' + land + 'ms both"') + '>' + w +
        '<span class="flash"' + (rm ? '' : ' style="animation:i1flash .34s ease-out ' + (land + 330) + 'ms both"') + '></span></span>';
    }).join('');

    var box = document.createElement('div');
    box.id = 'intro1';
    box.className = 'sitex'; /* site.js skips .sitex, so the admin's text replacements never rewrite the title */
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML =
      symbols(rm ? '' : 'animation:i1par1 1.9s cubic-bezier(.3,0,.7,1) both;font-size:15px;opacity:.07') +
      symbols(rm ? '' : 'animation:i1par2 2.2s cubic-bezier(.3,0,.7,1) both;font-size:11px;opacity:.05') +
      '<div class="istage"' + (rm ? '' : ' style="animation:i1shake .2s ease-in-out 630ms both,i1shake .18s ease-in-out 1090ms both,i1shake .16s ease-in-out 1550ms both"') + '>' +
      '<div class="ititle">' + words + '</div>' +
      '<div class="iline"' + (rm ? '' : ' style="animation:i1line .5s cubic-bezier(.22,1,.36,1) 1500ms both"') + '></div>' +
      '<div style="position:relative;overflow:hidden;margin-top:12px">' +
      '<div class="iname"' + (rm ? '' : ' style="animation:i1name .42s cubic-bezier(.2,.9,.1,1) 1760ms both"') + '>' + NAME + '</div>' +
      (rm ? '' : '<span style="position:absolute;top:-30%;left:0;width:16%;height:160%;pointer-events:none;' +
        'background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent);filter:blur(2px);' +
        'animation:i1trail .5s ease-out 1740ms both"></span>') +
      '</div></div>';
    document.body.appendChild(box);
    try { document.documentElement.classList.add('i1hide'); } catch (e) { }
    requestAnimationFrame(function () { box.classList.add('on'); });

    setTimeout(function () { try { document.documentElement.classList.remove('i1hide'); } catch (e) { } }, (rm ? 1300 : OUT_AT) + 1200);
    var outAt = rm ? 1300 : OUT_AT;
    setTimeout(function () { box.classList.add('out'); }, outAt);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      try { document.documentElement.classList.remove('i1hide'); } catch (e) { }
      running = false;
    }, outAt + 400);
  }

  function maybePlay() {
    if (running) return;
    if (!ELIGIBLE[routePath()]) return;
    if (pending && Date.now() - pendingAt > 90000) pending = false;
    if (pending) play();
  }

  function boot() {
    css();
    var bootAt = Date.now();
    var patched = false;
    try {
      if (typeof sb !== 'undefined' && sb && sb.auth && typeof sb.auth.signInWithPassword === 'function') {
        var orig = sb.auth.signInWithPassword.bind(sb.auth);
        sb.auth.signInWithPassword = function (creds) {
          return orig(creds).then(function (res) {
            if (res && !res.error) { pending = true; pendingAt = Date.now(); setTimeout(maybePlay, 120); }
            return res;
          });
        };
        patched = true;
      }
    } catch (e) { }
    if (!patched) {
      try {
        if (typeof sb !== 'undefined' && sb && sb.auth && sb.auth.onAuthStateChange) {
          sb.auth.onAuthStateChange(function (ev) {
            if (ev === 'SIGNED_IN' && Date.now() - bootAt > 1500 && !running && !pending) {
              pending = true; pendingAt = Date.now(); setTimeout(maybePlay, 120);
            }
          });
        }
      } catch (e) { }
    }
    addEventListener('hashchange', function () { setTimeout(maybePlay, 40); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
