/* telegram bot: visible button on the home page for signed-in users */
(function(){
  if(window.__tgh)return;window.__tgh=1;
  var st=document.createElement('style');
  st.textContent='.tgh{display:flex;align-items:center;gap:14px;text-decoration:none;margin:14px auto;max-width:560px;padding:14px 16px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#2aa3ef,#1d6fd6);box-shadow:0 10px 26px rgba(29,111,214,.35);animation:tghp 2.8s ease-in-out infinite}'
  +'.tgh .tgi2{flex:none;width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:1.5rem}'
  +'.tgh b{display:block;font-size:1.08rem}.tgh span{display:block;font-size:.85rem;opacity:.92;margin-top:2px}'
  +'@keyframes tghp{0%,100%{transform:none}50%{transform:translateY(-2px)}}';
  document.head.appendChild(st);
  var _h=R['/'];
  R['/']=async function(p){
    var h=await _h(p);
    try{
      if(typeof h==='string'&&me&&h.indexOf('class="tgh"')<0){
        var card='<a class="tgh" href="#/tgbot"><div class="tgi2">✈️</div><div><b>بوت التليجرام الذكي</b><span>اسأل في الرياضة بصورة أو كتابة، وخد الشرح فورًا</span></div></a>';
        h=card+h;
      }
    }catch(e){}
    return h;
  };
})();
