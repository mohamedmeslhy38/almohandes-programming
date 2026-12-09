(function(){
  if(typeof R==='undefined'||!R['/admin'])return;
  var base=R['/admin'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  function row(r,mx){
    var st=r.submitted?'سلّم':(r.entered?'دخل ولسه':(r.linked?'ماقدّمش':'مش مربوط بالبوت'));
    var cl=r.submitted?'good':(r.entered?'':(r.linked?'bad':''));
    var sc=r.submitted?('<b>'+ar(r.score==null?0:+(+r.score).toFixed(2))+'</b> من '+ar(mx)):'—';
    var tm=r.submitted?(' · '+ar(r.at)+(r.late?' ⏰':'')):'';
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-top:1px solid rgba(120,120,160,.18)">'
      +'<div style="min-width:0"><div style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.name)+'</div>'
      +'<div style="font-size:.8rem;opacity:.75">'+sc+tm+'</div></div>'
      +'<span class="tag '+cl+'" style="white-space:nowrap">'+st+'</span></div>';
  }
  async function paint(){
    var host=document.getElementById('dxboard');
    if(!host){return false}
    try{
      var r=await sb.rpc('p_adm_dx_board');var d=r&&r.data;
      if(!d||!d.ok){host.innerHTML='<p class="sub">تعذر تحميل النتائج.</p>';return true}
      if(!d.exists){host.innerHTML='<p class="sub">مفيش امتحان يومي النهاردة لسه.</p>';return true}
      var rows=d.rows||[];var sub=rows.filter(function(x){return x.submitted}).length,en=rows.filter(function(x){return x.entered}).length;
      var nl=rows.filter(function(x){return !x.entered&&!x.linked}).length;host.innerHTML='<p class="sub">سلّم '+ar(sub)+' من '+ar(rows.length)+' · دخل '+ar(en)+' · بيتقفل '+ar(d.closes||'')+'</p>'+(nl?'<p class="sub" style="color:#b45309">'+ar(nl)+' طالب مش مربوط بالبوت، محتاجين يربطوا حسابهم عشان يوصلهم الامتحان.</p>':'')+rows.map(function(x){return row(x,d.max)}).join('');
    }catch(e){host.innerHTML='<p class="sub">تعذر تحميل النتائج.</p>'}
    return true;
  }
  function mount(){
    if(document.getElementById('dxcard'))return;
    var card=document.createElement('div');card.className='card';card.id='dxcard';
    card.innerHTML='<h3>نتايج امتحان النهاردة</h3><div id="dxboard"><p class="sub">جاري التحميل...</p></div>';
    var anchor=[].slice.call(document.querySelectorAll('.adm .card')).filter(function(c){return /امتحان اليوم/.test(c.innerText)})[0];
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(card,anchor.nextSibling);
    else{var a=document.querySelector('.adm');if(a)a.appendChild(card);else return}
  }
  var timer=null;
  function tick(){
    if(location.hash.replace(/^#/,'')!=='/admin'){clearInterval(timer);timer=null;return}
    mount();paint();
  }
  R['/admin']=async function(){
    var h=await base.apply(this,arguments);
    clearInterval(timer);
    setTimeout(function(){tick();timer=setInterval(tick,20000)},400);
    return h;
  };
})();
