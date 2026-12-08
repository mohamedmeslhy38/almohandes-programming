/* adm2 — لوحة المهندس: شاشة واحدة هادية بأربع ضغطات كبيرة، وكل حاجة تانية تحت «المزيد».
   كل الأرقام من السيرفر، وكل تصحيح بيمر على دوال محمية (admin فقط). */
(function(){
  if(window.__adm2)return; window.__adm2=1;
  var O=R['/admin'];
  var AR=['أ','ب','ج','د'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function num(v){var x=Number(v);return isFinite(x)?x:0}
  function when(iso){try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return String(iso||'')}}
  function css(){
    if(document.getElementById('a2css'))return;
    var st=document.createElement('style'); st.id='a2css';
    st.textContent=''
    +'.a2{max-width:520px;margin:0 auto;padding:4px 2px 24px}'
    +'.a2 h1{font-size:1.35rem;margin:6px 0 2px;color:#0d1020}'
    +'.a2 .lead{color:#5b6178;font-size:.9rem;margin:0 0 14px;line-height:1.7}'
    +'.a2big{display:flex;align-items:center;gap:14px;text-decoration:none;background:#fff;border:1px solid #e3e6f0;border-radius:20px;padding:17px 15px;margin:0 0 12px;box-shadow:0 10px 24px rgba(20,24,50,.07);color:#0d1020;min-height:80px}'
    +'.a2big .ic{font-size:1.6rem;width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:#f2f0ff;flex:none}'
    +'.a2big .tx{flex:1;min-width:0}'
    +'.a2big .tx b{display:block;font-size:1.12rem;font-weight:800}'
    +'.a2big .tx span{display:block;color:#5b6178;font-size:.85rem;margin-top:4px;line-height:1.6}'
    +'.a2big .go{color:#7c3aed;font-weight:800;font-size:1.4rem;flex:none}'
    +'.a2nums{background:#f4f5fb;border:1px solid #e3e6f0;border-radius:14px;padding:12px 14px;color:#3b3f57;font-size:.9rem;line-height:1.9;margin:4px 0 14px}'
    +'.a2nums b{color:#0d1020}'
    +'.a2more{display:block;text-align:center;text-decoration:none;color:#4b2fd6;font-weight:800;border:1px dashed #cdd2ea;border-radius:14px;padding:13px;background:#fbfbff}'
    +'.a2c{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:14px;margin:10px 0;color:#0d1020}'
    +'.a2c h3{margin:0 0 6px;font-size:1.05rem}'
    +'.a2c .s{color:#5b6178;font-size:.84rem;line-height:1.75;margin:0 0 10px}'
    +'.a2btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:13px;background:#7c3aed;color:#fff;font-weight:800;font-size:.96rem;border:0;font-family:inherit;cursor:pointer;text-decoration:none}'
    +'.a2btn.ghost{background:#f2f0ff;color:#4b2fd6}'
    +'.a2btn[disabled]{opacity:.6}'
    +'.a2row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}'
    +'.a2f{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}'
    +'.a2chip{display:inline-block;font-size:.72rem;font-weight:800;padding:3px 9px;border-radius:99px;background:#eef0fb;color:#3b2a8f}'
    +'.a2chip.done{background:#d9f3e3;color:#12643f}.a2chip.need{background:#fdecec;color:#9b1c1c}'
    +'.a2chip.pending{background:#fbf0c6;color:#7a5b00}.a2chip.cheat{background:#efe0ff;color:#5b21b6}'
    +'.a2chip.open{background:#e6f0ff;color:#17457a}'
    +'.a2it{display:flex;gap:10px;justify-content:space-between;align-items:center;text-decoration:none;color:#0d1020;border:1px solid #e6e9f4;border-radius:14px;padding:12px;margin:8px 0;background:#fcfdff}'
    +'.a2it .l{min-width:0}.a2it .l b{display:block;font-size:.95rem}'
    +'.a2it .l i{font-style:normal;color:#5b6178;font-size:.8rem;display:block;margin-top:3px;line-height:1.6}'
    +'.a2it .r{font-weight:800;color:#4b2fd6;white-space:nowrap;font-size:.88rem;text-align:center}'
    +'.a2q{border:1px solid #e3e6f0;border-radius:16px;padding:13px;margin:12px 0;background:#fff;color:#0d1020}'
    +'.a2q>b{display:block;line-height:1.85;color:#0d1020;font-size:1rem;font-weight:700}'
    +'.a2o{display:flex;gap:8px;align-items:flex-start;border:1px solid #e2e6f3;border-radius:11px;padding:9px 11px;margin:6px 0;font-size:.95rem;line-height:1.7;color:#111;background:#fff}'
    +'.a2o .k{flex:none;width:22px;height:22px;border-radius:50%;background:#f1f2f8;color:#4b5068;display:flex;align-items:center;justify-content:center;font-size:12px}'
    +'.a2o.ok{border-color:#34d399;background:#ecfdf5}.a2o.ok .k{background:#34d399;color:#053b28}'
    +'.a2o.bad{border-color:#ef4444;background:#fef2f2}.a2o.bad .k{background:#ef4444;color:#fff}'
    +'.a2ans{background:#f7f8fc;border:1px solid #d8dced;border-radius:11px;padding:11px 13px;color:#111;font-size:17px;line-height:1.95;white-space:pre-wrap;word-break:break-word;margin:6px 0}'
    +'.a2ans.empty{color:#8a8fa3;font-size:15px}'
    +'.a2lbl{font-size:.78rem;color:#5b6178;margin-top:8px}'
    +'.a2ex{background:#f4f2ff;border:1px solid #ddd6ff;border-radius:11px;padding:10px 12px;color:#241a4d;font-size:.9rem;line-height:1.9;white-space:pre-wrap;margin-top:8px}'
    +'.a2in{width:100%;box-sizing:border-box;border:1px solid #dfe2ee;border-radius:11px;padding:10px;font-family:inherit;font-size:.95rem;color:#0d1020;background:#fff;margin-top:6px}'
    +'textarea.a2in{min-height:64px;resize:vertical}'
    +'.a2msg{font-size:.85rem;color:#5b6178;margin-top:6px;line-height:1.7}'
    +'.a2k{display:flex;gap:8px;flex-wrap:wrap}'
    +'.a2k>div{flex:1 1 110px}'
    +'.a2k label{display:block;font-size:.76rem;color:#4b5163;margin-bottom:4px}'
    +'.a2k input{width:100%;box-sizing:border-box;border:1px solid #dfe2ee;border-radius:10px;padding:9px;font-family:inherit;font-size:.95rem;color:#0d1020;background:#fff}'
    ;
    document.head.appendChild(st);
  }
  var CHIP={done:['done','مسلّم'],need:['need','محتاج مراجعتك'],pending:['pending','جاري التصحيح'],cheat:['cheat','مقفول بالغش'],open:['open','جاري'],reviewed:['done','اتعتمد']};
  function chip(c){var x=CHIP[c]||['','—'];return '<span class="a2chip '+x[0]+'">'+x[1]+'</span>'}
  var CAUSE={tab:'خرج من صفحة الامتحان (بدّل تطبيق أو قفل الشاشة)',back:'خرج من الامتحان (رجوع/رابط)',close:'قفل صفحة الامتحان',closed:'انقطع الاتصال فترة',copy:'نسخ',blur:'خرج من الصفحة',nav:'خرج من الامتحان',leave:'خرج من الامتحان'};
  function cause(c){return CAUSE[c]||(c?String(c):'غير معروف')}
  function back(t){return '<div class="a2f"><a class="a2btn ghost" href="#'+(t||'/admin')+'">‹ رجوع</a></div>'}

  /* ---------- الشاشة الرئيسية ---------- */
  async function home(){
    css();
    var r=await Promise.allSettled([sb.rpc('p_t_counts'),sb.rpc('p_adm_dx_state')]);
    var c=(r[0].status==='fulfilled'&&r[0].value&&r[0].value.data)||{};
    var st=(r[1].status==='fulfilled'&&r[1].value&&r[1].value.data)||{};
    var d=st.daily||{};
    var now=Date.now(),line;
    if(!d.exists)line='مش متجهز النهاردة · اضغط تجهّزه وتبعت';
    else{
      var op=d.opens?new Date(d.opens).getTime():0, cl=d.closes?new Date(d.closes).getTime():0;
      if(op&&now<op)line='جاهز · يفتح '+when(d.opens);
      else if(cl&&now>=cl)line='خلص · سلّم '+(d.submitted||0);
      else if((d.submitted||0)>0)line='شغال · دخل '+(d.entered||0)+' · سلّم '+d.submitted;
      else if((d.entered||0)>0)line='شغال · دخل '+(d.entered||0)+' · لسه محدش سلّم';
      else line='مفتوح · لسه محدش دخل';
    }
    var h='<div class="a2"><h1>لوحة المهندس</h1><p class="lead">كل حاجة من هنا بضغطة واحدة.</p>'
      +'<a class="a2big" href="#/admin/day"><span class="ic">📝</span><span class="tx"><b>امتحان اليوم</b><span>'+esc(line)+'</span></span><span class="go">›</span></a>'
      +(d.exists?'':'<div class="a2row" style="margin:-4px 0 10px"><button class="a2btn" type="button" id="a2dq">📤 جهّز وابعت امتحان النهاردة</button></div>')
      +'<a class="a2big" href="#/admin/students"><span class="ic">👥</span><span class="tx"><b>الطلاب</b><span>'+num(c.students)+' طالب · اضغط على أي طالب تشوف إجاباته</span></span><span class="go">›</span></a>'
      +'<a class="a2big" href="#/admin/results"><span class="ic">📊</span><span class="tx"><b>النتائج</b><span>كل المحاولات بدرجاتها'+(num(c.need)?(' · <b>'+num(c.need)+'</b> محتاج عينك'):'')+'</span></span><span class="go">›</span></a>'
      +'<a class="a2big" href="#/admin/cheat"><span class="ic">🛡️</span><span class="tx"><b>الغش</b><span>'+(num(c.locked_today)?('<b>'+num(c.locked_today)+'</b> خروج النهاردة'):'مفيش خروج النهاردة')+' · الإجمالي '+num(c.locked_all)+'</span></span><span class="go">›</span></a>'
      +'<div class="a2nums">النهاردة: الطلاب <b>'+num(c.students)+'</b> · دخلوا <b>'+num(c.entered)+'</b> · سلّموا <b>'+num(c.submitted)+'</b></div>'
      +'<a class="a2more" href="#/admin/more">المزيد ›</a></div>';
    setTimeout(function(){
      var b=document.getElementById('a2dq'); if(!b)return;
      b.onclick=async function(){
        var cfg={};try{var x=await sb.rpc('p_web_cfg');cfg=(x&&x.data)||{}}catch(e){}
        var mcq=(cfg.dmcq==null?10:cfg.dmcq), ess=(cfg.dess==null?5:cfg.dess);
        var box=document.createElement('div');
        box.style.cssText='position:fixed;inset:0;background:rgba(10,10,25,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px';
        box.innerHTML='<div style="background:#fff;border-radius:18px;padding:18px;max-width:420px;width:100%;text-align:right;box-shadow:0 18px 50px rgba(0,0,0,.3)">'
          +'<h3 style="margin:0 0 8px;font-size:18px">امتحان النهاردة</h3>'
          +'<p style="margin:6px 0;color:#4b5068;line-height:1.95">'+num(mcq)+' سؤال اختيار + '+num(ess)+' سؤال مقالي.<br>هيتبعت دلوقتي لطلاب الصف، ويقفل على ميعاد القفل اللي في إعداداتك.</p>'
          +'<div style="display:flex;gap:10px;margin-top:14px"><button class="a2btn" id="a2dqGo" type="button">ابعت</button><button class="a2btn ghost" id="a2dqNo" type="button">إلغاء</button></div>'
          +'<div class="a2msg" id="a2dqMsg" style="margin-top:8px"></div></div>';
        document.body.appendChild(box);
        document.getElementById('a2dqNo').onclick=function(){box.remove()};
        document.getElementById('a2dqGo').onclick=async function(){
          var g=document.getElementById('a2dqGo');g.disabled=true;g.textContent='ببعت…';
          var m=document.getElementById('a2dqMsg');m.textContent='بجهّز الامتحان وبيتبعت…';
          try{var y=await sb.rpc('p_adm_dx_now',{p_kind:'daily'});var dd=(y&&y.data)||{};m.textContent=(dd.ok===false)?('مش قادر: '+(dd.why||'')):'اتبعت ✓';}catch(e){m.textContent='تعذر الإرسال، جرّب تاني.'}
          setTimeout(function(){box.remove();location.hash='#/admin/day'},1600);
        };
      };
    },40);
    return h;
  }

  /* ---------- امتحان اليوم ---------- */
  async function day(){
    css();
    var r=await sb.rpc('p_adm_dx_state'), st=(r&&r.data)||{}, d=st.daily||{}, w=st.weekly||{}, c=st.cfg||{};
    var now=Date.now(),pill='مش متجهز',cls='';
    if(d.exists){
      var op=d.opens?new Date(d.opens).getTime():0, cl=d.closes?new Date(d.closes).getTime():0;
      if(op&&now<op){pill='جاهز · يفتح '+when(d.opens);cls='open'}
      else if(cl&&now>=cl){pill='خلص · سلّم '+num(d.submitted);cls='done'}
      else if(num(d.submitted)>0){pill='شغال · دخل '+num(d.entered)+' · سلّم '+num(d.submitted);cls='done'}
      else if(num(d.entered)>0){pill='شغال · دخل '+num(d.entered)+' · لسه محدش سلّم';cls='done'}
      else {pill='شغال · لسه محدش دخل';cls='open'}
    }
    var h='<div class="a2"><h1>امتحان اليوم</h1><p class="lead">امتحان واحد كل يوم، بيتجهز لوحده الساعة '+esc(c.hour==null?'21':c.hour)+'، أو تجهّزه انت دلوقتي.</p>'
      +'<div class="a2c"><h3>الحالة</h3><div class="a2row"><b style="font-size:1rem">'+esc(pill)+'</b></div>';
    if(d.exists){
      h+='<p class="s" style="margin:8px 0 0">'+esc(d.title||'امتحان اليوم')+'</p>'
       +((d.opens||d.closes)?('<p class="s">يفتح '+esc(d.opens?when(d.opens):'—')+' · يقفل '+esc(d.closes?when(d.closes):'—')+'</p>'):'')
       +'<div class="a2nums" style="margin:6px 0 0">اتدعوا <b>'+num(d.invited)+'</b> · دخلوا <b>'+num(d.entered)+'</b> · سلّموا <b>'+num(d.submitted)+'</b></div>';
      if(d.people&&d.people.length){
        h+='<div class="a2lbl">الطلاب</div>'+d.people.map(function(p){
          return '<div class="a2it"><span class="l"><b>'+esc(p.name||'طالب')+'</b><i>'+(p.done?'سلّم':'لسه ماسلّمش')+'</i></span></div>';
        }).join('');
      }
    }else{
      h+='<p class="s" style="margin:8px 0 0">مفيش امتحان متجهز النهاردة لحد دلوقتي.</p>'
       +'<div class="a2row"><button class="a2btn" type="button" id="a2now">جهّز وابعت</button></div><div class="a2msg" id="a2nowm"></div>';
    }
    h+='</div>';
    h+='<div class="a2c"><h3>إعدادات الامتحان</h3><p class="s">العدد والدرجات اللي هتتطبق على الامتحان الجاي (مش بتغيّر امتحان متجهز بالفعل).</p>'
      +'<div class="a2k">'
      +'<div><label>أسئلة الاختيار</label><input type="number" min="1" max="40" id="a2dmcq" value="'+esc(c.dmcq==null?'':c.dmcq)+'"></div>'
      +'<div><label>الأسئلة المقالية</label><input type="number" min="0" max="15" id="a2dess" value="'+esc(c.dess==null?'':c.dess)+'"></div>'
      +'<div><label>درجة الاختيار</label><input type="number" min="0.5" max="10" step="0.5" id="a2mmp" value="'+esc(c.mmp==null?'':c.mmp)+'"></div>'
      +'<div><label>درجة المقال</label><input type="number" min="0.5" max="10" step="0.5" id="a2mep" value="'+esc(c.mep==null?'':c.mep)+'"></div>'
      +'<div><label>ساعة الإرسال</label><input type="number" min="0" max="23" id="a2hour" value="'+esc(c.hour==null?'':c.hour)+'"></div>'
      +'</div><div class="a2row"><button class="a2btn" type="button" id="a2save">حفظ الإعدادات</button></div><div class="a2msg" id="a2savem"></div></div>';
    if(w.exists){
      h+='<div class="a2c"><h3>امتحان الأسبوع</h3><p class="s">'+esc(w.title||'')+'<br>يفتح '+esc(w.opens?when(w.opens):'—')+' · يقفل '+esc(w.closes?when(w.closes):'—')+'<br>دخلوا '+num(w.entered)+' · سلّموا '+num(w.submitted)+'</p>'
       +'<div class="a2row"><a class="a2btn ghost" href="#/admin/wk/'+esc(w.id)+'">تعديل امتحان الأسبوع</a></div></div>';
    }
    h+=back();
    setTimeout(function(){
      var b=document.getElementById('a2now');
      if(b)b.onclick=async function(){
        if(!confirm('متأكد إنك عايز تجهّز وتبعت امتحان النهاردة دلوقتي؟'))return;
        b.disabled=true;b.textContent='بجهّز…';
        var m=document.getElementById('a2nowm');m.textContent='بجهّز الامتحان…';
        try{var x=await sb.rpc('p_adm_dx_now',{p_kind:'daily'});m.textContent=(x&&x.data&&x.data.ok===false)?('مش قادر: '+(x.data.why||'')):'اتجهز ✓';}catch(e){m.textContent='تعذر التجهيز، جرّب تاني.'}
        setTimeout(function(){location.hash='#/admin/day';R['/admin'](['day']).then(function(v){document.getElementById('app').innerHTML=v;fx&&fx()})},2500);
      };
      var s=document.getElementById('a2save');
      if(s)s.onclick=async function(){
        s.disabled=true;s.textContent='بحفظ…';
        var m=document.getElementById('a2savem');
        var g=function(id){var e=document.getElementById(id);return e?Number(e.value):null};
        try{
          var x=await sb.rpc('p_web_cfg_set',{p:{dmcq:g('a2dmcq'),dess:g('a2dess'),mmp:g('a2mmp'),mep:g('a2mep'),hour:g('a2hour')}});
          var dd=(x&&x.data)||{};
          m.textContent=dd.ok?'تم الحفظ ✓':'مرفوض: '+(dd.why||'');
        }catch(e){m.textContent='تعذر الحفظ'}
        s.disabled=false;s.textContent='حفظ الإعدادات';
      };
    },30);
    return h;
  }

  /* ---------- النتائج ---------- */
  function attRow(x){
    var score=(x.done==null)?'—':(num(x.total)+' / '+num(x.mx));
    var sub=(x.done==null)?('دخل '+when(x.started)):when(x.done);
    return '<a class="a2it" href="#/admin/att/'+esc(x.a)+'"><span class="l"><b>'+esc(x.who)+' '+chip(x.chip)+'</b>'
      +'<i>'+esc(x.exam||'')+'</i><i>'+esc(sub)+(x.mcq_n?(' · اختيار '+num(x.mcq_ok)+'/'+num(x.mcq_n)):'')+'</i></span>'
      +'<span class="r">'+esc(score)+'</span></a>';
  }
  async function results(p){
    css();
    var r=await sb.rpc('p_t_attempts'), d=(r&&r.data)||{}, rows=d.rows||[];
    if(!d.ok)return '<div class="a2"><h1>النتائج</h1><div class="a2c">مش مسموح.</div></div>';
    var exams={};rows.forEach(function(x){if(x.exam)exams[x.exam]=1});
    var need=rows.filter(function(x){return x.need}).length;
    var h='<div class="a2"><h1>النتائج</h1><p class="lead">'+rows.length+' محاولة'+(need?(' · <b>'+need+'</b> محتاج عينك، فوق الأول'):' · مفيش حاجة محتاجة عينك')+'</p>'
      +'<div class="a2c"><div class="a2k">'
      +'<div><label>الامتحان</label><select id="a2fx" class="a2in"><option value="">كل الامتحانات</option>'
      +Object.keys(exams).map(function(k){return '<option value="'+esc(k)+'">'+esc(k)+'</option>'}).join('')+'</select></div>'
      +'<div><label>الطالب</label><input id="a2fs" class="a2in" placeholder="اكتب اسم الطالب"></div>'
      +'</div></div><div id="a2list" class="a2list">'+rows.map(attRow).join('')+'</div>'+back()+'</div>';
    setTimeout(function(){
      var fx=document.getElementById('a2fx'),fs=document.getElementById('a2fs'),box=document.getElementById('a2list');
      function draw(){
        var e=fx?fx.value:'',s=fs?(fs.value||'').trim():'';
        var out=rows.filter(function(x){return (!e||x.exam===e)&&(!s||String(x.who||'').indexOf(s)>=0||String(x.username||'').indexOf(s)>=0)});
        box.innerHTML=out.length?out.map(attRow).join(''):'<div class="a2c">مفيش نتائج بالفلتر ده.</div>';
      }
      if(fx)fx.onchange=draw; if(fs)fs.oninput=draw;
    },20);
    return h;
  }

  /* ---------- محاولة واحدة ---------- */
  async function att(p){
    css();
    var id=Number(p[1]);
    var r=await sb.rpc('p_t_attempt',{p_a:id}), d=(r&&r.data)||{};
    if(!d.ok)return '<div class="a2"><h1>المحاولة</h1><div class="a2c">مش لاقي المحاولة دي.</div>'+back('#/admin/results')+'</div>';
    var pend=(d.qs||[]).filter(function(q){return q.kind==='essay'&&q.score==null}).length;
    var prov=(d.qs||[]).filter(function(q){return q.kind==='essay'&&String(q.note||'').indexOf('تصحيح أولي')>=0}).length;
    var stc=d.locked?'cheat':(d.reviewed?'reviewed':(pend?'pending':(prov?'need':'done')));
    var h='<div class="a2"><h1>'+esc(d.who)+'</h1><p class="lead">'+esc(d.exam||'')+' · '+esc(d.done?('سلّم '+when(d.done)):('دخل '+when(d.started)))+'</p>'
      +'<div class="a2c"><div class="a2row"><b style="font-size:1.3rem;color:#4b2fd6">'+esc(d.total==null?'—':d.total)+'</b><span style="color:#5b6178">من '+esc(d.mx)+'</span>'
      +chip(stc)+'</div>'
      +'<p class="s" style="margin:8px 0 0">اختيار من متعدد: '+num(d.mcq_ok)+' من '+num(d.mcq_n)
      +(d.leaves?(' · مرات الخروج: '+num(d.leaves)):'')+'</p>'
      +(d.locked?('<p class="s" style="color:#5b21b6">اتقفل: '+esc(cause(d.cause))+(d.lock_at?(' · '+when(d.lock_at)):'')+'</p>'):'')
      +(d.reviewed?('<p class="s">اتعتمد منك '+when(d.reviewed)+'</p>'):'<div class="a2row"><button class="a2btn ghost" type="button" id="a2ok">اعتمد المحاولة (خلاص مش محتاجة عينك)</button></div><div class="a2msg" id="a2okm"></div>')
      +'</div>';
    (d.qs||[]).forEach(function(q,i){
      h+='<div class="a2q"><b><span style="color:#7c3aed">'+(i+1)+')</span> '+esc(q.body)+'</b>';
      if(q.kind==='mcq'){
        (q.options||[]).forEach(function(o,oi){
          var isC=(q.correct!=null&&Number(q.correct)===oi), isS=(q.choice!=null&&Number(q.choice)===oi);
          var k=isC?'ok':(isS?'bad':'');
          h+='<div class="a2o '+k+'"><span class="k">'+esc(AR[oi]||(oi+1))+'</span><span>'+esc(o)
            +(isC?' <b style="color:#12643f">— الإجابة الصح</b>':'')+(isS?' <b style="color:#9b1c1c">— اختار ده</b>':'')+'</span></div>';
        });
        h+='<div class="a2lbl">إجابته</div><div class="a2ans'+(q.choice==null?' empty':'')+'">'+esc(q.choice==null?'ماسابش إجابة':((AR[q.choice]||'')+' '+((q.options||[])[q.choice]||'')))+'</div>';
        if(q.expl||q.expl_map){var _em=q.expl_map||{},_pk=(q.choice!=null&&_em[String(q.choice)])?_em[String(q.choice)]:(q.expl||'');h+='<div class="a2lbl">شرح المساعد</div><div class="a2ex">'+esc(_pk)+'</div>';}
      }else{
        h+='<div class="a2lbl">إجابته (زي ما كتبها)</div><div class="a2ans'+(q.body_ans?'':' empty')+'">'+esc(q.body_ans||'مكتبش إجابة')+'</div>';
        if(q.ref)h+='<div class="a2lbl">الإجابة النموذجية</div><div class="a2ex">'+esc(q.ref)+'</div>';
        h+='<div class="a2lbl">درجة السؤال (من '+esc(q.pts)+')</div>'
          +'<div class="a2k"><div><input type="number" min="0" max="'+esc(q.pts)+'" step="0.5" class="a2in" id="a2sc_'+esc(q.qid)+'" value="'+esc(q.score==null?'':q.score)+'"></div></div>'
          +'<div class="a2lbl">ملاحظة الطالب هيشوفها في مراجعته</div>'
          +'<textarea class="a2in" id="a2nt_'+esc(q.qid)+'" placeholder="اكتب ملاحظتك للطالب…">'+esc(q.note||'')+'</textarea>'
          +'<div class="a2row"><button class="a2btn" type="button" data-save="'+esc(q.qid)+'">حفظ درجة السؤال</button></div><div class="a2msg" id="a2m_'+esc(q.qid)+'"></div>';
      }
      h+='</div>';
    });
    h+=back('#/admin/results')+'</div>';
    setTimeout(function(){
      var ok=document.getElementById('a2ok');
      if(ok)ok.onclick=async function(){
        ok.disabled=true;
        try{await sb.rpc('p_t_review',{p_a:id})}catch(e){}
        document.getElementById('a2okm').textContent='اتعتمدت ✓ ومش هتظهر في «محتاجة عينك»';
      };
      var bs=document.querySelectorAll('[data-save]');
      for(var i=0;i<bs.length;i++){
        (function(b){
          b.onclick=async function(){
            var qid=b.getAttribute('data-save');
            var sc=document.getElementById('a2sc_'+qid), nt=document.getElementById('a2nt_'+qid), m=document.getElementById('a2m_'+qid);
            var v=Number(sc.value);
            if(isNaN(v)){m.textContent='اكتب درجة صحيحة';return}
            b.disabled=true;b.textContent='بحفظ…';
            try{
              var x=await sb.rpc('p_t_grade',{p_a:id,p_q:Number(qid),p_score:v,p_note:(nt.value||'')});
              var dd=(x&&x.data)||{};
              if(dd.ok){m.textContent='اتحفظت ✓ · مجموع المحاولة دلوقتي '+dd.total+' من '+esc(d.mx)}
              else m.textContent='مش قادر أحفظ: '+(dd.why||'');
            }catch(e){m.textContent='تعذر الحفظ'}
            b.disabled=false;b.textContent='حفظ درجة السؤال';
          };
        })(bs[i]);
      }
    },30);
    return h;
  }

  /* ---------- الطلاب ---------- */
  async function stu(p){
    css();
    var uid=p[1];
    var r=await sb.rpc('p_t_student',{p_uid:uid}), d=(r&&r.data)||{};
    if(!d.ok)return '<div class="a2"><h1>الطالب</h1><div class="a2c">مش لاقي الطالب ده.</div>'+back('#/admin/students')+'</div>';
    var rows=(d.attempts||[]).filter(function(x){return x.uid===uid});
    var h='<div class="a2"><h1>'+esc(d.who)+'</h1><p class="lead">'+esc(d.username||'')+(d.phone?(' · <span dir="ltr">'+esc(d.phone)+'</span>'):'')+'</p>'
      +'<div class="a2c"><h3>محاولاته ('+rows.length+')</h3>'+(rows.length?rows.map(attRow).join(''):'<p class="s">لسه ماسلّمش حاجة.</p>')+'</div>'
      +back('#/admin/students')+'</div>';
    return h;
  }

  /* ---------- الغش ---------- */
  async function cheat(){
    css();
    var r=await sb.rpc('p_t_cheat'), d=(r&&r.data)||{}, rows=d.rows||[], evs=d.events||[];
    var h='<div class="a2"><h1>الغش</h1><p class="lead">كل مرة طالب خرج من صفحة الامتحان، بوقتها وسببها.</p>'
      +'<div class="a2nums">النهاردة: <b>'+num(d.today)+'</b> حدث خروج · الإجمالي: <b>'+num(d.all)+'</b></div>';
    h+='<div class="a2c"><h3>خروج النهاردة ('+evs.length+')</h3>';
    if(!evs.length)h+='<p class="s">مفيش أي خروج النهاردة.</p>';
    evs.forEach(function(x){
      h+='<a class="a2it" href="'+(x.a?('#/admin/att/'+esc(x.a)):'#/admin/cheat')+'"><span class="l"><b>'+esc(x.who)+'</b>'
        +'<i>'+esc(cause(x.cause))+'</i><i>'+esc(when(x.at))+(num(x.answered)?(' · كان جاوب '+num(x.answered)+' سؤال'):'')+'</i></span>'
        +'<span class="r">›</span></a>';
    });
    h+='</div>';
    h+='<div class="a2c"><h3>محاولات مقفولة ('+rows.length+')</h3>';
    if(!rows.length)h+='<p class="s">مفيش محاولة مقفولة دلوقتي.</p>';
    rows.forEach(function(x){
      h+='<a class="a2it" href="#/admin/att/'+esc(x.a)+'"><span class="l"><b>'+esc(x.who)+'</b>'
        +'<i>'+esc(x.exam||'')+'</i><i>'+esc(cause(x.cause))+(x.at?(' · '+when(x.at)):'')+'</i></span>'
        +'<span class="r">'+esc(x.total==null?'—':x.total)+'</span></a>';
    });
    h+='</div>';
    h+='<div class="a2c"><h3>القاعدة الحالية</h3><p class="s">الامتحان بيتقفل بس لما الطالب يبعد عن صفحة الامتحان ٢٥ ثانية أو أكتر (بدّل تطبيق، قفل الشاشة، أو قفل الصفحة). لمحة خروج، كيبورد الموبايل، أو نت بطيء مابيقفلوش. والطالب بيشوف سبب القفل.</p>'
      +'<div class="a2row"><a class="a2btn ghost" href="#/cheat">ملفات الغش التفصيلية</a></div></div>'
      +back()+'</div>';
    return h;
  }

  /* ---------- المزيد ---------- */
  function more(){
    css();
    var L=[['#/bank','🧪','بنك الأسئلة','الأسئلة وإجاباتها وتوقف اللي مش عاجبك'],
           ['#/admin/students','🎓','الطلاب والموافقات','قبول الطلبات وتغيير الصف'],
           ['#/admin/files','📁','الملفات','رفع ملفات الصفوف'],
           ['#/admin/bot','👥','مستخدمو البوت','الحظر والحدود'],
           ['#/admin/subs','📝','التسليمات القديمة','تصحيح التسليمات القديمة'],
           ['#/cheat','🛡️','ملفات الغش التفصيلية','تقارير الخروج والنسخ'],
           ['#/ctlsite','⚙️','إعدادات الموقع','الفتح والقفل والكلام الظاهر'],
           ['#/ctl','🧰','لوحة التحكم القديمة','كل الأدوات'],
           ['#/exams','📚','الامتحانات القديمة','امتحانات الموقع القديمة']];
    var h='<div class="a2"><h1>المزيد</h1><p class="lead">كل الأدوات التانية، بعيدة عن اللوحة اليومية.</p>';
    L.forEach(function(x){h+='<a class="a2big" href="'+x[0]+'"><span class="ic">'+x[1]+'</span><span class="tx"><b>'+x[2]+'</b><span>'+x[3]+'</span></span><span class="go">›</span></a>'});
    h+=back()+'</div>';
    return h;
  }

  /* ---------- ربط صفحة الطلاب القديمة بكل طالب ---------- */
  function linkStudents(){
    try{
      if(!/^#\/admin\/students/.test(location.hash))return;
      sb.rpc('p_t_students').then(function(r){
        var rows=((r&&r.data)||{}).rows||[];
        if(!rows.length)return;
        var byUser={},byName={};
        rows.forEach(function(s){if(s.username)byUser[String(s.username).trim()]=s.uid;if(s.who)byName[String(s.who).trim()]=s.uid});
        var trs=document.querySelectorAll('#app table tr');
        for(var i=0;i<trs.length;i++){
          var tr=trs[i]; if(tr.dataset.a2)continue; tr.dataset.a2='1';
          var tds=tr.querySelectorAll('td'); if(!tds.length)continue;
          var uid=null;
          for(var j=0;j<tds.length;j++){var t=(tds[j].textContent||'').trim();if(byUser[t]){uid=byUser[t];break}if(byName[t]){uid=byName[t];break}}
          if(!uid)continue;
          var td=document.createElement('td');
          td.innerHTML='<a class="a2btn ghost" style="min-height:34px;padding:0 12px;font-size:.82rem" href="#/admin/stu/'+uid+'">إجاباته</a>';
          tr.appendChild(td);
        }
      }).catch(function(){});
    }catch(e){}
  }

  R['/admin']=async function(p){
    p=p||[];
    if(typeof me==='undefined'||!me||!me.admin)return O(p);
    var k=p[0]||'';
    if(!k)return home();
    if(k==='day')return day();
    if(k==='results')return results(p);
    if(k==='att')return att(p);
    if(k==='stu')return stu(p);
    if(k==='cheat')return cheat();
    if(k==='more')return more();
    var h=await O(p);
    if(k==='students')setTimeout(linkStudents,350);
    return h;
  };
})();
