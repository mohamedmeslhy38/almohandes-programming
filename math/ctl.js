/* admin control hub (PWA). Admin check is enforced server-side by p_isadm; every action calls the existing admin-checked functions */
(function(){
  if(window.__ctl)return;window.__ctl=1;
  var st=document.createElement('style');
  st.textContent='.ctl{max-width:620px;margin:0 auto;color:#0d1020}.ctl h2{margin:6px 0 14px}.ctl .g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ctl .t{display:block;background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:14px;text-decoration:none;color:#0d1020;box-shadow:0 6px 18px rgba(30,30,80,.06)}.ctl .t b{display:block;font-size:1.05rem;margin:4px 0}.ctl .t small{color:#5b6179}.ctl .t .e{font-size:1.6rem}'
  +'.ctl .c{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:14px;margin:12px 0}.ctl .n{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.ctl .n div{background:#f3f5fb;border-radius:12px;padding:10px 4px}.ctl .n b{display:block;font-size:1.4rem}'
  +'.ctl .r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #eef0f6}.ctl .r:first-of-type{border-top:0}.ctl .sw{width:54px;height:30px;border-radius:99px;background:#c9cedd;position:relative;border:0;cursor:pointer;flex:none}.ctl .sw:after{content:"";position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:.2s}.ctl .sw.on{background:#1fae6b}.ctl .sw.on:after{right:27px}'
  +'.ctl .ms{margin-top:8px;font-weight:700;min-height:20px}.ctl .in{width:70px;padding:8px;border:1px solid #cfd4e6;border-radius:10px;text-align:center;font-size:1rem}.ctl .bt{background:#2a7de1;color:#fff;border:0;border-radius:10px;padding:9px 14px;font-weight:700}.ctl textarea,.ctl .in{color:#0d1020;background:#fff}';
  document.head.appendChild(st);
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function pwa(){
    if(!document.querySelector('link[rel=manifest]')){var l=document.createElement('link');l.rel='manifest';l.href='ctl.webmanifest?v=1';document.head.appendChild(l);}
    if('serviceWorker' in navigator)navigator.serviceWorker.register('ctl-sw.js').catch(function(){});
  }
  var dip=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dip=e;var b=document.getElementById('ctlInst');if(b)b.style.display='inline-block';});
  window.ctlInstall=function(){if(dip){dip.prompt();dip=null;}else alert('من قائمة المتصفح (⋮) اختار «إضافة إلى الشاشة الرئيسية».');};
  function sw(id,on,fn){return '<button class="sw'+(on?' on':'')+'" id="'+id+'" onclick="'+fn+'"></button>';}
  var S={open:true,ai:{on:true,cap:20}};
  async function stats(){
    var q=function(t){return sb.from(t).select('id',{count:'exact',head:true});};
    var r=await Promise.all([sb.from('p_profiles').select('id',{count:'exact',head:true}).eq('role','student'),sb.from('p_profiles').select('id',{count:'exact',head:true}).eq('role','student').eq('approved',false),q('p_exams'),q('p_attempts'),q('p_questions')]);
    return r.map(function(x){return x.count||0;});
  }
  window.ctlMsg=function(t,ok){var m=document.getElementById('ctlMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}};
  window.ctlOpen=async function(){var r=await sb.rpc('p_set_open',{v:!S.open});if(r.error){ctlMsg('مقدرتش أغيّر: '+r.error.message,0);return;}S.open=!S.open;document.getElementById('ctlOp').className='sw'+(S.open?' on':'');ctlMsg(S.open?'التسجيل الجديد مفتوح (بموافقتك)':'التسجيل الجديد اتقفل',1);};
  window.ctlAi=async function(){var cap=Math.max(1,Math.min(500,parseInt(document.getElementById('ctlCap').value,10)||20));var on=document.getElementById('ctlAi').classList.contains('on');var r=await sb.rpc('p_ai_set',{on_:on,cap_:cap});if(r.error){ctlMsg('مقدرتش أحفظ: '+r.error.message,0);return;}S.ai={on:on,cap:cap};ctlMsg('اتحفظ',1);};
  window.ctlAiT=function(){var b=document.getElementById('ctlAi');b.classList.toggle('on');ctlAi();};
  window.ctlBc=async function(test){
    var t=document.getElementById('ctlBt').value.trim(),m=document.getElementById('ctlBm');
    function say(x,ok){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=x;}
    if(!t){say('اكتب الرسالة الأول.',0);return;}
    var c=await sb.functions.invoke('tgbot',{body:{mode:'broadcast',text:t,test:!!test,count_only:true}});
    var n=c.data&&c.data.count;if(typeof n!=='number'){say('مقدرتش أجهّز الإرسال، جرّب تاني.',0);return;}
    if(n===0){say(test?'حسابك مش مربوط بالبوت، اربطه الأول عشان التجربة توصلك.':'مفيش طلاب مربوطين بالبوت لسه.',0);return;}
    if(!test&&!confirm('هتتبعت الرسالة لـ '+ar(n)+' طالب. تأكيد؟'))return;
    say('جاري الإرسال...',1);
    var r=await sb.functions.invoke('tgbot',{body:{mode:'broadcast',text:t,test:!!test}});var d=r.data;
    if(!d||typeof d.sent!=='number'){say('الإرسال فشل: '+((d&&d.error)||'جرّب تاني'),0);return;}
    say('اتبعت لـ '+ar(d.sent)+' طالب'+(d.failed?(' وفشلت مع '+ar(d.failed)):''),!d.failed);
  };
  R['/ctl']=async function(){
    pwa();
    var ok=false;try{var a=await sb.rpc('p_isadm');ok=a.data===true;}catch(e){}
    if(!ok)return '<div class="ctl"><div class="c"><h2>🔒 لوحة التحكم</h2><p>للمهندس محمد مصيلحى فقط. سجّل الدخول بحساب المدرّس.</p><a class="bt" href="#/login" style="display:inline-block;text-decoration:none">تسجيل الدخول</a></div></div>';
    var res=await Promise.all([stats(),sb.rpc('p_ai_get'),sb.rpc('p_status')]);
    var n=res[0];var ag=res[1].data;if(ag&&typeof ag==='object'){var o=Array.isArray(ag)?ag[0]:ag;if(o)S.ai={on:o.on!==false,cap:o.cap||20};}
    var op=res[2].data;if(op&&typeof op.open==='boolean')S.open=op.open;
    var tiles=[['👥','الطلاب','موافقة، صفوف، حذف','#/admin/students'],['📝','الاختبارات','إضافة وتعديل وحذف','#/exams'],['🤖','بوت التليجرام','التشغيل، الحدّ، الشخصية، الترحيب','#/tgsetup'],['🔘','أزرار وقوائم البوت','أسماء الأزرار ورسالة المساعدة','#/ctlbot'],['👥','مستخدمو البوت','مين دخل، حظر، حدود، تنبيه','#/ctlusers'],['🗄️','مساحة التخزين وتفريغها','كام فاضل، ونسخة احتياطية وتفريغ','#/storage'],['💻','محرر الأكواد','جافاسكربت وبايثون','#/code'],['📁','الملفات','المحتوى والملفات','#/admin/files'],['🎨','شكل ومحتوى الموقع','الألوان، النصوص، الشعار','#/ctlsite']];
    return '<div class="ctl"><h2>⚙️ لوحة التحكم <small style="font-size:.7rem;color:#5b6179">المهندس في الرياضة</small></h2>'
      +'<div class="c"><div class="n"><div><b>'+ar(n[0])+'</b>طالب</div><div><b>'+ar(n[1])+'</b>منتظر موافقة</div><div><b>'+ar(n[2])+'</b>اختبار</div></div><div class="n" style="margin-top:8px"><div><b>'+ar(n[3])+'</b>محاولة</div><div><b>'+ar(n[4])+'</b>سؤال</div><div><b id="ctlD">…</b>مساحة</div></div></div>'
      +'<div class="g">'+tiles.map(function(t){return '<a class="t" href="'+t[3]+'"><span class="e">'+t[0]+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small></a>';}).join('')+'</div>'
      +'<div class="c"><div class="r"><span>فتح التسجيل للطلاب الجدد<br><small style="color:#5b6179">أي تسجيل جديد بينتظر موافقتك</small></span>'+sw('ctlOp',S.open,'ctlOpen()')+'</div>'
      +'<div class="r"><span>مساعد الذكاء للطلاب في الموقع</span>'+sw('ctlAi',S.ai.on,'ctlAiT()')+'</div>'
      +'<div class="r"><span>الحد اليومي لكل طالب</span><span><input class="in" id="ctlCap" type="number" min="1" max="500" value="'+S.ai.cap+'"> <button class="bt" onclick="ctlAi()">حفظ</button></span></div><div class="ms" id="ctlMs"></div></div>'
      +'<div class="c"><h3 style="margin:0 0 8px">📢 رسالة لكل الطلاب على التليجرام</h3><textarea id="ctlBt" rows="4" maxlength="3500" placeholder="اكتب الرسالة هنا..." style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #cfd4e6;border-radius:12px;font:inherit"></textarea><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="bt" style="background:#6b7280" onclick="ctlBc(1)">تجربة عليّ أنا</button><button class="bt" onclick="ctlBc(0)">إرسال للكل</button></div><div class="ms" id="ctlBm"></div><small style="color:#5b6179">بتوصل للطلاب المربوطين بالبوت بس.</small></div>'
      +'<div class="c" style="text-align:center"><button class="bt" id="ctlInst" onclick="ctlInstall()">📲 ثبّت لوحة التحكم كتطبيق</button></div></div>';
  };
  var _a=R['/ctl'];R['/ctl']=async function(p){var h=await _a(p);setTimeout(async function(){try{var r=await sb.rpc('p_db_usage');var d=r.data;var e=document.getElementById('ctlD');if(e&&d)e.textContent=ar(Math.round(d.db_bytes/d.limit_bytes*100))+'٪';}catch(x){}},50);return h;};
})();
