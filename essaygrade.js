/* essaygrade — تصحيح المقالي للمهندس: قائمة المحاولات المستنية، ودرجة بأزرار، و«تم» و«اللي بعده».
   كل الكتابة بتمر على دوال محمية (admin فقط). ملف مستقل، مابيلمسش أي شاشة تانية. */
(function(){
  if(window.__essayGrade)return; window.__essayGrade=1;

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function num(v){var x=Number(v);return isFinite(x)?x:0}
  function ar(v){return String(v==null?'':v).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]}).replace(/\./g,'٫')}
  function when(iso){try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return String(iso||'')}}

  function css(){
    if(document.getElementById('egcss'))return;
    var st=document.createElement('style'); st.id='egcss';
    st.textContent=''
    +'.eg{max-width:560px;margin:0 auto;padding:4px 2px 90px}'
    +'.eg h1{font-size:1.3rem;margin:6px 0 2px;color:#0d1020}'
    +'.eg .lead{color:#5b6178;font-size:.88rem;margin:0 0 12px;line-height:1.7}'
    +'.egnum{background:#f4f5fb;border:1px solid #e3e6f0;border-radius:14px;padding:11px 13px;color:#3b3f57;font-size:.9rem;margin:4px 0 12px}'
    +'.egnum b{color:#0d1020}'
    +'.egcard{background:#fff;border:1px solid #e3e6f0;border-radius:18px;padding:14px;margin:10px 0;color:#0d1020;box-shadow:0 8px 20px rgba(20,24,50,.05)}'
    +'.egit{display:flex;gap:10px;justify-content:space-between;align-items:center;text-decoration:none;color:#0d1020;border:1px solid #e6e9f4;border-radius:14px;padding:12px;margin:8px 0;background:#fcfdff}'
    +'.egit .l{min-width:0}.egit .l b{display:block;font-size:.95rem}'
    +'.egit .l i{font-style:normal;color:#5b6178;font-size:.8rem;display:block;margin-top:3px;line-height:1.6}'
    +'.egit .r{font-weight:800;color:#4b2fd6;white-space:nowrap;font-size:.85rem;text-align:center}'
    +'.egq{border:1px solid #e3e6f0;border-radius:16px;padding:13px;margin:12px 0;background:#fff}'
    +'.egq>s{text-decoration:none;display:block;line-height:1.9;color:#0d1020;font-size:1.02rem;font-weight:700}'
    +'.eglbl{font-size:.76rem;color:#5b6178;margin:10px 0 4px}'
    +'.egans{background:#f7f8fc;border:1px solid #d8dced;border-radius:11px;padding:11px 13px;color:#111;font-size:17px;line-height:1.95;white-space:pre-wrap;word-break:break-word}'
    +'.egans.empty{color:#8a8fa3;font-size:15px}'
    +'.egref{background:#f4f2ff;border:1px solid #ddd6ff;border-radius:11px;padding:10px 12px;color:#241a4d;font-size:.9rem;line-height:1.9;white-space:pre-wrap}'
    +'.egsc{display:flex;gap:7px;flex-wrap:wrap;margin-top:6px}'
    +'.egsc button{flex:1 1 60px;min-height:48px;border-radius:13px;border:1.5px solid #d9dced;background:#fff;color:#0d1020;font:inherit;font-weight:800;font-size:1rem;cursor:pointer}'
    +'.egsc button.on{background:#7c3aed;border-color:#7c3aed;color:#fff;box-shadow:0 6px 14px rgba(124,58,237,.3)}'
    +'.egsc button:disabled{opacity:.5}'
    +'.egtxt{width:100%;box-sizing:border-box;border:1px solid #dfe2ee;border-radius:11px;padding:10px;font-family:inherit;font-size:.95rem;color:#0d1020;background:#fff;min-height:58px;resize:vertical}'
    +'.egbtn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 18px;border-radius:13px;background:#7c3aed;color:#fff;font-weight:800;font-size:.96rem;border:0;font-family:inherit;cursor:pointer;text-decoration:none}'
    +'.egbtn.ghost{background:#f2f0ff;color:#4b2fd6}'
    +'.egbtn.green{background:#0f9d58}'
    +'.egbtn[disabled]{opacity:.55}'
    +'.egmsg{font-size:.85rem;color:#12643f;margin-top:8px;line-height:1.7;min-height:20px}'
    +'.egmsg.bad{color:#9b1c1c}'
    +'.egfoot{position:fixed;bottom:0;right:0;left:0;background:rgba(255,255,255,.97);border-top:1px solid #e3e6f0;padding:10px 12px;display:flex;gap:8px;justify-content:center;z-index:40;box-shadow:0 -6px 18px rgba(20,24,50,.07)}'
    +'.egfoot .in{max-width:560px;width:100%;display:flex;gap:8px}'
    +'.egfoot .egbtn{flex:1}'
    +'.egdone{border-color:#a8dcc0!important;background:#f3fbf6!important}';
    document.head.appendChild(st);
  }

  function denied(){return '<div class="eg"><h1>تصحيح المقالي</h1><div class="egcard">الشاشة دي للمهندس بس.</div><div class="egcard"><a class="egbtn ghost" href="#/admin">‹ رجوع</a></div></div>'}

  /* ---------- القائمة ---------- */
  async function list(){
    css();
    var r=await sb.rpc('p_essay_queue'), d=(r&&r.data)||{};
    if(!d.ok)return denied();
    var rows=d.rows||[];
    var h='<div class="eg"><h1>تصحيح المقالي</h1><p class="lead">كل محاولة فيها سؤال مقالي لسه من غير درجة. اختار محاولة، اضغط الدرجة، احفظ، وبعدها «اللي بعده».</p>';
    h+='<div class="egnum">مستني تصحيحك: <b>'+ar(rows.length)+'</b> محاولة · <b>'+ar(rows.reduce(function(s,x){return s+num(x.qn)},0))+'</b> سؤال مقالي</div>';
    if(!rows.length){h+='<div class="egcard">مفيش أي مقالي مستني. كل حاجة متصححة ✓</div>'}
    rows.forEach(function(x){
      h+='<a class="egit" href="#/admin/grade/'+esc(x.a)+'"><span class="l"><b>'+esc(x.who)+'</b>'
        +'<i>'+esc(x.exam||'')+'</i><i>'+esc(when(x.done))+' · مجموعها دلوقتي '+esc(x.total==null?'—':x.total)+' من '+esc(x.mx)+'</i></span>'
        +'<span class="r">'+esc(x.qn)+' سؤال<br><b style="font-size:1.35rem;line-height:1.1">‹</b></span></a>';
    });
    var lv=(d.live||[]);
    if(lv.length){
      h+='<div class="egcard"><b>✍️ بيكتبوا دلوقتي ('+ar(lv.length)+')</b><div class="lead">إجابات مقالية بتتكتب الآن — للاطلاع بس، مش للتصحيح لحد ما يسلّموا.</div></div>';
      lv.forEach(function(x){
        h+='<div class="egcard"><b>'+esc(x.who)+'</b> <i style="color:var(--mut)">'+esc(x.exam||'')+'</i> <i style="color:var(--mut)">· آخر تحديث '+esc(when(x.last_at))+'</i>';
        (x.texts||[]).forEach(function(t){
          h+='<div style="white-space:pre-wrap;margin:8px 0;background:#f7f7fb;border:1px solid #e7e7f0;border-radius:10px;padding:10px;font-size:.95rem">'+esc(t.body)+'</div>';
        });
        h+='</div>';
      });
    }
    h+='<div class="egcard"><a class="egbtn ghost" href="#/admin">‹ رجوع للوحة</a></div></div>';
    return h;
  }

  /* ---------- محاولة واحدة ---------- */
  async function one(a){
    css();
    var r=await sb.rpc('p_essay_one',{p_a:a}), d=(r&&r.data)||{};
    if(!d.ok)return '<div class="eg"><h1>المحاولة</h1><div class="egcard">مش لاقي المحاولة دي.</div><div class="egcard"><a class="egbtn ghost" href="#/admin/grade">‹ رجوع</a></div></div>';
    var qs=d.qs||[];
    var h='<div class="eg"><h1>'+esc(d.who)+'</h1><p class="lead">'+esc(d.exam||'')+' · سلّم '+esc(when(d.done))+'</p>';
    h+='<div class="egnum" id="egtot">المجموع دلوقتي: <b>'+esc(d.total==null?'—':d.total)+'</b> من <b>'+esc(d.mx)+'</b> · فاضل <b>'+esc(d.npend)+'</b> سؤال مقالي</div>';
    qs.forEach(function(q,i){
      var pts=num(q.pts), done=q.score!=null;
      h+='<div class="egq'+(done?' egdone':'')+'" data-q="'+esc(q.qid)+'">'
        +'<s><span style="color:#7c3aed">'+esc(i+1)+')</span> '+esc(q.body)+' <span style="color:#5b6178;font-weight:400">(من '+esc(q.pts)+')</span></s>'
        +'<div class="eglbl">إجابة الطالب</div><div class="egans'+(q.ans?'':' empty')+'">'+esc(q.ans||'مكتبش إجابة — سيبها صفر أو اكتب الدرجة اللي تشوفها')+'</div>';
      if(q.rubric||q.ref){
        h+='<details style="margin-top:8px"><summary style="cursor:pointer;color:#4b2fd6;font-weight:800;font-size:.86rem">الإجابة النموذجية وسلم الدرجة</summary>'
          +(q.rubric?'<div class="eglbl">سلم الدرجة</div><div class="egref">'+esc(q.rubric)+'</div>':'')
          +(q.ref?'<div class="eglbl">الإجابة النموذجية</div><div class="egref">'+esc(q.ref)+'</div>':'')+'</details>';
      }
      h+='<div class="eglbl">الدرجة من '+esc(q.pts)+'</div><div class="egsc" data-sc="'+esc(q.qid)+'">';
      [0,0.25,0.5,0.75,1].forEach(function(f){
        var v=Math.round(pts*f*100)/100;
        var on=(done&&num(q.score)===v)?' on':'';
        h+='<button type="button" data-v="'+v+'" class="'+on.trim()+'"'+(done?' disabled':'')+'>'+ar(v)+'</button>';
      });
      h+='</div>'
        +'<div class="eglbl">ملاحظة للطالب (اختياري — بيشوفها في مراجعته)</div>'
        +'<textarea class="egtxt" data-nt="'+esc(q.qid)+'" placeholder="مثال: إجابة كويسة، ناقصها مثال عملي.">'+esc(q.note||'')+'</textarea>'
        +'<div style="display:flex;gap:8px;margin-top:8px"><button class="egbtn" type="button" data-save="'+esc(q.qid)+'">حفظ الدرجة</button></div>'
        +'<div class="egmsg" data-m="'+esc(q.qid)+'">'+(done?'اتصححت ✓ — تقدر تعدّل الدرجة':'لسه من غير درجة')+'</div>'
        +'</div>';
    });
    h+='<div class="egfoot"><div class="in"><a class="egbtn ghost" href="#/admin/grade">تم ✓</a><button class="egbtn" type="button" id="egnext">اللي بعده ›</button></div></div></div>';

    setTimeout(function(){
      var cur={};
      document.querySelectorAll('.egsc').forEach(function(box){
        var qid=box.getAttribute('data-sc');
        box.querySelectorAll('button').forEach(function(b){
          b.onclick=function(){
            box.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});
            b.classList.add('on'); cur[qid]=Number(b.getAttribute('data-v'));
          };
        });
      });
      document.querySelectorAll('[data-save]').forEach(function(btn){
        btn.onclick=async function(){
          var qid=btn.getAttribute('data-save');
          var box=document.querySelector('.egsc[data-sc="'+qid+'"]');
          var on=box?box.querySelector('button.on'):null;
          var m=document.querySelector('[data-m="'+qid+'"]');
          var nt=document.querySelector('[data-nt="'+qid+'"]');
          if(!on){m.className='egmsg bad';m.textContent='اختار الدرجة الأول من الأزرار.';return}
          btn.disabled=true;btn.textContent='بحفظ…';
          try{
            var x=await sb.rpc('p_essay_set',{p_a:Number(a),p_q:Number(qid),p_score:Number(on.getAttribute('data-v')),p_note:(nt.value||'')});
            var dd=(x&&x.data)||{};
            if(dd.ok){
              m.className='egmsg';
              m.textContent='اتحفظ ✓ · المجموع بقى '+dd.total+' من '+dd.mx+(dd.sent?' · اتبعتت للطالب رسالة تليجرام':(dd.notg?' · الطالب مش موصول بتليجرام':' · الرسالة مابعتتش'));
              var t=document.getElementById('egtot');
              if(t)t.innerHTML='المجموع دلوقتي: <b>'+esc(dd.total)+'</b> من <b>'+esc(dd.mx)+'</b> · فاضل <b>'+esc(dd.pending)+'</b> سؤال مقالي';
              var card=document.querySelector('.egq[data-q="'+qid+'"]');
              if(card)card.classList.add('egdone');
            }else{m.className='egmsg bad';m.textContent='مش قادر أحفظ: '+(dd.why||'')}
          }catch(e){m.className='egmsg bad';m.textContent='تعذر الحفظ — جرّب تاني.'}
          btn.disabled=false;btn.textContent='حفظ الدرجة';
        };
      });
      var nx=document.getElementById('egnext');
      if(nx)nx.onclick=async function(){
        nx.disabled=true;nx.textContent='بجيب اللي بعده…';
        try{
          var q=await sb.rpc('p_essay_queue'), qd=(q&&q.data)||{}, rows=qd.rows||[];
          var i=-1; rows.forEach(function(x,j){if(String(x.a)===String(a))i=j});
          var next=null;
          if(i>=0){for(var k=i+1;k<rows.length;k++){next=rows[k]}}
          else{next=rows[0]||null}
          if(next)location.hash='#/admin/grade/'+next.a;
          else location.hash='#/admin/grade';
        }catch(e){location.hash='#/admin/grade'}
        nx.disabled=false;nx.textContent='اللي بعده ›';
      };
    },40);
    return h;
  }

  /* ---------- ربط الشاشة في لوحة المهندس ---------- */
  var O=R['/admin'];
  if(typeof O==='function'){
    R['/admin']=async function(p){
      p=p||[];
      if(p[0]==='grade')return (p[1]?await one(p[1]):await list());
      var html=await O(p);
      if(!p.length)setTimeout(addCard,60);
      return html;
    };
  }
  async function addCard(){
    try{
      if(document.querySelector('[data-egcard]'))return;
      if(!/^#\/admin\/?$/.test(location.hash))return;
      var host=document.querySelector('#app .a2')||document.querySelector('#app');
      if(!host)return;
      var n=0;
      try{var r=await sb.rpc('p_essay_queue');var d=(r&&r.data)||{};if(d.ok)n=(d.rows||[]).length}catch(e){return}
      var a=document.createElement('a');
      a.className='a2big'; a.href='#/admin/grade'; a.setAttribute('data-egcard','1');
      a.innerHTML='<span class="ic">✍️</span><span class="tx"><b>تصحيح المقالي'+(n?(' ('+ar(n)+')'):'')+'</b>'
        +'<span>'+(n?('فيه '+ar(n)+' محاولة مستنية درجة المقالي'):'مفيش مقالي مستني تصحيح')+'</span></span><span class="go">›</span>';
      host.insertBefore(a,host.firstChild);
    }catch(e){}
  }

  /* ---------- عند الطالب: تحديث صفحة النتيجة لو الدرجة اتغيرت ---------- */
  var lastSig='';
  setInterval(async function(){
    if(!/^#\/me\b/.test(location.hash))return;
    var card=document.querySelector('[data-myres]'); if(!card)return;
    var r; try{r=await sb.rpc('p_my_results')}catch(e){return}
    var rows=(r&&r.data)||[];
    var sig=rows.map(function(x){return x.a+':'+x.total+':'+(x.essay_pending?1:0)}).join('|');
    if(lastSig&&sig!==lastSig){
      card.remove();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    lastSig=sig;
  },45000);
})();
