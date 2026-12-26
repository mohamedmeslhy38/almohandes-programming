/* fix1.js — small route/text fixes.
   NOTE: the old R['/ctl'] override that redirected #/ctl -> #/admin was
   REMOVED: it silently replaced the real control-hub route defined in
   ctl.js, so the ctl PWA / tiles were unreachable. #/ctl now renders the
   actual لوحة التحكم from ctl.js. */
(function () {
  try {
    if (typeof R === 'undefined') return;
    R['/bank'] = async function () {
      setTimeout(function () { location.replace('#/admin/qb'); }, 0);
      return '<div class="card"><p class="mut">بنفتحلك مراجعة بنك الأسئلة...</p></div>';
    };
    var EXO = R['/exams'];
    if (typeof EXO === 'function' && !EXO.__fix1) {
      var wrapped = async function () {
        var h = await EXO.apply(this, arguments);
        try {
          return String(h).replace(
            'لا يوجد اختبار بعد. اضغط «اختبار جديد» للبدء.',
            'مفيش اختبار على الموقع نفسه لسه. امتحان النهاردة وامتحان الأسبوع بيتفتحوا من البوت، وتتابعهم من لوحة التحكم.'
          );
        } catch (e) { return h; }
      };
      wrapped.__fix1 = 1;
      R['/exams'] = wrapped;
    }
  } catch (e) {}
})();
(function () {
  try {
    var st = document.createElement('style');
    st.textContent = '.adm label{display:block;line-height:1.5;margin-bottom:6px;font-size:.85rem}';
    document.head.appendChild(st);
  } catch (e) {}
})();
