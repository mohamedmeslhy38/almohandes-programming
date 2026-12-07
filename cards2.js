/* طلاب مش مربوطين بالبوت: بيان واضح + كود ربط بضغطة واحدة يتبعت للطالب. */
(function () {
  if (window.__cards2) return; window.__cards2 = 1;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  async function fill() {
    var el = document.getElementById('nlBody');
    if (!el) return;
    try {
      var r = await sb.rpc('p_adm_nolink');
      var d = (r && r.data) || {};
      if (!d.ok) { el.textContent = 'لوحة الطلاب للمدرّس فقط.'; return; }
      var rows = d.rows || [];
      if (!rows.length) { el.textContent = 'كل الطلاب مربوطين بالبوت ✓'; return; }
      el.innerHTML = rows.map(function (x) {
        return '<div style="margin:10px 0;line-height:2"><b>' + esc(x.name) + '</b>'
          + (x.grade ? ' <span class="tag">' + esc(x.grade) + '</span>' : '')
          + ' — <span style="color:#9b1c1c;font-weight:800">مش مربوط</span> '
          + '<button class="btn ghost" type="button" data-nl="' + esc(x.id) + '">كود ربط</button>'
          + '<div class="msg" id="nlc_' + esc(x.id) + '"></div></div>';
      }).join('');
      [].slice.call(el.querySelectorAll('button[data-nl]')).forEach(function (b) {
        b.onclick = function () { mint(b.getAttribute('data-nl'), b); };
      });
    } catch (e) { el.textContent = 'مش قادر أجيب قائمة الطلاب.'; }
  }
  async function mint(id, btn) {
    btn.disabled = true;
    var box = document.getElementById('nlc_' + id);
    try {
      var r = await sb.rpc('p_adm_link_code', { p_profile: id });
      var d = (r && r.data) || {};
      if (d.ok) {
        box.innerHTML = 'ابعت للطالب: افتح البوت وابعت الكود <b style="font-size:1.1rem">' + esc(d.code) + '</b>'
          + '<br>أو ابعتله اللينك ده: <span dir="ltr" style="word-break:break-all">' + esc(d.link) + '</span>';
      } else box.textContent = 'مش قادر أطلع كود.';
    } catch (e) { box.textContent = 'مش قادر أطلع كود.'; }
    btn.disabled = false;
  }
  var O = window.adminStudents;
  if (typeof O === 'function' && !O.__nolink) {
    var W = async function (p) {
      var h = await O(p);
      if (typeof h !== 'string') return h;
      setTimeout(fill, 40);
      return h + '<div class="adm"><div class="card"><h3>طلاب مش مربوطين بالبوت</h3>'
        + '<p class="sub">الطالب اللي مش مربوط مبيوصلهوش دعوة امتحان ولا نتيجة. دوس «كود ربط» وابعتله الكود أو اللينك.</p>'
        + '<div class="line" id="nlBody">جاري التحميل…</div></div></div>';
    };
    W.__nolink = 1;
    window.adminStudents = W;
  }
})();
