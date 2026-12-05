/* site content: theme colours, text replacements, logo. Read from p_site (public read). Applied on every page; editor lives at #/ctlsite (admin). */
(function(){
  if(window.__site)return;window.__site=1;
  var KEY='site_cfg_v1',CFG={theme:{},texts:{},logo:{}};
  try{var c=JSON.parse(localStorage.getItem(KEY));if(c&&typeof c==='object')CFG=c;}catch(e){}
  window.__siteCfg=function(){return CFG;};
  var sty=document.createElement('style');sty.id='siteTheme';document.head.appendChild(sty);
  function theme(){
    var t=CFG.theme||{},r='';
    if(t.gold)r+='--gold:'+t.gold+';';if(t.gold2)r+='--gold2:'+t.gold2+';--p2:'+t.gold2+';';if(t.p)r+='--p:'+t.p+';';if(t.acc)r+='--acc:'+t.acc+';';if(t.bg)r+='--bg:'+t.bg+';';
    sty.textContent=r?':root{'+r+'}'+(t.bg?'body:not(.onlight){background:'+t.bg+'}':''):'';
  }
  var busy=false,pending=false,tm=null;
  function walk(){
    var M=CFG.texts||{},ks=Object.keys(M);if(!ks.length)return;
    if(busy){pending=true;return;}
    busy=true;
    try{
      var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p)return 2;var tg=p.nodeName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEXTAREA'||tg==='NOSCRIPT')return 2;if(p.closest&&p.closest('.sitex'))return 2;return 1;}});
      var n,list=[];while((n=w.nextNode()))list.push(n);
      list.forEach(function(n){var raw=n.nodeValue,t=raw.trim();if(t&&Object.prototype.hasOwnProperty.call(M,t)&&M[t]&&M[t]!==t){n.nodeValue=raw.replace(t,M[t]);}});
    }catch(e){}
    busy=false;
    if(pending){pending=false;setTimeout(walk,0);}
  }
  function logo(){
    var u=(CFG.logo||{}).url;var m=document.querySelector('header.nav .brand-mark');
    if(!m)return;var ex=document.getElementById('siteLogo');
    if(u&&/^https:\/\//.test(u)){if(!ex){ex=document.createElement('img');ex.id='siteLogo';ex.style.cssText='height:30px;width:auto;border-radius:6px';m.parentNode.insertBefore(ex,m);}ex.src=u;m.style.display='none';}
    else{if(ex)ex.remove();m.style.display='';}
  }
  function all(){theme();walk();logo();}
  function later(){clearTimeout(tm);tm=setTimeout(all,60);}
  new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  window.addEventListener('hashchange',later);
  all();
  [0,120,300,700,1500,3000,5000].forEach(function(ms){setTimeout(all,ms);});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){[0,150,400,900].forEach(function(ms){setTimeout(all,ms);});});
  window.__siteApply=function(c){CFG=c||{theme:{},texts:{},logo:{}};try{localStorage.setItem(KEY,JSON.stringify(CFG));}catch(e){}all();[60,250,800,2000].forEach(function(ms){setTimeout(all,ms);});};
  (async function(){
    try{var r=await sb.from('p_site').select('k,v');if(r.error||!r.data)return;var c={theme:{},texts:{},logo:{}};r.data.forEach(function(x){if(c.hasOwnProperty(x.k))c[x.k]=x.v||{};});
      if(JSON.stringify(c)!==JSON.stringify(CFG))window.__siteApply(c);}catch(e){}
  })();
})();
