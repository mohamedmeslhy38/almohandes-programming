/* examfix v1 — keeps the selected option row marked even where :has() is unsupported */
(function(){
  function sync(box){
    var ls=box.querySelectorAll('label.opt');
    for(var i=0;i<ls.length;i++){ls[i].classList.toggle('sel',!!ls[i].querySelector('input[type=radio]:checked'))}
  }
  function all(){var b=document.querySelectorAll('.xopts,.wq');for(var i=0;i<b.length;i++)sync(b[i])}
  document.addEventListener('change',function(e){
    var t=e.target;if(!t||t.type!=='radio')return;
    var lab=t.closest('label.opt');if(!lab)return;
    var box=lab.closest('.xopts')||lab.closest('.wq');if(box)sync(box);
  },true);
  var raf=0;
  function later(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;all()})}
  if(document.readyState!=='loading')later();else document.addEventListener('DOMContentLoaded',later);
  try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(e){}
  window.addEventListener('hashchange',later);
})();
