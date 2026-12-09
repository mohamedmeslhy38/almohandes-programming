/* site content editor (admin) at #/ctlsite */
(function(){
  if(window.__sitectl)return;window.__sitectl=1;
  var st=document.createElement('style');
  st.textContent='.sitex{max-width:620px;margin:0 auto;color:#0d1020}.sitex .c{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:14px;margin:12px 0}.sitex h3{margin:0 0 8px}.sitex label{display:block;font-weight:700;margin:10px 0 4px;font-size:.92rem}.sitex input[type=text],.sitex textarea{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cfd4e6;border-radius:12px;font:inherit;color:#0d1020;background:#fff}.sitex .bt{background:#2a7de1;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700}.sitex .bt.g{background:#6b7280}.sitex .cl{display:flex;align-items:center;gap:10px;margin:8px 0}.sitex .cl input{width:54px;height:40px;border:0;padding:0;background:none}.sitex .ms{font-weight:700;min-height:22px;margin-top:8px}.sitex small{color:#5b6179}.sitex label{color:#0d1020}.sitex>a{color:#fff;font-weight:700}.sitex>h2{color:#fff}.sitex .c small{color:#5b6179}';
  document.head.appendChild(st);
  var HOME=['✦ منصة تعليم الرياضيات · مجانية بالكامل','تعلّم','الرياضيات','واختبر مستواك','اختبارات وملفات مخصصة لصفك الدراسي. سجّل، اختر صفك، وابدأ فوراً. التصحيح سريع والنتيجة واضحة.','ابدأ الآن مجاناً','اختر صفك','كل صف له اختباراته وملفاته الخاصة','كيف تبدأ؟','ثلاث خطوات بسيطة','أنشئ حسابك','اسم، صفك الدراسي، وكلمة مرور.','ادخل الاختبار','اختبار بوقت محدد، يفتح ويُغلق في موعده.','اعرف نتيجتك','تصحيح فوري مع ملاحظات على إجاباتك.','محرر أكواد JavaScript','بوت التليجرام الذكي'];
  var D={gold:'#7c6bff',gold2:'#22d3ee',p:'#5b8cff',acc:'#8B5CF6',bg:'#0a0e1f'};
  var NM={gold:'اللون الأساسي',gold2:'اللون الثاني (تدرّج)',p:'لون الأزرار الزرقا',acc:'لون التمييز',bg:'لون الخلفية'};
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  var CF;
  window.sxMsg=function(t,ok){var m=document.getElementById('sxMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}};
  window.sxSave=async function(){
    var th={};Object.keys(D).forEach(function(k){var v=document.getElementById('sxc_'+k).value;if(v&&v.toLowerCase()!==D[k].toLowerCase())th[k]=v;});
    var tx={};document.querySelectorAll('.sxt').forEach(function(e){var o=e.getAttribute('data-o'),v=e.value.trim();if(v&&v!==o)tx[o]=v;});
    document.querySelectorAll('.sxx').forEach(function(e){var f=e.querySelector('.f').value.trim(),t=e.querySelector('.t').value.trim();if(f&&t&&f!==t)tx[f]=t;});
    var lg=document.getElementById('sxLogo').value.trim();if(lg&&!/^https:\/\//.test(lg)){sxMsg('رابط الشعار لازم يبدأ بـ https://',0);return;}
    var c={theme:th,texts:tx,logo:lg?{url:lg}:{}};
    var res=await Promise.all([sb.rpc('p_site_set',{kk:'theme',vv:c.theme}),sb.rpc('p_site_set',{kk:'texts',vv:c.texts}),sb.rpc('p_site_set',{kk:'logo',vv:c.logo})]);
    var er=res.filter(function(r){return r.error})[0];if(er){sxMsg('مقدرتش أحفظ: '+er.error.message,0);return;}
    window.__siteApply(c);sxMsg('اتحفظ واتطبّق على الموقع ✅',1);setTimeout(function(){location.reload();},1300);
  };
  window.sxReset=async function(){if(!confirm('ترجّع الموقع لشكله الأصلي (الألوان والنصوص والشعار)؟'))return;
    var c={theme:{},texts:{},logo:{}};await Promise.all([sb.rpc('p_site_set',{kk:'theme',vv:{}}),sb.rpc('p_site_set',{kk:'texts',vv:{}}),sb.rpc('p_site_set',{kk:'logo',vv:{}})]);location.reload();};
  window.sxAdd=function(){var d=document.createElement('div');d.className='sxx';d.innerHTML='<label>بدّل النص ده (اكتبه زي ما هو في الموقع)</label><input type="text" class="f"><label>بالنص ده</label><input type="text" class="t">';document.getElementById('sxCustom').appendChild(d);};
  R['/ctlsite']=async function(){
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok)return '<div class="sitex"><div class="c"><h3>🔒 للمهندس فقط</h3><a class="bt" href="#/login" style="display:inline-block;text-decoration:none">تسجيل الدخول</a></div></div>';
    CF=window.__siteCfg();var th=CF.theme||{},tx=CF.texts||{};
    var known={};HOME.forEach(function(h){known[h]=1;});
    var custom=Object.keys(tx).filter(function(k){return !known[k];});
    return '<div class="sitex"><h2>🎨 شكل ومحتوى الموقع</h2><a href="#/ctl" style="text-decoration:none">‹ لوحة التحكم</a>'
     +'<div class="c"><h3>الألوان</h3>'+Object.keys(D).map(function(k){return '<div class="cl"><input type="color" id="sxc_'+k+'" value="'+(th[k]||D[k])+'"><span>'+NM[k]+'</span></div>';}).join('')+'<small>الألوان بتتغيّر على الموقع كله للطلاب.</small></div>'
     +'<div class="c"><h3>الشعار</h3><label>رابط صورة الشعار (https)</label><input type="text" id="sxLogo" dir="ltr" placeholder="https://..." value="'+esc((CF.logo||{}).url||'')+'"><small>سيبه فاضي عشان يفضل الشعار الحالي.</small></div>'
     +'<div class="c"><h3>نصوص الصفحة الرئيسية</h3><small>غيّر أي نص وسيب اللي مش عايز تغيّره زي ما هو.</small>'+HOME.map(function(h){return '<label>'+esc(h.length>50?h.slice(0,50)+'…':h)+'</label><textarea class="sxt" rows="'+(h.length>60?3:1)+'" data-o="'+esc(h)+'">'+esc(tx[h]||h)+'</textarea>';}).join('')+'</div>'
     +'<div class="c"><h3>نصوص تانية</h3><div id="sxCustom">'+custom.map(function(k){return '<div class="sxx"><label>بدّل النص ده</label><input type="text" class="f" value="'+esc(k)+'"><label>بالنص ده</label><input type="text" class="t" value="'+esc(tx[k])+'"></div>';}).join('')+'</div><button class="bt g" onclick="sxAdd()" style="margin-top:10px">+ أضف نص تاني</button></div>'
     +'<div class="c"><button class="bt" onclick="sxSave()">💾 حفظ وتطبيق</button> <button class="bt g" onclick="sxReset()">↩️ رجّع الشكل الأصلي</button><div class="ms" id="sxMs"></div></div></div>';
  };
})();
