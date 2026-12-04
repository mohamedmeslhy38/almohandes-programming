/* bot menus editor (admin) at #/ctlbot: button labels and help text. Prompt, welcome, limit and on/off live at #/tgsetup. */
(function(){
  if(window.__botctl)return;window.__botctl=1;
  var st=document.createElement('style');
  st.textContent='.botx{max-width:620px;margin:0 auto;color:#0d1020}.botx h2{color:#fff}.botx>a{color:#fff;font-weight:700;text-decoration:none}.botx .c{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:14px;margin:12px 0}.botx h3{margin:0 0 8px}.botx label{display:block;font-weight:700;margin:10px 0 4px;font-size:.92rem;color:#0d1020}.botx input,.botx textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cfd4e6;border-radius:12px;font:inherit;color:#0d1020;background:#fff}.botx .bt{background:#2a7de1;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;text-decoration:none;display:inline-block}.botx .bt.g{background:#6b7280}.botx .ms{font-weight:700;min-height:22px;margin-top:8px}.botx small{color:#5b6179}';
  document.head.appendChild(st);
  var MAIN=[['ask','اسأل سؤال'],['status','حالتي'],['topics','المواضيع'],['help','مساعدة']];
  var INL=[['more','📖 اشرح أكتر'],['ex','💡 مثال'],['sim','✏️ تمرين مشابه'],['quiz','🎯 اختبرني']];
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function say(t,ok){var m=document.getElementById('bxMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}}
  window.bxSave=async function(){
    var m={};MAIN.concat(INL).forEach(function(p){var v=document.getElementById('bx_'+p[0]).value.trim();if(v&&v!==p[1])m[p[0]]=v;});
    var h=document.getElementById('bx_helptext').value.trim();if(h)m.helptext=h;
    var r=await sb.rpc('p_tg_menu_save',{m:m});if(r.error){say('مقدرتش أحفظ: '+r.error.message,0);return;}
    say('اتحفظ ✅ الأزرار الجديدة بتظهر للطالب مع أول رد من البوت.',1);
  };
  window.bxReset=async function(){if(!confirm('ترجّع أسماء الأزرار ونص المساعدة للأصل؟'))return;var r=await sb.rpc('p_tg_menu_save',{m:{}});if(r.error){say('مقدرتش: '+r.error.message,0);return;}location.reload();};
  R['/ctlbot']=async function(){
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok)return '<div class="botx"><div class="c"><h3>🔒 للمهندس فقط</h3><a class="bt" href="#/login">تسجيل الدخول</a></div></div>';
    var g=await sb.rpc('p_tg_menu_get');var M=(g&&g.data)||{};
    function row(p){return '<label>'+esc(p[1])+' <small>(الاسم الأصلي)</small></label><input id="bx_'+p[0]+'" maxlength="24" value="'+esc(M[p[0]]||p[1])+'">';}
    return '<div class="botx"><h2>🤖 أزرار وقوائم البوت</h2><a href="#/ctl">‹ لوحة التحكم</a>'
      +'<div class="c"><h3>الأزرار اللي تحت خانة الكتابة</h3>'+MAIN.map(row).join('')+'</div>'
      +'<div class="c"><h3>الأزرار اللي تحت كل إجابة</h3>'+INL.map(row).join('')+'</div>'
      +'<div class="c"><h3>رسالة «مساعدة»</h3><textarea id="bx_helptext" rows="6" placeholder="سيبها فاضية عشان تفضل الرسالة الأصلية">'+esc(M.helptext||'')+'</textarea></div>'
      +'<div class="c"><button class="bt" onclick="bxSave()">💾 حفظ</button> <button class="bt g" onclick="bxReset()">↩️ الأصل</button><div class="ms" id="bxMs"></div></div>'
      +'<div class="c"><h3>إعدادات تانية للبوت</h3><small>التشغيل والإيقاف، الحد اليومي، الشخصية، رسالة الترحيب، ورسالة لكل الطلاب:</small><div style="margin-top:8px"><a class="bt" href="#/tgsetup">إعدادات البوت</a> <a class="bt g" href="#/ctl">رسالة لكل الطلاب</a></div></div></div>';
  };
})();
