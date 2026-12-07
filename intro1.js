/* intro1 — intro animation on the first page view after a login.
   Once per login: state is keyed by the signed-in user id, cleared on sign-out.
   Arabic is animated as whole words only (never letter by letter). */
(function () {
  var DONE_KEY = 'introDone';
  var WORDS = ['المهندس', 'في', 'البرمجة'];
  var NAME = 'Eng.Mohamed Meselhy';
  var ELIGIBLE = { '/': 1, '/exams': 1, '/admin': 1 };
  var pending = false;
  var pendingAt = 0;
  var running = false;

  function css() {
    if (document.getElementById('intro1css')) return;
    var s = document.createElement('style');
    s.id = 'intro1css';
    s.textContent = [
      '#intro1{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;',
      'pointer-events:none;background:radial-gradient(700px 420px at 50% 45%,rgba(124,107,255,.20),transparent 70%),',
      'radial-gradient(600px 380px at 50% 60%,rgba(34,211,238,.12),transparent 72%),rgba(10,14,31,.92);',
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .18s ease;overflow:hidden}',
      '#intro1.on{opacity:1}',
      '#intro1.out{opacity:0;transition:opacity .36s ease}',
      '#intro1 .iwrap{width:100%;max-width:520px;padding:0 22px;text-align:center;transform:translateZ(0)}',
      '#intro1 .ititle{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:.28em;',
      "font-family:'IBM Plex Sans Arabic',Cairo,Tahoma,sans-serif;font-weight:800;line-height:1.25;",
      'font-size:clamp(29px,9.4vw,48px);letter-spacing:0}',
      '#intro1 .w{display:inline-block;white-space:nowrap;will-change:transform,opacity,filter;',
      'background:linear-gradient(100deg,#ffffff 0%,#c9c2ff 42%,#8be6f7 100%);-webkit-background-clip:text;background-clip:text;',
      'color:transparent;-webkit-text-fill-color:transparent}',
      '#intro1 .iline{height:3px;border-radius:3px;margin:14px auto 0;width:0;max-width:260px;',
      'background:linear-gradient(90deg,rgba(124,107,255,0),#7c6bff 30%,#22d3ee 70%,rgba(34,211,238,0))}',
      '#intro1 .iname{margin-top:12px;font-family:IBM Plex Sans Arabic,Cairo,Tahoma,sans-serif;font-weight:700;',
      'font-size:clamp(13px,3.9vw,17px);letter-spacing:.02em;color:#8be6f7;direction:ltr;',
      'clip-path:inset(0 100% 0 0)}',
      '@keyframes i1fly{0%{opacity:0;transform:translate3d(var(--dx),var(--dy),0) rotate(var(--rz)) scale(.82);filter:blur(7px)}',
      '62%{opacity:1;filter:blur(0)}100%{opacity:1;transform:translate3d(0,0,0) rotate(0) scale(1);filter:blur(0)}}',
      '@keyframes i1line{to{width:min(260px,62%)}}',
      '@keyframes i1mask{to{clip-path:inset(0 0 0 0)}}',
      '@media (prefers-reduced-motion:reduce){#intro1 .w{animation:none!important;opacity:1!important;transform:none!important;filter:none!important}',
      '#intro1 .iname{clip-path:none!important;animation:none!important}#intro1 .iline{width:min(260px,62%)!important;animation:none!important}',
      '}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function routePath() {
    var h = (location.hash || '#/').replace(/\/$/, '');
    if (!h) h = '#/';
    return h.replace(/^#/, '') || '/';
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

    var box = document.createElement('div');
    box.id = 'intro1';
    box.setAttribute('aria-hidden', 'true');
    var dirs = [[-92, 46, -7], [64, -52, 5], [-30, -70, 6]];
    var words = WORDS.map(function (w, i) {
      var d = dirs[i % dirs.length];
      return '<span class="w" style="--dx:' + d[0] + 'px;--dy:' + d[1] + 'px;--rz:' + d[2] + 'deg;' +
        (rm ? '' : 'animation:i1fly .72s cubic-bezier(.16,1,.3,1) ' + (60 + i * 85) + 'ms both') + '">' + w + '</span>';
    }).join('');
    box.innerHTML = '<div class="iwrap"><div class="ititle">' + words + '</div>' +
      '<div class="iline"' + (rm ? '' : ' style="animation:i1line .55s cubic-bezier(.22,1,.36,1) 620ms both"') + '></div>' +
      '<div class="iname"' + (rm ? '' : ' style="animation:i1mask .5s cubic-bezier(.22,1,.36,1) 780ms both"') + '>' + NAME + '</div>' +
      '</div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('on'); });

    var outAt = rm ? 1150 : 1980;
    setTimeout(function () { box.classList.add('out'); }, outAt);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      running = false;
    }, outAt + 400);
  }

  function maybePlay() {
    if (running) return;
    var p = routePath();
    if (!ELIGIBLE[p]) return;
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
            if (res && !res.error) {
              pending = true;
              pendingAt = Date.now();
              setTimeout(maybePlay, 120);
            }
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
            if (ev === 'SIGNED_IN' && Date.now() - bootAt > 1500 && !running && !pending) { pending = true; pendingAt = Date.now(); setTimeout(maybePlay, 120); }
          });
        }
      } catch (e) { }
    }
    addEventListener('hashchange', function () { setTimeout(maybePlay, 40); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
