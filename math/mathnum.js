/* mathnum.js - يعرض أرقام العدادات بالأرقام اللاتينية (عرض فقط، بدون أي تغيير منطق) */
(function(){
  var map={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"};
  function fix(){
    var nodes=document.querySelectorAll('.c .n, .c .n *, .stats .n, .stats .n *');
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i];
      if(el.children.length) continue;
      var t=el.textContent;
      if(!/[\u0660-\u0669]/.test(t)) continue;
      el.textContent=t.replace(/[\u0660-\u0669]/g,function(d){return map[d]||d;});
    }
  }
  var t=null;
  function soon(){ if(t) clearTimeout(t); t=setTimeout(fix,120); }
  if(document.readyState!=='loading') soon(); else document.addEventListener('DOMContentLoaded',soon);
  window.addEventListener('hashchange',soon);
  try{ new MutationObserver(soon).observe(document.body,{childList:true,subtree:true}); }catch(e){}
})();
