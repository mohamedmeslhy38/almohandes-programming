/* speed1.js — بداية أسرع: كاش إعدادات الموقع والبروفايل + بدء النداءات بدري + منع التكرار */
(function(){
  try{
    var SB='https://umclstwygzlchkkwplng.supabase.co';
    var KEY='sb_publishable_LpTzYqHxTpFucfC9MB8X_Q_WPE7ZJEP';
    var SK='sp_site_v1',PK='sp_prof_v1',C={};
    var raw=null;
    try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/-auth-token$/.test(k)){raw=JSON.parse(localStorage.getItem(k)||'null');break}}}catch(e){}
    var tok=raw&&raw.access_token,uid=raw&&raw.user&&raw.user.id;
    var H={apikey:KEY,Authorization:'Bearer '+(tok||KEY),'Content-Type':'application/json'};
    function ft(u,o){return fetch(u,o||{headers:H}).then(function(r){if(!r.ok)throw new Error('h');return r.text()})}
    function set(k,p){C[k]=p;p.catch(function(){try{delete C[k]}catch(e){}})}
    function norm(u){
      if(!u)return null;
      if(u.indexOf('/rest/v1/p_site?select=')>=0)return 'SITE';
      var m=u.match(/\/rest\/v1\/p_profiles\?select=\*&id=eq\.([0-9a-fA-F-]+)/);if(m)return 'PROF:'+m[1];
      if(u.indexOf('/rest/v1/rpc/p_status')>=0)return 'STATUS';
      return null;
    }
    var pc=null;try{pc=JSON.parse(localStorage.getItem(PK)||'null')}catch(e){}
    if(uid){
      var pu=SB+'/rest/v1/p_profiles?select=*&id=eq.'+uid;
      if(pc&&pc.uid===uid&&pc.body)C['PROF:'+uid]=Promise.resolve(pc.body);
      ft(pu).then(function(t){try{
        if(!pc||pc.body!==t){
          var rev=false;
          try{
            var o=pc&&pc.body?JSON.parse(pc.body):null,nn=JSON.parse(t);
            var oo=Array.isArray(o)?o[0]:o,n2=Array.isArray(nn)?nn[0]:nn;
            if(oo&&n2&&oo.approved===true&&n2.approved===false&&n2.role!=='admin')rev=true;
          }catch(e){}
          localStorage.setItem(PK,JSON.stringify({uid:uid,body:t}));
          if(rev){location.reload();return t}
          if(pc&&pc.body&&!sessionStorage.sp_pr){sessionStorage.sp_pr='1';location.reload()}
        }
      }catch(e){}return t}).catch(function(){});
      if(!(pc&&pc.uid===uid&&pc.body))set('PROF:'+uid,ft(pu));
    }
    var su=SB+'/rest/v1/rpc/p_status';set('STATUS',ft(su,{method:'POST',headers:H,body:'{}'}));
    var gu=SB+'/rest/v1/p_site?select=k%2Cv',old=null;
    try{old=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
    if(old&&old.body)C['SITE']=Promise.resolve(old.body);
    ft(gu).then(function(t){try{if(!old||old.body!==t){localStorage.setItem(SK,JSON.stringify({body:t}));if(old&&old.body&&!sessionStorage.sp_reload){sessionStorage.sp_reload='1';location.reload()}}}catch(e){}return t}).catch(function(){});
    var of=window.fetch;
    window.fetch=function(input,init){
      try{
        var url=(typeof input==='string')?input:(input&&input.url);
        var m=(init&&init.method)?String(init.method).toUpperCase():'GET';
        var kk=norm(url),hit=kk?C[kk]:null;
        if(hit&&(m==='GET'||kk==='STATUS')){
          if(typeof hit==='string')return Promise.resolve(new Response(hit,{status:200,headers:{'Content-Type':'application/json'}}));
          var args=arguments;
          return hit.then(function(t){if(t==null)return of.apply(window,args);return new Response(t,{status:200,headers:{'Content-Type':'application/json'}})});
        }
      }catch(e){}
      return of.apply(window,arguments);
    };
  }catch(e){}
})();
