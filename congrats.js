/* congrats — شاشة تهنئة كاملة بعد تسليم الامتحان (يومي / أسبوعي / الشامل).
   ملف مستقل: بيراقب التسليم من غير ما يلمس أي شاشة تانية، وبيظهر مرة واحدة بس بعد التسليم. */
(function(){
  if(window.__congrats)return; window.__congrats=1;
  if(typeof sb==='undefined'||!sb||!sb.rpc)return;

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function ar(v){return String(v==null?'':v).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]}).replace(/\./g,'٫')}
  function fmt(v){
    var n=Number(v); if(!isFinite(n))return '—';
    var s=(Math.round(n*100)/100).toString();
    return ar(s);
  }
  function clock(iso){
    try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return ''}
  }
  function kindName(k){return k==='weekly'?'امتحان الأسبوع الشامل':'امتحان النهاردة'}
  var reduce=false;
  try{reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}

  function css(){
    if(document.getElementById('cgcss'))return;
    var st=document.createElement('style'); st.id='cgcss';
    st.textContent=''
    +'#cgWrap{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;'
    +'background:radial-gradient(120% 90% at 50% 0%,#3b1d7a 0%,#1a1240 55%,#0d0f24 100%);color:#fff;font-family:inherit}'
    +'#cgCv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5001}'
    +'.cgbox{position:relative;z-index:5002;width:100%;max-width:420px;text-align:center}'
    +'.cgemoji{font-size:3rem;line-height:1;margin-bottom:6px;animation:cgpop .6s cubic-bezier(.2,1.4,.4,1) both}'
    +'.cgh{margin:0 0 6px;font-size:clamp(1.5rem,7vw,1.95rem);font-weight:800;letter-spacing:0;line-height:1.45;color:#fff}'
    +'.cgh b{color:#ffd166;font-weight:800}'
    +'.cgexam{margin:0 auto 16px;display:inline-block;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);'
    +'border-radius:99px;padding:6px 14px;font-size:.86rem;line-height:1.6;color:#eae6ff;max-width:100%}'
    +'.cgscore{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px 14px;margin:0 0 14px}'
    +'.cgnum{font-size:clamp(2.6rem,14vw,3.4rem);font-weight:800;line-height:1.1;color:#fff}'
    +'.cgnum s{text-decoration:none;font-size:.42em;font-weight:700;color:#c9c2ee;margin-inline-start:4px}'
    +'.cglabel{margin-top:4px;font-size:.85rem;color:#c9c2ee}'
    +'.cgpend{margin-top:8px;font-size:.86rem;color:#ffd166;font-weight:700;line-height:1.6}'
    +'.cgmeta{display:flex;flex-direction:column;gap:6px;font-size:.9rem;color:#dcd7f7;margin:0 0 18px;line-height:1.7}'
    +'.cgmeta b{color:#fff}'
    +'.cgbtns{display:flex;flex-direction:column;gap:10px}'
    +'.cgbtn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:15px;background:#ffd166;color:#2a1a00;'
    +'font-weight:800;font-size:1rem;text-decoration:none;border:0;font-family:inherit;cursor:pointer}'
    +'.cgbtn.ghost{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.28)}'
    +'@keyframes cgpop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}'
    +'@keyframes cgup{0%{transform:translateY(14px);opacity:0}100%{transform:translateY(0);opacity:1}}'
    +'.cgbox>*{animation:cgup .45s ease both}.cgbox>*:nth-child(2){animation-delay:.05s}.cgbox>*:nth-child(3){animation-delay:.1s}'
    +'.cgbox>*:nth-child(4){animation-delay:.15s}.cgbox>*:nth-child(5){animation-delay:.2s}.cgbox>*:nth-child(6){animation-delay:.25s}'
    +'#cgWrap.cgno *{animation:none!important}';
    document.head.appendChild(st);
  }

  function confetti(host){
    if(reduce)return;
    var cv=document.createElement('canvas'); cv.id='cgCv'; host.appendChild(cv);
    var w=cv.width=Math.floor(window.innerWidth*1), h=cv.height=Math.floor(window.innerHeight*1);
    var ctx=cv.getContext('2d'); if(!ctx){cv.remove();return}
    var cols=['#ffd166','#7c3aed','#22d3ee','#f472b6','#34d399','#ffffff'];
    var N=90, ps=[], i;
    for(i=0;i<N;i++)ps.push({x:Math.random()*w,y:-20-Math.random()*h*0.6,r:4+Math.random()*6,
      vy:1.6+Math.random()*2.6,vx:-1.1+Math.random()*2.2,rot:Math.random()*6.28,vr:-0.12+Math.random()*0.24,
      c:cols[(Math.random()*cols.length)|0],sq:Math.random()<0.5});
    var t0=performance.now(), dur=2600;
    function frame(t){
      var el=t-t0;
      ctx.clearRect(0,0,w,h);
      for(var k=0;k<ps.length;k++){
        var p=ps[k];
        p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
        if(p.y>h+20){p.y=-20;p.x=Math.random()*w}
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.c; ctx.globalAlpha=el>dur?Math.max(0,1-(el-dur)/500):1;
        if(p.sq)ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);
        else{ctx.beginPath();ctx.arc(0,0,p.r/2,0,6.2832);ctx.fill()}
        ctx.restore();
      }
      if(el<dur+500)requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
    window.addEventListener('resize',function(){cv.width=w=window.innerWidth;cv.height=h=window.innerHeight},{once:true});
  }

  function scoreHTML(d){
    if(Number(d.pending)>0){
      return '<div class="cgnum">'+fmt(d.mcq_ok)+'<s>/ '+fmt(d.mcq_n)+'</s></div>'
        +'<div class="cglabel">الاختيار من متعدد</div>'
        +'<div class="cgpend">⏳ الدرجة النهائية بعد تصحيح المقالي</div>';
    }
    return '<div class="cgnum">'+fmt(d.total)+'<s>/ '+fmt(d.mx)+'</s></div>'
      +'<div class="cglabel">الدرجة النهائية</div>';
  }

  function render(d){
    css();
    var old=document.getElementById('cgWrap'); if(old)old.remove();
    var host=document.fullscreenElement||document.body;
    var wrap=document.createElement('div');
    wrap.id='cgWrap'; wrap.setAttribute('dir','rtl');
    if(reduce)wrap.className='cgno';
    wrap.innerHTML='<div class="cgbox">'
      +'<div class="cgemoji">🎉</div>'
      +'<h2 class="cgh">مبروك يا <b>'+esc(d.who)+'</b> 🎉</h2>'
      +'<div class="cgexam">'+esc(d.exam||kindName(d.kind))+'</div>'
      +'<div class="cgscore" id="cgScore">'+scoreHTML(d)+'</div>'
      +'<div class="cgmeta"><div>✅ جاوبت <b>'+fmt(d.answered)+'</b> من <b>'+fmt(d.nq)+'</b> سؤال</div>'
      +'<div>🕒 سلّمت <b>'+esc(clock(d.done))+'</b></div></div>'
      +'<div class="cgbtns"><a class="cgbtn" href="#/me" id="cgMe">شوف نتيجتي</a>'
      +'<a class="cgbtn ghost" href="#/" id="cgHome">الرئيسية</a></div>'
      +'</div>';
    host.appendChild(wrap);
    confetti(wrap);
    function close(){var w=document.getElementById('cgWrap');if(w)w.remove()}
    wrap.addEventListener('click',function(e){
      var a=e.target&&e.target.closest?e.target.closest('a'):null;
      if(a){e.preventDefault();close();location.hash=a.getAttribute('href');}
    });
    window.addEventListener('hashchange',close,{once:true});

    /* لو المقالي اتصحح بسرعة، بنحدّث الرقم لوحده */
    var tries=0;
    var iv=setInterval(async function(){
      tries++;
      if(tries>7||!document.getElementById('cgWrap')){clearInterval(iv);return}
      try{
        var r=await sb.rpc('p_congrats',{p_a:Number(d.a)});
        var dd=(r&&r.data)||{};
        if(dd.ok&&Number(dd.pending)===0&&Number(d.pending)!==0){
          d.pending=0; d.total=dd.total; d.mx=dd.mx;
          var box=document.getElementById('cgScore');
          if(box)box.innerHTML=scoreHTML(d);
          clearInterval(iv);
        }
      }catch(e){}
    },3000);
  }

  async function show(a){
    var key='cg_'+a;
    try{ if(sessionStorage.getItem(key))return; sessionStorage.setItem(key,'1'); }catch(e){}
    var r; try{ r=await sb.rpc('p_congrats',{p_a:Number(a)}); }catch(e){ return; }
    var d=(r&&r.data)||{};
    if(!d.ok)return;
    render(d);
  }

  /* بنمسك التسليم من الـ rpc نفسه: p_web_sub (تسليم) وبعدها p_web_fin (تثبيت الدرجة) */
  var _rpc=sb.rpc.bind(sb);
  var sub=null;
  sb.rpc=function(name,args){
    var p=_rpc(name,args);
    if((name==='p_web_sub'||name==='p_web_fin')&&args&&args.p_a){
      /* بننتظر الطلب مرة واحدة بس، وبعدين بنشوف التسليم — من غير ما نكرر الطلب */
      return (async function(){
        var res=await p;
        try{
          var d=(res&&res.data)||{};
          if(name==='p_web_sub'){ if(d.ok)sub=String(args.p_a); }
          else if(sub===String(args.p_a)&&d.ok!==false){ sub=null; setTimeout(function(){show(args.p_a)},450); }
        }catch(e){}
        return res;
      })();
    }
    return p;
  };
})();
