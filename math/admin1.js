/* لوحة تحكم واحدة: حالة الامتحانات أولاً، وبعدها بنك الأسئلة والبوت والطلاب بنفس الترتيب في كل صفحة.
   كل الأرقام من قاعدة البيانات لحظيًا، وكل حفظ يمر على دوال السيرفر المحمية. */
(function(){
  if(window.__adm1)return;window.__adm1=1;
  var st=document.createElement('style');
  st.textContent=
   '.adm{max-width:900px;margin:0 auto;padding-bottom:10px}'
  +'.adm .admnav{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}'
  +'.adm .admnav::-webkit-scrollbar{display:none}'
  +'.adm .admnav a{flex:none;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;text-decoration:none;border-radius:99px;padding:8px 13px;font-size:.85rem;font-weight:700;white-space:nowrap}'
  +'.adm .admnav a.on{background:#7c3aed;border-color:#7c3aed}'
  +'.adm .card{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:14px;margin:10px 0;box-shadow:0 8px 22px rgba(20,24,50,.06);color:#0d1020}'
  +'.adm h3{margin:0 0 4px;font-size:1.05rem;color:#0d1020}'
  +'.adm .sub{color:#5b6178;font-size:.83rem;line-height:1.7;margin:0 0 10px}'
  +'.adm .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}'
  +'.adm label{display:block;font-size:.78rem;color:#4b5163;margin-bottom:4px}'
  +'.adm input[type=number]{width:100%;box-sizing:border-box;border:1px solid #dfe2ee;border-radius:10px;padding:8px;font-family:inherit;font-size:.95rem;color:#0d1020;background:#fff}'
  +'.adm .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}'
  +'.adm .btn{min-height:40px;padding:0 14px;font-weight:800;border-radius:11px}'
  +'.adm .pill{display:inline-block;padding:4px 10px;border-radius:99px;font-size:.76rem;font-weight:700;background:#eef0fb;color:#3b2a8f}'
  +'.adm .pill.on{background:#d9f3e3;color:#12643f}.adm .pill.off{background:#fdecec;color:#9b1c1c}.adm .pill.wait{background:#fbf0c6;color:#7a5b00}'
  +'.adm .line{font-size:.88rem;color:#3b3f57;line-height:1.95}'
  +'.adm .line b{color:#12162a}'
  +'.adm ul{margin:8px 0 0;padding-inline-start:18px;font-size:.88rem;line-height:1.9;color:#2b3050}'
  +'.adm .links{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:6px}'
  +'.adm .links a{display:block;text-decoration:none;background:#f4f6ff;border:1px solid #e2e6f7;border-radius:12px;padding:11px 12px;color:#1d2a5c;font-weight:800;font-size:.88rem;text-align:center}'
  +'.adm .links a span{display:block;font-weight:600;font-size:.74rem;color:#5b6178;margin-top:3px}'
  +'.adm details{margin-top:12px}'
  +'.adm details>summary{cursor:pointer;font-weight:800;font-size:.9rem;padding:12px;border-radius:12px;background:#f4f6ff;border:1px solid #e2e6f7;color:#1d2a5c}'
  +'.adm .xcard{display:block;text-decoration:none;color:inherit;border:1px solid #e6e9f4;border-radius:14px;padding:11px;margin:8px 0;background:#fcfdff}'
  +'.adm .xcard b{font-size:.95rem}'
  +'.adm .xcard .m{font-size:.8rem;color:#5b6178;margin-top:4px;display:flex;gap:10px;flex-wrap:wrap}'
  +'.adm .tag{display:inline-block;border-radius:99px;padding:2px 9px;font-size:.72rem;font-weight:700;background:#eef0fb;color:#3b2a8f}'
  +'.adm .tag.good{background:#d9f3e3;color:#12643f}.adm .tag.bad{background:#fdecec;color:#9b1c1c}'
  +'.adm .msg{margin-top:8px;font-size:.84rem;color:#5b6178;line-height:1.8}';
  document.head.appendChild(st);

  function esc2(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function qword(n){n=Number(n)||0;if(n===1)return 'سؤال واحد';if(n===2)return 'سؤالان';if(n>=3&&n<=10)return n+' أسئلة';if(n>=11&&n<=99)return n+' سؤالاً';return n+' سؤال'}
  function when(iso){try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return String(iso||'')}}
  function val(id){var e=document.getElementById(id);return e?Number(e.value):null}

  var NAV=[['','🏠 لوحة التحكم','حالة الامتحانات'],['qb','🧪 مراجعة الأسئلة','البنك والفصول'],['bot','👥 مستخدمو البوت','الحظر والحدود'],['students','🎓 الطلاب','الطلبات والصفوف'],['files','📁 الملفات','رفع ومتابعة'],['subs','📝 التسليمات','تصحيح ومراجعة']];
  function admNav(a,pn){
    return '<div class="adm"><div class="admnav">'+NAV.map(function(x){
      var on=(String(a||'')===x[0])?' on':'';
      return '<a class="'+on.trim()+'" href="#/admin'+(x[0]?'/'+x[0]:'')+'">'+x[1]+(x[0]==='students'&&pn?' ('+pn+')':'')+'</a>';
    }).join('')+'</div></div>';
  }
  try{window.subnav=function(a,pn){return admNav(a,pn)}}catch(e){}

  function cfgCard(){
    return '<div class="card" id="admdcard"><h3>امتحان اليوم (البوت)</h3>'
      +'<p class="sub">العدد والدرجات اللي هتتطبق على الامتحان الجاي. الحفظ مش بيغيّر امتحان متجهز بالفعل.</p>'
      +'<div class="g2">'
      +'<div><label>عدد أسئلة الاختيار</label><input type="number" id="adm_dmcq" min="1" max="40"></div>'
      +'<div><label>عدد الأسئلة المقالية</label><input type="number" id="adm_dess" min="0" max="15"></div>'
      +'<div><label>درجة كل اختيار</label><input type="number" id="adm_mmp" min="0.5" max="10" step="0.5"></div>'
      +'<div><label>درجة كل مقال</label><input type="number" id="adm_mep" min="0.5" max="10" step="0.5"></div>'
      +'<div><label>ساعة الإرسال (٢١)</label><input type="number" id="adm_hour" min="0" max="23"></div>'
      +'</div><div class="row"><button class="btn" id="admsave1" type="button">حفظ الإعدادات</button><button class="btn ghost" id="admnow1" type="button">جهّز وابعت دلوقتي</button><span class="pill" id="adm_dstate">…</span></div>'
      +'<div class="line" id="adm_dbody"></div></div>'
      +'<div class="card" id="admwcard"><h3>امتحان الأسبوع</h3>'
      +'<p class="sub">بيفتح الجمعة ٤ العصر ويقفل السبت ١٢ بالليل، والنافذة دي مفروضة من السيرفر.</p>'
      +'<div class="g2">'
      +'<div><label>عدد أسئلة الاختيار</label><input type="number" id="adm_wmcq" min="1" max="40"></div>'
      +'<div><label>عدد الأسئلة المقالية</label><input type="number" id="adm_wess" min="0" max="15"></div>'
      +'<div><label>درجة كل اختيار</label><input type="number" id="adm_wmmp" min="0.5" max="10" step="0.5"></div>'
      +'<div><label>درجة كل مقال</label><input type="number" id="adm_wmep" min="0.5" max="10" step="0.5"></div>'
      +'</div><div class="row"><button class="btn" id="admsave2" type="button">حفظ إعدادات الأسبوع</button><button class="btn ghost" id="admnow2" type="button">جهّز امتحان الأسبوع</button><span class="pill" id="adm_wstate">…</span></div>'
      +'<div class="line" id="adm_wbody"></div></div>';
  }

  function fillCfg(c){
    if(!c)return;
    var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v};
    set('adm_dmcq',c.dmcq);set('adm_dess',c.dess);set('adm_mmp',c.mmp);set('adm_mep',c.mep);set('adm_hour',c.hour);
    set('adm_wmcq',c.wmcq);set('adm_wess',c.wess);set('adm_wmmp',c.wmmp);set('adm_wmep',c.wmep);
  }

  function tgtName(t){return t==='g1'?'الصف الأول':(t==='bac'?'الصف الثاني بكالوريا':'كل الصفوف')}
  function toLocalInput(iso){try{if(!iso)return '';var d=new Date(iso);if(isNaN(d.getTime()))return '';var p2=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'T'+p2(d.getHours())+':'+p2(d.getMinutes())}catch(e){return ''}}

  async function wkEdit(id){
    var r=await sb.rpc('p_adm_wk_get',{p_id:id});
    var d=(r&&r.data)||{};
    if(!d.ok)return '<div class="adm"><div class="card">الامتحان مش موجود.</div><div class="row"><a class="btn ghost" href="#/admin">رجوع</a></div></div>';
    var e=d.ex||{}, qs=d.qs||[];
    var st={none:'مفيش',notyet:'لسه مفتحش',open:'مفتوح الآن',closed:'مقفول'}[e.window||e.state]||e.window||e.state||'';
    var inp='width:100%;box-sizing:border-box;border:1px solid #dfe2ee;border-radius:10px;padding:8px;font-family:inherit;font-size:.95rem;color:#0d1020;background:#fff';
    var h='<div class="adm"><div class="card"><h3>تعديل امتحان الأسبوع</h3>'
      +'<p class="sub">'+esc2(e.title||'')+' · '+esc2(st)+' · '+qword(e.nq)+' · من '+esc2(e.max)+' · سلّموا '+esc2(e.submitted)+'</p>'
      +'<p class="sub" style="margin-top:-6px">اختيار: '+esc2(e.nq_mcq||0)+' سؤال ('+esc2(e.max_mcq||0)+' درجة) · مقالي: '+esc2(e.nq_essay||0)+' سؤال ('+esc2(e.max_essay||0)+' درجة)</p>'
      +'<label>اسم الامتحان</label><input id="wkT" type="text" value="'+esc2(e.title||'')+'" style="'+inp+'">'
      +'<label>الصف المستهدف</label><select id="wkG" style="'+inp+'">'
      +'<option value="all"'+(e.target==='all'?' selected':'')+'>كل الصفوف</option>'
      +'<option value="bac"'+(e.target==='bac'?' selected':'')+'>الصف الثاني بكالوريا</option>'
      +'<option value="g1"'+(e.target==='g1'?' selected':'')+'>الصف الأول</option></select>'
      +'<label>يفتح</label><input id="wkO" type="datetime-local" value="'+toLocalInput(e.opens)+'" style="'+inp+'">'
      +'<label>يقفل</label><input id="wkC" type="datetime-local" value="'+toLocalInput(e.closes)+'" style="'+inp+'">'
      +'<div class="row"><button class="btn" type="button" id="wkSave">حفظ</button><a class="btn ghost" href="#/admin">رجوع</a></div><div class="msg" id="wkMsg"></div></div>'
      +'<div class="card"><h3>الأسئلة</h3>'+(qs.length?qs.map(function(q){return '<div class="line" style="margin:8px 0"><b>س'+esc2(q.ord)+'</b> ('+(q.kind==='mcq'?'اختيار':'مقالي')+') '+esc2(q.body||'')+' — الدرجة <input type="number" step="0.5" min="0" value="'+esc2(q.points)+'" data-q="'+esc2(q.id)+'" class="wkP" style="width:74px;padding:6px;border-radius:8px;border:1px solid #dfe2ee"></div>'}).join(''):'<div class="line">مفيش أسئلة.</div>')+'</div>'
      +'<div class="card"><h3>حذف</h3><div class="line">ينفع تحذفه في أي وقت، حتى لو فيه تسليمات. قبل الحذف بيتاخد نسخة كاملة من الامتحان وكل إجابات الطلاب في جدول نسخ احتياطي.</div><div class="row"><button class="btn ghost" type="button" id="wkDel">حذف الامتحان</button></div><div class="msg" id="wkDelMsg"></div></div></div>';
    setTimeout(function(){
      var sb2=document.getElementById('wkSave');
      if(sb2)sb2.onclick=async function(){
        sb2.disabled=true;
        var t=document.getElementById('wkT').value,g=document.getElementById('wkG').value;
        var o=document.getElementById('wkO').value,c=document.getElementById('wkC').value;
        var r2=await sb.rpc('p_adm_wk_save',{p_id:id,p_title:t,p_target:g,p_opens:o?new Date(o).toISOString():null,p_closes:c?new Date(c).toISOString():null});
        var pts=[].slice.call(document.querySelectorAll('.wkP'));
        for(var i=0;i<pts.length;i++){await sb.rpc('p_adm_wk_q',{p_id:id,p_qid:+pts[i].getAttribute('data-q'),p_points:+pts[i].value});}
        document.getElementById('wkMsg').textContent=(r2&&r2.data&&r2.data.ok)?'تم الحفظ ✓':'مش قادر أحفظ';
        sb2.disabled=false;
      };
      var dl=document.getElementById('wkDel');
      if(dl)dl.onclick=async function(){
        var m=document.getElementById('wkDelMsg');m.textContent='بجهّز الحذف…';dl.disabled=true;
        var ri=await sb.rpc('p_adm_dx_delinfo',{p_id:id}),di=(ri&&ri.data)||{};
        if(!di.ok){m.textContent='مش قادر أقرا الامتحان';dl.disabled=false;return}
        if(!confirm('هيتمسح «'+(di.title||'امتحان الأسبوع')+'» ومعاه درجات '+di.students+' طالب. تكمل؟')){m.textContent='اتلغى الحذف';dl.disabled=false;return}
        var r3=await sb.rpc('p_adm_dx_del',{p_id:id});
        if(r3&&r3.data&&r3.data.ok){m.textContent='اتحذف ✓ والنسخة الاحتياطية محفوظة';setTimeout(function(){location.hash='#/admin'},900);}
        else{m.textContent='مش قادر أحذف';dl.disabled=false}
      };
    },30);
    return h;
  }

  function renderDx(s){
    if(!s||!s.ok)return;
    fillCfg(s.cfg);
    var d=s.daily||{},w=s.weekly||{};

  function scTxt2(s,o){
    if(!s.done) return 'لسه ماسلّمش';
    var mx=(o&&o.max!=null)?+o.max:null;
    var tot=(s.total!=null?s.total:s.score);
    var base='الدرجة '+esc2(tot)+(mx!=null?('/'+esc2(mx)):'');
    var em=(o&&o.essay_max!=null)?+o.essay_max:0;
    if(em>0){
      var mm=(o.mcq_max!=null)?+o.mcq_max:(mx!=null?mx-em:null);
      var mo=(s.mcq_ok!=null)?s.mcq_ok:'—';
      var mn=(s.mcq_n!=null)?s.mcq_n:(mm!=null?mm:'—');
      var es=(s.essay_score==null?'—':s.essay_score);
      base+='<div style="color:#5b6178;font-size:.82rem;line-height:1.6">اختيار '+esc2(mo)+'/'+esc2(mn)+' + مقالي '+esc2(es)+'/'+esc2(em)+'</div>';
    }
    return base;
  }
    var dp=document.getElementById('adm_dstate');
    if(dp){dp.className='pill '+(d.exists?'on':'wait');dp.textContent=d.exists?('متجهز · '+qword(d.nq)+' · من '+d.max):'مش متجهز'}
    var db=document.getElementById('adm_dbody');
    if(db){
      var h='';
      if(d.exists){
        if(d.opens||d.closes)h+='<div>يفتح: <b>'+(d.opens?esc2(when(d.opens)):'—')+'</b> · يقفل: <b>'+(d.closes?esc2(when(d.closes)):'—')+'</b></div>';
        h+='<div>اتدعوا: <b>'+(d.invited||0)+'</b> · دخلوا: <b>'+(d.entered||0)+'</b> · سلّموا: <b>'+(d.submitted||0)+'</b></div>';
        if(d.people&&d.people.length)h+='<ul>'+d.people.map(function(p){return '<li>'+esc2(p.name||'طالب')+' — '+(p.done?'سلّم':'لسه')+'</li>'}).join('')+'</ul>';
        if(d.scores&&d.scores.length)h+='<ul>'+d.scores.map(function(x){return '<li>'+esc2(x.name)+' — '+scTxt2(x,d)+'</li>'}).join('')+'</ul>';
      }else h+='<div>مفيش امتحان متجهز النهاردة لحد دلوقتي. هيتجهز لوحده في ميعاده، أو اضغط «جهّز وابعت دلوقتي».</div>';
      if(d.exists)h+='<div class="row"><button class="btn ghost" type="button" id="adm_ddel">حذف امتحان اليوم</button></div><div class="msg" id="adm_ddelMsg"></div>';
      db.innerHTML=h;
      var ddl=document.getElementById('adm_ddel');
      if(ddl)ddl.onclick=async function(){
        var m2=document.getElementById('adm_ddelMsg');m2.textContent='بجهّز الحذف…';ddl.disabled=true;
        var ri=await sb.rpc('p_adm_dx_delinfo',{p_id:d.id}),di=(ri&&ri.data)||{};
        if(!di.ok){m2.textContent='مش قادر أقرا الامتحان';ddl.disabled=false;return}
        if(!confirm('هيتمسح «'+(di.title||'امتحان اليوم')+'» ومعاه درجات '+di.students+' طالب. تكمل؟')){m2.textContent='اتلغى الحذف';ddl.disabled=false;return}
        var r4=await sb.rpc('p_adm_dx_del',{p_id:d.id});
        if(r4&&r4.data&&r4.data.ok){m2.textContent='اتحذف ✓ والنسخة الاحتياطية محفوظة';loadDx();}
        else{m2.textContent='مش قادر أحذف';ddl.disabled=false}
      };
    }
    var wp=document.getElementById('adm_wstate');
    if(wp){var map={none:['wait','مفيش امتحان'],notyet:['wait','لسه مفتحش'],open:['on','مفتوح الآن'],closed:['off','مقفول']};var m=map[w.window||'none']||map.none;wp.className='pill '+m[0];wp.textContent=m[1]}
    var wb=document.getElementById('adm_wbody');
    if(wb){
      var x='';
      if(w.exists){x+='<div>يفتح: <b>'+esc2(when(w.opens))+'</b> · يقفل: <b>'+esc2(when(w.closes))+'</b></div><div>'+qword(w.nq)+' · من <b>'+w.max+'</b> · دخلوا '+w.entered+' · سلّموا '+w.submitted+'</div><div>الصف المستهدف: <b>'+esc2(tgtName(w.target))+'</b> · <a class="btn ghost" href="#/admin/wk/'+w.id+'">تعديل الامتحان</a></div>'}
      else x+='<div>مفيش امتحان أسبوعي متجهز لحد دلوقتي.</div>';
      if(w.scores&&w.scores.length)x+='<ul>'+w.scores.map(function(s2){return '<li>'+esc2(s2.name)+' — '+scTxt2(s2,w)+'</li>'}).join('')+'</ul>';
      wb.innerHTML=x;
    }
  }

  function renderBank(b){
    var el=document.getElementById('admbank');
    if(!el)return;
    if(!b||!b.ok){el.innerHTML='<div class="line">تعذر قراءة بنك الأسئلة.</div>';return}
    var ch=b.chapters||[],om=0,oe=0,tm=0,te=0,real=0,empty=0,un=0;
    ch.forEach(function(c){
      var m=Number(c.mcq_on||0),e=Number(c.essay_on||0);
      om+=m;oe+=e;tm+=Number(c.mcq||0);te+=Number(c.essay||0);
      if(c.ch){real++;if(m+e===0)empty++}else un+=m+e;
    });
    var h='<div class="line">اختيار متاح: <b>'+om+'</b> · مقال متاح: <b>'+oe+'</b> · من إجمالي <b>'+(tm+te)+'</b> سؤال في <b>'+real+'</b> فصل'
      +(empty?' · فصول من غير أسئلة: <b>'+empty+'</b>':'')
      +(un?' · بدون فصل: <b>'+un+'</b>':'')+'</div>';
    h+='<div class="links"><a href="#/admin/qb">راجع الأسئلة<span>تشوف كل سؤال وإجابته وتوقف اللي مش عاجبك</span></a></div>';
    el.innerHTML=h;
  }

  async function loadDx(){
    try{var r=await sb.rpc('p_adm_dx_state');if(r&&r.data)renderDx(r.data)}catch(e){}
  }
  async function loadBank(){
    try{var r=await sb.rpc('p_adm_qb_stat');if(r&&r.data)renderBank(r.data)}catch(e){}
  }

  async function saveCfg(p,btn){
    if(btn){btn.disabled=true;btn.textContent='جارٍ الحفظ…'}
    try{
      var r=await sb.rpc('p_web_cfg_set',{p:p}),d=(r&&r.data)||{};
      if(d.ok){fillCfg(d.cfg);loadDx();if(btn)btn.textContent='تم الحفظ ✓'}
      else if(btn)btn.textContent='مرفوض: '+(d.why||'خطأ');
    }catch(e){if(btn)btn.textContent='تعذر الحفظ'}
    setTimeout(function(){if(btn){btn.disabled=false;btn.textContent=(btn.id==='admsave1')?'حفظ الإعدادات':'حفظ إعدادات الأسبوع'}},2500);
  }
  async function genNow(kind,btn){
    if(!confirm('متأكد إنك عايز تجهّز وتبعت الامتحان دلوقتي؟'))return;
    if(btn){btn.disabled=true;btn.textContent='جارٍ التجهيز…'}
    try{await sb.rpc('p_adm_dx_now',{p_kind:kind})}catch(e){}
    setTimeout(function(){if(btn)btn.disabled=false;loadDx()},4000);
  }
  window.admSave1=function(b){saveCfg({dmcq:val('adm_dmcq'),dess:val('adm_dess'),mmp:val('adm_mmp'),mep:val('adm_mep'),hour:val('adm_hour')},b)};
  window.admSave2=function(b){saveCfg({wmcq:val('adm_wmcq'),wess:val('adm_wess'),wmmp:val('adm_wmmp'),wmep:val('adm_wmep')},b)};
  window.admNow=function(k,b){genNow(k,b)};

  function bindHome(){
    var s1=document.getElementById('admsave1'),s2=document.getElementById('admsave2'),n1=document.getElementById('admnow1'),n2=document.getElementById('admnow2');
    if(s1&&!s1.dataset.b){s1.dataset.b='1';s1.onclick=function(){window.admSave1(s1)}}
    if(s2&&!s2.dataset.b){s2.dataset.b='1';s2.onclick=function(){window.admSave2(s2)}}
    if(n1&&!n1.dataset.b){n1.dataset.b='1';n1.onclick=function(){window.admNow('daily',n1)}}
    if(n2&&!n2.dataset.b){n2.dataset.b='1';n2.onclick=function(){window.admNow('weekly',n2)}}
  }

  async function home(){
    var day=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date());
    var res=await Promise.allSettled([
      sb.rpc('p_adm_dx_state'), sb.rpc('p_adm_qb_stat'),
      sb.from('p_exams').select('*').order('id',{ascending:false}),
      sb.from('p_profiles').select('id,approved').eq('role','student'),
      sb.from('p_attempts').select('id'),
      sb.from('p_visits').select('*',{count:'exact',head:true}).eq('day',day),
      sb.from('p_files').select('id,size')
    ]);
    function d(i,fb){return res[i].status==='fulfilled'?res[i].value:fb}
    var dx=d(0,{data:null}),bk=d(1,{data:null});
    var ex=(d(2,{data:[]}).data)||[],us=(d(3,{data:[]}).data)||[],at=(d(4,{data:[]}).data)||[];
    var vt=d(5,{count:0}).count,fl=(d(6,{data:[]}).data)||[];
    var pn=us.filter(function(u){return !u.approved}).length;
    var mb=fl.reduce(function(s,f){return s+(+f.size||0)},0)/1048576;

    var cards=ex.slice(0,5).map(function(x){
      var na=at.filter(function(a){return a.exam_id==x.id}).length;
      var o=(typeof xst==='function'?xst(x)=='open':false);
      return '<a class="xcard" href="#/ex/'+x.id+'"><b>'+esc2(x.title)+'</b> <span class="tag '+(o?'good':'bad')+'">'+(o?'مفتوح':'مغلق')+'</span><div class="m"><span>'+(x.duration_min||0)+' دقيقة</span><span>'+na+' تسليم</span></div></a>';
    }).join('');

    var h='<div class="adm">'
      +'<div class="card"><h3>أهلاً يا هندسة 👋</h3><p class="sub">دي لوحة التحكم الوحيدة. بتبدأ بحالة الامتحانات النهاردة، وبعدها بنك الأسئلة، وبعدها البوت والطلاب والملفات — بنفس الترتيب في كل صفحة.</p>'
      +'<div class="g2">'
      +'<div class="tag good" style="padding:10px;text-align:center;font-size:.9rem">'+(us.length)+'<br><span style="font-weight:600">طالب مسجّل</span></div>'
      +'<div class="tag" style="padding:10px;text-align:center;font-size:.9rem">'+(vt||0)+'<br><span style="font-weight:600">زائر اليوم</span></div>'
      +'<div class="tag" style="padding:10px;text-align:center;font-size:.9rem">'+at.length+'<br><span style="font-weight:600">تسليم اختبارات الموقع</span></div>'
      +'<div class="tag" style="padding:10px;text-align:center;font-size:.9rem">'+fl.length+'<br><span style="font-weight:600">ملفات مرفوعة</span></div>'
      +'</div>'
      +(pn?'<div class="row"><a class="btn" href="#/admin/students">🔔 '+pn+' طلب تسجيل بانتظار موافقتك</a></div>':'')
      +'</div>'
      +cfgCard()
      +'<div class="card"><h3>بنك الأسئلة</h3><p class="sub">كل الأسئلة اللي الامتحانات بتتسحب منها.</p><div id="admbank"><div class="line">جاري التحميل…</div></div></div>'
      +'<div class="card"><h3>الوصول السريع</h3><div class="links">'
      +'<a href="#/admin/qb">مراجعة الأسئلة<span>وقف أي سؤال مش عاجبك</span></a>'
      +'<a href="#/admin/bot">مستخدمو البوت<span>مين دخل، حظر، حدود</span></a>'
      +'<a href="#/admin/students">الطلاب<span>الطلبات والصفوف</span></a>'
      +'<a href="#/admin/files">الملفات<span>رفع ومتابعة</span></a>'
      +'<a href="#/admin/subs">التسليمات<span>تصحيح ومراجعة</span></a>'
      +'</div></div>'
      +'<details id="admadv"><summary>إعدادات متقدمة</summary><div style="margin-top:10px">'
      +'<div class="card"><b>المنصة</b><div class="line">'+(typeof OPEN!=='undefined'&&OPEN?'مفتوحة للطلبة':'مقفولة مؤقتًا')+'</div><div class="row"><button class="btn ghost" type="button" onclick="toggleOpen()">'+(typeof OPEN!=='undefined'&&OPEN?'اقفل المنصة':'افتح المنصة')+'</button></div></div>'
      +'<div class="card"><b>مساحة الملفات</b><div class="line">'+mb.toFixed(1)+' ميجا من 1024 ميجا</div></div>'
      +'<div class="card"><b>الاختبارات العادية</b><div class="line">'+(ex.length?('عندك '+ex.length+' اختبار في المنصة'):'مفيش اختبارات عادية. الامتحانات اليومية والأسبوعية بتتجهز لوحدها من البنك.')+'</div>'+(cards?'<div style="margin-top:8px">'+cards+'</div>':'')
      +'<div class="row"><button class="btn" type="button" onclick="openNew()">➕ اختبار جديد</button><a class="btn ghost" href="#/exams">كل الاختبارات</a></div></div>'
      +'</div></details></div>';
    setTimeout(function(){bindHome();loadDx();loadBank()},20);
    return h;
  }

  var ORIG=R['/admin'];
  R['/admin']=async function(p){
    p=p||[];
    if(!me||!me.admin)return need();
    var k=p[0]||'';
    if(!k)return await home();
    if(k==='qb')return (window.qbrPage?window.qbrPage():'<div class="adm"><div class="card">جاري التحميل…</div></div>');
    if(k==='bot')return await R['/ctlusers']();
    if(k==='students')return await adminStudents();
    if(k==='files')return await adminFiles();
    if(k==='subs')return await adminSubs();
    if(k==='wk')return await wkEdit(+p[1]);
    if(k==='exam')return await adminExam(+p[1]);
    return await home();
  };
})();
