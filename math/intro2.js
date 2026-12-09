/* intro2 — login intro, variants E (impact) and F (cinematic zoom-through).
   Same contract as intro1: plays once per login by hooking the real sign-in call,
   never replays on reload, page hidden behind the overlay and restored after,
   whole words only so Arabic joining stays intact, static frame for reduced motion.
   Set VARIANT to 'e' or 'f' to pick. .sitex keeps site.js text replacement away. */
(function () {
  var VARIANT = 'e';
  var WORDS = ['المهندس', 'في', 'الرياضة'];
  var NAME = 'Eng.Mohamed Meselhy';
  var DUR = VARIANT === 'f' ? 1800 : 1600;
  var ELIGIBLE = { '/': 1, '/exams': 1, '/admin': 1 };
  var pending = false, pendingAt = 0, running = false;
  var SY = ['</>', '01', 'fn', 'int', 'for', 'while', '[]', '()', 'def', 'if', '{}', '=>', '++'];

  function css() {
    if (document.getElementById('intro2css')) return;
    var s = document.createElement('style');
    s.id = 'intro2css';
    s.textContent = [
      '#intro2{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:9999;max-width:none;margin:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box;',
      'pointer-events:none;overflow:hidden;background:radial-gradient(760px 480px at 50% 46%,rgba(124,107,255,.22),transparent 70%),',
      'radial-gradient(640px 420px at 52% 62%,rgba(34,211,238,.13),transparent 72%),#080a16;background-color:#080a16;',
      'transform-origin:50% 50%;will-change:transform,opacity,filter}',
      '#intro2 .i2rain{position:absolute;inset:-40% -20%;opacity:0;font:600 13px/1.7 monospace;color:#a9b6ff;white-space:pre-wrap;letter-spacing:1px}',
      '#intro2 .i2flash{position:absolute;left:50%;top:50%;width:170%;height:200%;transform:translate(-50%,-50%);opacity:0;',
      'background:radial-gradient(closest-side,rgba(255,255,255,1) 0%,rgba(255,255,255,.92) 38%,rgba(196,180,255,.35) 62%,rgba(139,92,246,0) 78%);filter:blur(3px)}',
      '#intro2 .i2ring{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;opacity:0;',
      'border:2px solid rgba(139,230,247,.9);box-shadow:0 0 40px 8px rgba(124,107,255,.5),inset 0 0 30px rgba(34,211,238,.35)}',
      '#intro2 .i2tunnel{position:absolute;inset:0;perspective:720px;perspective-origin:50% 50%;overflow:hidden;transform-style:preserve-3d}',
      '#intro2 .i2tile{position:absolute;left:50%;top:50%;font:700 16px/1 monospace;color:#8be6f7;opacity:0;white-space:nowrap}',
      '#intro2 .i2core{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;padding:0 clamp(12px,4vw,30px)}',
      '#intro2 .i2title{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:.18em;width:100%;',
      "font-family:'IBM Plex Sans Arabic',Cairo,Tahoma,sans-serif;font-weight:800;line-height:1.22;font-size:clamp(20px,min(7vw,8.4vh),46px)}",
      '#intro2 .i2w{display:inline-block;background:linear-gradient(100deg,#fff 0%,#d6d0ff 42%,#8be6f7 100%);',
      '-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;opacity:0}',
      '#intro2 .i2linewrap{position:relative;height:16px;margin-top:12px}',
      '#intro2 .i2line{height:2px;width:min(260px,64%);margin:0 auto;border-radius:3px;transform:scaleX(0);transform-origin:50% 50%;',
      'background:linear-gradient(90deg,rgba(124,107,255,0),#7c6bff 30%,#22d3ee 70%,rgba(34,211,238,0));box-shadow:0 0 18px 4px rgba(124,107,255,.55)}',
      '#intro2 .i2streak{position:absolute;left:0;top:5px;width:60px;height:6px;border-radius:99px;opacity:0;',
      'background:linear-gradient(90deg,rgba(255,255,255,0),#fff,rgba(139,230,247,0));filter:blur(1px)}',
      '#intro2 .i2name{margin-top:10px;font-family:IBM Plex Sans Arabic,Cairo,Tahoma,sans-serif;font-weight:700;',
      'font-size:clamp(12px,min(3.6vw,4.4vh),19px);color:#8be6f7;direction:ltr;letter-spacing:.045em;opacity:0}',
      '#intro2 .i2cur{display:inline-block;width:2px;height:1em;background:#8be6f7;vertical-align:-2px;margin-left:2px}',
      'html.i1hide>main,html.i1hide>.nav,html.i1hide>footer,html.i1hide>#bg,html.i1hide>#tabbar{visibility:hidden!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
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

  var ease = function (x) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3); };
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }

  function fill(el, n) { var s = ''; for (var i = 0; i < n; i++) s += SY[i % SY.length] + ' '; el.textContent = s; }

  var R = {};

  R.e = function (t, el) {
    var rainA = 1 - seg(t, 330, 470);
    el.r1.style.opacity = (0.13 * rainA).toFixed(3);
    el.r2.style.opacity = (0.08 * rainA).toFixed(3);
    el.r1.style.transform = 'translate3d(0,' + (-t * 0.55) + 'px,0)';
    el.r2.style.transform = 'translate3d(' + (Math.sin(t / 90) * 14).toFixed(1) + 'px,' + (-t * 0.32) + 'px,0)';
    el.r1.style.filter = 'blur(' + (0.4 + 1.6 * seg(t, 0, 330)).toFixed(2) + 'px)';

    var fp = t < 330 ? 0 : (t < 400 ? seg(t, 330, 400) : 1 - seg(t, 400, 600));
    el.flash.style.opacity = (0.98 * Math.max(0, fp)).toFixed(3);
    el.flash.style.transform = 'translate(-50%,-50%) scale(' + (0.5 + 0.9 * Math.max(0, fp)).toFixed(3) + ')';

    var amp = t > 360 ? 11 * Math.exp(-(t - 360) / 230) : 0;
    el.box.style.transform = 'translate3d(' + (amp * Math.sin((t - 360) / 26)).toFixed(2) + 'px,' +
      (amp * Math.cos((t - 360) / 31)).toFixed(2) + 'px,0) scale(' + (1 + 0.13 * seg(t, 1230, 1600)).toFixed(3) + ')';
    el.box.style.opacity = (1 - seg(t, 1330, 1600)).toFixed(3);

    var rp = seg(t, 390, 900);
    el.ring.style.opacity = (0.85 * (1 - rp)).toFixed(3);
    el.ring.style.transform = 'scale(' + (0.3 + 2.5 * rp).toFixed(3) + ')';

    var split = t > 500 && t < 625 ? (1 - seg(t, 500, 625)) : 0;
    for (var i = 0; i < 3; i++) {
      var w = el.w[i], s0 = 420 + i * 95, p = ease(seg(t, s0, s0 + 190));
      w.style.opacity = p.toFixed(3);
      w.style.transform = 'scale(' + (1.4 - 0.4 * p).toFixed(3) + ')';
      w.style.filter = 'blur(' + ((1 - p) * 13).toFixed(2) + 'px) brightness(' + (1 + 0.7 * (1 - p)).toFixed(2) + ')';
      w.style.textShadow = split > 0
        ? (-4 * split).toFixed(1) + 'px 0 rgba(255,40,90,' + (0.85 * split).toFixed(2) + '), ' +
          (4 * split).toFixed(1) + 'px 0 rgba(40,220,255,' + (0.85 * split).toFixed(2) + ')'
        : 'none';
    }
    el.line.style.transform = 'scaleX(' + ease(seg(t, 780, 960)).toFixed(3) + ')';
    var sp = seg(t, 800, 1010);
    el.streak.style.opacity = (sp > 0 && sp < 1 ? 0.95 * (1 - Math.abs(sp - 0.5) * 1.6) : 0).toFixed(3);
    el.streak.style.transform = 'translateX(' + (-40 + 380 * sp).toFixed(1) + '%)';

    var np = ease(seg(t, 980, 1180));
    el.name.textContent = NAME;
    el.name.style.opacity = np.toFixed(3);
    el.name.style.transform = 'translateY(' + (20 * (1 - np)).toFixed(1) + 'px)';
    el.name.style.textShadow = '0 0 ' + (6 + 16 * np).toFixed(1) + 'px rgba(139,230,247,' + (0.5 * np).toFixed(2) + ')';
  };

  R.f = function (t, el) {
    var travel = t * 2.35;
    for (var i = 0; i < el.tiles.length; i++) {
      var tile = el.tiles[i], z = 1400 - ((travel + i * 118) % 1500);
      var near = clamp((900 - z) / 900);
      var op = (1 - seg(t, 600, 820)) * near * (z > 40 ? 1 : 0);
      tile.style.opacity = (0.62 * op).toFixed(3);
      tile.style.transform = 'translate3d(' + (+tile.dataset.x).toFixed(1) + 'px,' + (+tile.dataset.y).toFixed(1) + 'px,' + (-z).toFixed(0) + 'px)';
      tile.style.filter = 'blur(' + (z < 300 ? 4 : (z < 600 ? 1.4 : 0.3)).toFixed(2) + 'px)';
    }
    var whip = seg(t, 1450, 1800);
    el.box.style.transform = 'perspective(720px) rotateY(' + (-19 * whip).toFixed(2) + 'deg) translate3d(' + (-45 * whip).toFixed(1) + '%,0,0) scale(' + (1 + 0.05 * whip).toFixed(3) + ')';
    el.box.style.filter = 'blur(' + (8 * whip).toFixed(2) + 'px)';
    el.box.style.opacity = (1 - whip * 0.95).toFixed(3);
    for (var j = 0; j < 3; j++) {
      var w = el.w[j], s0 = 620 + j * 80, p = ease(seg(t, s0, s0 + 300));
      w.style.opacity = p.toFixed(3);
      w.style.transform = 'scale(' + (0.22 + 0.78 * p).toFixed(3) + ') translateZ(' + (-220 * (1 - p)).toFixed(0) + 'px)';
      w.style.filter = 'blur(' + ((1 - p) * 20).toFixed(2) + 'px) brightness(' + (1 + 0.5 * (1 - p)).toFixed(2) + ')';
      w.style.textShadow = 'none';
    }
    el.line.style.transform = 'scaleX(' + ease(seg(t, 980, 1120)).toFixed(3) + ')';
    el.streak.style.opacity = 0;
    var chars = Math.max(0, Math.min(NAME.length, Math.floor((t - 1020) / 32)));
    var shown = NAME.slice(0, chars);
    var flick = (t > 1120 && t < 1260) ? (0.55 + 0.45 * Math.abs(Math.sin(t / 22))) : 1;
    el.name.innerHTML = shown + '<span class="i2cur"></span>';
    el.name.style.opacity = (chars ? flick : 0).toFixed(3);
    el.name.style.transform = 'none';
    el.name.style.textShadow = '0 0 ' + (10 + 10 * flick).toFixed(1) + 'px rgba(139,230,247,' + (0.55 * flick).toFixed(2) + ')';
  };

  function play() {
    if (running) return;
    if (!uid()) return;
    running = true;
    pending = false;
    css();
    var rm = false;
    try { rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

    var box = document.createElement('div');
    box.id = 'intro2';
    box.className = 'sitex';
    box.setAttribute('aria-hidden', 'true');

    var html = '';
    if (VARIANT === 'f') {
      html += '<div class="i2tunnel"></div>';
      for (var i = 0; i < 44; i++) {
        var ang = (i / 44) * Math.PI * 2, rad = 70 + ((i * 37) % 5) * 58;
        html += '<div class="i2tile" data-x="' + (Math.cos(ang) * rad).toFixed(1) + '" data-y="' + (Math.sin(ang) * rad).toFixed(1) + '">' +
          SY[i % SY.length] + ' ' + SY[(i * 5) % SY.length] + '</div>';
      }
    } else {
      html += '<div class="i2rain" data-r="1"></div><div class="i2rain" data-r="2"></div><div class="i2flash"></div><div class="i2ring"></div>';
    }
    html += '<div class="i2core"><div class="i2title sitex">' +
      WORDS.map(function (w) { return '<span class="i2w">' + w + '</span>'; }).join('') +
      '</div><div class="i2linewrap"><div class="i2line"></div><div class="i2streak"></div></div>' +
      '<div class="i2name"></div></div>';
    box.innerHTML = html;
    (document.documentElement || document.body).appendChild(box);
    try { document.documentElement.classList.add('i1hide'); } catch (e) { }

    var el = {
      box: box,
      w: box.querySelectorAll('.i2w'),
      line: box.querySelector('.i2line'),
      streak: box.querySelector('.i2streak'),
      name: box.querySelector('.i2name'),
      tiles: box.querySelectorAll('.i2tile'),
      r1: box.querySelector('[data-r="1"]'),
      r2: box.querySelector('[data-r="2"]'),
      flash: box.querySelector('.i2flash'),
      ring: box.querySelector('.i2ring')
    };
    if (el.r1) { fill(el.r1, 1100); fill(el.r2, 1100); }

    var done = function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      try { document.documentElement.classList.remove('i1hide'); } catch (e) { }
      running = false;
    };

    if (rm) {
      var t0r = 0, span = 520;
      function soft(now) {
        if (!t0r) t0r = now;
        var k = Math.min(1, (now - t0r) / span);
        R[VARIANT](k * DUR * 0.92, el);
        if (k < 1) requestAnimationFrame(soft);
        else setTimeout(done, 260);
      }
      requestAnimationFrame(soft);
      return;
    }

    var t0 = 0;
    function step(now) {
      if (!t0) t0 = now;
      var t = now - t0;
      if (t > DUR) t = DUR;
      R[VARIANT](t, el);
      if (t < DUR) requestAnimationFrame(step);
      else setTimeout(done, 60);
    }
    requestAnimationFrame(step);
  }

  function maybePlay() {
    if (running) return;
    if (pending && Date.now() - pendingAt > 90000) pending = false;
    if (pending) play();
  }

  function boot() {
    css();
    var bootAt = Date.now(), patched = false;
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
