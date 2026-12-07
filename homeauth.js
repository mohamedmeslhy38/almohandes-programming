/* homeauth v1 — hero CTA follows the session: logged out = register + login, logged in = one exams button */
(function(){
  function hasSession(){
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(/-auth-token$/.test(k)){var v=JSON.parse(localStorage.getItem(k)||'{}');if(v&&v.access_token)return true}
      }
    }catch(e){}
    return false;
  }
  var settled=false;
  function apply(){
    var s=hasSession();
    if(s&&settled&&!document.querySelector('.who'))s=false;
    document.documentElement.setAttribute('data-sess', s?'1':'0');
    var w=document.querySelector('.ctacol2');if(!w)return;
    var reg=w.querySelector('a[href="#/register"]'), log=w.querySelector('a[href="#/login"]'), ex=w.querySelector('a.hero-exams');
    if(s){
      if(reg)reg.style.display='none';
      if(log)log.style.display='none';
      if(!ex){
        var box=w.parentNode?w.parentNode:w;
        var have=box.querySelector('a[href="#/exams"]');
        if(have){
          have.classList.add('hero-exams');
          have.classList.remove('ghost');
          if(!have.classList.contains('btn'))have.classList.add('btn');
          have.style.display='';
          return;
        }
        ex=document.createElement('a');
        ex.className='btn hero-exams';
        ex.setAttribute('href','#/exams');
        ex.textContent='الاختبارات';
        ex.setAttribute('style','margin:0;text-align:center;white-space:nowrap');
        w.appendChild(ex);
      }
      ex.style.display='';
    }else{
      if(ex)ex.remove();
      if(reg)reg.style.display='';
      if(log)log.style.display='';
    }
  }
  var raf=0;
  function soon(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{apply()}catch(e){}}) }
  function boot(){
    apply();
    try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
    window.addEventListener('hashchange',soon);
    window.addEventListener('storage',soon);
    setTimeout(function(){settled=true;soon()},1400);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
