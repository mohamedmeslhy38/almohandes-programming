/* exambot1.js — زر «إرسال على البوت» في صفحة الاختبار (لوحة التحكم) */
(function(){
  var busy=false;
  function exId(){
    var m=(location.hash||'').match(/^#\/admin\/exam\/(\d+)/);
    return m?m[1]:null;
  }
  function link(id){return location.origin+location.pathname+'#/exam/'+id}
  function inject(){
    var id=exId(); if(!id)return;
    var box=document.querySelector('.exshare'); if(!box)return;
    if(box.querySelector('.exsend'))return;
    var b=document.createElement('button');
    b.type='button'; b.className='btn ghost sm exsend'; b.textContent='إرسال على البوت';
    b.onclick=async function(){
      if(busy)return; busy=true;
      var old=b.textContent; b.disabled=true; b.textContent='جاري التحقق…';
      try{
        var d1=await sb.functions.invoke('exam-invite',{body:{exam_id:+id,dry_run:true}});
        if(d1.error){toast('تعذر الإرسال: '+((d1.error&&(d1.error.message||d1.error.error_description))||''),5000);return}
        var n=(d1.data&&d1.data.recipients)||0;
        if(!n){toast('مفيش طلبة متاحين على البوت في الصف ده',5000);return}
        var who=(d1.data.names||[]).join('، ');
        if(!confirm('هيتبعت رابط الامتحان على البوت لـ '+n+' طالب:\n'+who+'\n\nتأكد؟'))return;
        b.textContent='جاري الإرسال…';
        var d2=await sb.functions.invoke('exam-invite',{body:{exam_id:+id,link:link(id)}});
        if(d2.error){toast('تعذر الإرسال: '+((d2.error&&(d2.error.message||d2.error.error_description))||''),5000);return}
        var r=d2.data||{};
        toast('تم الإرسال: '+(r.sent||0)+' طالب'+((r.fails)?' — فشل '+(r.fails):''),6000);
      }catch(e){toast('تعذر الإرسال',5000)}
      finally{b.disabled=false;b.textContent=old;busy=false}
    };
    box.appendChild(b);
  }
  setInterval(inject,600);
  window.addEventListener('hashchange',function(){setTimeout(inject,300)});
  inject();
})();
