/* exam lock: leaving or finishing an exam locks the attempt (server-side); teacher reset reopens it */
(function(){
  var LIMIT=3;
  function live(){try{return !!(X2&&X2.aid&&X2.on);}catch(e){return false;}}

  /* start: no resume. guard against double tap. */
  var starting=false;
  window.x2begin=async function(id){
    if(starting)return; starting=true;
    try{
      var res=await sb.rpc('p_start',{eid:id,code:(window.__xcode||null)});
      var r=res.data,error=res.error;
      if(error){var m=error.message||'';toast(m.indexOf('code')>-1?'الكود غير صحيح':(m.indexOf('already')>-1?'سبق إنك أديت الاختبار':'تعذر بدء الاختبار، جرّب تاني'));return;}
      if(r&&r.locked){toast('محاولتك السابقة اتسلّمت، ومينفعش تدخل الامتحان تاني');route();return;}
      var a=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('id,exam_id,pos,type,body,options,points').eq('exam_id',id).order('pos').order('id')]);
      x2render(a[0].data,a[1].data||[],r,a[0].data.one_question===true);
      x2fs();
    }finally{starting=false;}
  };

  /* app switch: server counts (de-duplicated) and locks at the limit */
  window.x2leave=async function(){
    if(!live())return;
    x2hide(true);
    try{
      var res=await sb.rpc('p_leave',{aid:X2.aid}),d=res&&res.data;
      if(d&&d.locked){
        clearInterval(X2.timer);X2.aid=null;X2.on=false;
        x2hide(false);
        toast('تم تسليم الامتحان تلقائياً لأنك خرجت من صفحة الامتحان',6000);
        location.hash='#/me';
        return;
      }
      if(d&&d.leaves&&!d.dup){
        X2.leaves=d.leaves;
        toast('تنبيه: تم تسجيل خروجك من الصفحة ('+d.leaves+' من '+LIMIT+'). عند '+LIMIT+' بيتسلّم الامتحان تلقائياً.',6000);
      }
    }catch(e){}
  };

  /* leaving the route / closing / reloading: submit what the student has right now (best effort),
     server locks the attempt with the last saved answers if this request is lost */
  function leaveExam(){
    if(!live())return;
    var aid=X2.aid,eid=X2.eid,ans=X2.ans||{};
    clearInterval(X2.timer);X2.aid=null;X2.on=false;
    try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}
    try{var ov=document.getElementById('xov');if(ov)ov.remove();}catch(e){}
    try{
      var tok='';
      for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){try{tok=JSON.parse(localStorage.getItem(k)).access_token||'';}catch(e){}}}
      if(!tok)return;
      /* the server locks on this call: submit what is answered, lock, file the leave report */
      window.__xleaving=fetch(sb.supabaseUrl+'/rest/v1/rpc/p_leave',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','apikey':sb.supabaseKey,'Authorization':'Bearer '+tok},body:JSON.stringify({aid:aid})}).catch(function(){});
    }catch(e){}
  }
  /* capture phase: the leave call must reach the server before the router submits the attempt */
  window.addEventListener('popstate',leaveExam,true);
  window.addEventListener('hashchange',leaveExam,true);
  window.addEventListener('pagehide',leaveExam,true);
  window.addEventListener('pageshow',function(e){if(e.persisted)location.reload();});

  /* entering any student route with no live exam: lock stale open attempts first */
  ['/exam','/exams','/me'].forEach(function(key){
    try{
      var o=R[key];
      R[key]=async function(p){
        try{if(window.__xleaving){try{await window.__xleaving;}catch(e){}window.__xleaving=null;}}catch(e){}
        try{if(me&&!me.admin&&!live())await sb.rpc('p_lock_stale');}catch(e){}
        return o(p);
      };
    }catch(e){}
  });

  /* overlay + listeners only ever act inside a running exam, for a student */
  function inExam(){return live()&&!!document.getElementById('xq')&&!!me&&!me.admin;}
  function clearOverlay(){
    var o=document.getElementById('xov');if(o)o.remove();
    var q=document.getElementById('xq');if(q)q.style.visibility='';
    var n=document.getElementById('xnav');if(n)n.style.visibility='';
  }
  window.x2hide=function(on){
    if(on&&!inExam())on=false;
    if(!on){var o=document.getElementById('xov');if(o)o.classList.remove('on');return;}
    x2ov().classList.add('on');
  };
  var _xl=window.x2leave;
  window.x2leave=function(){ if(!inExam()){clearOverlay();return;} return _xl.apply(this,arguments); };
  function sweep(){
    try{
      if(X2&&X2.aid&&(!me||me.admin||!document.getElementById('xq'))){
        clearInterval(X2.timer);X2.aid=null;X2.on=false;
        try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}
      }
      if(!inExam())clearOverlay();
    }catch(e){}
  }
  setInterval(sweep,500);
  window.addEventListener('hashchange',function(){setTimeout(sweep,0);setTimeout(sweep,400);});
  window.addEventListener('popstate',function(){setTimeout(sweep,0);});
  window.addEventListener('focus',function(){setTimeout(sweep,0);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(sweep,0);});
})();
