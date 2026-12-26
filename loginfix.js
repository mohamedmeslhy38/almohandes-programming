/* loginfix.js — إصلاح تسجيل دخول الطلاب.
   المشكلة: أي خطأ في الدخول كان بيظهر «بيانات غير صحيحة» حتى لو السبب
   شبكة/حساب غير مفعّل/حساب قديم على نطاق بريد مختلف، واسم المستخدم
   كان بيتبعت زي ما هو (مسافات/أرقام عربية/إيميل كامل).
   الإصلاح:
   1. تطبيع اسم المستخدم: مسافات، أرقام عربية (٠١٢٣) لفارسية/إنجليزية،
      شيل أي @domain الطالب كتبه، حروف صغيرة.
   2. محاولات بديلة آمنة عند فشل الدخول: كلمة المرور من غير مسافات
      طرفية (شائعة من الموبايل)، ونطاق البريد القديم/البديل لنفس
      المشروع (@almohandes.app <-> @prog.almohandes.app) للحسابات
      المسجلة قبل تغيير النطاق.
   3. رسائل خطأ دقيقة: بيانات غلط فعلاً، حساب غير مفعّل، حد محاولات،
      أو مشكلة اتصال — بدل رسالة واحدة مضللة.
   يُحمَّل بعد home1.js فيستبدل window.login بنفس التدفق (loadMe/route). */
(function () {
  'use strict';
  if (window.__loginfix) return;
  window.__loginfix = 1;
  try {
    if (typeof sb === 'undefined' || typeof loadMe !== 'function' || typeof route !== 'function') return;
  } catch (e) { return; }

  function normUser(u) {
    u = String(u || '').trim();
    /* أرقام عربية مشرقية ومغربية -> إنجليزية */
    u = u.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); })
         .replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
    u = u.replace(/\s+/g, '');
    var at = u.indexOf('@');
    if (at > 0) u = u.slice(0, at); /* الطالب كتب الإيميل كامل */
    return u.toLowerCase();
  }
  window.__normUser = normUser;

  function emailsFor(u) {
    var admin = (typeof ADMIN_USER !== 'undefined' && u === ADMIN_USER);
    if (admin) return [u + '@almohandes.app'];
    /* النطاق الحالي أولاً حسب mail() ثم البديل القديم */
    var primary = null;
    try { if (typeof mail === 'function') primary = mail(u); } catch (e) {}
    var list = [];
    [primary, u + '@prog.almohandes.app', u + '@almohandes.app'].forEach(function (e) {
      if (e && list.indexOf(e) < 0) list.push(e);
    });
    return list;
  }

  function showMsg(html) {
    var e = document.querySelector('#e');
    if (e) e.innerHTML = '<div class="msg">' + html + '</div>';
  }

  function errKind(error) {
    var m = String((error && (error.code || error.message)) || '').toLowerCase();
    if (/email_not_confirmed|not confirmed|confirm/.test(m)) return 'unconfirmed';
    if (/rate|too many|over_request|429/.test(m)) return 'rate';
    if (/fetch|network|load failed|timeout|abort/.test(m)) return 'network';
    if (/invalid_credentials|invalid login|invalid_grant/.test(m)) return 'invalid';
    return 'other';
  }

  window.login = async function (f) {
    var d = Object.fromEntries(new FormData(f));
    var u = normUser(d.u);
    if (!u) { showMsg('اكتب اسم المستخدم الأول'); return false; }
    var passwords = [d.p];
    if (typeof d.p === 'string' && d.p.trim() !== d.p) passwords.push(d.p.trim());
    var lastError = null, sawInvalid = false;
    outer:
    for (var pi = 0; pi < passwords.length; pi++) {
      var emails = emailsFor(u);
      for (var ei = 0; ei < emails.length; ei++) {
        var r;
        try {
          r = await sb.auth.signInWithPassword({ email: emails[ei], password: passwords[pi] });
        } catch (e) { r = { error: e }; }
        if (!r || !r.error) { lastError = null; break outer; }
        lastError = r.error;
        var kind = errKind(r.error);
        if (kind === 'invalid') { sawInvalid = true; continue; }
        /* خطأ غير متعلق بالبيانات: مفيش فايدة من محاولات تانية */
        break outer;
      }
    }
    if (lastError) {
      var k = errKind(lastError);
      if (k === 'unconfirmed') showMsg('حسابك لسه مش مفعّل. كلّم المهندس محمد على <span dir="ltr">01068664775</span> عشان يفعّله.');
      else if (k === 'rate') showMsg('محاولات دخول كتير. استنى دقيقة وجرّب تاني.');
      else if (k === 'network') showMsg('مش قادر أوصل للمنصة دلوقتي. اتأكد من النت وجرّب تاني.');
      else if (sawInvalid) showMsg('اسم المستخدم أو كلمة المرور غير صحيحة. اتأكد إنك كاتب اسم المستخدم (مش الاسم الكامل) وإن لغة الكيبورد إنجليزي.');
      else showMsg('تعذر تسجيل الدخول دلوقتي. جرّب تاني بعد شوية، ولو فضلت المشكلة كلّم المهندس محمد.');
      return false;
    }
    await loadMe();
    if (!me) {
      await sb.auth.signOut();
      showMsg('هذا الحساب غير مسجّل في هذه المنصة');
      return false;
    }
    location.hash = '#/';
    route();
    return false;
  };
})();
