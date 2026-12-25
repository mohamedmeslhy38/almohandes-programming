/* essaystat1.js — في صفحة مراجعة النتيجة: يفرّق بين مقال مكتوب بانتظار التصحيح ومقال سيبه الطالب فاضي */
(function(){
  function ar(n){try{return Number(n).toLocaleString('ar-EG')}catch(e){return String(n)}}
  function fix(){
    var card=document.querySelector('.card.rv');
    if(!card||card.getAttribute('data-esfix'))return;
    var items=[].slice.call(card.querySelectorAll('.rvq.pe'));
    if(!items.length)return;
    var pending=0,blank=0;
    items.forEach(function(it){
      var b=it.querySelector('.rvl b');
      var txt=b?String(b.textContent).trim():'';
      var empty=(txt===''||/لم تجب|لم يجب|فاضي|^[—–-]$/.test(txt));
      if(empty){
        blank++;
        var s=it.querySelector('.rvs');
        if(s)s.textContent='📄 سيبت السؤال فاضي — مفيش إجابة تتصحح';
      }else pending++;
    });
    card.setAttribute('data-esfix','1');
    var sum=card.querySelector('.rvsum');
    if(sum){
      var sp=null;
      [].slice.call(sum.querySelectorAll('span')).forEach(function(x){if(/بانتظار التصحيح/.test(x.textContent))sp=x});
      if(sp){
        if(pending>0){sp.textContent='⏳ بانتظار التصحيح: '+ar(pending)}
        else sp.parentNode.removeChild(sp);
        if(blank>0){
          var b2=document.createElement('span');
          b2.textContent='📄 فاضي: '+ar(blank);
          if(sp.parentNode)sp.insertAdjacentElement('afterend',b2);
          else sum.appendChild(b2);
        }
      }
    }
    var ps=[].slice.call(card.querySelectorAll('p'));
    for(var i=0;i<ps.length;i++){
      if(/المقالي بانتظار تصحيح/.test(ps[i].textContent)){
        var m=ps[i].textContent.match(/الأسئلة الموضوعية:\s*([٠-٩0-9]+)/);
        var obj=m?m[1]:'';
        var parts=[];
        if(pending>0)parts.push(ar(pending)+' بانتظار التصحيح');
        if(blank>0)parts.push(ar(blank)+' سيبتهم فاضي');
        ps[i].innerHTML='الأسئلة الموضوعية: <b>'+obj+'</b>'+(parts.length?' · المقالي: '+parts.join(' · '):'');
        break;
      }
    }
  }
  setInterval(fix,500);
  window.addEventListener('hashchange',function(){setTimeout(fix,400)});
  fix();
})();
