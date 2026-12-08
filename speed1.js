/* speed1.js — تسريع البداية: كاش إعدادات الموقع + بدء نداءات البروفايل والحالة بدري + منع تكرار النداء */
(function(){
  try{
    var SB='https://umclstwygzlchkkwplng.supabase.co';
    var KEY='sb_publishable_LpTzYqHxTpFucfC9MB8X_Q_WPE7ZJEP';
    var SKEY='sp_site_v1', cache={};
    var raw=null;
    try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/-auth-token$/.test(k)){raw=JSON.parse(localStorage.getItem(k)||'null');break}}}catch(e){}
    var tok=raw&&raw.access_token, uid=raw&&raw.user&&raw.user.id;
    var H={apikey:KEY,Authorization:'Bearer '+(tok||KEY),'Content-Type':'application/json'};
    function fetchText(url,opt){return fetch(url,opt||{headers:H}).then(function(r){if(!r.ok)throw new Error('h'+r.status);return r.text()})}
    function pre(url,p){cache[url]=p;p.catch(function(){try{delete cache[url]}catch(e){}})}
    // 1) بدء قراءة البروفايل والحالة قبل ما app.js يطلبهم
    var PKEY='sp_prof_v1',pc=null;
    try{pc=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){}
    if(uid){var pu=SB+'/rest/v1/p_profiles?select=*&id=eq.'+uid;
      if(pc&&pc.uid===uid&&pc.body){cache[pu]=Promise.resolve(pc.body)}
      fetchText(pu).then(function(t){try{if(!pc||pc.body!==t){localStorage.setItem(PKEY,JSON.stringify({uid:uid,body:t,t:Date.now()}));if(pc&&pc.body&&!sessionStorage.sp_pr){sessionStorage.sp_pr='1';location.reload()}}}catch(e){}return t}).catch(function(){});
      if(!(pc&&pc.uid===uid&&pc.body))pre(pu,fetchText(pu));
    }
    var su=SB+'/rest/v1/rpc/p_status';pre(su,fetchText(su,{method:'POST',headers:H,body:'{}'}));
    // 2) إعدادات الموقع من الكاش فورًا، وتحديث في الخلفية
    var gu=SB+'/rest/v1/p_site?select=k%2Cv', old=null;
    try{old=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){}
    if(old&&old.body)cache[gu]=Promise.resolve(old.body);
    fetchText(gu).then(function(t){
      try{
        if(!old||old.body!==t){
          localStorage.setItem(SKEY,JSON.stringify({t:Date.now(),body:t}));
          if(old&&old.body&&!sessionStorage.sp_reload){sessionStorage.sp_reload='1';location.reload()}
        }
      }catch(e){}
      return t;
    }).catch(function(){});
    // 3) تمرير أي طلب تاني زي ما هو
    var of=window.fetch;
    window.fetch=function(input,init){
      try{
        var url=(typeof input==='string')?input:(input&&input.url);
        var m=(init&&init.method)?String(init.method).toUpperCase():'GET';
        var hit=url?cache[url]:null;
        if(hit&&(m==='GET'||url.indexOf('/rpc/p_status')>=0)){
          if(typeof hit==='string')return Promise.resolve(new Response(hit,{status:200,headers:{'Content-Type':'application/json'}}));
          var args=arguments;
          return hit.then(function(t){
            if(t==null)return of.apply(window,args);
            return new Response(t,{status:200,headers:{'Content-Type':'application/json'}});
          });
        }
      }catch(e){}
      return of.apply(window,arguments);
    };
  }catch(e){}
})();
