/* نتائجي: كل امتحان اتسلّم، مع مراجعة الإجابات والمساعد */
(function(){
  var AR=['أ','ب','ج','د'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function dt(s){ if(!s)return '—'; try{var d=new Date(s);return d.toLocaleDateString('ar-EG',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}catch(e){return String(s)} }
  function css(){
    if(document.getElementById('myresCss'))return;
    var st=document.createElement('style'); st.id='myresCss';
    st.textContent=''
    +'.mrrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border:1px solid #e3e6f0;border-radius:14px;padding:12px 14px;margin:10px 0;background:#fff}'
    +'.mrrow .t{font-weight:800;color:#0d1020}'
    +'.mrrow .m{font-size:.86rem;color:#5b6178}'
    +'.mrrow .sc{font-weight:800;color:#4b2fd6}'
    +'.mrp{display:inline-block;font-size:.75rem;padding:2px 8px;border-radius:99px;background:#fff4d6;color:#8a5a00;border:1px solid #f0d9a0}'
    +'.wkr{border:1px solid #e3e6f0;border-radius:14px;padding:14px;margin:12px 0;background:#fff}'
    +'.wkr.ok{border-color:#a8dcc0;background:#f3fbf6}.wkr.no{border-color:#f0b4b4;background:#fff6f6}'
    +'.wkr b{display:block;line-height:1.9;color:#0d1020}'
    +'.wkr .lbl{font-size:.78rem;color:#5b6178;margin-top:8px}'
    +'.wkr .val{background:#f7f8fc;border:1px solid #d8dced;border-radius:10px;padding:10px 12px;white-space:pre-wrap;word-break:break-word;line-height:1.85;color:#111;font-size:17px}'
    +'.wkr .val.good{background:#e3f6ea;color:#12643f}.wkr .val.bad{background:#fde8e8;color:#9b1c1c}'
    +'.wko{display:flex;align-items:center;gap:8px;border:1px solid #e2e6f3;border-radius:10px;padding:8px 10px;font-size:15px;line-height:1.7;background:#fff;color:#111;margin:6px 0}'
    +'.wko .ar{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#f1f2f8;color:#4b5068;display:inline-flex;align-items:center;justify-content:center;font-size:12px}'
    +'.wko .tx{flex:1 1 auto;min-width:0;word-break:break-word}'
    +'.wko .bd{flex:0 0 auto;font-size:12px;padding:2px 8px;border-radius:99px;background:#eef0f6;color:#4b5068}'
    +'.wko.ok{border-color:#34d399;background:#ecfdf5}.wko.ok .bd{background:#34d399;color:#053b28}'
    +'.wko.bad{border-color:#ef4444;background:#fef2f2}.wko.bad .bd{background:#ef4444;color:#fff}'
    +'.askai{margin-top:10px;border:1px solid #7c6bff;background:rgba(124,107,255,.1);color:#4b2fd6;font:inherit;font-size:14px;font-weight:700;border-radius:10px;padding:8px 12px;cursor:pointer}'
    +'.explbox{display:none;margin-top:8px;background:#f7f8fd;border:1px solid #e2e6f3;border-radius:10px;padding:10px 12px;font-size:15px;line-height:1.9;color:#111;white-space:pre-wrap}';
    document.head.appendChild(st);
  }
  function normAr(x){return String(x||'').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[^\u0621-\u064A0-9a-z\s]/g,' ').replace(/\s+/g,' ').trim()}
  function stem(w){var x=String(w||'');x=x.replace(/^(ال|وال|بال|كال|فال)/,'').replace(/^(و|ب|ك|ف|ل|ن|ت|ي|م|ا)/,'');x=x.replace(/(ة|ه|ات|ين|ون|ها|هم|هما|نا|ي|ا)$/,'');return x}
  function essayHelp(q){
    var ans=normAr(q.body_ans||''), ref=String(q.ref||'').trim(), pts=[];
    String(q.rubric||'').split(/[.،؛\n]+|\s+و\s+|و(?=[\u0621-\u064A])/).forEach(function(p){
      var n=normAr(p), ws=n.split(' ').filter(function(w){return w.length>2});
      if(ws.length>=2)pts.push({t:String(p).trim(),ws:ws});
    });
    var out=[];
    if(!ans){out.push('انت مكتبتش إجابة للسؤال ده. الإجابة الكاملة اللي المفروض تتكتب:')}
    else{
      var st=ans.split(' ').map(stem).filter(function(w){return w.length>1}),got=[],miss=[];
      pts.forEach(function(p){
        var hit=p.ws.filter(function(w){var s2=stem(w);if(s2.length<3)return ans.indexOf(w)>=0;var r=s2.slice(0,3);return st.some(function(a){return a.indexOf(r)===0||s2.indexOf(a.slice(0,3))===0})}).length;
        if(hit/p.ws.length>=0.5)got.push(p.t); else miss.push(p.t);
      });
      if(got.length)out.push('✅ إجابتك غطت: '+got.join(' · '));
      if(miss.length)out.push('❌ لسه ناقص فيها: '+miss.join(' · '));
      out.push('الإجابة الكاملة اللي المفروض تتكتب:');
    }
    if(ref)out.push(ref); else if(pts.length)out.push(pts.map(function(p,i){return (i+1)+') '+p.t}).join('\n'));
    return out.join('\n').trim();
  }
  function helper(q,ch){
    var id='m'+Math.random().toString(36).slice(2,8), txt='';
    if(q.kind==='mcq'){
      var m=q.expl_map||{};
      if(ch!=null&&m&&m[String(ch)])txt=String(m[String(ch)]);
      else if(q.expl)txt=String(q.expl);
      else{var o=q.options||[];txt='الإجابة الصح هي: '+((q.correct!=null?(o[q.correct]||''):''))+'. الاختيار اللي اخترته مش هو الصح — قارن بينهم كده تفرق.'}
    }else txt=essayHelp(q);
    return '<button class="askai" data-x="'+id+'" type="button">🤖 المساعد يشرحلي غلطي</button><div class="explbox" id="x_'+id+'">'+esc(txt)+'</div>';
  }
  function review(d){
    var mx=(d.qs||[]).reduce(function(s,q){return s+(Number(q.pts)||0)},0);
    var wrong=(d.qs||[]).filter(function(q){return q.ok===false}).length;
    var list=(d.qs||[]).slice().sort(function(a,b){return (a.ok===false?0:1)-(b.ok===false?0:1)});
    var h='<div class="m"><b>الدرجة: '+(d.total==null?'—':esc(d.total))+' من '+esc(mx)+'</b> · اختيار من متعدد: '+esc(d.mcq_ok)+' من '+esc(d.mcq_n)+(wrong?(' · غلطت في '+wrong):'')+'</div>';
    list.forEach(function(q,i){
      var cls=q.ok===true?'ok':(q.ok===false?'no':'');
      h+='<div class="wkr '+cls+'"><b><span>'+esc(i+1)+'</span> '+esc(q.body)+'</b>';
      if(q.kind==='mcq'){
        h+='<div>';
        (q.options||[]).forEach(function(o,oi){
          var isCh=(q.choice!=null&&Number(q.choice)===oi),isCo=(q.correct!=null&&Number(q.correct)===oi);
          var k=isCo?'ok':(isCh?'bad':''),lbl=isCo?'الإجابة الصح':(isCh?'اخترت ده':'');
          h+='<div class="wko '+(k||'')+'"><span class="ar">'+esc(AR[oi]||(oi+1))+'</span><span class="tx">'+esc(o||'')+'</span>'+(lbl?'<span class="bd">'+lbl+'</span>':'')+'</div>';
        });
        h+='</div><div class="lbl">إجابتك</div><div class="val '+(q.ok?'good':'bad')+'">'+esc(q.choice==null?'لم تُجب':((AR[q.choice]||'')+' '+(q.options||[])[q.choice]||''))+'</div>';
        if(q.ok!==true)h+=helper(q,q.choice);
      }else{
        h+='<div class="lbl">إجابتك</div><div class="val">'+esc(q.body_ans||'لم تُجب')+'</div>';
        if(q.score!=null)h+='<div class="lbl">درجة السؤال</div><div class="val">'+esc(q.score)+' من '+esc(q.pts)+'</div>';
        if(q.note)h+='<div class="lbl">ملاحظة</div><div class="val">'+esc(q.note)+'</div>';
        if(q.ok!==true)h+=helper(q,null);
      }
      h+='</div>';
    });
    return h;
  }
  function bind(box){
    box.querySelectorAll('[data-x]').forEach(function(b){
      b.onclick=function(){
        var p=document.getElementById('x_'+b.getAttribute('data-x'));
        if(p)p.style.display=(p.style.display==='block')?'none':'block';
      };
    });
  }
  var busy=false;
  async function paint(){
    if(busy)return;
    if(!/^#\/me\b/.test(location.hash))return;
    var app=document.getElementById('app'); if(!app)return;
    if(app.querySelector('[data-myres]'))return;
    css();
    busy=true;
    var r; try{r=await sb.rpc('p_my_results')}catch(e){busy=false;return}
    var rows=(r&&r.data)||[];
    try{
      [].slice.call(app.querySelectorAll('a,button')).forEach(function(b){if(/العودة لاختباراتي/.test(b.textContent||'')){var box=b.closest('.card')||b.parentElement;if(box&&!box.querySelector('[data-myres]'))box.style.display='none'}});
      [].slice.call(app.querySelectorAll('h2,h3')).forEach(function(h){if((h.textContent||'').trim()==='نتائجي'){var box=h.closest('.card');if(box&&!box.querySelector('[data-myres]'))box.style.display='none'}});
    }catch(e){}
    var card=document.createElement('div'); card.className='card sitex'; card.setAttribute('data-myres','1');
    card.setAttribute('style','margin-top:16px');
    var body='';
    if(!rows.length){body='<p style="color:#5b6178">لسه ماسلّمتش أي امتحان. أول ما تسلّم، نتيجتك هتظهر هنا.</p>'}
    rows.forEach(function(x){
      var pend=x.essay_pending?'<span class="mrp">جاري التصحيح</span>':'';
      body+='<div class="mrrow"><div><div class="t">'+esc(x.title||'امتحان')+'</div>'
        +'<div class="m">'+esc(dt(x.done))+' · '+(x.kind==='weekly'?'امتحان الأسبوع':'امتحان يومي')+' '+pend+'</div></div>'
        +'<div style="display:flex;gap:10px;align-items:center"><div class="sc">'+esc(x.total==null?'—':x.total)+' من '+esc(x.max)+'<div class="m">اختيار: '+esc(x.mcq_ok)+' من '+esc(x.mcq_n)+'</div></div>'
        +'<button class="btn" data-rv="'+esc(x.a)+'">📋 راجع إجاباتك</button></div></div>'
        +'<div id="mrv_'+esc(x.a)+'"></div>';
    });
    card.innerHTML='<h3>نتائجي</h3><p style="color:#5b6178;margin:4px 0 8px">كل امتحان سلّمته، بدرجته ومراجعة إجاباته.</p>'+body;
    app.appendChild(card);
    busy=false;
    card.querySelectorAll('[data-rv]').forEach(function(b){
      b.onclick=async function(){
        var a=b.getAttribute('data-rv'), box=document.getElementById('mrv_'+a);
        if(box.innerHTML.trim()){box.innerHTML='';return}
        box.innerHTML='<p style="color:#5b6178">بنجيب إجاباتك…</p>';
        var res; try{res=await sb.rpc('p_web_res',{p_a:+a})}catch(e){}
        var d=(res&&res.data)||{};
        if(!d.ok){box.innerHTML='<p style="color:#9b1c1c">مش قادرين نعرض المراجعة دلوقتي.</p>';return}
        box.innerHTML=review(d); bind(box);
      };
    });
  }
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(tries>120){clearInterval(iv);return}
    if(typeof sb!=='undefined'&&sb&&sb.rpc)paint();
  },120);
  window.addEventListener('hashchange',function(){setTimeout(paint,120)});
  if(typeof sb!=='undefined'&&sb&&sb.rpc)setTimeout(paint,0);
})();
