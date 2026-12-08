/* يوضّح إن الرقم الظاهر في شاشة "قيد المراجعة" هو رقم المهندس للتواصل، مش رقم الطالب */
(function(){
  function fix(){
    var app=document.getElementById('app'); if(!app)return;
    if((app.textContent||'').indexOf('حسابك قيد المراجعة')<0)return;
    var ps=app.querySelectorAll('p[dir="ltr"]');
    for(var i=0;i<ps.length;i++){
      var p=ps[i], t=(p.textContent||'').trim();
      if(/^01\d{9}$/.test(t) && p.getAttribute('data-fixed')!=='1'){
        p.setAttribute('data-fixed','1');
        p.textContent='للتواصل مع المهندس: '+t;
      }
    }
  }
  var n=0, iv=setInterval(function(){n++;fix();if(n>150)clearInterval(iv)},300);
  window.addEventListener('hashchange',function(){setTimeout(fix,150)});
  if(document.readyState!=='loading')setTimeout(fix,0); else document.addEventListener('DOMContentLoaded',fix);
})();
