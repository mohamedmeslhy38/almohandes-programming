/* exambot1.js — شريط مشاركة الاختبار في لوحة التحكم: نسخ رابط الطلبة + إرسال الرابط على البوت */
(function(){
  var busy=false;
  function exId(){
    var m=(location.hash||'').match(/^#\/admin\/exam\/(\d+)/);
    return m?m[1]:null;
  }
  function link(id){return location.origin+location.pathname+'#/exam/'+id}
  function copyText(t){
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);return true}
    }catch(e){}
    try{
      var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.top='-1000px';document.body.appendChild(ta);
      ta.select();var ok=document.execCommand('copy');document.body.removeChild(ta);return ok;
    }catch(e){return false}
  }
  function bar(id){
    var d=document.createElement('div');
    d.className='card exshare';
    d.setAttribute('data-exid',id);
    d.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0';
    var c=document.createElement('code');
    c.setAttribute('dir','ltr');
    c.style.cssText='flex:1;min-width:170px;word-break:break-all;font-size:.85rem';
    c.textContent=link(id);
    var cp=document.createElement('button');
    cp.type='button';cp.className='btn ghost sm';cp.textContent='نسخ الرابط';
    cp.onclick=function(){var ok=copyText(link(id));toast(ok?'تم نسخ رابط الاختبار':'تعذر النسخ، انسخ الرابط من فوق',4000)};
    var bs=document.createElement('button');
    bs.type='button';bs.className='btn ghost sm exsend';bs.textContent='إرسال على البوت';
    bs.onclick=async function(){
      if(busy)return;busy=true;
      var old=bs.textContent;bs.disabled=true;bs.textContent='جاري التحقق…';
      try{
        var d1=await sb.functions.invoke('exam-invite',{body:{exam_id:+id,dry_run:true}});
        if(d1.error){toast('تعذر الإرسال: '+((d1.error&&(d1.error.message||d1.error.error_description))||''),5000);return}
        var n=(d1.data&&d1.data.recipients)||0;
        if(!n){toast('مفيش طلبة على البوت في الصف ده',5000);return}
        var who=(d1.data.names||[]).join('، ');
        if(!confirm('هيتبعت رابط الامتحان على البوت لـ '+n+' طالب:\n'+who+'\n\nتأكد؟'))return;
        bs.textContent='جاري الإرسال…';
        var d2=await sb.functions.invoke('exam-invite',{body:{exam_id:+id,link:link(id)}});
        if(d2.error){toast('تعذر الإرسال: '+((d2.error&&(d2.error.message||d2.error.error_description))||''),5000);return}
        var r=d2.data||{};
        toast('تم الإرسال: '+(r.sent||0)+' طالب'+((r.fails)?' — فشل '+(r.fails):''),6000);
      }catch(e){toast('تعذر الإرسال',5000)}
      finally{bs.disabled=false;bs.textContent=old;busy=false}
    };
    d.appendChild(c);d.appendChild(cp);d.appendChild(bs);
    return d;
  }
  function inject(){
    var id=exId(); if(!id)return;
    if(document.querySelector('.exshare[data-exid="'+id+'"]'))return;
    var h=null,hs=document.querySelectorAll('#app h2.sec, #app h2, #app h1');
    for(var i=0;i<hs.length;i++){ if(hs[i].textContent.trim()){h=hs[i];break} }
    if(!h)return;
    h.insertAdjacentElement('afterend',bar(id));
  }
  setInterval(inject,600);
  window.addEventListener('hashchange',function(){setTimeout(inject,250)});
  inject();
})();
