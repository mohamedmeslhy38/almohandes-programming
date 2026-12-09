/* mathui.js — طبقة تركيب الواجهة لمنصة الرياضة (بدون لمس app.js)
   تضيف: بلوك الهوية في الهيرو، وتعليم شبكة الصفوف وعناوين الأقسام. */
(function () {
  if (window.__mh) return; window.__mh = 1;

  function homeKey() {
    var h = (location.hash || '#/');
    return h === '' || h === '#' || h === '#/' || h === '#/home';
  }

  function enh() {
    try {
      var app = document.querySelector('#app') || document.querySelector('main');
      if (!app || !homeKey()) return;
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
    } catch (e) {}
  }

  var _route = window.route;
  if (typeof _route === 'function') {
    window.route = function () {
      var r = _route.apply(this, arguments);
      setTimeout(enh, 0); setTimeout(enh, 120);
      return r;
    };
  }
  addEventListener('hashchange', function () { setTimeout(enh, 60); setTimeout(enh, 400); });
  setTimeout(enh, 300); setTimeout(enh, 1000);
})();
