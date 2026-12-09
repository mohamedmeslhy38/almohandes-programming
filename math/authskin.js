/* authskin.js — تخطيط خاص لصفحات الدخول والتسجيل في منصة الرياضة
   يقسّم الصفحة إلى لوحة هوية + لوحة نموذج، بدل الفورم الأوسط القديم. */
(function () {
  if (window.__authx) return; window.__authx = 1;
  var ROUTES = { '/login': 1, '/register': 1, '/reset': 1, '/forgot': 1, '/pass': 1 };

  function routeKey() {
    var p = (location.hash || '#/').replace(/^#/, '');
    return '/' + (p.split('/').filter(Boolean)[0] || '');
  }

  function build(form, key) {
    var isReg = key === '/register';
    var wrap = document.createElement('div');
    wrap.className = 'authx' + (isReg ? ' reg' : '');

    var brand = document.createElement('aside');
    brand.className = 'authx-brand';
    brand.innerHTML =
      '<div class="authx-logo"><img class="authx-mark" src="logo-m1.svg" alt="" width="46" height="46">' +
      '<span class="authx-name"><b>المهندس في الرياضة</b><small>منصة الرياضيات</small></span></div>' +
      '<h2 class="authx-h">' + (isReg ? 'ابدأ من صفك' : 'أهلاً بيك تاني') + '</h2>' +
      '<p class="authx-p">' + (isReg
        ? 'سجّل بياناتك، اختار صفك الدراسي، والمدرّس يفعّل حسابك بعد المراجعة.'
        : 'ادخل ببيانات حسابك وكمّل من حيث ما وقفت.') + '</p>' +
      '<ul class="authx-list">' + (isReg
        ? '<li>ستة صفوف: إعدادي وثانوي</li><li>مراجعة المدرّس قبل التفعيل</li><li>امتحانات وملفات صفك</li>'
        : '<li>امتحانات صفك بمواعيدها</li><li>نتيجتك بعد كل تسليم</li><li>شرح لكل سؤال</li>') + '</ul>' +
      '<div class="authx-phone" dir="ltr">01068664775</div>';

    var side = document.createElement('div');
    side.className = 'authx-form';

    form.parentNode.insertBefore(wrap, form);
    wrap.appendChild(brand);
    wrap.appendChild(side);

    if (isReg) {
      var steps = document.createElement('div');
      steps.className = 'authx-steps';
      steps.innerHTML = '<span class="on">بياناتك</span><span>صفك</span><span>الحساب</span>';
      side.appendChild(steps);
    }
    side.appendChild(form);
    form.classList.add('authx-f');
  }

  function apply() {
    var key = routeKey();
    if (!ROUTES[key]) return;
    var form = document.querySelector('main form.box');
    if (!form || form.classList.contains('authx-f')) return;
    build(form, key);
  }

  addEventListener('hashchange', function () { setTimeout(apply, 80); });
  setTimeout(apply, 250);
  setTimeout(apply, 900);
})();
