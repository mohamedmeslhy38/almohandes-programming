/* examguard — أثناء الامتحان: ممنوع الخروج من الصفحة، ومنع النسخ والتحديد والقائمة الطويلة،
   وتعتيم الامتحان لو الصفحة خرجت من التركيز مع تحذير الطالب.
   الصدق: دي موانع داخل الصفحة. تصوير شاشة الموبايل نفسه مش بيتوقف من المتصفح. */
(function(){
  if(window.__xg)return; window.__xg=1;
  function live(){try{return !!(window.__wkLive&&window.__wkLive());}catch(e){return false}}
  var on=false, locked=null, warnedAt=0;

  function css(){
    if(document.getElementById('xgcss'))return;
    var st=document.createElement('style'); st.id='xgcss';
    st.textContent=''
    +'html[data-xg="1"] .nav,html[data-xg="1"] #tabbar,html[data-xg="1"] #more,html[data-xg="1"] footer{display:none!important}'
    +'html[data-xg="1"] #wkbody{user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none!important}'
    +'html[data-xg="1"] #wkbody.xg-hide{filter:blur(9px) saturate(.6)!important;pointer-events:none!important}'
    +'.xgveil{position:fixed;inset:0;z-index:99999;background:rgba(10,14,31,.86);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:26px;font-weight:800;font-size:1.05rem;line-height:2;font-family:inherit}'
    +'.xgtoast{position:fixed;inset-inline:12px;bottom:16px;z-index:100000;background:#7c3aed;color:#fff;border-radius:14px;padding:12px 14px;font-weight:800;font-size:.9rem;line-height:1.8;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.3)}'
    ;
    document.head.appendChild(st);
  }
  function warn(t){
    var now=Date.now();
    if(now-warnedAt<2500)return;
    warnedAt=now;
    try{ if(typeof toast==='function'){toast(t,3500);return;} }catch(e){}
    var d=document.createElement('div'); d.className='xgtoast'; d.textContent=t;
    document.body.appendChild(d); setTimeout(function(){d.remove()},3600);
  }
  function veil(msg){
    if(document.querySelector('.xgveil'))return;
    var d=document.createElement('div'); d.className='xgveil'; d.textContent=msg;
    document.body.appendChild(d);
  }
  function unveil(){var v=document.querySelector('.xgveil'); if(v)v.remove();}
  function hideExam(v){
    var b=document.getElementById('wkbody');
    if(b)b.classList.toggle('xg-hide',!!v);
    if(v)veil('رجّع الصفحة تكمل امتحانك · الامتحان لسه شغال ومحدش قفله');
    else unveil();
  }
  function setOn(v){
    if(v===on)return;
    on=v; css();
    document.documentElement.setAttribute('data-xg',v?'1':'0');
    if(!v){locked=null;hideExam(false);}
  }

  /* تتبع حالة الامتحان */
  setInterval(function(){
    var l=live();
    setOn(l);
    if(l){ if(!locked)locked=location.hash||'#/weekly'; }
  },500);

  /* منع تغيير الصفحة أثناء الامتحان */
  window.addEventListener('hashchange',function(){
    if(!live()||!locked)return;
    var h=location.hash||'';
    if(h!==locked){
      try{history.replaceState(null,'',locked);}catch(e){try{location.hash=locked}catch(e2){}}
      warn('متقدرش تخرج من الامتحان قبل ما تسلّم.');
    }
  },true);
  document.addEventListener('click',function(e){
    if(!live())return;
    var a=e.target&&e.target.closest?e.target.closest('a[href^="#/"]'):null;
    if(!a)return;
    var h=a.getAttribute('href')||'';
    if(locked&&h!==locked){e.preventDefault();e.stopPropagation();warn('متقدرش تخرج من الامتحان قبل ما تسلّم.');}
  },true);

  /* منع النسخ والتحديد والقائمة الطويلة */
  ['copy','cut','contextmenu','selectstart','dragstart'].forEach(function(ev){
    document.addEventListener(ev,function(e){
      if(!live())return;
      e.preventDefault(); e.stopPropagation();
      warn(ev==='contextmenu'?'القائمة دي متقفلة أثناء الامتحان.':'النسخ والتحديد متقفلين أثناء الامتحان.');
    },true);
  });

  /* تعتيم الامتحان لو الصفحة خرجت من التركيز (تحذير بصري، مش قفل) */
  document.addEventListener('visibilitychange',function(){
    if(!live())return;
    if(document.hidden)hideExam(true); else hideExam(false);
  });
  window.addEventListener('blur',function(){ if(live())hideExam(true); });
  window.addEventListener('focus',function(){ if(live())hideExam(false); });

  window.__xgWarn=warn;
})();
