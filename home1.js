/* home1 — after a successful login the site opens on the home page.
   Replaces only the redirect at the end of login(); the rest of the flow
   (validation, messages, profile load) is the same. Deep links are untouched. */
(function () {
  try {
    if (typeof sb === 'undefined' || typeof loadMe !== 'function' || typeof route !== 'function' || typeof mail !== 'function') return;
  } catch (e) { return; }
  window.login = async function (f) {
    var d = Object.fromEntries(new FormData(f));
    var r = await sb.auth.signInWithPassword({ email: mail(d.u.trim()), password: d.p });
    if (r && r.error) {
      var e1 = document.querySelector('#e');
      if (e1) e1.innerHTML = '<div class="msg">بيانات غير صحيحة</div>';
      return false;
    }
    await loadMe();
    if (!me) {
      await sb.auth.signOut();
      var e2 = document.querySelector('#e');
      if (e2) e2.innerHTML = '<div class="msg">هذا الحساب غير مسجّل في هذه المنصة</div>';
      return false;
    }
    location.hash = '#/';
    route();
    return false;
  };
})();
