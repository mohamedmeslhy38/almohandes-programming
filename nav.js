/* nav2: hero call-to-action buttons.
   Pink primary becomes "تسجيل الدخول" (login), with "إنشاء حساب" (register) above it.
   Rendered by app.js at runtime, so this re-applies when the app re-renders. */
(function(){
  if(window.__nav2v)return;window.__nav2v=1;
  function T(e){return (e.textContent||'').replace(/\s+/g,' ').trim();}
  function heroStyle(){
    if(document.getElementById('heroTight'))return;
    var s=document.createElement('style');s.id='heroTight';
    s.textContent='.herox h1{line-height:1.2}.herox p{margin:14px 0 20px}';
    document.head.appendChild(s);
  }
  function apply(){
    var app=document.getElementById('app');if(!app)return;
    var h1=app.querySelector('h1');if(!h1)return;
    var box=h1.parentNode;if(!box)return;
    box.classList.add('herox');heroStyle();
    if(box.querySelector('.ctacol2'))return;
    var a=box.querySelector('a.btn:not(.ghost)[href="#/login"]');
    if(!a)a=box.querySelector('a.btn:not(.ghost)[href="#/register"]');
    if(!a)return;
    if(!/ابدأ الآن/.test(T(a))&&a.getAttribute('href')!=='#/login')return;
    a.textContent='تسجيل الدخول';
    a.setAttribute('href','#/login');
    a.setAttribute('style','margin:0;text-align:center;white-space:nowrap');
    var wrap=document.createElement('span');
    wrap.className='ctacol2';
    wrap.setAttribute('style','display:inline-flex;flex-direction:column;gap:8px;align-items:stretch;vertical-align:bottom;max-width:100%');
    var reg=document.createElement('a');
    reg.className='btn ghost';
    reg.href='#/register';
    reg.textContent='إنشاء حساب';
    reg.setAttribute('style','margin:0;text-align:center;white-space:nowrap');
    a.parentNode.insertBefore(wrap,a);
    wrap.appendChild(reg);
    wrap.appendChild(a);
  }
  var t=null;
  function soon(){if(t)return;t=setTimeout(function(){t=null;try{apply();}catch(e){}},60);}
  function boot(){
    apply();
    try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});}catch(e){}
    window.addEventListener('hashchange',function(){setTimeout(apply,120);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
