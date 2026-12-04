/* light theme for student files + exams list pages */
(function(){
  var st=document.createElement('style');
  st.textContent='body.onlight .fcard h3,body.onlight .phead h2{color:#0d1020!important}body.onlight .fcard p,body.onlight #fl p,body.onlight .phead p{color:#5b6178!important}body.onlight .search{background:#fff!important;color:#0d1020!important;border:1px solid #dfe2ee!important}body.onlight .search::placeholder{color:#8a90a6!important}body.onlight .btn.ghost.on{background:#e8f7ef!important;color:#12643f!important;border-color:#bfe6d0!important}body.onlight .fcard .btn:not(.ghost){color:#fff!important}body.onlight .xcard,body.onlight .xcard b,body.onlight .xcard h3,body.onlight .exct b{color:#0d1020!important}body.onlight .xcard .exmeta,body.onlight .xcard .exmeta span,body.onlight .xcard p,body.onlight .xcard small{color:#5b6178!important}body.onlight .icobtn{color:#0d1020!important;background:#fff!important;border:1px solid #dfe2ee!important}body.onlight p.sub{color:#5b6178!important}body.onlight .who{color:#4b5163!important}body.onlight .xcard .tag.bad{background:#fdecec!important;color:#a12727!important}body.onlight .xcard .tag.good{background:#e8f7ef!important;color:#12643f!important}';
  document.head.appendChild(st);
  function want(){try{var a=location.hash.replace(/^#/,'').split('/').filter(Boolean);return a[0]==='files'||a[0]==='exams';}catch(e){return false;}}
  function fix(){try{if(want()&&!document.body.classList.contains('onlight'))document.body.classList.add('onlight');}catch(e){}}
  try{new MutationObserver(fix).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
  addEventListener('hashchange',function(){setTimeout(fix,0);setTimeout(fix,150);setTimeout(fix,700);});
  setTimeout(fix,0);setTimeout(fix,400);setTimeout(fix,1200);
})();
