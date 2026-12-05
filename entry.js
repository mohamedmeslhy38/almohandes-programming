/* entry points: links to the control app and bot users page for the admin, and a clear message on the bot page when the visitor is signed out or the session expired */
(function(){
  if(window.__entry)return;window.__entry=1;
  function card(t,s,href,lbl){return '<div style="max-width:620px;margin:16px auto;background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:18px;color:#0d1020;text-align:center"><h3 style="margin:0 0 8px">'+t+'</h3><p style="color:#5b6179;margin:0 0 12px">'+s+'</p><a class="bt" href="'+href+'" style="display:inline-block;text-decoration:none">'+lbl+'</a></div>';}
  function lk(href,t,s){return '<a href="'+href+'" style="display:block;background:linear-gradient(135deg,#6d4aff,#2a7de1);color:#fff;border-radius:16px;padding:14px 16px;margin:10px 0;text-decoration:none;font-weight:700">'+t+'<small style="display:block;opacity:.85;font-weight:400;margin-top:2px">'+s+'</small></a>';}
  var adminLinks=lk('#/ctl','⚙️ لوحة التحكم الجديدة','البوت، الموقع، الإعدادات، التسجيل')+lk('#/ctlusers','👥 مستخدمو البوت','مين دخل البوت، حظر، حدود، تنبيه');
  async function isAdm(){try{var a=await sb.rpc('p_isadm');return a.data===true;}catch(e){return false;}}
  var _t=R['/tgbot'];
  if(_t)R['/tgbot']=async function(p){
    var u=null;try{var g=await sb.auth.getUser();u=g.data&&g.data.user;}catch(e){}
    if(!u)return card('✈️ بوت التليجرام الذكي','سجّل دخولك الأول بحسابك على المنصة عشان تربط حسابك بالبوت.','#/login','تسجيل الدخول');
    var h=String(await _t(p));
    if(h.indexOf('البوت لسه بيتجهز')>-1){
      try{var r=await sb.functions.invoke('tgbot',{body:{mode:'info'}});if(r.error&&r.error.context&&r.error.context.status===401)return card('✈️ بوت التليجرام الذكي','جلستك انتهت. سجّل دخول من جديد وهتلاقي البوت جاهز.','#/login','تسجيل الدخول');}catch(e){}
    }
    if(h.indexOf('#/tgsetup')>-1)h+='<div style="max-width:620px;margin:0 auto">'+adminLinks+'</div>';
    return h;
  };
  var _a=R['/admin'];
  if(_a)R['/admin']=async function(p){
    var h=await _a(p);
    if((!p||!p.length)&&await isAdm())return '<div style="max-width:620px;margin:0 auto">'+adminLinks+'</div>'+h;
    return h;
  };
})();
