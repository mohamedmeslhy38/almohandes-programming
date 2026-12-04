/* telegram bot: teacher control panel (admin only, enforced by server functions) */
(function(){
  if(window.__tga)return;window.__tga=1;
  var st=document.createElement('style');
  st.textContent='.tga .tgsw{display:flex;align-items:center;justify-content:space-between;gap:10px}.tga .sw{width:58px;height:32px;border-radius:99px;background:#c9ceda;border:0;position:relative;cursor:pointer;flex:none;transition:.2s}'
  +'.tga .sw:after{content:"";position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 4px rgba(0,0,0,.25)}.tga .sw.on{background:#1fae6b}.tga .sw.on:after{right:30px}'
  +'.tga label{display:block;font-weight:700;margin:12px 0 4px;color:#0d1020}.tga textarea{width:100%;box-sizing:border-box;min-height:96px;padding:12px;border:1px solid #cfd3e6;border-radius:12px;font-family:inherit;line-height:1.7}'
  +'.tga input[type=number]{direction:ltr;text-align:center}.tga .tgst{border:1px solid #e3e6f1;border-radius:14px;padding:12px;margin:10px 0;background:#fafbff}.tga .tgst.bl{background:#fff4f4;border-color:#f0b4b4}'
  +'.tga .tgn{font-weight:800}.tga .tgi{color:#5b6178;font-size:.88rem;line-height:1.8}.tga .tgr{display:flex;gap:8px;margin-top:8px}.tga .tgr button{flex:1;border:0;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;background:#eef0fb;color:#2b2f55}'
  +'.tga .tgr button.d{background:#fde8e8;color:#9b1c1c}.tga .tgr button.g{background:#e3f6ea;color:#12643f}.tga h3{margin:0 0 6px;color:#0d1020}.tga details summary{cursor:pointer;font-weight:700;padding:6px 0}';
  document.head.appendChild(st);
  var CUR=null;
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function when(t){if(!t)return 'لسه ما سألش';try{return new Date(t).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});}catch(e){return '';}}
  function stu(s){
    return '<div class="tgst'+(s.blocked?' bl':'')+'"><div class="tgn">'+esc(s.name||s.username||'طالب')+(s.blocked?' <span style="color:#9b1c1c">· موقوف</span>':'')+'</div>'
    +'<div class="tgi">اليوم: <b>'+ar(s.today)+'</b> سؤال · الإجمالي: <b>'+ar(s.total)+'</b><br>آخر نشاط: '+when(s.last)+'</div>'
    +'<div class="tgr"><button type="button" class="'+(s.blocked?'g':'d')+'" onclick="tgaBlock(\''+s.id+'\','+(s.blocked?'false':'true')+')">'+(s.blocked?'السماح له':'إيقاف مؤقت')+'</button>'
    +'<button type="button" onclick="tgaUnlink(\''+s.id+'\')">فصل الحساب</button></div></div>';
  }
  R['/tgsetup']=async function(){
    if(!me||!me.admin)return '<div class="tgp"><p class="tgm">للمدرّس فقط.</p></div>';
    var res=await Promise.all([sb.rpc('p_tg_admin'),sb.functions.invoke('tgbot',{body:{mode:'info'}})]);
    var d=res[0].data;
    if(res[0].error||!d)return '<div class="tgp"><p class="tgm">تعذر تحميل الإعدادات، جرّب تاني.</p><a class="tgb g" href="#/tgbot">رجوع</a></div>';
    var bot=res[1].data&&res[1].data.username;CUR=d.cfg||{};
    var on=CUR.on!==false,L=CUR.limit||30,ss=d.students||[];
    var h='<div class="tgp tga"><h2>لوحة تحكم بوت التليجرام</h2>'
    +(bot?'<p class="tgm">البوت: <b dir="ltr">@'+esc(bot)+'</b> · بيشتغل لطلابك المربوطين بس.</p>':'<p class="tgm">البوت لسه ما اتفعّلش، أدخل التوكن من الأسفل.</p>')
    +'<div class="tgc"><div class="tgsw"><div><h3>تشغيل البوت</h3><div class="tgi">لو وقفته بيرد على الطلاب إنه متوقف.</div></div><button type="button" id="tgsw" class="sw'+(on?' on':'')+'" onclick="this.classList.toggle(\'on\')" aria-label="تشغيل أو إيقاف"></button></div>'
    +'<label>الحد اليومي لكل طالب (عدد الأسئلة)</label><input type="number" id="tglim" min="1" max="200" value="'+L+'">'
    +'<label>تعليمات للبوت (اختياري)</label><textarea id="tgpr" placeholder="مثال: متديش الإجابة النهائية لأسئلة الامتحانات، اشرح الفكرة وساعد الطالب يوصل للحل بنفسه.">'+esc(CUR.prompt||'')+'</textarea>'
    +'<label>رسالة الترحيب (اختياري)</label><textarea id="tgwl" style="min-height:70px" placeholder="اكتب {name} مكان اسم الطالب">'+esc(CUR.welcome||'')+'</textarea>'
    +'<button class="tgb" type="button" onclick="tgaSave()">حفظ الإعدادات</button></div>'
    +'<div class="tgc"><h3>الطلاب المربوطين ('+ar(ss.length)+')</h3>'+(ss.length?ss.map(stu).join(''):'<p class="tgm">لسه مفيش طالب ربط حسابه.</p>')+'</div>'
    +'<div class="tgc"><details><summary>تغيير توكن البوت</summary><p class="tgm">ألصق التوكن الجديد من BotFather. بيتخزن في السيرفر ولا يظهر تاني.</p><input id="tgtok" type="password" autocomplete="off" placeholder="توكن البوت"><button class="tgb" type="button" onclick="tgSetup()">حفظ وتشغيل البوت</button><div id="tgmsg" class="tgm"></div></details></div>'
    +'<a class="tgb g" href="#/tgbot">رجوع</a></div>';
    return h;
  };
  window.tgaSave=async function(){
    var c={on:document.getElementById('tgsw').classList.contains('on'),limit:Math.max(1,Math.min(200,parseInt(document.getElementById('tglim').value,10)||30)),prompt:document.getElementById('tgpr').value,welcome:document.getElementById('tgwl').value};
    var r=await sb.rpc('p_tg_save',{c:c});
    if(r.error){toast('تعذر الحفظ');return;}
    toast('اتحفظت الإعدادات');route();
  };
  window.tgaBlock=async function(id,b){var r=await sb.rpc('p_tg_block',{pid:id,b:b});if(r.error){toast('تعذر التنفيذ');return;}toast(b?'اتوقف الطالب':'اتسمح للطالب');route();};
  window.tgaUnlink=async function(id){if(!confirm('تفصل حساب الطالب عن البوت؟ هيحتاج يربط من جديد.'))return;var r=await sb.rpc('p_tg_adm_unlink',{pid:id});if(r.error){toast('تعذر التنفيذ');return;}toast('اتفصل الحساب');route();};
})();
