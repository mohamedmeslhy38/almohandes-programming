/* mathui.js — طبقة تركيب الواجهة لمنصة الرياضة (بدون لمس app.js)
   الرئيسية: بلوك هوية + لوحة الطالب بعد الدخول.
   بقية الشاشات: علامات رياضية على كروت الاختبارات + تجهيز رؤوس الصفحات. */
(function () {
  if (window.__mh) return; window.__mh = 1;

  function homeKey() {
    var h = (location.hash || '#/');
    return h === '' || h === '#' || h === '#/' || h === '#/home';
  }

  function home(app) {
    var hero = app.querySelector('.hero');
    if (!hero) return;
    var first = hero.firstElementChild;
    if (first && !hero.querySelector('.mh-brand')) {
      var b = document.createElement('div');
      b.className = 'mh-brand';
      b.innerHTML = '<img src="logo-m1.svg" alt="" width="42" height="42">' +
        '<span class="t"><b>المهندس في الرياضة</b><small>ENG. MOHAMED MESELHY</small></span>';
      first.insertBefore(b, first.firstChild);
    }
    var secs = app.querySelectorAll('h2.sec');
    for (var i = 0; i < secs.length; i++) secs[i].classList.add('mh-sec');
    var grids = app.querySelectorAll('.grid');
    for (var j = 0; j < grids.length; j++) {
      if (grids[j].querySelector('a.gcard, button.gcard')) grids[j].classList.add('mh-grades');
    }
  }

  var GLYPH = ['∑', '∫', 'π', '√', '≠', '∞'];

  function decorate() {
    var app = document.querySelector('#app') || document.querySelector('main');
    if (!app) return;
    var covs = app.querySelectorAll('a.ex .cover');
    for (var i = 0; i < covs.length; i++) {
      if (covs[i].getAttribute('data-mh')) continue;
      covs[i].setAttribute('data-mh', '1');
      covs[i].textContent = GLYPH[i % GLYPH.length];
    }
    var heads = app.querySelectorAll('.phead');
    for (var j = 0; j < heads.length; j++) heads[j].classList.add('mh-phead');
    dash(app);
  }

  function dash(app) {
    if (app.querySelector('.mh-dash')) return;
    if (typeof sb === 'undefined' || !sb.auth) return;
    sb.auth.getSession().then(function (res) {
      var s = res && res.data && res.data.session;
      if (!s) return;
      sb.from('p_profiles').select('full_name,username,grade,role').eq('id', s.user.id).maybeSingle().then(function (pr) {
        var me = pr && pr.data;
        if (!me || app.querySelector('.mh-dash')) return;
        var hero = app.querySelector('.hero');
        if (!hero) return;
        hero.style.display = 'none';
        document.documentElement.classList.add('mh-hasdash');
        var g = (window.GR && me.grade) ? (window.GR[me.grade] || '') : '';
        var d = document.createElement('div');
        d.className = 'mh-dash';
        d.innerHTML = '<div class="hi">أهلاً ' + (me.full_name || me.username || '') + ' 👋</div>' +
          (g ? '<div class="gr">صفّك: ' + g + '</div>' : '') +
          '<div class="acts">' +
          '<a href="#/exams"><span class="ic">📝</span> اختباراتي</a>' +
          '<a href="#/files"><span class="ic">📁</span> ملفاتي</a>' +
          '<a href="#/me"><span class="ic">📊</span> نتائجي</a>' +
          '<a href="#/ai"><span class="ic">🤖</span> المساعد</a>' +
          '</div>';
        app.insertBefore(d, app.firstChild);
        Array.prototype.forEach.call(app.children, function (el) {
          if (el === d) return;
          if (el.matches('.hero,.steps,.teacher,.mh-grades,h2.sec,p.sub')) el.style.display = 'none';
        });
      });
    }).catch(function () {});
  }

  var STUDENT = ['/', '/exams', '/files', '/exam', '/me', '/ai'];

  function routeKey() {
    var p = (location.hash || '#/').replace(/^#/, '');
    return '/' + (p.split('/').filter(Boolean)[0] || '');
  }

  function killLight() {
    try {
      var k = routeKey();
      if (STUDENT.indexOf(k) > -1 && document.body.classList.contains('onlight')) {
        document.body.classList.remove('onlight');
      }
    } catch (e) {}
  }

  function enh() {
    var app = document.querySelector('#app') || document.querySelector('main');
    if (!app) return;
    try { killLight(); } catch (e) {}
    try { if (homeKey()) home(app); } catch (e) {}
    try { decorate(); } catch (e) {}
  }

  var _route = window.route;
  if (typeof _route === 'function') {
    window.route = function () {
      var r = _route.apply(this, arguments);
      setTimeout(enh, 0); setTimeout(enh, 150);
      return r;
    };
  }
  addEventListener('hashchange', function () { setTimeout(enh, 60); setTimeout(enh, 420); });
  setTimeout(enh, 300); setTimeout(enh, 1100);
  try {
    var _add = DOMTokenList.prototype.add;
    DOMTokenList.prototype.add = function () {
      try {
        if (this === document.body.classList) {
          for (var i = 0; i < arguments.length; i++) {
            if (arguments[i] === 'onlight' && STUDENT.indexOf(routeKey()) > -1) return;
          }
        }
      } catch (e) {}
      return _add.apply(this, arguments);
    };
  } catch (e) {}
})();
