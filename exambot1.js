/* exambot1.js — شريط مشاركة الاختبار في لوحة التحكم: نسخ رابط الطلبة + إرسال الرابط على البوت.
   بيشتغل على كل صفحات الاختبارات: #/admin/exam/<id> (امتحان المنصة) و #/admin/wk/<id> (امتحان الأسبوع) و #/admin/day (امتحان اليوم). */
(function(){
  var busy=false;
  function todayCairo(){
    try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date())}catch(e){return ''}
  }
  function route(){
    var h=location.hash||'';
    var m=h.match(/^#\/admin\/exam\/(\d+)/); if(m)return{source:'p',exam_id:+m[1],sig:'p'+m[1]};
    m=h.match(/^#\/admin\/wk\/(\d+)/); if(m)return{source:'dx',exam_id:+m[1],sig:'w'+m[1]};
    if(/^#\/admin\/day(\/|$|\?)/.test(h)){var d=todayCairo();if(d)return{source:'dx',day:d,kind:'daily',sig:'d'+d}}
    return null;
  }
  function copyText(t){
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);return true}}catch(e){}
    try{
      var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.top='-1000px';document.body.appendChild(ta);
      ta.select();var ok=document.execCommand('copy');document.body.removeChild(ta);return ok;
    }catch(e){return false}
  }
  function call(body){
    return sb.functions.invoke('exam-invite',{body:body}).then(function(r){return r});
  }
  function build(r){
    var d=document.createElement('div');
    d.className='card exshare';
    d.setAttribute('data-exid',r.sig);
    d.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0';
    var c=document.createElement('code');
    c.setAttribute('dir','ltr');
    c.style.cssText='flex:1;min-width:170px;word-break:break-all;font-size:.85rem';
    c.textContent='…';
    var cp=document.createElement('button');
    cp.type='button';cp.className='btn ghost sm';cp.textContent='نسخ الرابط';
    var bs=document.createElement('button');
    bs.type='button';bs.className='btn ghost sm exsend';bs.textContent='إرسال على البوت';
    var info={};
    function req(extra){
      var b={source:r.source};
      if(r.exam_id)b.exam_id=r.exam_id;
      if(r.day){b.day=r.day;b.kind=r.kind||'daily'}
      for(var k in extra)b[k]=extra[k];
      return call(b);
    }
    function load(){
      return req({dry_run:true}).then(function(res){
        if(res.error||!res.data||res.data.ok===false){if(d.parentNode)d.parentNode.removeChild(d);return null}
        info=res.data||{};
        if(info.link)c.textContent=info.link;
        return info;
      }).catch(function(){if(d.parentNode)d.parentNode.removeChild(d);return null});
    }
    cp.onclick=function(){
      if(info.link){var ok=copyText(info.link);toast(ok?'تم نسخ رابط الاختبار':'تعذر النسخ، انسخ الرابط من فوق',4000);return}
      load().then(function(x){
        if(x&&x.link){var ok2=copyText(x.link);toast(ok2?'تم نسخ رابط الاختبار':'تعذر النسخ، انسخ الرابط من فوق',4000)}
        else toast('تعذر جلب رابط الاختبار',4000);
      });
    };
    bs.onclick=function(){
      if(busy)return;busy=true;
      var old=bs.textContent;bs.disabled=true;bs.textContent='جاري التحقق…';
      (info.recipients!=null?Promise.resolve(info):load()).then(function(x){
        if(!x){toast('تعذر التحقق من الطلبة',5000);return null}
        var n=x.recipients||0;
        if(!n){toast('مفيش طلبة على البوت في الصف ده',5000);return null}
        var who=(x.names||[]).join('، ');
        if(!confirm('هيتبعت رابط الامتحان على البوت لـ '+n+' طالب:\n'+who+'\n\nتأكد؟'))return null;
        bs.textContent='جاري الإرسال…';
        return req({link:x.link}).then(function(res){
          if(res.error){toast('تعذر الإرسال: '+((res.error&&(res.error.message||res.error.error_description))||''),5000);return null}
          var out=res.data||{};
          toast('تم الإرسال: '+(out.sent||0)+' طالب'+((out.fails)?' — فشل '+(out.fails):''),6000);
          return out;
        });
      }).catch(function(){toast('تعذر الإرسال',5000)}).then(function(){
        bs.disabled=false;bs.textContent=old;busy=false;
      });
    };
    d.appendChild(c);d.appendChild(cp);d.appendChild(bs);
    setTimeout(load,80);
    return d;
  }
  function inject(){
    var r=route(); if(!r)return;
    if(document.querySelector('.exshare[data-exid="'+r.sig+'"]'))return;
    var hs=document.querySelectorAll('#app h1, #app h2, #app h3');
    var h=null;
    for(var i=0;i<hs.length;i++){ if((hs[i].textContent||'').trim()){h=hs[i];break} }
    if(!h)return;
    h.insertAdjacentElement('afterend',build(r));
  }
  setInterval(inject,700);
  window.addEventListener('hashchange',function(){setTimeout(inject,350)});
  inject();
})();
