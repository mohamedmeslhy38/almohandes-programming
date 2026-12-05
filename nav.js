/* nav2: header entry buttons (سجّل above تسجيل الدخول) + hero CTA opens login.
   Rendered by app.js at runtime, so this re-applies itself when the app re-renders. */
(function(){
  if(window.__nav2)return;window.__nav2=1;
  function T(e){return (e.textContent||'').replace(/\s+/g,' ').trim();}
  function mk(cls,label,href){
    var a=document.createElement('a');
    a.className=cls;a.href=href;a.textContent=label;
    a.setAttribute('style','display:block;text-align:center;white-space:nowrap;padding:4px 12px;font-size:12px;line-height:1.4;border-radius:10px;text-decoration:none');
    return a;
  }
  function place(box){
    var hd=document.querySelector('header.nav');if(!hd)return;
    var nm=document.querySelector('.navmid');
    var target=(window.innerWidth>860&&nm)?nm:hd;
    if(box.parentNode!==target)target.appendChild(box);
    box.setAttribute('style','display:flex;flex-direction:column;gap:3px;flex:none'+(target===hd?';margin-inline-start:auto':''));
  }
  function hero(){
    var app=document.getElementById('app');if(!app)return;
    var b=app.querySelectorAll('a.btn[href="#/register"]');
    for(var i=0;i<b.length;i++){
      if(/ابدأ الآن/.test(T(b[i]))){b[i].textContent='تسجيل الدخول';b[i].setAttribute('href','#/login');}
    }
  }
  function apply(){
    var hd=document.querySelector('header.nav');if(!hd)return;
    var u=document.getElementById('utils');
    var login=u?u.querySelector('a[href="#/login"]'):null;
    var reg=u?u.querySelector('a[href="#/register"]'):null;
    var box=hd.querySelector('.navstack2');
    if(login&&reg){
      if(!box){
        box=document.createElement('div');box.className='navstack2';
        box.appendChild(mk('btn sm','سجّل','#/register'));
        box.appendChild(mk('btn ghost sm','تسجيل الدخول','#/login'));
        hd.appendChild(box);
      }
      place(box);
      if(login.style.display!=='none')login.style.display='none';
      if(reg.style.display!=='none')reg.style.display='none';
      var ml=document.getElementById('mlogin');
      if(ml&&ml.style.display!=='none')ml.style.display='none';
    }else if(box){box.parentNode.removeChild(box);}
    hero();
  }
  var t=null;
  function soon(){if(t)return;t=setTimeout(function(){t=null;try{apply();}catch(e){}},60);}
  function boot(){
    apply();
    try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});}catch(e){}
    window.addEventListener('resize',soon);
    window.addEventListener('hashchange',function(){setTimeout(apply,120);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
