/* admin AI keys page (#/ctlkeys): write-only field that stores a Gemini key in p_secrets.
   The value can never be read back by anyone: p_key_set only writes, p_key_has only reports existence.
   Admin check is enforced server-side by p_isadm inside both functions. */
(function(){
  if(window.__keys)return;window.__keys=1;
  var st=document.createElement('style');
  st.textContent='.kx{max-width:620px;margin:0 auto;color:#0d1020}.kx h2{margin:6px 0 12px;color:#fff}.kx .c{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:14px;margin:12px 0}.kx .c h3{margin:0 0 8px;font-size:1.05rem}.kx small{color:#5b6179;line-height:1.8;display:block}.kx input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cfd4e6;border-radius:12px;font-size:1rem;color:#0d1020;background:#fff;margin:8px 0;direction:ltr;text-align:left}.kx .bt{background:#2a7de1;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:1rem}.kx .bt[disabled]{opacity:.45}.kx .ms{font-weight:700;min-height:22px;margin-top:8px}.kx .chip{display:inline-block;border-radius:99px;padding:3px 12px;font-size:.82rem;font-weight:700;margin-inline-start:6px}.kx .chip.ok{background:#dcf5e8;color:#12643f}.kx .chip.no{background:#eceef6;color:#4a5068}.kx a.back{color:#e7eaf6;text-decoration:none;font-weight:700}';
  document.head.appendChild(st);
  function say(t,ok){var m=document.getElementById('kxMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}}
  function chip(v){return '<span class="chip '+(v?'ok':'no')+'">'+(v?'مضاف ✅':'مش مضاف')+'</span>';}
  async function status(){
    var out={a:false,b:false};
    try{var r=await sb.rpc('p_key_has',{k:'gemini2'});out.a=r.data===true;}catch(e){}
    try{var r2=await sb.rpc('p_key_has',{k:'gemini3'});out.b=r2.data===true;}catch(e){}
    var e1=document.getElementById('kxA');if(e1)e1.innerHTML=chip(out.a);
    var e2=document.getElementById('kxB');if(e2)e2.innerHTML=chip(out.b);
    return out;
  }
  window.kxSave=async function(){
    var i=document.getElementById('kxV');if(!i)return;
    var v=(i.value||'').trim();
    if(v.length<20){say('المفتاح قصير أو فاضي. الصق المفتاح كامل.',0);return;}
    var b=document.getElementById('kxGo');b.disabled=true;
    say('بتحفظ...',1);
    var r=await sb.rpc('p_key_set',{k:'gemini2',v:v});
    b.disabled=false;
    if(r.error){say('مقدرتش أحفظ: '+r.error.message,0);return;}
    var d=r.data||{};
    if(!d.ok){say(d.error==='not_admin'?'الحساب ده مش حساب المهندس.':(d.error==='bad_value'?'المفتاح مش مقبول.':'مقدرتش أحفظ.'),0);return;}
    i.value='';
    say('اتحفظ ✅ المفتاح شغال في الدوران التاني.',1);
    status();
  };
  window.kxReveal=function(){
    var i=document.getElementById('kxV');if(!i)return;
    i.type=i.type==='password'?'text':'password';
  };
  R['/ctlkeys']=async function(){
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok)return '<div class="kx"><div class="c"><h3>🔒 للمهندس فقط</h3><small>سجّل دخول بحساب المهندس.</small><a class="bt" href="#/login" style="display:inline-block;text-decoration:none;margin-top:10px">تسجيل الدخول</a></div></div>';
    setTimeout(status,80);
    return '<div class="kx"><h2>🔑 مفاتيح المساعد</h2><a class="back" href="#/ctl">‹ لوحة التحكم</a>'
      +'<div class="c"><h3>مفتاح Gemini التاني <span id="kxA">…</span></h3>'
      +'<small>المفتاح بيتحفظ ومش بيظهر تاني لأي حد، ولا أنا. المنصة بتستخدمه لوحده لما المفتاح الأول يخلص حصته اليومية، وترجع للأول تاني لما يرجع.</small>'
      +'<input id="kxV" type="password" autocomplete="off" spellcheck="false" placeholder="الصق المفتاح هنا">'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="bt" id="kxGo" onclick="kxSave()">حفظ المفتاح</button><button class="bt" style="background:#6b7280" onclick="kxReveal()">إظهار/إخفاء</button></div>'
      +'<div class="ms" id="kxMs"></div></div>'
      +'<div class="c"><h3>مفتاح Gemini التالت <span id="kxB">…</span></h3><small>لو حبيت تضيف مفتاح تالت من حساب تالت، قوللي وأنا أفعّل الخانة دي.</small></div>'
      +'<div class="c"><small>المفاتيح متخزنة في قاعدة البيانات في مكان مقفول، والكود بيقراها من السيرفر بس. مفيش صفحة في المنصة بتعرضها.</small></div></div>';
  };
  var _c=R['/ctl'];
  if(_c)R['/ctl']=async function(p){
    var h=await _c(p);
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok||!h)return h;
    var card='<div class="c"><div class="r"><span>🔑 مفاتيح المساعد<br><small style="color:#5b6179">مفتاح Gemini التاني للاحتياطي</small></span><a class="bt" href="#/ctlkeys" style="text-decoration:none;display:inline-block">افتح</a></div></div>';
    var i=h.lastIndexOf('</div>');
    return i<0?h+card:h.slice(0,i)+card+h.slice(i);
  };
})();
