/* امتحان الأسبوع — صفحة الطالب. تنضم لراوتر الموقع بدون تعديل app.js
   النافذة (الجمعة 16:00 → السبت 24:00) مفروضة من قاعدة البيانات، والصفحة تعرض فقط ما تسمح به. */
(function(){
  if(window.__wky)return;window.__wky=1;
  var st=document.createElement('style');
  st.textContent=
   '.wk{max-width:820px;margin:0 auto;padding:6px 2px 40px}'
  +'.wk .wkh{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:18px;box-shadow:0 8px 24px rgba(20,24,50,.06)}'
  +'.wk .wkh h2{margin:0 0 6px;font-size:1.25rem;color:#0d1020}'
  +'.wk .wkh p{margin:0;color:#5b6178;line-height:1.8;font-size:.93rem}'
  +'.wk .wkw{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}'
  +'.wk .wkt{display:inline-block;padding:6px 12px;border-radius:99px;font-size:.82rem;font-weight:700;background:#eef0fb;color:#3b2a8f}'
  +'.wk .wkt.on{background:#d9f3e3;color:#12643f}.wk .wkt.off{background:#fdecec;color:#9b1c1c}'
  +'.wk .wq{background:#fff;border:1px solid #e3e6f0;border-radius:16px;padding:16px;margin:14px 0}'
  +'.wk .wq .n{display:inline-grid;place-items:center;min-width:28px;height:28px;border-radius:50%;background:#eef0fb;color:#3b2a8f;font-weight:700;font-size:.85rem;margin-inline-end:8px}'
  +'.wk .wq .b{font-weight:700;line-height:1.9;color:#0d1020;display:flex;align-items:flex-start}'
  +'.wk .wq .b span.t{flex:1}'
  +'.wk .opt{display:flex;gap:10px;align-items:flex-start;border:1px solid #e3e6f0;border-radius:12px;padding:11px 12px;margin:8px 0;cursor:pointer;background:#fbfbfe;line-height:1.7}'
  +'.wk .opt.sel{border-color:#7c5cff;background:#f4f1ff}'
  +'.wk .opt input{margin-top:5px}'
  +'.wk .wq textarea{width:100%;min-height:120px;border:1px solid #dfe2ee;border-radius:12px;padding:10px;font-family:inherit;font-size:.95rem;line-height:1.8;margin-top:10px}'
  +'.wk .btn{min-height:48px;padding:0 20px;font-weight:800;border-radius:12px}'
  +'.wk .msg{padding:12px 14px;border-radius:12px;background:#fff6e6;border:1px solid #f0dfae;color:#7a5b00;line-height:1.8;font-size:.92rem;margin-top:12px}'
  +'.wkr{border:1px solid #e3e6f0;border-radius:14px;padding:14px;margin:12px 0;background:#fff}'
  +'.wkr.ok{border-color:#a8dcc0;background:#f3fbf6}.wkr.no{border-color:#f0b4b4;background:#fff6f6}'
  +'.wkr b{display:block;line-height:1.9;color:#0d1020}'
  +'.wkr .lbl{font-size:.78rem;color:#5b6178;margin-top:8px}'
  +'.wkr .val{background:#f7f8fc;border:1px solid #d8dced;border-radius:10px;padding:10px 12px;white-space:pre-wrap;word-break:break-word;line-height:1.85;color:#111;font-size:17px}'
  +'.wkr .val.good{background:#e3f6ea;color:#12643f}.wkr .val.bad{background:#fde8e8;color:#9b1c1c}';
  document.head.appendChild(st);

  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function when(iso){try{var d=new Date(iso);return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(d)}catch(e){return String(iso||'')}}
  var AR=['أ','ب','ج','د'];

  var WK={a:null,qs:[],ans:{},ex:null,busy:false};

  function shell(){return '<section class="wk"><div class="wkh"><h2>امتحان الأسبوع</h2>'
    +'<p>امتحان قصير على اللي درسناه خلال الأسبوع: 10 أسئلة اختيار + 5 أسئلة مقالية. المواعيد اللي تحت هي المعتمدة، وبيتقفل في ميعاده ومش هتقدر تدخل بعده.</p>'
    +'<div class="wkw"><span class="wkt" id="wkst">جارٍ التحميل…</span></div>'
    +'<div id="wkbody"></div></div></section>'}

  async function info(){
    var box=document.getElementById('wkbody'),tag=document.getElementById('wkst');
    if(!box)return;
    var r;
    try{r=await sb.rpc('p_web_wk_info')}catch(e){box.innerHTML='<div class="msg">تعذر تحميل بيانات الامتحان. جرّب تحديث الصفحة.</div>';return}
    var d=(r&&r.data)||{};
    if(!d.ok){
      if(d.why==='nograde'){tag.className='wkt';tag.textContent='امتحان الأسبوع لصف تاني';box.innerHTML='<div class="msg">الامتحان الأسبوعي ده لصف تاني — امتحان صفك هيظهر هنا أول ما يبقى متاح.</div>';return;}
      tag.className='wkt';tag.textContent='لا يوجد امتحان أسبوعي الآن';
      box.innerHTML='<div class="msg">مفيش امتحان أسبوعي متاح دلوقتي. هيتفتح الجمعة 4 العصر بإذن الله، وهتلاقي زرار البدء هنا في نفس الوقت.</div>';
      return;
    }
    var open=!!d.open;
    tag.className='wkt '+(open?'on':'off');
    tag.textContent=open?'مفتوح الآن':'مغلق الآن';
    var win='<div class="msg">يُفتح: <b>'+esc(when(d.opens))+'</b><br>يُغلق: <b>'+esc(when(d.closes))+'</b></div>';
    var revBtn='<div class="wkw"><button class="btn" id="wkrev">📋 راجع إجاباتك</button></div>';
    if(d.a_done){
      var mx=(Number(d.max)||0);
      var line='<div class="wkh" style="margin-top:6px"><h2>نتيجتك</h2><p>الدرجة: <b>'+esc(d.total==null?0:d.total)+'</b> من '+esc(mx)+' · اختيار من متعدد: '+esc(d.mcq_ok||0)+' من '+esc(d.mcq_n||0)+'</p></div>';
      box.innerHTML=win+line+revBtn+'<div id="wkrevbox"></div>';
      document.getElementById('wkrev').onclick=function(){ WK.a=d.a; review(); };
      return;
    }
    if(d.a_locked){
      box.innerHTML=win+'<div class="msg"><b>الامتحان اتقفل عليك.</b><br><span id="wkwhy">انت خرجت من صفحة الامتحان، فإجاباتك اللي سجلتها اتسلّمت.</span><br>تقدر تراجعها تحت.</div>'+revBtn;
      document.getElementById('wkrev').onclick=function(){ WK.a=d.a; review(); };
      try{sb.rpc('p_web_wk_why',{p_a:d.a}).then(function(r){var x=(r&&r.data)||{};var el=document.getElementById('wkwhy');if(el&&x.ok&&x.cause)el.textContent='السبب: '+(WHY[x.cause]||x.cause)+'. إجاباتك اللي سجلتها اتسلّمت.';}).catch(function(){})}catch(e){}
      return;
    }
    if(!open){
      box.innerHTML=win;
      return;
    }
    box.innerHTML=win+'<div class="wkw"><button class="btn" id="wkgo">ابدأ الامتحان</button></div>';
    document.getElementById('wkgo').onclick=start;
  }

  async function start(){
    if(WK.busy)return;WK.busy=true;
    var b=document.getElementById('wkgo');if(b){b.disabled=true;b.textContent='جارٍ الفتح…'}
    var r;
    try{r=await sb.rpc('p_web_wk_start')}catch(e){}
    WK.busy=false;
    var d=(r&&r.data)||{};
    if(!d.ok){
      var why={nologin:'سجّل الدخول الأول.',notstudent:'حسابك لسه مش متأكد منه. كلّم المهندس محمد.',notyet:'الامتحان لسه مفتحش.','closed':'الامتحان مقفول دلوقتي.','done':'سلّمت الامتحان ده قبل كده.','locked':'الامتحان اتقفل عليك لأنك خرجت من صفحة الامتحان. إجاباتك اللي سجلتها اتسلّمت ومينفعش تدخل تاني.','noexam':'مفيش امتحان أسبوعي متاح.','nograde':'الامتحان الأسبوعي ده لصف تاني — امتحان صفك هيظهر هنا أول ما يبقى متاح.'}[d.why]||'تعذر فتح الامتحان.';
      var box=document.getElementById('wkbody');
      if((d.why==='done'||d.why==='locked')&&d.a){
        if(d.why==='locked'){finishLocked(d.a)}
        WK.a=d.a;
        if(box)box.innerHTML='<div class="msg">'+(d.why==='locked'?'الامتحان اتقفل عليك — دي إجاباتك ونتيجتك.':'سلّمت الامتحان ده — دي نتيجتك ومراجعة إجاباتك.')+'</div><div id="wkrevbox"></div>';
        await new Promise(function(r){setTimeout(r,900)});
        review();
        return;
      }
      if(box)box.innerHTML='<div class="msg">'+esc(why)+'</div>';
      return;
    }
    WK.a=d.a;WK.ex=d;WK.qs=d.qs||[];WK.ans=d.ans||{};
    draw();
    guardOn();
  }

  /* anti-cheat: first exit locks the attempt on the server (limit is a server setting) */
  async function finishLocked(a){
    try{ if(window.sb&&sb.functions) await sb.functions.invoke('wkgrade',{body:{}}); }catch(e){}
    try{ if(a) await sb.rpc('p_web_fin',{p_a:a}); }catch(e){}
  }
  function guardOff(){
    WK.live=false;clearInterval(WK.beat);WK.beat=null;
    if(awayT){clearTimeout(awayT);awayT=null}
    document.removeEventListener('visibilitychange',onVis);
    window.removeEventListener('pagehide',onHide);
    window.removeEventListener('popstate',onHide);
    window.removeEventListener('hashchange',onHide);
    window.removeEventListener('focus',wkBack);
  }
  var WHY={tab:'خرجت من صفحة الامتحان (بدّلت تطبيق أو الشاشة قفلت)',back:'خرجت من الامتحان (رجوع أو رابط)',close:'قفلت صفحة الامتحان',closed:'انقطع الاتصال بيك فترة',copy:'نسخ من الامتحان',nav:'خرجت من الامتحان',leave:'خرجت من الامتحان'};
  function lockMsg(cause){
    var box=document.getElementById('wkbody');
    var why=WHY[cause]||'خرجت من صفحة الامتحان';
    if(box)box.innerHTML='<div class="msg"><b>الامتحان اتقفل عليك.</b><br>السبب: '+why+'.<br>إجاباتك اللي سجلتها اتسلّمت ومينفعش تدخل تاني.</div>';
  }
  async function lockNow(cause){
    if(!WK.live||!WK.a)return;
    var a=WK.a;guardOff();
    try{await sb.rpc('p_web_wk_leave',{p_a:a,p_cause:cause})}catch(e){}
    WK.a=null;lockMsg(cause);finishLocked(a);
  }
  /* الخروج الحقيقي بس هو اللي بيقفل: لو الصفحة اختفت ٢٥ ثانية. لمحة خروج أو كيبورد أو نت بطيء مابيتحسبوش. */
  var awayT=null;
  function wkBack(){try{if(WK.live&&WK.a)sb.rpc('p_web_wk_back',{p_a:WK.a})}catch(e){}}
  function onVis(){
    if(document.hidden){
      if(awayT)clearTimeout(awayT);
      awayT=setTimeout(function(){awayT=null;if(WK.live&&WK.a&&document.hidden)lockNow('tab')},22000);
    }else{
      if(awayT){clearTimeout(awayT);awayT=null}
      wkBack();
    }
  }
  function onHide(ev){
    if(!WK.live||!WK.a)return;
    var a=WK.a,cause=(ev&&ev.type==='pagehide')?'close':'back';
    guardOff();
    try{
      var tok='';
      for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){try{tok=JSON.parse(localStorage.getItem(k)).access_token||''}catch(e){}}}
      if(tok)fetch(sb.supabaseUrl+'/rest/v1/rpc/p_web_wk_leave',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','apikey':sb.supabaseKey,'Authorization':'Bearer '+tok},body:JSON.stringify({p_a:a,p_cause:cause})});
    }catch(e){}
    WK.a=null;
  }
  function guardOn(){
    guardOff();WK.live=true;
    document.addEventListener('visibilitychange',onVis);
    window.addEventListener('pagehide',onHide);
    window.addEventListener('popstate',onHide);
    window.addEventListener('hashchange',onHide);
    window.addEventListener('focus',wkBack);
    window.__wkLive=function(){try{return !!(WK.live&&WK.a)}catch(e){return false}};
    WK.beat=setInterval(function(){if(WK.live&&WK.a){try{sb.rpc('p_web_wk_beat',{p_a:WK.a})}catch(e){}}},10000);
    try{sb.rpc('p_web_wk_beat',{p_a:WK.a})}catch(e){}
  }

  function draw(){
    var box=document.getElementById('wkbody');if(!box)return;
    var h='<div class="msg">الامتحان مفتوح. إجاباتك بتتسجل أول بأول، والتسليم نهائي.</div>';
    WK.qs.forEach(function(q,i){
      var a=WK.ans[q.id]||{};
      h+='<div class="wq" data-q="'+q.id+'"><div class="b"><span class="n">'+(i+1)+'</span><span class="t">'+esc(q.body)+'</span></div>';
      if(q.kind==='mcq'){
        var opts=(q.options||[]);
        opts.forEach(function(o,j){
          var sel=(a.choice===j)?' sel':'';
          h+='<label class="opt'+sel+'" data-o="'+j+'"><input type="radio" name="q'+q.id+'" value="'+j+'"'+(a.choice===j?' checked':'')+'><span>'+AR[j]+') '+esc(o)+'</span></label>';
        });
      }else{
        h+='<textarea data-t="1" placeholder="اكتب إجابتك هنا…">'+esc(a.body||'')+'</textarea>';
      }
      h+='</div>';
    });
    h+='<div class="wkw"><button class="btn" id="wksub">إنهاء وتسليم الامتحان</button></div>';
    box.innerHTML=h;
    box.querySelectorAll('.wq').forEach(function(el){
      var qid=el.getAttribute('data-q');
      el.querySelectorAll('.opt').forEach(function(opt){
        opt.addEventListener('click',function(){
          var j=Number(opt.getAttribute('data-o'));
          el.querySelectorAll('.opt').forEach(function(o2){o2.classList.remove('sel')});
          opt.classList.add('sel');
          var inp=opt.querySelector('input');if(inp)inp.checked=true;
          save(qid,j,null);
        });
      });
      var ta=el.querySelector('textarea');
      if(ta){var t;ta.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){save(qid,null,ta.value)},900)})}
    });
    var sb2=document.getElementById('wksub');if(sb2)sb2.onclick=submit;
  }

  async function save(qid,choice,body){
    if(!WK.a)return;
    WK.ans[qid]=WK.ans[qid]||{};
    if(choice!=null)WK.ans[qid].choice=choice;
    if(body!=null)WK.ans[qid].body=body;
    try{await sb.rpc('p_web_ans',{p_a:WK.a,p_q:qid,p_choice:(choice==null?(WK.ans[qid].choice==null?null:WK.ans[qid].choice):choice),p_body:body})}catch(e){}
  }

  async function submit(){
    if(!WK.a)return;
    // اقرأ اللي مكتوب في المربعات دلوقتي (مش هستنى الحفظ التلقائي)
    var live={},pending=[];
    Array.prototype.forEach.call(document.querySelectorAll('#wkbody .wq'),function(el){
      var ta=el.querySelector('textarea');if(!ta)return;
      var qid=el.getAttribute('data-q');
      live[qid]=ta.value;
      var a0=WK.ans[qid]||{};
      if(String(a0.body||'')!==String(ta.value||''))pending.push([qid,ta.value]);
    });
    function val(q){var a=WK.ans[q.id]||{};return (q.id in live)?live[q.id]:a.body}
    var ess=WK.qs.filter(function(q){return q.kind!=='mcq'});
    var essEmpty=ess.filter(function(q){var b=val(q);return !(b&&String(b).trim())});
    var left=WK.qs.filter(function(q){var a=WK.ans[q.id]||{};return q.kind==='mcq'?(a.choice==null):!(val(q)&&String(val(q)).trim())}).length;
    var msg=left>0?('لسه فاضل '+left+' من '+WK.qs.length+' سؤال من غير إجابة.\nبعد التسليم مش هتقدر تعدّل.'):('أجبت على كل الأسئلة ('+WK.qs.length+' من '+WK.qs.length+').\nبعد التسليم مش هتقدر تعدّل.');
    if(ess.length&&essEmpty.length){
      var ords=essEmpty.map(function(q){return 'س'+(WK.qs.indexOf(q)+1)}).join('، ');
      msg+='\n\n'+(essEmpty.length===ess.length
        ? '⚠️ كل المقالي فاضية ('+ess.length+' من '+ess.length+'): '+ords+'. لو سلّمت كده هتاخد صفر في المقالي.'
        : '⚠️ '+essEmpty.length+' من '+ess.length+' مقالي فاضيين: '+ords+'.');
    }
    if(!confirm('إنهاء وتسليم الامتحان؟\n\n'+msg))return;
    for(var pi=0;pi<pending.length;pi++){ try{ await save(pending[pi][0],null,pending[pi][1]); }catch(e){} }
    guardOff();
    var b=document.getElementById('wksub');if(b){b.disabled=true;b.textContent='جارٍ التسليم…'}
    var r;
    try{r=await sb.rpc('p_web_sub',{p_a:WK.a})}catch(e){}
    var d=(r&&r.data)||{};
    if(!d.ok){var box=document.getElementById('wkbody');if(box)box.innerHTML='<div class="msg">تعذر التسليم. جرّب تاني، ولو المشكلة استمرت كلّم المهندس محمد.</div>';return}
    var bx=document.getElementById('wkbody');
    if(bx)bx.innerHTML='<div class="msg">تم التسليم. جارٍ تجهيز نتيجتك…</div>';
    try{ await sb.rpc('p_web_fin',{p_a:WK.a}); }catch(e){}
    await review();
    bgGrade();
  }

  function bgGrade(){
    try{
      if(typeof sb==='undefined'||!sb.functions)return;
      sb.functions.invoke('wkgrade',{body:{}}).then(function(){
        setTimeout(function(){ if(WK.a)review() },1500);
      }).catch(function(){});
    }catch(e){}
  }

  function normAr(x){
    return String(x||'').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
      .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647')
      .replace(/[^\u0621-\u064A0-9a-z\s]/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  var STOP={'من':1,'في':1,'على':1,'عن':1,'ان':1,'انه':1,'هو':1,'هي':1,'ده':1,'دي':1,'مع':1,'او':1,'و':1,'ثم':1,'كل':1,'ما':1,'لا':1,'لم':1,'الى':1,'الي':1,'بين':1,'حيث':1,'مدى':1,'اي':1,'ايضا':1,'يكون':1,'تكون':1,'دي':1,'دا':1,'مش':1,'بي':1,'اللي':1};
  function stem(w){
    var x=String(w||'');
    x=x.replace(/^(ال|وال|بال|كال|فال)/,'').replace(/^(و|ب|ك|ف|ل|ن|ت|ي|م|ا)/,'');
    x=x.replace(/(ة|ه|ات|ين|ون|ها|هم|هما|نا|ي|ا)$/,'');
    return x;
  }
  function rubricPoints(r){
    var parts=String(r||'').split(/[.\u060C\u061B\n]+|\s+و\s+|و(?=[\u0621-\u064A])/);
    var out=[];
    parts.forEach(function(p){
      var n=normAr(p);
      var ws=n.split(' ').filter(function(w){return w.length>2&&!STOP[w]});
      if(ws.length>=2)out.push({t:String(p).trim(),n:n,ws:ws});
    });
    return out;
  }
  function essayHelp(q){
    var ans=normAr(q.body_ans||'');
    var ref=String(q.ref||'').trim();
    var pts=rubricPoints(q.rubric);
    var out=[];
    if(!ans){
      out.push('انت مكتبتش إجابة للسؤال ده. الإجابة الكاملة اللي المفروض تتكتب:');
    }else{
      var ansStems=ans.split(' ').map(stem).filter(function(w){return w.length>1});
      var got=[],miss=[];
      pts.forEach(function(p){
        var hit=p.ws.filter(function(w){
          var st=stem(w); if(st.length<3)return ans.indexOf(w)>=0;
          var root=st.slice(0,3);
          return ansStems.some(function(a){return a.indexOf(root)===0||st.indexOf(a.slice(0,3))===0});
        }).length;
        if(hit/p.ws.length>=0.5)got.push(p.t); else miss.push(p.t);
      });
      if(got.length)out.push('✅ إجابتك غطت: '+got.join(' · '));
      if(miss.length)out.push('❌ لسه ناقص فيها: '+miss.join(' · '));
      out.push('الإجابة الكاملة اللي المفروض تتكتب:');
    }
    if(ref)out.push(ref);
    else if(pts.length)out.push(pts.map(function(p,i){return (i+1)+') '+p.t}).join('\n'));
    if(pts.length>1&&ref)out.push('يعني لازم تغطي: '+pts.map(function(p){return p.t}).join(' · '));
    return out.join('\n').trim();
  }
  function helperBtn(q,ch){
    var id='e'+Math.random().toString(36).slice(2,8);
    var txt='';
    if(q.kind==='mcq'){
      var m=q.expl_map||{};
      if(ch!=null&&m&&m[String(ch)])txt=String(m[String(ch)]);
      else if(q.expl)txt=String(q.expl);
      else{
        var opts=q.options||[];
        var co=(q.correct!=null)?(opts[q.correct]||''):'';
        txt='الإجابة الصح هي: '+(co||'—')+'. الاختيار اللي اخترته مش هو الصح — قارن بينهم كده تفرق.';
      }
    }else{
      txt=essayHelp(q);
    }
    return '<button class="askai" data-expl="'+id+'" type="button">🤖 المساعد يشرحلي غلطي</button><div class="explbox" id="exp_'+id+'">'+esc(txt)+'</div>';
  }

  function wkCss(){
    if(document.getElementById('wkrevCss'))return;
    var st=document.createElement('style');st.id='wkrevCss';
    st.textContent='.wkol{margin:8px 0 4px;display:flex;flex-direction:column;gap:6px}'
      +'.wko{display:flex;align-items:center;gap:8px;border:1px solid #e2e6f3;border-radius:10px;padding:8px 10px;font-size:15px;line-height:1.7;background:#fff;color:#111}'
      +'.wko .ar{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#f1f2f8;color:#4b5068;display:inline-flex;align-items:center;justify-content:center;font-size:12px}'
      +'.wko .tx{flex:1 1 auto;min-width:0;word-break:break-word}'
      +'.wko .bd{flex:0 0 auto;font-size:12px;padding:2px 8px;border-radius:99px;background:#eef0f6;color:#4b5068}'
      +'.wko.ok{border-color:#34d399;background:#ecfdf5}.wko.ok .bd{background:#34d399;color:#053b28}'
      +'.wko.bad{border-color:#ef4444;background:#fef2f2}.wko.bad .bd{background:#ef4444;color:#fff}'
      +'.askai{margin-top:10px;border:1px solid #7c6bff;background:rgba(124,107,255,.1);color:#4b2fd6;font:inherit;font-size:14px;font-weight:700;border-radius:10px;padding:8px 12px;cursor:pointer}'
      +'.explbox{display:none;margin-top:8px;background:#f7f8fd;border:1px solid #e2e6f3;border-radius:10px;padding:10px 12px;font-size:15px;line-height:1.9;color:#111}';
    document.head.appendChild(st);
  }

  async function review(){
    var box=document.getElementById('wkrevbox')||document.getElementById('wkbody');if(!box)return;
    wkCss();
    var r;
    try{r=await sb.rpc('p_web_res',{p_a:WK.a})}catch(e){}
    var d=(r&&r.data)||{};
    if(!d.ok){
      box.innerHTML='<div class="msg">تم التسليم. النتيجة بتظهر دلوقتي… استنى لحظات.</div>';
      setTimeout(function(){ if(WK.a)review() },3500);
      return;
    }
    var mx=(d.qs||WK.qs||[]).reduce(function(s2,q2){return s2+(Number(q2.pts)||0)},0);
    var wrong=(d.qs||[]).filter(function(q){return q.ok===false}).length;
    var pend=(d.qs||[]).filter(function(q){return q.kind==='essay'&&q.score==null}).length;
    var inBox=!!document.getElementById('wkrevbox');
    var h=(inBox?'':'<div class="wkh" style="margin-top:6px"><h2>نتيجتك</h2><p>الدرجة: <b>'+esc(d.total)+'</b> من '+esc(mx)+' · اختيار من متعدد: '+esc(d.mcq_ok)+' من '+esc(d.mcq_n)+(wrong?(' · غلطت في '+wrong):'')+(pend?' · <b>جاري تصحيح الأسئلة المقالية…</b>':'')+'</p></div>');
    var list=(d.qs||[]).slice().sort(function(a,b){return (a.ok===false?0:1)-(b.ok===false?0:1)});
    list.forEach(function(q,i){
      var cls=q.ok===true?'ok':(q.ok===false?'no':'');
      h+='<div class="wkr '+cls+'"><b><span class="n">'+(i+1)+'</span> '+esc(q.body)+'</b>';
      if(q.kind==='mcq'){
        var opts=q.options||[],ch=q.choice,co=q.correct;
        h+='<div class="wkol">';
        for(var oi=0;oi<opts.length;oi++){
          var isCh=(ch!=null&&Number(ch)===oi), isCo=(co!=null&&Number(co)===oi);
          var k=isCo?'ok':(isCh?'bad':'');
          var lbl=isCo?'الإجابة الصح':(isCh?'اخترت ده':'');
          h+='<div class="wko '+(k||'')+'"><span class="ar">'+esc(AR[oi]||(oi+1))+'</span><span class="tx">'+esc(opts[oi]||'')+'</span>'+(lbl?'<span class="bd">'+lbl+'</span>':'')+'</div>';
        }
        h+='</div>';
        h+='<div class="lbl">إجابتك</div><div class="val '+(q.ok?'good':'bad')+'">'+esc(ch==null?'لم تُجب':((AR[ch]||'')+' '+(opts[ch]||'')))+'</div>';
        if(q.ok!==true)h+=helperBtn(q,ch);
      }else{
        h+='<div class="lbl">إجابتك</div><div class="val">'+esc(q.body_ans||'لم تُجب')+'</div>';
        if(q.score!=null)h+='<div class="lbl">درجة السؤال</div><div class="val">'+esc(q.score)+' من '+esc(q.pts)+'</div>';
        else h+='<div class="lbl">درجة السؤال</div><div class="val">جاري تصحيح الأسئلة المقالية…</div>';
        if(q.note)h+='<div class="lbl">ملاحظة</div><div class="val">'+esc(q.note)+'</div>';
        if(q.ok!==true)h+=helperBtn(q,null);
      }
      if(q.expl&&q.kind!=='mcq')h+='<div class="lbl">التوضيح</div><div class="val">'+esc(q.expl)+'</div>';
      h+='</div>';
    });
    box.innerHTML=h;
    if(pend>0){ WK.revTries=(WK.revTries||0)+1; if(WK.revTries<=6) setTimeout(function(){ if(WK.a) review(); },20000); }
    box.querySelectorAll('[data-expl]').forEach(function(btn){
      btn.onclick=function(){
        var pnl=document.getElementById('exp_'+btn.getAttribute('data-expl'));
        if(pnl)pnl.style.display=(pnl.style.display==='block')?'none':'block';
      };
    });
  }

  R['/weekly']=async function(){setTimeout(function(){info()},30);return shell()};

  var m0=window.menu;
  window.menu=function(){
    if(m0)try{m0()}catch(e){}
    try{
      var nav=document.getElementById('mnav')||document.querySelector('.menu')||document.getElementById('menu');
      if(!nav||!me||me.role==='admin')return;
      if(document.getElementById('wklnk'))return;
      var a=document.createElement('a');a.id='wklnk';a.href='#/weekly';a.textContent='امتحان الأسبوع';
      a.className='mi';nav.appendChild(a);
    }catch(e){}
  };
})();
