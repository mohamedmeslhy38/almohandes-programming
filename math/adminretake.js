/* إعادة الامتحان للطالب — v1 (ملف مستقل، مايلمسش app.js) */
(function(){
'use strict';
if(window.__ar)return;window.__ar=1;
var KIND={daily:'امتحان يومي',weekly:'امتحان الأسبوع'};
var CAUSE={tab:'خرج من صفحة الامتحان',close:'وقت الامتحان خلص',leave:'خرج من الامتحان',copy:'نسخ',beat:'انقطع الاتصال',blur:'خرج من الصفحة',nav:'خرج من الامتحان'};
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function SB(){try{return sb}catch(e){return window.sb||null}}
function adm(){try{return !!(typeof me!=='undefined'&&me&&me.admin)}catch(e){return false}}
function tst(t){var d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';document.body.appendChild(d)}d.textContent=t;d.classList.add('on');clearTimeout(window.__tt);window.__tt=setTimeout(function(){d.classList.remove('on')},8000)}
function p2(n){return (n<10?'0':'')+n}
function dt(ts){if(!ts)return '—';var d=new Date(ts);if(isNaN(d))return '—';return p2(d.getDate())+'/'+p2(d.getMonth()+1)+' '+p2(d.getHours())+':'+p2(d.getMinutes())}
function stateOf(r){
  if(!r.a_id)return 'ما دخلش';
  if(r.locked)return 'مقفول بالغش';
  if(r.a_state==='open')return 'داخل من غير تسليم';
  if(r.done_at||r.a_state==='graded')return 'سلّم';
  return 'ما دخلش';
}
function exWin(r){
  var now=Date.now();
  if(r.closes_at && now>new Date(r.closes_at).getTime()) return 'closed';
  if(r.opens_at && now<new Date(r.opens_at).getTime()) return 'notyet';
  if(r.exam_state && r.exam_state!=='open' && r.exam_state!=='ready') return 'closed';
  return 'open';
}
function badge(st){
  var c=st==='سلّم'?'good':(st==='مقفول بالغش'?'bad':'');
  return '<span class="tag '+c+'">'+E(st)+'</span>';
}
function css(){
  if(document.getElementById('arCSS'))return;
  var s=document.createElement('style');s.id='arCSS';
  s.textContent=[
   '.arov{position:fixed;inset:0;background:rgba(6,8,20,.55);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px}',
   '.arbox{max-width:520px;width:100%;max-height:86vh;overflow:auto;background:var(--card,#fff);border:1px solid var(--line,rgba(0,0,0,.12));border-radius:20px;padding:18px;color:inherit;box-shadow:0 20px 60px rgba(0,0,0,.35)}',
   '.arbox h3{margin:0 0 4px}',
   '.aropt{display:flex;align-items:center;gap:10px;border:1px solid var(--line,rgba(0,0,0,.12));border-radius:14px;padding:10px 12px;margin-top:8px;cursor:pointer;flex-wrap:wrap;color:inherit}',
   '.aropt input{width:20px;height:20px;flex:0 0 auto;margin:0}',
   '.aropt .t{flex:1 1 140px;min-width:0}',
   '.aropt .t b{display:block;font-weight:700}',
   '.aropt .t span{display:block;opacity:.65;font-size:12px;margin-top:2px}',
   '.aropt.on{border-color:#7c6bff;background:rgba(124,107,255,.12)}',
   '.arbtns{display:flex;gap:10px;margin-top:16px}',
   '.arbtns .btn{flex:1;justify-content:center}',
   '.arnote{opacity:.7;font-size:13px;line-height:1.8;margin:12px 0 0}',
   '.artbl{width:100%;border-collapse:collapse;font-size:14px;color:inherit}',
   '.artbl th,.artbl td{padding:8px 10px;border-bottom:1px solid var(--line,rgba(0,0,0,.08));text-align:right;vertical-align:middle;white-space:nowrap}',
   '.artbl td.w{white-space:normal;min-width:150px}',
   '.arbtn{padding:7px 14px;border-radius:10px;border:1px solid #7c6bff;background:#7c6bff;color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
   '.arbtn:hover{background:#6a58f0}',
   '.arlight .arbox{background:#fff;color:#0d1020;border-color:rgba(0,0,0,.12)}',
   '.arlight .aropt{border-color:rgba(0,0,0,.14)}',
   '.arlight .artbl th,.arlight .artbl td{border-bottom-color:rgba(0,0,0,.1)}',
   '.arlight .arbtn{color:#fff}',
   '.aropt.aroff{opacity:.55;cursor:not-allowed;border-style:dashed}'
  ].join('');
  document.head.appendChild(s);
}
function openSheet(uid,name){
  css();
  var S=SB();if(!S){tst('الاتصال مش جاهز، جرب تاني');return}
  S.rpc('p_admin_student_exams',{p_uid:uid}).then(function(res){
    var rows=(res&&res.data)||[];
    if(res&&res.error){tst('تعذر جلب الامتحانات: '+res.error.message);return}
    if(!rows.length){tst('مافيش امتحانات مسجلة');return}
    var pick=null,i;
    for(i=0;i<rows.length;i++){if(exWin(rows[i])==='open'&&rows[i].a_id){pick=rows[i].ex_id;break}}
    if(pick==null)for(i=0;i<rows.length;i++){if(exWin(rows[i])==='open'){pick=rows[i].ex_id;break}}
    var html=rows.map(function(r){
      var st=stateOf(r),sc=(r.a_id&&r.total!=null)?(' · درجته '+r.total+' من '+(r.max==null?'':r.max)):'';
      var extra=[];
      if(r.a_id)extra.push('بدأ '+dt(r.started_at));
      if(r.done_at)extra.push('سلّم '+dt(r.done_at));
      if(r.locked)extra.push('اتقفل '+dt(r.done_at||r.started_at));
      if(r.retake_ts)extra.push('اتفتح قبل كده '+dt(r.retake_ts)+(r.retake_by?' بواسطة '+r.retake_by:''));
      var wv=exWin(r), off=(wv!=='open');
      var wtxt=wv==='closed'?'مقفول — افتح ميعاده الأول':(wv==='notyet'?'لسه ماجاش ميعاده':'');
      return '<label class="aropt'+(r.ex_id===pick?' on':'')+(off?' aroff':'')+'" data-ex="'+r.ex_id+'"'+(off?' data-off="1"':'')+'>'
        +'<input type="radio" name="arex" value="'+r.ex_id+'"'+(r.ex_id===pick?' checked':'')+(off?' disabled':'')+'>'
        +'<span class="t"><b>'+E(r.exam_title||'امتحان')+'</b><span>'+E(KIND[r.exam_kind]||'')+' · '+E(st)+E(sc)+(extra.length?' · '+E(extra.join(' · ')):'')+'</span></span>'
        +badge(st)+(off?' <span class="tag bad">'+wtxt+'</span>':'')+'</label>';
    }).join('');
    var ov=document.createElement('div');ov.className='arov';ov.id='arov';
    ov.innerHTML='<div class="arbox sitex" style="max-width:none">'
      +'<h3>أعد الامتحان — '+E(name)+'</h3>'
      +'<p class="arnote" style="margin-top:2px">اختار الامتحان اللي عايز تفتحه له من جديد.</p>'
      +html
      +'<p class="arnote">اللي هيحصل: محاولته الحالية تتشال والقفل يتفك، ويبدأ من أول وجديد جوه نفس ميعاد الامتحان. درجته القديمة تتحفظ في السجل وبتتسجل كمستبدلة لما يسلّم من جديد. الإعادة بتتسجل باسمك ووقتها، ومحدش تاني بيتفتح له.</p>'
      +'<div class="arbtns"><button class="btn" id="arOK">أكد الإعادة</button><button class="btn ghost" id="arNO">إلغاء</button></div>'
      +'</div>';
    var light=(function(){try{var c=getComputedStyle(document.body).backgroundColor||'';var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);if(!m)return true;return (0.299*+m[1]+0.587*+m[2]+0.114*+m[3])>150}catch(e){return true}})();
    if(light)ov.classList.add('arlight');
    var bx=ov.querySelector('.arbox');
    if(bx){bx.style.background=light?'#ffffff':'#14161f';bx.style.color=light?'#0d1020':'#f2f0ea'}
    document.body.appendChild(ov);
    ov.querySelectorAll('.aropt').forEach(function(l){
      l.addEventListener('click',function(){
        ov.querySelectorAll('.aropt').forEach(function(x){x.classList.remove('on')});
        l.classList.add('on');
        var r=l.querySelector('input');if(r)r.checked=true;
      });
    });
    ov.addEventListener('click',function(e){if(e.target===ov)ov.remove()});
    ov.querySelector('#arNO').onclick=function(){ov.remove()};
    ov.querySelector('#arOK').onclick=function(){
      var sel=ov.querySelector('input[name="arex"]:checked');
      if(!sel){tst('اختار الامتحان الأول');return}
      var lbl=sel.closest('.aropt');
      if(lbl&&lbl.getAttribute('data-off')){tst('الامتحان ده مقفول — افتح ميعاده من شاشة تعديل الامتحان الأول');return}
      var exId=Number(sel.value);
      var btn=ov.querySelector('#arOK');btn.disabled=true;btn.textContent='جارٍ التنفيذ...';
      sb.rpc('p_admin_retake',{p_ex:exId,p_uid:uid,p_note:'admin students list'}).then(function(r2){
        if(r2&&r2.error){btn.disabled=false;btn.textContent='أكد الإعادة';tst('تعذر: '+r2.error.message);return}
        var d=(r2&&r2.data)||{};
        if(d.ok===false){btn.disabled=false;btn.textContent='أكد الإعادة';tst(d.msg||'مش ممكن تعيد الامتحان دلوقتي');return}
        ov.remove();
        tst(d.had_attempt?'تم — '+name+' يقدر يدخل الامتحان من جديد جوه نفس ميعاده':'تم التسجيل — '+name+' مكنش داخل الامتحان، فتحناه له');
        setTimeout(function(){if(window.route)window.route()},400);
      });
    };
  });
}
var cheatBusy=false;
function cheatCard(app){
  var S=SB();if(!S)return;
  if(cheatBusy)return;
  if(app.querySelector('[data-archeat]'))return;
  cheatBusy=true;
  S.rpc('p_admin_cheat').then(function(res){
    cheatBusy=false;
    if(res&&res.error)return;
    var rows=(res&&res.data)||[];
    if(!rows.length)return;
    var body=rows.map(function(r){
      var st=r.locked?'مقفول — مش قادر يدخل':(r.leaves>0?'خرج من الامتحان':'اتقفل');
      return '<tr><td><b>'+E(r.student_name||r.username||'طالب')+'</b></td>'
        +'<td class="w">'+E(r.exam_title||'امتحان')+' <span class="tag">'+E(KIND[r.exam_kind]||'')+'</span></td>'
        +'<td>'+E(dt(r.lock_at||r.done_at||r.started_at))+'</td>'
        +'<td class="w">'+E(CAUSE[r.lock_cause]||'خرج من الامتحان')+'</td>'
        +'<td class="w">'+E(st)+(r.total!=null&&r.mcq_n?(' · درجته '+r.total+' من '+r.mcq_n):'')+'</td>'
        +'<td><button class="arbtn" data-arretake="'+E(r.uid)+'" data-nm="'+E(r.student_name||r.username||'')+'">أعد الامتحان</button></td></tr>';
    }).join('');
    var card=document.createElement('div');
    card.className='card sitex';card.setAttribute('data-archeat','1');
    card.setAttribute('style','max-width:none;margin-top:16px');
    card.innerHTML='<h3>🚪 خرجوا أو اتقفل امتحانهم ('+rows.length+')</h3>'
      +'<p style="opacity:.7;margin:4px 0 10px">من هنا تقدر تفتح لأي طالب يعيد الامتحان — من غير ما درجته القديمة تضيع.</p>'
      +'<div style="overflow:auto"><table class="artbl"><tr><th>الطالب</th><th>الامتحان</th><th>إمتى</th><th>السبب</th><th>اللي حصل</th><th></th></tr>'+body+'</table></div>';
    var nav=app.querySelector('.subnav');
    if(nav&&nav.parentNode){nav.parentNode.insertBefore(card,nav.nextSibling)}else{app.insertBefore(card,app.firstChild)}
    card.querySelectorAll('[data-arretake]').forEach(function(b){
      b.onclick=function(){openSheet(b.getAttribute('data-arretake'),b.getAttribute('data-nm'))};
    });
  });
}
function inject(){
  try{
    if(!adm())return;
    if(!/^#\/admin\/students/.test(location.hash))return;
    var app=document.getElementById('app');if(!app)return;
    var tbl=app.querySelector('table');
    if(tbl){
    var hdr=tbl.querySelector('tr');
    if(hdr&&!hdr.querySelector('[data-arh]')){
      var th=document.createElement('th');th.setAttribute('data-arh','1');th.textContent='إعادة الامتحان';hdr.appendChild(th);
    }
    var rows=tbl.querySelectorAll('tr');
    for(var i=0;i<rows.length;i++){
      var r=rows[i];var sel=r.querySelector('select[onchange^="setG("]');
      if(!sel)continue;
      var m=/setG\('([^']+)'/.exec(sel.getAttribute('onchange')||'');if(!m)continue;
      if(r.querySelector('[data-arbtn]'))continue;
      var nm=(r.cells[0]?r.cells[0].textContent:'').trim();
      var td=document.createElement('td');td.setAttribute('data-arbtn','1');
      var b=document.createElement('button');b.className='arbtn';b.textContent='أعد الامتحان';
      b.setAttribute('data-uid',m[1]);b.setAttribute('data-nm',nm);
      b.onclick=function(){openSheet(this.getAttribute('data-uid'),this.getAttribute('data-nm'))};
      td.appendChild(b);r.appendChild(td);
    }
    }
    var cards=app.querySelectorAll('.slist .scard');
    if(cards.length){
      for(var ci=0;ci<cards.length;ci++){
        var c=cards[ci];
        if(c.querySelector('[data-arbtn]'))continue;
        var sel2=c.querySelector('select[onchange^="setG("]');if(!sel2)continue;
        var m2=/setG\('([^']+)'/.exec(sel2.getAttribute('onchange')||'');if(!m2)continue;
        var nm2=(c.querySelector('.snm')||{textContent:''}).textContent.trim();
        var act=c.querySelector('.sact')||c;
        var wrap=document.createElement('span');wrap.setAttribute('data-arbtn','1');
        var b2=document.createElement('button');b2.className='arbtn';b2.textContent='أعد الامتحان';
        b2.setAttribute('data-uid',m2[1]);b2.setAttribute('data-nm',nm2);
        b2.onclick=function(){openSheet(this.getAttribute('data-uid'),this.getAttribute('data-nm'))};
        wrap.appendChild(b2);act.appendChild(wrap);
      }
    }
    if(!app.querySelector('[data-arcnt]')){
      var S2=SB();
      if(S2)S2.rpc('p_admin_student_counts').then(function(res){
        var rows2=(res&&res.data)||[];if(!rows2.length)return;
        var map={};rows2.forEach(function(x){map[x.uid]=x.n});
        app.querySelectorAll('table tr').forEach(function(tr){
          var b=tr.querySelector('[data-arbtn] button');if(!b)return;
          var uid=b.getAttribute('data-uid');if(!uid)return;
          if(tr.cells[4]){tr.cells[4].textContent=String(map[uid]||0);tr.cells[4].setAttribute('data-arcnt','1')}
        });
      });
    }
    cheatCard(app);
  }catch(e){}
}
var tm=null;
function later(){clearTimeout(tm);tm=setTimeout(inject,200)}
css();
document.addEventListener('DOMContentLoaded',later);
addEventListener('hashchange',later);
try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(e){}
later();
window.__arSheet=openSheet;
})();
