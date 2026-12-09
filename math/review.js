/* answer review: student sees own answer, right/wrong, the correct answer and why (view only) + teacher explanation editor */
(function(){
  if(window.__rvx)return;window.__rvx=1;
  var st=document.createElement('style');
  st.textContent='.rv .rvq{border:1px solid #dfe2ee;border-radius:14px;padding:14px;margin:12px 0;background:#fff;color:#0d1020}'
  +'.rv .rvq.ok{border-color:#a8dcc0;background:#f3fbf6}.rv .rvq.no{border-color:#f0b4b4;background:#fff6f6}.rv .rvq.pe{border-color:#e3d9a8;background:#fffdf3}'
  +'.rv .rvh{display:flex;gap:10px;align-items:flex-start}.rv .rvn{flex:none;min-width:30px;height:30px;border-radius:50%;background:#eef0fb;color:#3b2a8f;display:grid;place-items:center;font-weight:700;font-size:.9rem}'
  +'.rv .rvb{font-weight:700;line-height:1.7;flex:1}.rv .rvt{font-size:.8rem;color:#5b6178;margin-top:2px;font-weight:400}'
  +'.rv .rvl{margin-top:10px;font-size:.93rem;line-height:1.7}.rv .rvl span{color:#5b6178;display:block;font-size:.8rem}'
  +'.rv .rvl b{display:block;padding:8px 10px;border-radius:10px;background:#f4f5fb;white-space:pre-wrap;word-break:break-word}'
  +'.rv .rvl.good b{background:#e3f6ea;color:#12643f}.rv .rvl.bad b{background:#fde8e8;color:#9b1c1c}'
  +'.rv .rvs{display:inline-block;padding:3px 10px;border-radius:99px;font-size:.8rem;font-weight:700;margin-top:8px}'
  +'.rv .rvs.ok{background:#d9f3e3;color:#12643f}.rv .rvs.no{background:#fbdcdc;color:#9b1c1c}.rv .rvs.pe{background:#fbf0c6;color:#7a5b00}'
  +'.rv .rve{margin-top:10px;padding:10px 12px;border-radius:12px;background:#eef0fb;color:#2b2f55;line-height:1.8;font-size:.92rem;white-space:pre-wrap}'
  +'.rv .rve em{display:block;font-style:normal;font-weight:700;margin-bottom:3px}'
  +'.rv .rvsum{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.rv .rvsum span{border-radius:99px;padding:6px 12px;font-size:.88rem;font-weight:700;background:#eef0fb;color:#2b2f55}'
  +'.rv h2,.rv h3{color:#0d1020}.rv .rvm{color:#5b6178}.qexp{margin:-4px 0 12px;padding:10px;border:1px dashed #cfd3e6;border-radius:12px}.qexp textarea{width:100%;min-height:64px;box-sizing:border-box}';
  document.head.appendChild(st);
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function shown(q,v){
    v=(v==null?'':String(v)).trim();
    if(v==='')return '';
    if(q.type==='mcq'){var o=q.options||[];if(/^\d+$/.test(v)&&o[+v]!=null)return String(o[+v]);return v;}
    if(q.type==='tf')return v==='true'?'صح':(v==='false'?'خطأ':v);
    return v;
  }
  function keyShown(q){
    var k=q.key;if(k==null||k==='')return '';
    if(q.type==='tf')return k==='true'?'صح':(k==='false'?'خطأ':k);
    if(q.type==='short'||q.type==='fill')return String(k).split('|').join(' / ');
    return String(k);
  }
  var QS={};
  function card(q,i){
    QS[q.id]=q;
    var mine=shown(q,q.ans),essay=(q.type==='essay'||q.type==='code'),k=keyShown(q);
    var cls=essay?'pe':(q.ok===true?'ok':(q.ok===false?'no':'pe'));
    var tag=essay?'⏳ المقالي بيتصحح عند المدرّس':(q.ok===true?'✔ إجابتك صحيحة':(q.ok===false?'✖ إجابتك غلط':'—'));
    var h='<div class="rvq '+cls+'"><div class="rvh"><span class="rvn">'+ar(i+1)+'</span><div class="rvb">'+esc(q.body)+'<div class="rvt">'+esc((typeof TY!=='undefined'&&TY[q.type])||q.type)+' · '+ar(q.points)+' درجة</div></div></div>';
    h+='<div class="rvs '+cls+'">'+tag+'</div>';
    h+='<div class="rvl '+(q.ok===true?'good':(q.ok===false?'bad':''))+'"><span>إجابتك</span><b>'+(mine?esc(mine):'لم تجب على السؤال')+'</b></div>';
    if(k&&q.ok!==true)h+='<div class="rvl good"><span>'+(essay?'الإجابة النموذجية':'الإجابة الصحيحة')+'</span><b>'+esc(k)+'</b></div>';
    else if(k&&essay)h+='<div class="rvl good"><span>الإجابة النموذجية</span><b>'+esc(k)+'</b></div>';
    var fb=q.fb;
    if(fb&&typeof fb==='object')fb=fb.feedback||fb.note||'';
    if(fb&&typeof fb==='string')h+='<div class="rve"><em>ملاحظة المدرّس</em>'+esc(fb)+'</div>';
    if(q.expl)h+='<div class="rve"><em>💡 الشرح</em>'+esc(q.expl)+'</div>';
    else h+='<div class="rvx" data-q="'+q.id+'"><button class="btn ghost sm" style="margin-top:10px" onclick="rvExplain('+q.id+',this)">🤖 اشرحلي ليه</button><div class="rve" style="display:none"></div></div>';
    return h+'</div>';
  }
  window.rvExplain=async function(id,btn){
    var q=QS[id];if(!q)return;
    var box=btn.parentNode.querySelector('.rve');
    var ck='rvx_'+id+'_'+String(q.ans||'').slice(0,60);
    box.style.display='block';
    try{var c=localStorage.getItem(ck);if(c){box.innerHTML='<em>💡 الشرح</em>'+esc(c);btn.style.display='none';return;}}catch(e){}
    btn.disabled=true;box.innerHTML='<span class="pulse">المساعد بيكتب الشرح...</span>';
    var opts=(q.options&&q.options.length)?'الاختيارات: '+q.options.map(function(o,j){return (j+1)+') '+o;}).join(' | '):'';
    var mine=shown(q,q.ans)||'لم يجب',key=keyShown(q);
    try{
      var d=await askAI([{role:'system',content:'انت مدرس رياضيات مصري ودود. اشرح بالعربي البسيط وبدون مقدمات، في أقل من 100 كلمة: لو إجابة الطالب غلط قول ليه غلط، وبعدين ليه الإجابة الصح هي الصح. لو إجابته صح أكد السبب في سطرين. لا تغيّر الإجابة الصحيحة المعطاة.'},
        {role:'user',content:'السؤال: '+q.body+'\n'+opts+'\nإجابة الطالب: '+mine+(key?'\nالإجابة الصحيحة: '+key:'')+'\nحالة إجابة الطالب: '+(q.ok===true?'صحيحة':(q.ok===false?'غلط':'غير محددة'))}],'explain');
      var txt=String(d.answer||'').trim();
      if(!txt)throw new Error('empty');
      box.innerHTML='<em>💡 الشرح</em>'+esc(txt);btn.style.display='none';
      try{localStorage.setItem(ck,txt);}catch(e){}
      if(d.used!=null)try{localStorage.aiu=d.used}catch(e){}
    }catch(e){
      box.innerHTML='مفيش شرح مسجّل للسؤال ده دلوقتي، والمساعد مش متاح في اللحظة دي. جرّب تاني بعد شوية أو اسأل المدرّس.';
      btn.disabled=false;
    }
  };

  R['/review']=async function(p){
    if(!me)return need();
    if(me.admin)return '<div class="card"><p>هذه الصفحة للطلاب. شوف المحاولات من ملف الاختبار.</p><a class="btn" href="#/admin">لوحة التحكم</a></div>';
    var id=+p[0];
    var r=await sb.rpc('p_review',{eid:id});
    if(r.error){
      return '<div class="card rv" style="max-width:560px;margin:40px auto;text-align:center"><h3>مفيش محاولة مسلّمة للاختبار ده</h3><p class="rvm">لما تسلّم الاختبار هتلاقي مراجعة إجاباتك هنا.</p><a class="btn" href="#/me">نتائجي</a></div>';
    }
    var d=r.data||{};
    if(d.hidden)return '<div class="card rv" style="max-width:560px;margin:40px auto;text-align:center"><h2>'+esc(d.title||'')+'</h2><p>اتسلّم اختبارك ✔<br>المراجعة هتظهر بعد ما المدرّس يراجع الإجابات.</p><a class="btn" href="#/me">نتائجي</a></div>';
    var it=d.items||[],okc=0,no=0,pe=0;
    it.forEach(function(q){if(q.type==='essay'||q.type==='code'||q.ok==null)pe++;else if(q.ok)okc++;else no++;});
    var tot=(d.manual==null)?null:((+d.auto||0)+(+d.manual||0));
    var head='<div class="crumbs"><a href="#/me">نتائجي</a> ‹ <b>'+esc(d.title||'')+'</b></div>'
      +'<div class="card rv"><h2 style="margin:0 0 4px">'+esc(d.title||'')+'</h2>'
      +(tot!=null?'<h3 style="margin:6px 0">النتيجة النهائية: '+fmt(tot)+' / '+fmt(d.max)+'</h3>':'<p style="margin:6px 0">الأسئلة الموضوعية: <b>'+fmt(d.auto)+'</b> · المقالي بانتظار تصحيح المدرّس</p>')
      +'<div class="rvsum"><span>✔ صح: '+ar(okc)+'</span><span>✖ غلط: '+ar(no)+'</span>'+(pe?'<span>⏳ بانتظار التصحيح: '+ar(pe)+'</span>':'')+'</div>'
      +'<p class="rvm" style="margin:0 0 6px">مراجعة للاطلاع فقط، مفيش تعديل على الإجابات.</p>'
      +it.map(card).join('')
      +'<div style="margin-top:12px;text-align:center"><a class="btn" href="#/me">رجوع لنتائجي</a></div></div>';
    return head;
  };

  /* after submit: land on the review instead of the bare results list */
  var lastEid=null,lastLive=0;
  setInterval(function(){try{if(X2&&X2.aid&&X2.eid){lastEid=X2.eid;lastLive=Date.now();}}catch(e){}},250);
  addEventListener('hashchange',function(){
    try{
      if(location.hash!=='#/me'||!lastEid||Date.now()-lastLive>6000)return;
      var t=document.getElementById('toast');
      if(!t||t.textContent.indexOf('تم تسليم الاختبار')<0)return;
      var e=lastEid;lastEid=null;
      setTimeout(function(){if(location.hash==='#/me')location.hash='#/review/'+e;},700);
    }catch(e){}
  });

  /* list of results: details link opens the view-only review */
  try{
    var _me=R['/me'];
    R['/me']=async function(p){
      var h=await _me(p);
      try{if(typeof h==='string')h=h.replace(/href="#\/exam\/(\d+)"([^>]*)>عرض التفاصيل والملاحظات/g,'href="#/review/$1"$2>مراجعة إجاباتي والشرح');}catch(e){}
      return h;
    };
    var _ex=R['/exam'];
    R['/exam']=async function(p){
      var h=await _ex(p);
      try{if(typeof h==='string'&&h.indexOf('سبق إنك أديت هذا الاختبار')>-1&&!/#\/review\//.test(h))h=h.replace('<a class="btn" href="#/me">نتائجي</a>','<a class="btn" href="#/review/'+(+p[0])+'">مراجعة إجاباتي</a> <a class="btn ghost" href="#/me">نتائجي</a>');}catch(e){}
      return h;
    };
  }catch(e){}

  /* teacher: optional explanation per question (shown to students in the review) */
  try{
    var _ax=R['/ex'];
    R['/ex']=async function(p){
      var h=await _ax(p);
      try{
        if(typeof h!=='string'||(p[1]||'q')!=='q'||h.indexOf('class="qrow"')<0)return h;
        var id=+p[0];
        var res=await Promise.all([sb.from('p_questions').select('id').eq('exam_id',id).order('pos').order('id'),sb.from('p_keys').select('question_id,explanation')]);
        var qs=res[0].data||[],km={};(res[1].data||[]).forEach(function(k){km[k.question_id]=k.explanation||'';});
        var i=0;
        h=h.replace(/(<div class="qrow">[\s\S]*?<\/div><\/div><\/div>)/g,function(m){
          var q=qs[i++];if(!q)return m;
          var has=!!km[q.id];
          return m+'<div class="qexp"><button class="btn ghost sm" type="button" onclick="qeToggle('+q.id+')">💡 '+(has?'تعديل الشرح':'إضافة شرح (اختياري)')+'</button>'
            +'<div id="qe'+q.id+'" style="display:none;margin-top:8px"><textarea id="qet'+q.id+'" placeholder="اكتب شرح الإجابة الصحيحة. هيظهر للطالب بعد التسليم.">'+esc(km[q.id])+'</textarea>'
            +'<button class="btn sm" type="button" style="margin-top:6px" onclick="qeSave('+q.id+')">حفظ الشرح</button></div></div>';
        });
      }catch(e){}
      return h;
    };
  }catch(e){}
  window.qeToggle=function(id){var d=document.getElementById('qe'+id);if(d)d.style.display=d.style.display==='none'?'block':'none';};
  window.qeSave=async function(id){
    var t=document.getElementById('qet'+id);if(!t)return;
    var r=await sb.rpc('p_set_expl',{qid:id,txt:t.value});
    if(r.error){toast('تعذر الحفظ');return;}
    toast('اتحفظ الشرح');
  };

  function want(){try{var a=location.hash.replace(/^#/,'').split('/').filter(Boolean);return a[0]==='review';}catch(e){return false;}}
  function fix(){try{if(want()&&!document.body.classList.contains('onlight'))document.body.classList.add('onlight');}catch(e){}}
  try{new MutationObserver(fix).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
  addEventListener('hashchange',function(){setTimeout(fix,0);setTimeout(fix,150);setTimeout(fix,700);});
  setTimeout(fix,0);setTimeout(fix,400);
})();
