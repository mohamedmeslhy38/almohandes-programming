/* bank.js — question bank module (loaded after app.js) */
/* ===== QUESTION BANK ===== */
const BNKF={q:'',sub:'',diff:'',type:''};
R['/bank']=async function(){ if(!me)return need(); if(!me.admin)return '<div class="card wcard"><div class="ic">🔒</div><h3>الصفحة للمدرّس فقط</h3><p class="mut">بنك الأسئلة أداة لإدارة المحتوى.</p><a class="btn" href="#/">رجوع</a></div>';
  const [{data:rows},{data:all}]=await Promise.all([bankQuery(),sb.from('p_bank').select('id')]);
  const total=(all||[]).length;
  const subs=[...new Set((rows||[]).map(r=>r.subject).filter(Boolean))];
  const subOpts=['<option value="">كل المواد</option>'].concat(subs.map(s=>'<option value="'+esc(s)+'"'+(BNKF.sub==s?' selected':'')+'>'+esc(s)+'</option>')).join('');
  const diffOpts=[['','كل المستويات'],['easy','سهل'],['medium','متوسط'],['hard','صعب']].map(d=>'<option value="'+d[0]+'"'+(BNKF.diff==d[0]?' selected':'')+'>'+d[1]+'</option>').join('');
  const typeOpts=[['','كل الأنواع'],['mcq','اختيار من متعدد'],['tf','صح / خطأ'],['essay','مقالي']].map(d=>'<option value="'+d[0]+'"'+(BNKF.type==d[0]?' selected':'')+'>'+d[1]+'</option>').join('');
  const list=(rows||[]).map(bankRow).join('')||'<div class="card"><p class="mut">لسه مفيش أسئلة في البنك. ابدأ بإضافة سؤال أو استيراد مجموعة.</p></div>';
  return '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:14px"><div><h2 class="sec" style="margin:0">بنك الأسئلة</h2><p class="mut" style="margin:4px 0 0">'+total+' سؤال محفوظ</p></div><a class="btn ghost sm" href="#/">رجوع للوحة</a></div>'
  +'<div class="card" style="margin-bottom:14px"><div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<input class="searc" style="flex:2;min-width:180px" placeholder="ابحث في نص الأسئلة" value="'+esc(BNKF.q)+'" oninput="BNKF.q=this.value" onkeydown="if(event.key===\'Enter\')bankGo()">'
  +'<select class="searc" style="flex:1;min-width:120px" onchange="BNKF.sub=this.value;bankGo()">'+subOpts+'</select>'
  +'<select class="searc" style="flex:1;min-width:120px" onchange="BNKF.diff=this.value;bankGo()">'+diffOpts+'</select>'
  +'<select class="searc" style="flex:1;min-width:120px" onchange="BNKF.type=this.value;bankGo()">'+typeOpts+'</select>'
  +'<button class="btn sm" onclick="bankGo()">بحث</button></div></div>'
  +'<details class="card" style="margin-bottom:14px"><summary style="cursor:pointer;font-weight:700">➕ إضافة سؤال جديد</summary>'+bankForm()+'</details>'
  +'<details class="card" style="margin-bottom:14px"><summary style="cursor:pointer;font-weight:700">📥 استيراد مجموعة أسئلة</summary>'+bankImportBox()+'</details>'
  +'<div id="bankList">'+list+'</div>';
};
async function bankQuery(){ let q=sb.from('p_bank').select('*').order('id',{ascending:false}).limit(100);
  if(BNKF.q)q=q.ilike('body','%'+BNKF.q+'%');
  if(BNKF.sub)q=q.eq('subject',BNKF.sub);
  if(BNKF.diff)q=q.eq('difficulty',BNKF.diff);
  if(BNKF.type)q=q.eq('type',BNKF.type);
  const {data,error}=await q; if(error){toast('تعذر تحميل البنك');return {data:[]}} return {data:data||[]}; }
function bankGo(){ route(); }
function bankRow(b){
  const tp={mcq:'اختيار من متعدد',tf:'صح / خطأ',essay:'مقالي'}[b.type]||b.type;
  const df={easy:'سهل',medium:'متوسط',hard:'صعب'}[b.difficulty]||'';
  const tags=[tp,df,b.subject,b.unit].filter(Boolean).map(x=>'<span class="tag">'+esc(x)+'</span>').join(' ');
  const opts=(b.type==='mcq'&&Array.isArray(b.options))?b.options.map((o,i)=>'<div class="mut" style="font-size:14px">'+['أ','ب','ج','د'][i]+') '+esc(o)+'</div>').join(''):'';
  return '<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><div style="flex:1"><div style="font-weight:600;margin-bottom:6px">'+esc(b.body)+'</div>'+opts+'<div style="margin-top:8px">'+tags+'</div></div><button class="btn ghost sm" onclick="bankDel('+b.id+')">حذف</button></div></div>';
}
function bankForm(){
  return '<form onsubmit="bankAdd(event)" style="margin-top:12px">'
  +'<label class="mut">نص السؤال</label><input class="searc" name="body" required placeholder="اكتب السؤال هنا" style="width:100%;margin:6px 0 12px">'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<select class="searc" name="type" style="flex:1;min-width:140px"><option value="mcq">اختيار من متعدد</option><option value="tf">صح / خطأ</option><option value="essay">مقالي</option></select>'
  +'<select class="searc" name="difficulty" style="flex:1;min-width:120px"><option value="easy">سهل</option><option value="medium" selected>متوسط</option><option value="hard">صعب</option></select>'
  +'<input class="searc" name="subject" placeholder="المادة" style="flex:1;min-width:110px">'
  +'<input class="searc" name="unit" placeholder="الوحدة" style="flex:1;min-width:110px">'
  +'<input class="searc" name="points" type="number" step="0.5" min="0" value="1" style="width:90px" title="الدرجة">'
  +'</div>'
  +'<label class="mut" style="display:block;margin-top:12px">الاختيارات (لاختيار من متعدد، افصل بينها بفاصلة منقوطة ؛)</label><input class="searc" name="options" placeholder="مثال: 1 ؛ 2 ؛ 3 ؛ 4" style="width:100%;margin:6px 0 12px">'
  +'<label class="mut">الإجابة الصحيحة</label><input class="searc" name="answer" placeholder="رقم الاختيار أو نصه، أو صح/خطأ" style="width:100%;margin:6px 0 12px">'
  +'<button class="btn" type="submit">حفظ السؤال</button></form>';
}
function bankParseOptions(s){ if(!s)return null; const parts=String(s).split(/[؛;]/).map(x=>x.trim()).filter(Boolean); return parts.length?parts:null; }
async function bankAdd(ev){ ev.preventDefault(); const f=ev.target; const d={body:f.body.value.trim(),type:f.type.value,difficulty:f.difficulty.value,subject:f.subject.value.trim()||null,unit:f.unit.value.trim()||null,points:Number(f.points.value)||1,options:bankParseOptions(f.options.value),answer:f.answer.value.trim()||null,grade:'all'};
  if(!d.body)return toast('اكتب نص السؤال');
  if(d.type==='mcq'&&(!d.options||d.options.length<2))return toast('الاختيار من متعدد محتاج اختيارين على الأقل');
  if(d.type==='mcq'&&!d.answer)return toast('حدد الإجابة الصحيحة');
  const {error}=await sb.from('p_bank').insert(d); if(error){toast('تعذر الحفظ: '+error.message);return}
  toast('تم حفظ السؤال في البنك'); route(); }
async function bankDel(id){ if(!confirm('حذف السؤال من البنك؟'))return; const {error}=await sb.from('p_bank').delete().eq('id',id); if(error){toast('تعذر الحذف');return} toast('تم الحذف'); route(); }
function bankImportBox(){
  return '<div style="margin-top:12px"><p class="mut">انسخ الصفوف من إكسل والصقها هنا. كل سطر سؤال، والأعمدة بهذا الترتيب:<br>النوع | نص السؤال | الاختيارات (بفاصلة منقوطة) | الإجابة الصحيحة | الدرجة | المادة | الوحدة | الصعوبة</p>'
  +'<textarea class="searc" id="bimp" rows="8" style="width:100%;font-family:inherit" placeholder="اختيار\tما ناتج 2 + 2 ؟\t2؛3؛4؛5\t3\t1\tرياضيات\tالجمع\tسهل"></textarea>'
  +'<div class="row" style="gap:8px;margin-top:10px"><button class="btn" onclick="bankImport()">استيراد الأسئلة</button><span class="mut" id="bimpmsg"></span></div></div>';
}
function bankNormType(s){ s=String(s||'').trim().toLowerCase(); if(/صح|true|tf/.test(s))return 'tf'; if(/مقال|essay|short/.test(s))return 'essay'; if(/اختيار|mcq|multi/.test(s))return 'mcq'; return 'mcq'; }
function bankNormDiff(s){ s=String(s||'').trim(); if(/سهل|easy/.test(s))return 'easy'; if(/صعب|hard/.test(s))return 'hard'; return 'medium'; }
async function bankImport(){ const el=document.getElementById('bimp'); if(!el)return; const raw=el.value.trim(); if(!raw)return toast('الصق الأسئلة أولاً');
  const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean); const rows=[]; const bad=[];
  lines.forEach((line,i)=>{ const f=(line.indexOf('\t')>-1?line.split('\t'):line.split('|')).map(x=>x.trim()); if(f.length<2||!f[1]){bad.push(i+1);return}
    rows.push({type:bankNormType(f[0]),body:f[1],options:bankParseOptions(f[2]),answer:(f[3]||'').trim()||null,points:Number(f[4])||1,subject:f[5]||null,unit:f[6]||null,difficulty:bankNormDiff(f[7]),grade:'all'}); });
  if(!rows.length)return toast('مفيش صفوف صالحة');
  const {error}=await sb.from('p_bank').insert(rows); const msg=document.getElementById('bimpmsg');
  if(error){if(msg)msg.textContent='تعذر الاستيراد: '+error.message;toast('تعذر الاستيراد');return}
  if(msg)msg.textContent='تم استيراد '+rows.length+' سؤال'+(bad.length?' — تم تجاهل السطور: '+bad.join(', '):'');
  toast('تم استيراد '+rows.length+' سؤال'); route(); }

try{const _adm=R['/admin'];R['/admin']=async function(p){const h=await _adm(p);return String(h).replace('<a href="#/admin/files">الملفات</a>','<a href="#/admin/files">الملفات</a> · <a href="#/bank">بنك الأسئلة</a>');};}catch(e){}

/* ===== BANK PICKER INSIDE EXAM EDITOR ===== */
const _exRoute=R['/ex'];
R['/ex']=async function(p){ const h=await _exRoute(p); try{ if(!h||typeof h!=='string')return h;
  return h.replace('onclick="tab(3)">📋 من نص (AI)</button>','onclick="tab(3)">📋 من نص (AI)</button><button class="btn ghost" onclick="bankPick()">📚 من بنك الأسئلة</button>'); }catch(e){ return h; } };
async function bankPick(){
  const m=location.hash.match(/#\/ex\/(\d+)/); const eid=m?+m[1]:0;
  if(!eid)return toast('افتح ملف الاختبار أولاً');
  const {data,error}=await sb.from('p_bank').select('*').order('id',{ascending:false}).limit(300);
  if(error)return toast('تعذر تحميل البنك');
  if(!data||!data.length)return toast('البنك فاضي — ضيف أسئلة الأول');
  window.__bk={rows:data,eid:eid,sel:{}};
  bankModal('');
}
function bankModal(f){
  const B=window.__bk; if(!B)return;
  const f2=(f||'').trim();
  const rows=B.rows.filter(r=>!f2||(r.body||'').includes(f2)||(r.subject||'').includes(f2)||(r.unit||'').includes(f2));
  const html=rows.map(function(r){ const tp={mcq:'اختيار',tf:'صح/خطأ',short:'قصيرة',essay:'مقالي'}[r.type]||r.type;
    const on=B.sel[r.id]?' checked':'';
    return '<label class="card" style="display:flex;gap:10px;align-items:flex-start;margin-bottom:8px;cursor:pointer"><input type="checkbox"'+on+' onchange="bankSel('+r.id+',this.checked)" style="margin-top:6px"><div style="flex:1"><div style="font-weight:600">'+esc(r.body)+'</div><div class="mut" style="font-size:13px;margin-top:6px">'+tp+(r.subject?' · '+esc(r.subject):'')+(r.unit?' · '+esc(r.unit):'')+'</div></div></label>';
  }).join('')||'<p class="mut">مفيش نتائج مطابقة.</p>';
  const n=Object.keys(B.sel).length;
  let el=document.getElementById('bankModal');
  if(!el){ el=document.createElement('div'); el.id='bankModal'; document.body.appendChild(el); }
  el.setAttribute('style','position:fixed;inset:0;z-index:9999;background:rgba(6,8,20,.72);display:flex;align-items:flex-end;justify-content:center;padding:0');
  el.innerHTML='<div class="card" style="width:100%;max-width:720px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px">'
   +'<div class="row" style="justify-content:space-between;align-items:center"><b>📚 أضف من بنك الأسئلة</b><button class="btn ghost sm" onclick="bankClose()">إغلاق</button></div>'
   +'<input class="searc" style="width:100%;margin:12px 0" placeholder="ابحث في البنك" value="'+esc(f2)+'" oninput="bankModal(this.value)">'
   +'<div>'+html+'</div>'
   +'<div class="row" style="gap:8px;margin-top:12px;position:sticky;bottom:0"><button class="btn" onclick="bankAddSel()">أضف المختار'+(n?' ('+n+')':'')+'</button><span class="mut" id="bkmsg"></span></div>'
   +'</div>';
}
function bankSel(id,on){ const B=window.__bk; if(!B)return; if(on)B.sel[id]=true; else delete B.sel[id]; bankModal(document.querySelector('#bankModal input.searc')?document.querySelector('#bankModal input.searc').value:''); }
function bankClose(){ const el=document.getElementById('bankModal'); if(el)el.remove(); }
async function bankAddSel(){
  const B=window.__bk; if(!B)return; const ids=Object.keys(B.sel).map(Number);
  if(!ids.length)return toast('اختار سؤال واحد على الأقل');
  const list=ids.map(function(id){ const r=B.rows.find(function(x){return x.id===id}); if(!r)return null;
    const q={type:(r.type==='short'?'short':r.type),body:r.body,points:Number(r.points)||1,answer:'',rubric:r.rubric||''};
    if(r.type==='mcq'){ q.options=Array.isArray(r.options)?r.options:[]; const a=String(r.answer==null?'':r.answer).trim();
      let idx=-1; if(/^\d+$/.test(a)){ idx=Number(a)-1; } else { idx=q.options.findIndex(function(o){return String(o).trim()===a}); }
      if(idx<0||idx>=q.options.length){ q.__bad=true; }
      q.answer=idx; }
    else if(r.type==='tf'){ const a=String(r.answer||'').trim(); q.answer=/^(صح|true|1)$/i.test(a)?'true':'false'; }
    else { q.rubric=r.rubric||r.answer||''; }
    return q; }).filter(Boolean);
  const bad=list.filter(function(q){return q.__bad});
  if(bad.length)return toast('فيه سؤال اختيار من متعدد من غير إجابة صحيحة واضحة في البنك');
  const er=await saveQs(B.eid,list);
  if(er)return toast('تعذر الإضافة: '+(er.message||''));
  bankClose(); toast('تمت إضافة '+list.length+' سؤال للاختبار'); route();
}
/* ===== LIGHT THEME FOR TEACHER ROUTES ===== */
try{ const _r=window.route; if(typeof _r==='function'){ window.route=async function(){ const r=await _r.apply(this,arguments); try{ const a=location.hash.replace(/^#/,'').split('/').filter(Boolean); if(a[0]==='admin'||a[0]==='bank'||a[0]==='ex') document.body.classList.add('onlight'); }catch(e){} return r; }; } }catch(e){}
/* ===== LIGHT THEME ENFORCER FOR TEACHER ROUTES ===== */
(function(){
  function wantLight(){ try{ const a=location.hash.replace(/^#/,'').split('/').filter(Boolean); return ['admin','bank','ex','me','exam'].indexOf(a[0])>-1; }catch(e){ return false; } }
  function fix(){ try{ if(wantLight()){ if(!document.body.classList.contains('onlight')) document.body.classList.add('onlight'); } }catch(e){} }
  try{ new MutationObserver(fix).observe(document.body,{attributes:true,attributeFilter:['class']}); }catch(e){}
  addEventListener('hashchange',function(){ setTimeout(fix,0); setTimeout(fix,120); setTimeout(fix,600); });
  setTimeout(fix,0); setTimeout(fix,300);
})();
