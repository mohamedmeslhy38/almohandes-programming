/* bot users page (admin) at #/ctlusers. Admin check is enforced server-side by p_tg_isadm in every function. Stores no message text. */
(function(){
  if(window.__busers)return;window.__busers=1;
  var st=document.createElement('style');
  st.textContent='.bux a.back{color:#fff;font-weight:700;text-decoration:none}.bux h2{color:#fff}.bux .u{border:1px solid #dfe2ee;border-radius:14px;padding:12px;margin:10px 0;background:#fff}.bux .u.bl{background:#fff4f4;border-color:#f0c2c2}.bux .u h4{margin:0 0 2px;font-size:1.02rem}.bux .u small{color:#5b6179}.bux .chip{display:inline-block;border-radius:99px;padding:2px 10px;font-size:.78rem;font-weight:700;margin-right:6px}.bux .chip.ok{background:#dcf5e8;color:#12643f}.bux .chip.no{background:#eceef6;color:#4a5068}.bux .chip.bad{background:#fde0e0;color:#9b1c1c}.bux .kv{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin:8px 0;font-size:.86rem}.bux .kv span{color:#5b6179}.bux .act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.bux .lg{display:flex;gap:8px;padding:8px 0;border-top:1px solid #eef0f6;font-size:.88rem;align-items:flex-start}.bux .lg:first-of-type{border-top:0}.bux .lg time{margin-right:auto;color:#5b6179;font-size:.78rem;white-space:nowrap}.bux .bt.r2{background:#c0392b}.bux .bt.g2{background:#1fae6b}.bux .sw[disabled]{opacity:.45}.bux .warn{background:#fff8e1;border:1px solid #f1dc9a;border-radius:10px;padding:8px 10px;font-size:.85rem;margin-top:8px;color:#5a4a00}';
  document.head.appendChild(st);
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}
  function fmt(t){if(!t)return '—';try{return new Date(t).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});}catch(e){return '—';}}
  var K={join:'🆕 دخل البوت',link:'🔗 ربط حسابه بطالب',unlink:'✂️ فصل حسابه',blocked:'⛔ حاول يستخدم البوت وهو محظور',reject:'⚠️ محاولة ربط مرفوضة',limit:'🚦 وصل للحد اليومي',block:'🔒 اتحظر',unblock:'🔓 اتفك حظره',wipe:'🧹 اتفرّغت المساحة'};
  var U=[];
  function say(t,ok){var m=document.getElementById('buMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}}
  window.buSet=async function(i,mode){
    var u=U[i];if(!u)return;
    var inp=document.getElementById('bul_'+i);var lim=inp&&inp.value?parseInt(inp.value,10):0;
    if(lim&&(lim<1||lim>500)){say('الحد لازم يكون من ١ إلى ٥٠٠',0);return;}
    var b=u.blocked;if(mode==='block'){if(!confirm('تحظر '+(u.name||'المستخدم ده')+' من البوت؟'))return;b=true;}if(mode==='unblock')b=false;
    var r=await sb.rpc('p_tgu_set',{t:u.tg_id,b:b,l:lim||0});
    if(r.error){say('مقدرتش أحفظ: '+r.error.message,0);return;}
    say('اتحفظ ✅',1);setTimeout(function(){location.reload();},500);
  };
  window.buNotify=async function(){
    var s=document.getElementById('buNf');if(!s||s.disabled)return;
    var on=!s.classList.contains('on');
    var r=await sb.rpc('p_tgu_notify_set',{o:on});
    if(r.error){say('مقدرتش أحفظ: '+r.error.message,0);return;}
    s.classList.toggle('on',on);say(on?'اشتغل التنبيه ✅':'اتقفل التنبيه',1);
  };
  R['/ctlusers']=async function(){
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok)return '<div class="ctl bux"><div class="c"><h3>🔒 للمهندس فقط</h3><a class="bt" href="#/login">تسجيل الدخول</a></div></div>';
    var res=await Promise.all([sb.rpc('p_tgu_list'),sb.rpc('p_tgu_log'),sb.rpc('p_tgu_notify_get')]);
    U=Array.isArray(res[0].data)?res[0].data:[];var L=Array.isArray(res[1].data)?res[1].data:[];var N=res[2].data||{on:false,linked:false};
    var nb=U.filter(function(u){return u.blocked;}).length,nl=U.filter(function(u){return u.linked;}).length;
    function card(u,i){
      var st=u.blocked?'<span class="chip bad">محظور</span>':(u.linked?'<span class="chip ok">مربوط بطالب</span>':'<span class="chip no">غير مربوط</span>');
      return '<div class="u'+(u.blocked?' bl':'')+'"><h4>'+esc(u.name||'بدون اسم')+' '+st+'</h4>'
        +'<small>'+(u.username?'@'+esc(u.username)+' · ':'')+'رقم تليجرام: '+esc(u.tg_id)+'</small>'
        +'<div class="kv"><div><span>الطالب:</span> '+esc(u.student||'—')+'</div><div><span>أول دخول:</span> '+fmt(u.first_seen)+'</div><div><span>آخر نشاط:</span> '+fmt(u.last_seen)+'</div><div><span>أسئلة النهارده:</span> '+ar(u.today)+'</div><div><span>إجمالي الأسئلة:</span> '+ar(u.total)+'</div><div><span>الحد اليومي:</span> '+(u.lim?ar(u.lim):'العادي')+'</div></div>'
        +'<div class="act"><input class="in" id="bul_'+i+'" type="number" min="1" max="500" placeholder="العادي" value="'+(u.lim||'')+'"><button class="bt" onclick="buSet('+i+',\'lim\')">حفظ الحد</button>'
        +(u.blocked?'<button class="bt g2" onclick="buSet('+i+',\'unblock\')">فك الحظر</button>':'<button class="bt r2" onclick="buSet('+i+',\'block\')">حظر</button>')+'</div></div>';
    }
    function lg(x){var nm=x.name||(x.tg_id?('رقم '+x.tg_id):'المهندس');return '<div class="lg"><span>'+(K[x.kind]||esc(x.kind))+'<br><small>'+esc(nm)+(x.username?' @'+esc(x.username):'')+(x.note?' · '+esc(x.note):'')+'</small></span><time>'+fmt(x.ts)+'</time></div>';}
    return '<div class="ctl bux"><h2>👥 مستخدمو البوت</h2><a class="back" href="#/ctl">‹ لوحة التحكم</a>'
      +'<div class="c"><div class="n"><div><b>'+ar(U.length)+'</b>دخلوا البوت</div><div><b>'+ar(nl)+'</b>مربوطين</div><div><b>'+ar(nb)+'</b>محظورين</div></div></div>'
      +'<div class="c"><div class="r"><span>ابعتلي على تليجرام لما حد جديد يدخل البوت<br><small style="color:#5b6179">لسه ما اتجربش على تليجرام فعلاً</small></span><button class="sw'+(N.on?' on':'')+'" id="buNf" onclick="buNotify()"'+(N.linked?'':' disabled')+'></button></div>'
      +(N.linked?'':'<div class="warn">التنبيه محتاج حسابك أنت يكون مربوط بالبوت. افتح المنصة بحساب المهندس، اضغط «بوت التليجرام»، وابعت الكود للبوت. بعدها فعّل الزر ده.</div>')
      +'<div class="ms" id="buMs"></div></div>'
      +'<div class="c"><h3 style="margin:0 0 6px">اللي دخلوا البوت</h3><small style="color:#5b6179">بيظهر هنا اللي يبدأ البوت من وقت التحديث ده. الرسايل نفسها مش بتتخزن هنا.</small>'+(U.length?U.map(card).join(''):'<p style="color:#5b6179">لسه محدش دخل.</p>')+'</div>'
      +'<div class="c"><h3 style="margin:0 0 6px">آخر الأحداث</h3>'+(L.length?L.map(lg).join(''):'<p style="color:#5b6179">لسه مفيش أحداث.</p>')+'</div></div>';
  };
})();
