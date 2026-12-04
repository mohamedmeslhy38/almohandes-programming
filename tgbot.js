/* telegram bot: in-platform button, one-time link code, admin setup */
(function(){
  if(window.__tgx)return;window.__tgx=1;
  var st=document.createElement('style');
  st.textContent='.tgp{max-width:560px;margin:0 auto;padding:6px 2px 24px;color:#0d1020}.tgp h2{margin:6px 0 4px;color:#0d1020}.tgp .tgm{color:#5b6178;line-height:1.8;margin:0 0 12px}'
  +'.tgp .tgc{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:16px;margin:12px 0;box-shadow:0 6px 18px rgba(30,30,80,.06)}'
  +'.tgp .tgs{display:flex;gap:12px;align-items:flex-start;margin:10px 0}.tgp .tgs i{flex:none;width:30px;height:30px;border-radius:50%;background:#e8f1ff;color:#1d6fd6;display:grid;place-items:center;font-style:normal;font-weight:700}'
  +'.tgp .tgcode{font-size:2.2rem;letter-spacing:.35em;font-weight:800;text-align:center;direction:ltr;padding:14px 0 14px .35em;background:#f1f7ff;border:2px dashed #8cb8f0;border-radius:14px;color:#1d4f9c;margin:10px 0;animation:tgp .5s ease}'
  +'@keyframes tgp{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}'
  +'.tgp .tgb{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:14px;padding:14px;font-size:1.05rem;font-weight:700;color:#fff;background:linear-gradient(135deg,#2aa3ef,#1d6fd6);text-decoration:none;margin:8px 0;cursor:pointer}'
  +'.tgp .tgb.g{background:#eef0fb;color:#2b2f55}.tgp .tgok{background:#e3f6ea;color:#12643f;border-radius:12px;padding:12px;font-weight:700;text-align:center}'
  +'.tgp input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #cfd3e6;border-radius:12px;direction:ltr;margin:6px 0}';
  document.head.appendChild(st);
  var _ni=window.navItems;
  window.navItems=function(){var n=_ni.apply(this,arguments);try{if(n.more&&me){n.more=n.more.concat([{h:'#/tgbot',t:'بوت التليجرام',e:'✈️'}]);}}catch(e){}return n;};
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  async function info(){try{var r=await sb.functions.invoke('tgbot',{body:{mode:'info'}});return (r.data&&r.data.username)||null;}catch(e){return null;}}
  R['/tgbot']=async function(){
    if(!me)return '<div class="tgp"><h2>بوت التليجرام</h2><p class="tgm">سجّل دخولك الأول عشان تربط البوت.</p><a class="tgb" href="#/login">تسجيل الدخول</a></div>';
    var res=await Promise.all([sb.rpc('p_tg_status'),info()]);
    var s=(res[0]&&res[0].data)||{},bot=res[1];
    var h='<div class="tgp"><h2>✈️ بوت التليجرام الذكي</h2><p class="tgm">اسأل في البرمجة كتابة أو بصورة، والبوت يشرحلك. مخصص لطلاب المهندس محمد مصيلحي المسجّلين في المنصة فقط.</p>';
    if(!bot){h+='<div class="tgc"><b>البوت لسه بيتجهز</b><p class="tgm">هيشتغل في أقرب وقت بإذن الله.</p></div>';}
    else if(s.linked){
      h+='<div class="tgc"><div class="tgok">✅ حسابك مربوط بالبوت</div><a class="tgb" href="https://t.me/'+bot+'" target="_blank" rel="noopener">فتح البوت في تليجرام</a>'
      +'<button class="tgb g" type="button" onclick="tgUnlink()">فصل الحساب</button></div>';
    }else{
      h+='<div class="tgc"><div class="tgs"><i>١</i><div>اضغط «إنشاء كود الربط».</div></div><div class="tgs"><i>٢</i><div>اضغط «فتح البوت» وفي تليجرام اضغط <b>Start</b>.</div></div><div class="tgs"><i>٣</i><div>خلاص، حسابك اتربط. أو ابعت الكود للبوت بنفسك.</div></div>'
      +'<div id="tgbox"><button class="tgb" type="button" onclick="tgMake(\''+bot+'\')">إنشاء كود الربط</button></div></div>';
    }
    if(me.admin)h+='<a class="tgb g" href="#/tgsetup">إعدادات البوت (للمدرّس)</a>';
    return h+'</div>';
  };
  window.tgMake=async function(bot){
    var r=await sb.rpc('p_tg_code');
    if(r.error||!r.data){toast('تعذر إنشاء الكود، جرّب تاني');return;}
    var b=document.getElementById('tgbox');if(!b)return;
    b.innerHTML='<div class="tgcode">'+r.data+'</div><p class="tgm" style="text-align:center">الكود صالح ١٠ دقايق ويُستخدم مرة واحدة.</p><a class="tgb" href="https://t.me/'+bot+'?start='+r.data+'" target="_blank" rel="noopener">فتح البوت وربط الحساب</a>'
    +'<button class="tgb g" type="button" onclick="route()">تم الربط؟ حدّث الصفحة</button>';
  };
  window.tgUnlink=async function(){if(!confirm('تفصل حسابك عن البوت؟'))return;await sb.rpc('p_tg_unlink');toast('تم الفصل');route();};
  R['/tgsetup']=async function(){
    if(!me||!me.admin)return '<div class="tgp"><p class="tgm">للمدرّس فقط.</p></div>';
    var bot=await info();
    return '<div class="tgp"><h2>إعدادات بوت التليجرام</h2>'+(bot?'<div class="tgok">✅ البوت شغّال: @'+bot+'</div>':'')
    +'<div class="tgc"><p class="tgm">ألصق توكن البوت من BotFather هنا مرة واحدة. بيتخزن في السيرفر ولا يظهر تاني.</p><input id="tgtok" type="password" autocomplete="off" placeholder="توكن البوت"><button class="tgb" type="button" onclick="tgSetup()">حفظ وتشغيل البوت</button><div id="tgmsg" class="tgm"></div></div>'
    +'<a class="tgb g" href="#/tgbot">رجوع</a></div>';
  };
  window.tgSetup=async function(){
    var i=document.getElementById('tgtok'),m=document.getElementById('tgmsg');if(!i||!i.value.trim())return;
    m.textContent='جاري التشغيل...';
    var k=await sb.functions.invoke('ai9',{body:{mode:'setkey',name:'tgbot',value:i.value.trim()}});
    i.value='';
    if(k.error||(k.data&&k.data.error)){m.textContent='تعذر حفظ التوكن';return;}
    var r=await sb.functions.invoke('tgbot',{body:{mode:'setup'}});
    if(r.error||!r.data||!r.data.ok){m.textContent=(r.data&&r.data.error)||'تعذر تشغيل البوت، اتأكد من التوكن';return;}
    m.textContent='تم تشغيل البوت ✅ @'+r.data.username;toast('تم تشغيل البوت');
  };
  function want(){return /^#\/(tgbot|tgsetup)/.test(location.hash);}
  function fix(){try{if(want()&&!document.body.classList.contains('onlight'))document.body.classList.add('onlight');}catch(e){}}
  try{new MutationObserver(fix).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
  addEventListener('hashchange',function(){setTimeout(fix,0);setTimeout(fix,150);setTimeout(fix,700);});
  setTimeout(fix,0);setTimeout(fix,400);
})();
