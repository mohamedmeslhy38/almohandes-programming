/* exam submit: pinned finish bar, finish button at end of questions, confirm dialog with unanswered count */
(function(){
  window.__xsub=2;
  var st=document.createElement('style');
  st.textContent=
   '.xfoot{position:static!important;background:none!important;border:0!important;padding:6px 0 0!important;display:block!important}'+
   '.xfoot .btn{width:100%;min-height:52px;font-size:1.05rem;font-weight:800}'+
   'body.xpinned #app{padding-bottom:96px}'+
   '#xpin{position:fixed;left:0;right:0;z-index:29;display:flex;align-items:center;gap:10px;background:#fff;border-top:1px solid #e1e4ee;box-shadow:0 -6px 18px rgba(20,24,50,.10);padding:8px 12px}'+
   '#xpin .xpc{flex:1;font-size:.88rem;color:#4b5163;line-height:1.3}'+
   '#xpin .xpc b{color:#0d1020}'+
   '#xpin{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}'+
   '#xq:fullscreen #xpin{position:fixed;bottom:0}'+
   '#xq:fullscreen{padding-bottom:110px!important}'+
   '.xfin{display:none}#xq:fullscreen .xfin{display:block;margin:16px 0 0}#xq:fullscreen .xfin .btn{width:100%;min-height:54px;font-size:1.05rem;font-weight:800}'+
   '#xpin .btn{flex:none;min-height:46px;padding:0 16px;font-weight:800;white-space:nowrap}'+
   '#xmodal{position:fixed;inset:0;z-index:60;background:rgba(10,14,31,.55);display:flex;align-items:center;justify-content:center;padding:18px}'+
   '#xmodal .xmb{background:#fff;color:#0d1020;border-radius:18px;max-width:420px;width:100%;padding:22px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}'+
   '#xmodal h3{margin:0 0 10px;font-size:1.2rem;color:#0d1020}'+
   '#xmodal p{margin:0 0 18px;line-height:1.7;color:#3a3f52}'+
   '#xmodal .warnp{color:#a12727;font-weight:700}'+
   '#xmodal .xr{display:flex;flex-direction:column;gap:10px}'+
   '#xmodal .btn{width:100%;min-height:48px;font-weight:800}'+
   '#xmodal .btn.ghost{background:#fff!important;color:#1a1330!important;border:1px solid #d8dbe8!important}';
  document.head.appendChild(st);

  function counts(){
    var qs=document.querySelectorAll('#xq .xq'),tot=qs.length,ans=0,a={};
    try{a=X2.ans||{};}catch(e){}
    for(var i=0;i<qs.length;i++){var v=a[qs[i].getAttribute('data-id')];if(v!==undefined&&v!==null&&String(v).trim()!=='')ans++;}
    return {tot:tot,ans:ans,left:tot-ans};
  }
  function active(){try{return !!(X2&&X2.aid&&document.getElementById('xq'));}catch(e){return false;}}
  function closeModal(){var m=document.getElementById('xmodal');if(m)m.remove();}

  var _orig=window.x2submit;
  window.x2submit=function(force){
    if(force)return _orig(true);              /* timer auto-submit: untouched path */
    try{if(!X2.aid)return;}catch(e){}
    closeModal();
    var c=counts();
    var m=document.createElement('div');m.id='xmodal';
    var msg=c.left>0
      ?'<p class="warnp">لسه فاضل '+c.left+' من '+c.tot+' سؤال من غير إجابة.</p><p>بعد التسليم مش هتقدر تعدّل إجاباتك.</p>'
      :'<p>أجبت على كل الأسئلة ('+c.tot+' من '+c.tot+').<br>بعد التسليم مش هتقدر تعدّل إجاباتك.</p>';
    m.innerHTML='<div class="xmb" role="dialog" aria-modal="true"><h3>إنهاء وتسليم الامتحان؟</h3>'+msg+'<div class="xr"><button class="btn" id="xmok">نعم، سلّم الامتحان الآن</button><button class="btn ghost" id="xmno">رجوع للأسئلة</button></div></div>';
    (document.fullscreenElement||document.body).appendChild(m);
    m.addEventListener('click',function(e){if(e.target===m)closeModal();});
    document.getElementById('xmno').onclick=closeModal;
    var ok=document.getElementById('xmok');
    ok.onclick=async function(){
      ok.disabled=true;ok.textContent='جارٍ التسليم...';
      try{await _orig(true);}catch(e){}
      closeModal();
    };
  };
  window.addEventListener('hashchange',closeModal);

  function pin(){
    try{
      var on=active(),bar=document.getElementById('xpin');
      if(!on){if(bar)bar.remove();document.body.classList.remove('xpinned');if(!active())closeModal();return;}
      var c=counts();
      var fsEl=document.fullscreenElement,par=(fsEl&&fsEl.id==='xq')?fsEl:document.body;
      if(!bar){
        bar=document.createElement('div');bar.id='xpin';
        bar.innerHTML='<div class="xpc" id="xpc"></div><button class="btn" id="xpb">إنهاء وتسليم الامتحان</button>';
        par.appendChild(bar);
        document.getElementById('xpb').onclick=function(){window.x2submit();};
      }
      if(bar.parentNode!==par)par.appendChild(bar);
      var xq=document.getElementById('xq');
      if(xq&&!xq.querySelector('.xfin')){
        var f=document.createElement('div');f.className='xfin';
        f.innerHTML='<button class="btn" type="button">إنهاء وتسليم الامتحان</button>';
        f.firstChild.onclick=function(){window.x2submit();};
        xq.appendChild(f);
      }
      var tb=document.getElementById('tabbar'),h=0;
      if(par===document.body&&tb&&getComputedStyle(tb).display!=='none')h=tb.offsetHeight;
      bar.style.bottom=h+'px';
      document.getElementById('xpc').innerHTML='أجبت <b>'+c.ans+'</b> من <b>'+c.tot+'</b>'+(c.left>0?'<br>متبقي '+c.left:'<br>✓ كل الأسئلة');
      document.body.classList.add('xpinned');
      var fb=document.querySelector('.xfoot .btn');
      if(fb&&fb.textContent.indexOf('إنهاء وتسليم')<0)fb.textContent='إنهاء وتسليم الامتحان';
    }catch(e){}
  }
  setInterval(pin,400);
  window.addEventListener('hashchange',function(){setTimeout(pin,50);});
})();
