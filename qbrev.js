/* مراجعة بنك الأسئلة: كل سؤال بفصله وإجابته الصح وشرحه، وزر وقف/تشغيل
   القراءة والكتابة كلها من دوال السيرفر المحمية، وللمدرّس فقط. */
(function(){
  if(window.__qbr)return;window.__qbr=1;
  var st=document.createElement('style');
  st.textContent=
   '.qbr{max-width:860px;margin:14px auto;padding:0 2px}'
  +'.qbr .card{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:16px;margin:12px 0;box-shadow:0 8px 22px rgba(20,24,50,.06);color:#0d1020}'
  +'.qbr h3{margin:0 0 4px;font-size:1.1rem;color:#0d1020}'
  +'.qbr .sub{color:#5b6178;font-size:.85rem;line-height:1.7;margin:0 0 12px}'
  +'.qbr .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0}'
  +'.qbr select option{color:#0d1020;background:#fff;font-size:.95rem}'
  +'.qbr .chrow{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}'
  +'.qbr .chbtn{border:1px solid #d9def0;background:#fff;color:#2b3050;border-radius:99px;padding:7px 12px;font-size:.8rem;font-weight:700;font-family:inherit;cursor:pointer}'
  +'.qbr .chbtn.on{background:#6d28d9;color:#fff;border-color:#6d28d9}'
  +'.qbr .chip{background:#f4f6ff;border:1px solid #e2e6f7;border-radius:12px;padding:8px 10px;font-size:.82rem;color:#3b3f57}'
  +'.qbr .chip b{display:block;font-size:1rem;color:#1d2a5c}'
  +'.qbr select{width:100%;border:1px solid #cfd3e6;border-radius:10px;padding:9px;font-family:inherit;font-size:.95rem;margin-bottom:8px;background:#fff;color:#0d1020}'
  +'.qbr .q{border:1px solid #e6e9f4;border-radius:14px;padding:12px;margin:10px 0;background:#fcfdff}'
  +'.qbr .q.off{background:#fdf0f0;border-color:#f3d2d2}'
  +'.qbr .q .top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.75rem;color:#6b7089;margin-bottom:6px}'
  +'.qbr .bd{font-size:.95rem;line-height:1.9;color:#12162a;font-weight:700;white-space:pre-wrap}'
  +'.qbr ol{margin:8px 0;padding-inline-start:20px;font-size:.9rem;line-height:1.9}'
  +'.qbr ol li.ok{color:#0f6b3d;font-weight:800}'
  +'.qbr .note{font-size:.85rem;color:#4b5163;line-height:1.8;margin-top:6px;background:#f5f7ff;border-radius:10px;padding:8px}'
  +'.qbr .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}'
  +'.qbr .btn{min-height:38px;padding:0 14px;font-weight:800;border-radius:11px}'
  +'.qbr .btn.warn{background:#fdecec;color:#9b1c1c}'
  +'.qbr .pill{display:inline-block;padding:3px 9px;border-radius:99px;font-size:.72rem;font-weight:700;background:#eef0fb;color:#3b2a8f}'
  +'.qbr .pill.off{background:#fdecec;color:#9b1c1c}';
  document.head.appendChild(st);

  var F={ch:'',skip:0,rows:[],busy:false,stat:null};
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function n(x){return Number(x)||0}

  function shell(){return '<div class="qbr" id="qbr">'
    +'<div class="card"><h3>مراجعة بنك الأسئلة</h3>'
    +'<p class="sub">كل سؤال بفصله وإجابته الصح وشرحه. وقّف أي سؤال مش عاجبك، والموقوف مش هيظهر في أي امتحان جديد.</p>'
    +'<div class="grid" id="qbrsum"></div>'
    +'<div class="chrow" id="qbrch"></div>'
    +'<div class="row"><button class="btn" id="qbrmore" type="button">حمّل أسئلة أكتر</button><span class="pill" id="qbrcnt">…</span></div>'
    +'</div><div id="qbrlist"></div></div>'}

  function renderStat(s){
    if(!s||!s.ok)return;
    F.stat=s.chapters||[];
    var tm=0,te=0,om=0,oe=0;
    F.stat.forEach(function(c){tm+=n(c.mcq);te+=n(c.essay);om+=n(c.mcq_on);oe+=n(c.essay_on)});
    var real=F.stat.filter(function(c){return c.ch});
    var un=F.stat.filter(function(c){return !c.ch})[0];
    var emptyN=real.filter(function(c){return n(c.mcq_on)+n(c.essay_on)===0}).length;
    var unN=un?(n(un.mcq_on)+n(un.essay_on)):0;
    var h='<div class="chip">اختيار متاح<b>'+om+'</b></div><div class="chip">مقال متاح<b>'+oe+'</b></div>'
      +'<div class="chip">اختيار كله<b>'+tm+'</b></div><div class="chip">مقال كله<b>'+te+'</b></div>'
      +'<div class="chip">فصول<b>'+real.length+'</b></div>'
      +(emptyN?'<div class="chip">فصول من غير أسئلة<b>'+emptyN+'</b></div>':'')
      +(unN?'<div class="chip">بدون فصل<b>'+unN+'</b></div>':'');
    var el=document.getElementById('qbrsum');if(el)el.innerHTML=h;
    var sel=document.getElementById('qbrch');
    if(sel){
      sel.innerHTML='<button class="chbtn'+(F.ch?'':' on')+'" type="button" data-ch="">كل الفصول</button>'
        +real.map(function(c){
          var tot=n(c.mcq_on)+n(c.essay_on);
          return '<button class="chbtn'+(String(F.ch)===String(c.ch)?' on':'')+'" type="button" data-ch="'+c.ch+'">فصل '+esc(c.ord)+(tot?' ('+tot+')':' — مفيش أسئلة')+'</button>';
        }).join('');
    }
  }

  function qHtml(r){
    var h='<div class="q'+(r.off?' off':'')+'"><div class="top">'
      +'<span class="pill">'+(r.kind==='mcq'?'اختيار':'مقال')+'</span>'
      +'<span>فصل '+esc(r.ch_ord||'—')+(r.ch_title?' · '+esc(r.ch_title):'')+'</span>'
      +(r.off?'<span class="pill off">موقوف</span>':'')
      +'<span>#'+r.id+'</span></div>'
      +'<div class="bd">'+esc(r.body)+'</div>';
    if(r.kind==='mcq'&&r.options&&r.options.length){
      h+='<ol>'+r.options.map(function(o,i){
        return '<li'+(n(r.correct)===i+1?' class="ok"':'')+'>'+esc(o)+(n(r.correct)===i+1?' ✓':'')+'</li>';
      }).join('')+'</ol>';
    }
    if(r.expl)h+='<div class="note"><b>الشرح:</b> '+esc(r.expl)+'</div>';
    if(r.ref_answer)h+='<div class="note"><b>الإجابة المرجعية:</b> '+esc(r.ref_answer)+'</div>';
    if(r.rubric)h+='<div class="note"><b>التصحيح:</b> '+esc(r.rubric)+'</div>';
    h+='<div class="row"><button class="btn'+(r.off?'':' warn')+'" type="button" data-qid="'+r.id+'" data-off="'+(r.off?'0':'1')+'">'+(r.off?'رجّع السؤال':'وقف السؤال')+'</button></div></div>';
    return h;
  }

  async function load(){
    if(F.busy)return;F.busy=true;
    var cnt=document.getElementById('qbrcnt');
    try{
      if(!F.stat){var s=await sb.rpc('p_adm_qb_stat');renderStat(s&&s.data)}
      var r=await sb.rpc('p_adm_qb_list',{p_ch:F.ch?Number(F.ch):null,p_dis:null,p_lim:30,p_skip:F.skip});
      var d=(r&&r.data)||{};
      if(d.ok){
        var rows=d.rows||[];
        F.rows=F.rows.concat(rows);
        F.skip+=rows.length;
        var l=document.getElementById('qbrlist');
        if(l)l.innerHTML=F.rows.map(qHtml).join('');
        if(cnt)cnt.textContent='ظاهر '+F.rows.length+' سؤال';
      }else if(cnt){cnt.textContent='تعذر التحميل'}
    }catch(e){if(cnt)cnt.textContent='تعذر التحميل'}
    F.busy=false;
  }

  async function toggle(id,off,btn){
    if(!confirm(off?'توقف السؤال ده؟ مش هيظهر في أي امتحان جديد.':'ترجّع السؤال؟'))return;
    if(btn){btn.disabled=true;btn.textContent='جارٍ…'}
    try{
      var r=await sb.rpc('p_adm_qb_set',{p_id:Number(id),p_dis:!!off});
      var d=(r&&r.data)||{};
      if(d.ok){F.stat=null;F.rows=[];F.skip=0;var l=document.getElementById('qbrlist');if(l)l.innerHTML='';await load()}
      else if(btn){btn.disabled=false;btn.textContent='تعذر'}
    }catch(e){if(btn){btn.disabled=false;btn.textContent='تعذر'}}
  }

  function bind(){
    var b=document.getElementById('qbrmore');
    if(b&&!b.dataset.b){b.dataset.b='1';b.onclick=function(){load()}}
    var chrow=document.getElementById('qbrch');
    if(chrow&&!chrow.dataset.b){
      chrow.dataset.b='1';
      chrow.addEventListener('click',function(e){
        var t=e.target;
        if(!t||!t.getAttribute)return;
        var ch=t.getAttribute('data-ch');
        if(ch===null)return;
        F.ch=ch;F.skip=0;F.rows=[];
        var l=document.getElementById('qbrlist');if(l)l.innerHTML='';
        renderStat({ok:true,chapters:F.stat});
        load();
      });
    }
    var list=document.getElementById('qbrlist');
    if(list&&!list.dataset.b){
      list.dataset.b='1';
      list.addEventListener('click',function(e){
        var t=e.target;
        if(!t||!t.getAttribute)return;
        var qid=t.getAttribute('data-qid');
        if(qid)toggle(qid,t.getAttribute('data-off')==='1',t);
      });
    }
  }

  function ensure(){
    try{
      if(!/^#\/admin(\/|$)/.test(location.hash||''))return;
      if(!me||!me.admin)return;
      var app=document.getElementById('app');
      if(!app)return;
      if(document.getElementById('qbr')){bind();return}
      F.rows=[];F.skip=0;F.stat=null;
      var holder=document.createElement('div');
      holder.innerHTML=shell();
      app.insertBefore(holder.firstChild,app.firstChild);
      bind();load();
    }catch(e){}
  }

  setInterval(ensure,700);
  window.addEventListener('hashchange',function(){setTimeout(ensure,120)});
})();
