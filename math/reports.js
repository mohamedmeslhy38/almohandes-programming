/* cheating files: البلاغات tab = list of students; each student has one file */
(function(){
  if(window.__rpx)return;window.__rpx=1;
  var st=document.createElement('style');
  st.textContent='.chw .chrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px;border:1px solid #dfe2ee;border-radius:14px;margin-bottom:10px;background:#fff;color:#0d1020;text-decoration:none}'
  +'.chw .chrow.new{border-color:#f3b4b4;background:#fff6f6}.chw .chrow b{display:block;font-size:1rem}.chw .chrow small{color:#5b6178;display:block;margin-top:3px}'
  +'.chw .chn{min-width:46px;height:46px;border-radius:50%;background:#eef0fb;color:#3b2a8f;font-weight:700;display:grid;place-items:center;font-size:1.05rem}'
  +'.chw .chrow.new .chn{background:#ef4444;color:#fff}.chw .flag{font-size:.8rem;color:#b42318;font-weight:700}.chw .okf{font-size:.8rem;color:#12643f;font-weight:700}'
  +'.chw .cchips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.chw .cchip{background:#eef0fb;color:#2b2f55;border-radius:99px;padding:6px 12px;font-size:.88rem;font-weight:600}'
  +'.chw .chx{border:1px solid #dfe2ee;border-radius:14px;padding:12px 14px;margin:10px 0;background:#fff;color:#0d1020}.chw .chx h4{margin:0 0 6px;font-size:1rem}'
  +'.chw .tl{margin:8px 0 0;padding:0;list-style:none;border-inline-start:2px solid #dfe2ee}.chw .tl li{padding:4px 12px;font-size:.9rem;color:#2b2f55}.chw .tl li span{color:#5b6178;font-size:.82rem;display:block}'
  +'.chw .chs{color:#5b6178}.chw h3,.chw h2{color:#0d1020}.chw .chb{display:inline-block;margin-top:8px}';
  document.head.appendChild(st);
  var KIND={leave:'خرج من الصفحة',copy:'حاول ينسخ من الصفحة'};
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function times(n){return n==1?'مرة واحدة':(n==2?'مرتين':(n<=10?ar(n)+' مرات':ar(n)+' مرة'));}
  function ph(k,n){return (KIND[k]||'حدث')+' '+times(n);}
  function hm(s){return s?new Date(s).toLocaleTimeString('ar-EG',{timeZone:CAIRO,hour:'numeric',minute:'2-digit'}):'';}
  function group(rows){
    var m={};
    rows.forEach(function(r){
      var g=m[r.student_id]||(m[r.student_id]={sid:r.student_id,n:0,un:0,kinds:{},first:null,last:null,exams:{}});
      g.n++;if(!r.reviewed)g.un++;g.kinds[r.kind]=(g.kinds[r.kind]||0)+1;
      if(!g.first||r.created_at<g.first)g.first=r.created_at;
      if(!g.last||r.created_at>g.last)g.last=r.created_at;
      var e=g.exams[r.exam_id]||(g.exams[r.exam_id]={id:r.exam_id,kinds:{},first:null,last:null,ev:[]});
      e.kinds[r.kind]=(e.kinds[r.kind]||0)+1;
      if(!e.first||r.created_at<e.first)e.first=r.created_at;
      if(!e.last||r.created_at>e.last)e.last=r.created_at;
      e.ev.push(r);
    });
    return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){
      if((a.un>0)!==(b.un>0))return a.un>0?-1:1;
      return a.last<b.last?1:-1;
    });
  }
  function listHtml(gs,pm,title,mut){
    var rows=gs.map(function(g){
      var p=pm[g.sid]||{};
      return '<a class="chrow'+(g.un?' new':'')+'" href="#/cheat/'+g.sid+'"><div><b>'+esc(p.full_name||p.username||'طالب')+'</b>'
        +'<small>'+esc(GR[p.grade]||'')+(p.grade?' · ':'')+'آخر حدث: '+esc(fdt(g.last))+'</small>'
        +'<small>'+(g.un?'<span class="flag">🚩 لم تتم مراجعته</span>':'<span class="okf">✔ تمت المراجعة</span>')+'</small></div>'
        +'<div class="chn">'+ar(g.n)+'</div></a>';
    }).join('');
    return '<div class="card chw"><h3 style="margin:0 0 4px">'+title+'</h3><p class="chs" style="margin:0 0 12px">'+mut+'</p>'
      +(rows||'<p class="chs">لا توجد بلاغات.</p>')+'</div>';
  }
  async function loadAll(eid){
    var q=sb.from('p_reports').select('*').order('created_at',{ascending:false}).limit(5000);
    if(eid)q=q.eq('exam_id',eid);
    var res=await Promise.all([q,sb.from('p_profiles').select('id,username,full_name,grade'),sb.from('p_exams').select('id,title')]);
    var pm={},em={};(res[1].data||[]).forEach(function(x){pm[x.id]=x;});(res[2].data||[]).forEach(function(x){em[x.id]=x;});
    return {rows:res[0].data||[],pm:pm,em:em};
  }

  /* exam file: replace the old per-event tab */
  try{
    var _ex=R['/ex'];
    R['/ex']=async function(p){
      var h=await _ex(p);
      try{
        if(!h||typeof h!=='string'||(p[1]||'q')!=='r'&&!/href="#\/ex\/\d+\/r"/.test(h))return h;
        var eid=+p[0],d=await loadAll(eid),gs=group(d.rows),un=gs.filter(function(g){return g.un>0;}).length;
        h=h.replace(/(href="#\/ex\/\d+\/r"[^>]*>البلاغات)(?: <i>\d+<\/i>)?/,'$1'+(un?' <i>'+un+'</i>':''));
        if((p[1]||'q')==='r'){
          var i=h.indexOf('<div class="card"><h3 style="margin:0 0 6px">بلاغات الغش');
          if(i>-1)h=h.slice(0,i)+listHtml(gs,d.pm,'الطلاب المُبلَّغ عنهم ('+ar(gs.length)+')','اضغط على الطالب لفتح ملفه. التسجيل لما حدث فعلاً أثناء الاختبار، وليس حكماً على الطالب.')
            +'<div style="margin-top:8px"><a class="btn ghost sm" href="#/cheat">كل ملفات الغش</a></div>';
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* all students list + one student's file */
  R['/cheat']=async function(p){
    if(!me)return need();
    if(!me.admin)return '<div class="card"><p>هذه الصفحة للمدرّس.</p></div>';
    var d=await loadAll(null),sid=p[0];
    if(!sid){
      var gs=group(d.rows);
      return '<div class="crumbs"><a href="#/admin">لوحة التحكم</a> ‹ <b>ملفات الغش</b></div>'+listHtml(gs,d.pm,'الطلاب المُبلَّغ عنهم ('+ar(gs.length)+')','الطلاب اللي حصل منهم خروج أو نسخ أثناء اختبار شغّال.');
    }
    var g=group(d.rows.filter(function(r){return r.student_id===sid;}))[0],pr=d.pm[sid]||{};
    var name=esc(pr.full_name||pr.username||'طالب');
    if(!g)return '<div class="crumbs"><a href="#/cheat">ملفات الغش</a> ‹ <b>'+name+'</b></div><div class="card chw"><p class="chs">لا توجد بلاغات لهذا الطالب.</p></div>';
    var chips=Object.keys(g.kinds).map(function(k){return '<span class="cchip">'+ph(k,g.kinds[k])+'</span>';}).join('');
    var ex=Object.keys(g.exams).map(function(k){return g.exams[k];}).sort(function(a,b){return a.last<b.last?1:-1;}).map(function(e){
      var kc=Object.keys(e.kinds).map(function(k){return ph(k,e.kinds[k]);}).join(' · ');
      /* collapse repeats: same attempt + same kind = one line */
      var seen={},lines=[];
      e.ev.slice().sort(function(a,b){return a.created_at<b.created_at?-1:1;}).forEach(function(r){
        var key=r.attempt_id+'|'+r.kind,l=seen[key];
        if(!l){l=seen[key]={k:r.kind,n:0,a:r.created_at,b:r.created_at};lines.push(l);}
        l.n++;l.b=r.created_at;
      });
      var tl=lines.map(function(l){
        return '<li><b>'+ph(l.k,l.n)+'</b><span>'+(l.n>1?esc(fdt(l.a))+' ← '+esc(hm(l.b)):esc(fdt(l.a)))+'</span></li>';
      }).join('');
      return '<div class="chx"><h4>'+esc((d.em[e.id]||{}).title||'اختبار')+'</h4><div class="chs">'+kc+'</div>'
        +'<div class="chs" style="font-size:.85rem;margin-top:2px">أول حدث: '+esc(fdt(e.first))+' · آخر حدث: '+esc(fdt(e.last))+'</div><ul class="tl">'+tl+'</ul></div>';
    }).join('');
    return '<div class="crumbs"><a href="#/cheat">ملفات الغش</a> ‹ <b>'+name+'</b></div>'
      +'<div class="card chw"><h2 style="margin:0">'+name+'</h2><div class="chs">'+esc(GR[pr.grade]||'')+'</div>'
      +'<div class="cchips"><span class="cchip" style="background:#fde8e8;color:#b42318">الإجمالي: '+ar(g.n)+'</span>'+chips+'</div>'
      +'<div class="chs" style="font-size:.85rem">أول حدث: '+esc(fdt(g.first))+' · آخر حدث: '+esc(fdt(g.last))+'</div>'
      +ex
      +(g.un?'<button class="btn chb" onclick="chReview(\''+g.sid+'\')">تمت المراجعة</button>':'<div class="okf" style="margin-top:10px">✔ تمت المراجعة</div>')
      +'</div>';
  };
  window.chReview=async function(sid){
    var r=await sb.from('p_reports').update({reviewed:true}).eq('student_id',sid).eq('reviewed',false);
    if(r.error){toast('تعذر التحديث');return;}
    toast('تمت المراجعة');route();
  };

  function want(){try{var a=location.hash.replace(/^#/,'').split('/').filter(Boolean);return a[0]==='cheat';}catch(e){return false;}}
  function fix(){try{if(want()&&!document.body.classList.contains('onlight'))document.body.classList.add('onlight');}catch(e){}}
  try{new MutationObserver(fix).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
  addEventListener('hashchange',function(){setTimeout(fix,0);setTimeout(fix,150);setTimeout(fix,700);});
  setTimeout(fix,0);setTimeout(fix,400);
})();
