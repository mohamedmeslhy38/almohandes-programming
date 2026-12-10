/* guard: if the database cannot be reached (paused free project, outage, blocked network),
   show a clear Arabic message instead of an empty screen. Never hides a working page. */
(function(){
  if(window.__guard)return;window.__guard=1;
  var fails=0,shown=false,start=Date.now();
  function isSb(u){u=String(u||'');return u.indexOf('supabase.co')>=0;}
  function appText(){var a=document.getElementById('app');return a?(a.innerText||'').trim():'x';}
  function show(){
    if(shown)return;var a=document.getElementById('app');if(!a)return;
    if(appText().length>0)return;
    shown=true;
    a.innerHTML='<div style="max-width:560px;margin:40px auto;background:#fff;border:1px solid #dfe2ee;border-radius:18px;padding:22px;text-align:center;color:#0d1020;box-shadow:0 8px 24px rgba(20,20,60,.10)">'
      +'<div style="font-size:2rem">🔌</div>'
      +'<h2 style="margin:8px 0 10px;font-size:1.25rem">المنصة مش قادرة توصل دلوقتي</h2>'
      +'<p style="line-height:2;margin:0 0 14px;color:#3c4257">قاعدة البيانات مش بترد في اللحظة دي. ده بيحصل لو النت قطع عندك، أو لو المنصة تحت صيانة بسيطة.<br>جرّب تحدّث الصفحة بعد دقيقة.</p>'
      +'<button onclick="location.reload()" style="background:#6d4aff;color:#fff;border:0;border-radius:12px;padding:12px 26px;font-size:1rem;font-weight:800">تحديث الصفحة</button>'
      +'<p style="margin:14px 0 0;font-size:.85rem;color:#6b7180">لو المشكلة كملت، كلّم المهندس محمد مصيلحى · <span dir="ltr">01068664775</span></p>'
      +'</div>';
  }
  function check(){
    if(shown)return;
    if(Date.now()-start<5000)return;
    if(fails<3)return;
    if(appText().length>0)return;
    show();
  }
  var of=window.fetch;
  if(of){
    window.fetch=function(u,o){
      var p=of.apply(this,arguments);
      if(!isSb(typeof u==='string'?u:(u&&u.url)))return p;
      return p.then(function(r){if(r.status>=500)fails++;check();return r;},function(e){
        if(!e||!/Abort/i.test(String(e.name||'')+String(e.message||'')))fails++;
        check();throw e;
      });
    };
  }
  window.addEventListener('unhandledrejection',function(e){
    var m=(e&&e.reason&&(e.reason.message||e.reason))||'';
    if(/Failed to fetch|NetworkError|Load failed|ERR_|503|502|521|522/i.test(String(m))){fails++;check();}
  });
  setInterval(function(){
    if(shown)return;
    if(Date.now()-start<12000)return;
    if(fails>=2&&appText().length===0)show();
  },3000);
  window.__guardShow=show;
  window.__guardFail=function(n){fails+=(n||1);check();};
})();
