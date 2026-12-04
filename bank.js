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
