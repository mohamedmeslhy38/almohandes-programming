/* لوحة الامتحانات في لوحة تحكم المهندس: إعدادات العدد والدرجات + الحالة الحقيقية + أزرار التجهيز
   كل القراءات من قاعدة البيانات مباشرة، وكل حفظ يمر على دوال السيرفر المحمية. */
(function(){
  if(window.__dxc)return;window.__dxc=1;
  var st=document.createElement('style');
  st.textContent=
   '.dxc{max-width:860px;margin:14px auto;padding:0 2px}'
  +'.dxc .card{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:16px;margin:12px 0;box-shadow:0 8px 22px rgba(20,24,50,.06);color:#0d1020}'
  +'.dxc h3{margin:0 0 4px;font-size:1.1rem;color:#0d1020}'
  +'.dxc .sub{color:#5b6178;font-size:.85rem;line-height:1.7;margin:0 0 12px}'
  +'.dxc .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}'
  +'.dxc label{display:block;font-size:.8rem;color:#4b5163;margin-bottom:4px}'
  +'.dxc input[type=number]{width:100%;border:1px solid #dfe2ee;border-radius:10px;padding:8px;font-family:inherit;font-size:.95rem}'
  +'.dxc .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}'
  +'.dxc .btn{min-height:42px;padding:0 16px;font-weight:800;border-radius:11px}'
  +'.dxc .pill{display:inline-block;padding:4px 10px;border-radius:99px;font-size:.78rem;font-weight:700;background:#eef0fb;color:#3b2a8f}'
  +'.dxc .pill.on{background:#d9f3e3;color:#12643f}.dxc .pill.off{background:#fdecec;color:#9b1c1c}.dxc .pill.wait{background:#fbf0c6;color:#7a5b00}'
  +'.dxc .msg{margin-top:10px;font-size:.85rem;color:#5b6178;line-height:1.8}'
  +'.dxc ul{margin:8px 0 0;padding-inline-start:18px;font-size:.9rem;line-height:1.9}';
  document.head.appendChild(st);

  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function num(id){var e=document.getElementById(id);return e?Number(e.value):null}
  function qword(n){n=Number(n)||0;if(n===1)return 'سؤال واحد';if(n===2)return 'سؤالان';if(n>=3&&n<=10)return n+' أسئلة';if(n>=11&&n<=99)return n+' سؤالاً';return n+' سؤال'}
  function when(iso){try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return String(iso||'')}}

  function card(){return '<div class="dxc" id="dxc">'
    +'<div class="card" id="dxcd"><h3>امتحان اليوم (البوت)</h3><p class="sub">العدد والدرجات اللي هتتطبق على الامتحان اللي جاي. الحفظ مش بيغيّر امتحان متجهز بالفعل.</p>'
    +'<div class="grid">'
    +'<div><label>عدد أسئلة الاختيار</label><input type="number" id="dmcq" min="1" max="40"></div>'
    +'<div><label>عدد الأسئلة المقالية</label><input type="number" id="dess" min="0" max="15"></div>'
    +'<div><label>درجة كل اختيار</label><input type="number" id="mmp" min="0.5" max="10" step="0.5"></div>'
    +'<div><label>درجة كل مقال</label><input type="number" id="mep" min="0.5" max="10" step="0.5"></div>'
    +'<div><label>وقت التشغيل (ساعة)</label><input type="number" id="dhour" min="0" max="23"></div>'
    +'</div><div class="row"><button class="btn" id="dxsave1">حفظ الإعدادات</button><button class="btn" id="dxnow1">جهّز وابعت دلوقتي</button><span class="pill" id="dstate">…</span></div>'
    +'<div class="msg" id="dbody"></div></div>'
    +'<div class="card" id="dxcw"><h3>امتحان الأسبوع</h3><p class="sub">بيفتح الجمعة ٤ العصر ويقفل السبت ١٢ بالليل، والنافذة دي مفروضة من السيرفر.</p>'
    +'<div class="grid">'
    +'<div><label>عدد أسئلة الاختيار</label><input type="number" id="wmcq" min="1" max="40"></div>'
    +'<div><label>عدد الأسئلة المقالية</label><input type="number" id="wess" min="0" max="15"></div>'
    +'<div><label>درجة كل اختيار</label><input type="number" id="wmmp" min="0.5" max="10" step="0.5"></div>'
    +'<div><label>درجة كل مقال</label><input type="number" id="wmep" min="0.5" max="10" step="0.5"></div>'
    +'</div><div class="row"><button class="btn" id="dxsave2">حفظ إعدادات الأسبوع</button><button class="btn" id="dxnow2">جهّز امتحان الأسبوع</button><span class="pill" id="wstate">…</span></div>'
    +'<div class="msg" id="wbody"></div></div></div>'}

  function fill(cfg){
    if(!cfg)return;
    var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v};
    set('dmcq',cfg.dmcq);set('dess',cfg.dess);set('mmp',cfg.mmp);set('mep',cfg.mep);set('dhour',cfg.hour);
    set('wmcq',cfg.wmcq);set('wess',cfg.wess);set('wmmp',cfg.wmmp);set('wmep',cfg.wmep);
  }


  function scTxt(s,o){
    if(!s.done) return 'لسه ماسلّمش';
    var mx=(o&&o.max!=null)?+o.max:null;
    var tot=(s.total!=null?s.total:s.score);
    var base='الدرجة '+esc(tot)+(mx!=null?('/'+esc(mx)):'');
    var em=(o&&o.essay_max!=null)?+o.essay_max:0;
    if(em>0){
      var mm=(o.mcq_max!=null)?+o.mcq_max:(mx!=null?mx-em:null);
      var mo=(s.mcq_ok!=null)?s.mcq_ok:'—';
      var mn=(s.mcq_n!=null)?s.mcq_n:(mm!=null?mm:'—');
      var es=(s.essay_score==null?'—':s.essay_score);
      base+='<div style="color:#5b6178;font-size:.82rem;line-height:1.6">اختيار '+esc(mo)+'/'+esc(mn)+' + مقالي '+esc(es)+'/'+esc(em)+'</div>';
    }
    return base;
  }

  function render(st){
    if(!st||!st.ok)return;
    fill(st.cfg);
    var d=st.daily||{},w=st.weekly||{};
    var dp=document.getElementById('dstate');
    if(dp){dp.className='pill '+(d.exists?'on':'wait');dp.textContent=d.exists?('متجهز · '+qword(d.nq)+' · من '+d.max):'مش متجهز'}
    var db=document.getElementById('dbody');
    if(db){
      var h='<div>اتدعوا: <b>'+(d.invited||0)+'</b> · دخلوا: <b>'+(d.entered||0)+'</b> · سلّموا: <b>'+(d.submitted||0)+'</b></div>';
      if(d.people&&d.people.length){h+='<ul>'+d.people.map(function(p){return '<li>'+esc(p.name||'طالب')+' — '+(p.done?'سلّم':'لسه')+'</li>'}).join('')+'</ul>'}
      if(d.scores&&d.scores.length){h+='<ul>'+d.scores.map(function(s){return '<li>'+esc(s.name)+' — '+scTxt(s,d)+'</li>'}).join('')+'</ul>'}
      db.innerHTML=h;
    }
    var wp=document.getElementById('wstate');
    if(wp){
      var map={none:['wait','مفيش امتحان'],notyet:['wait','لسه مفتحش'],open:['on','مفتوح الآن'],closed:['off','مقفول']};
      var m=map[w.window||'none']||map.none;
      wp.className='pill '+m[0];wp.textContent=m[1];
    }
    var wb=document.getElementById('wbody');
    if(wb){
      var x='';
      if(w.exists){x+='<div>يفتح: <b>'+esc(when(w.opens))+'</b> · يقفل: <b>'+esc(when(w.closes))+'</b></div><div>'+qword(w.nq)+' · من '+w.max+' · دخلوا '+w.entered+' · سلّموا '+w.submitted+'</div>'}
      else{x+='<div>مفيش امتحان أسبوعي متجهز لحد دلوقتي.</div>'}
      if(w.scores&&w.scores.length){x+='<ul>'+w.scores.map(function(s){return '<li>'+esc(s.name)+' — '+scTxt(s,w)+'</li>'}).join('')+'</ul>'}
      wb.innerHTML=x;
    }
  }

  async function load(){
    try{
      var r=await sb.rpc('p_adm_dx_state');
      if(r&&r.data&&r.data.ok)render(r.data);
      else{var el=document.getElementById('dxc');if(el)el.innerHTML='<div class="card"><div class="msg">لوحة الامتحانات للمدرّس فقط.</div></div>'}
    }catch(e){}
  }

  async function save(p,btn){
    if(btn){btn.disabled=true;btn.textContent='جارٍ الحفظ…'}
    try{
      var r=await sb.rpc('p_web_cfg_set',{p:p});
      var d=(r&&r.data)||{};
      if(d.ok){fill(d.cfg);load();if(btn)btn.textContent='تم الحفظ ✓'}
      else{if(btn)btn.textContent='مرفوض: '+(d.why||'خطأ')}
    }catch(e){if(btn)btn.textContent='تعذر الحفظ'}
    setTimeout(function(){if(btn){btn.disabled=false;btn.textContent=btn.id==='dxsave1'?'حفظ الإعدادات':'حفظ إعدادات الأسبوع'}},2500);
  }

  async function now(kind,btn){
    if(!confirm('متأكد إنك عايز تجهّز وتبعت الامتحان دلوقتي؟'))return;
    if(btn){btn.disabled=true;btn.textContent='جارٍ التجهيز…'}
    try{await sb.rpc('p_adm_dx_now',{p_kind:kind})}catch(e){}
    setTimeout(function(){if(btn)btn.disabled=false;load()},4000);
  }

  function bind(){
    var s1=document.getElementById('dxsave1'),s2=document.getElementById('dxsave2'),n1=document.getElementById('dxnow1'),n2=document.getElementById('dxnow2');
    if(!s1||s1.dataset.b)return;
    s1.dataset.b='1';
    s1.onclick=function(){save({dmcq:num('dmcq'),dess:num('dess'),mmp:num('mmp'),mep:num('mep'),hour:num('dhour')},s1)};
    s2.onclick=function(){save({wmcq:num('wmcq'),wess:num('wess'),wmmp:num('wmmp'),wmep:num('wmep')},s2)};
    n1.onclick=function(){now('daily',n1)};
    n2.onclick=function(){now('weekly',n2)};
  }

  function ensure(){
    try{
      if(!/^#\/admin(\/|$)/.test(location.hash||''))return;
      if(!me||!me.admin)return;
      var app=document.getElementById('app');
      if(!app)return;
      if(document.getElementById('dxc')){bind();return}
      var holder=document.createElement('div');
      holder.innerHTML=card();
      app.insertBefore(holder.firstChild,app.firstChild);
      bind();load();
    }catch(e){}
  }

  setInterval(ensure,700);
  window.addEventListener('hashchange',function(){setTimeout(ensure,120)});
})();
