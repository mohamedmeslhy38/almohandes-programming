const SB_URL='https://umclstwygzlchkkwplng.supabase.co',SB_KEY='sb_publishable_LpTzYqHxTpFucfC9MB8X_Q_WPE7ZJEP';
const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TY={mcq:'اختيار من متعدد',tf:'صح / خطأ',short:'إجابة قصيرة',essay:'مقالي',code:'كتابة كود'};
const AUTO=['mcq','tf','short'];
let me=null,timer=null;
const ADMIN_USER='mohamedmeslhy38';
const mail=u=>u.toLowerCase()==ADMIN_USER?ADMIN_USER+'@almohandes.app':u.toLowerCase()+'@prog.almohandes.app';
async function loadMe(){const {data:{session}}=await sb.auth.getSession();if(!session){me=null;return}
 const {data}=await sb.from('p_profiles').select('*').eq('id',session.user.id).maybeSingle();me=data?{id:data.id,user:data.username,name:data.full_name||data.username,admin:data.role=='admin'}:null}
function menu(){$('#menu').innerHTML=`<a href="#/">الرئيسية</a>`+(me?`<a href="#/exams">الاختبارات</a>${me.admin?'<a href="#/admin">لوحة التحكم</a>':'<a href="#/me">نتائجي</a>'}<span style="margin-inline-start:18px;color:var(--gold)">${esc(me.name)}</span><button onclick="out()">خروج</button>`:`<a href="#/login">دخول</a><a class="btn" style="padding:6px 18px" href="#/register">سجّل مجاناً</a>`)}
async function out(){await sb.auth.signOut();me=null;location.hash='#/';route()}
const need=()=>`<form class="box"><h2>سجّل الدخول أولاً</h2><p style="color:var(--mut)">هذه الصفحة للطلاب المسجلين.</p><br><a class="btn" href="#/login">دخول</a></form>`;
const fmt=n=>Number(n??0).toLocaleString('en',{maximumFractionDigits:2});
const total=a=>a.manual_score==null?null:+a.auto_score+ +a.manual_score;

const R={
'/'(){return `<section class="hero"><div><span class="badge">✦ منصة اختبارات البرمجة · مجانية</span>
<h1>اختبر مستواك في <span class="gold">البرمجة</span><br>مع المهندس</h1>
<p>اختبارات متنوعة: اختيار من متعدد، صح وخطأ، إجابات قصيرة، أسئلة مقالية وكتابة كود. نتيجة فورية وتصحيح من المدرّس.</p>
<a class="btn" href="#/register">ابدأ الآن مجاناً</a><a class="btn ghost" href="#/exams">الاختبارات</a></div>
<div class="visual"><div class="win w1"><div class="bar2"><i></i><i></i><i></i></div><div id="code"></div></div>
<div class="win w2"><div class="bar2"><i></i><i></i><i></i></div><canvas id="graph" width="500" height="170"></canvas></div>
<span class="chip" style="top:46%;right:-4px">Quiz ✓</span><span class="chip" style="top:8%;left:2%;animation-delay:1s">Python</span></div></section>
<h2 class="sec rv">كيف تعمل المنصة؟</h2><p class="sub">ثلاث خطوات</p>
<div class="grid steps rv"><div class="card"><div class="ic">👤</div><h3>أنشئ حسابك</h3><p style="color:var(--mut)">اسم مستخدم وكلمة مرور، وحسابك خاص بك.</p></div><div class="card"><div class="ic">⏱</div><h3>ادخل الاختبار</h3><p style="color:var(--mut)">اختبار بوقت محدد وأسئلة متنوعة.</p></div><div class="card"><div class="ic">🏆</div><h3>اعرف نتيجتك</h3><p style="color:var(--mut)">الأسئلة الموضوعية تُصحَّح فوراً والمقالية بواسطة المدرّس.</p></div></div>
<div class="teacher rv"><div class="avatar">م</div><div><span class="badge">مدرّس المنصة</span><h2>Eng.Mohamed Meselhy</h2><p style="color:var(--mut)">مهندس متخصص في تعليم البرمجة.</p><p dir="ltr" style="color:var(--gold);font-weight:700;text-align:right">01068664775</p></div></div>`},
'/login'(){return `<form class="box" onsubmit="login(this);return false"><h2>تسجيل الدخول</h2><div id="e"></div><label>اسم المستخدم</label><input name="u" dir="ltr" required autocomplete="username"><label>كلمة المرور</label><input type="password" name="p" required autocomplete="current-password"><button class="btn" style="width:100%">دخول</button><p style="margin-top:14px;color:var(--mut)">ليس لديك حساب؟ <a href="#/register" style="color:var(--gold)">سجّل الآن</a></p></form>`},
'/register'(){return `<form class="box" onsubmit="reg(this);return false"><h2>حساب جديد</h2><div id="e"></div><label>الاسم</label><input name="n" required><label>اسم المستخدم (حروف إنجليزية وأرقام)</label><input name="u" dir="ltr" pattern="[A-Za-z0-9_.]{3,20}" required autocomplete="username"><label>رقم الهاتف</label><input name="ph" dir="ltr"><label>كلمة المرور (6 أحرف على الأقل)</label><input type="password" name="p" minlength="6" required autocomplete="new-password"><button class="btn" style="width:100%">إنشاء الحساب</button></form>`},
async '/exams'(){if(!me)return need();
 const [{data:ex},{data:at},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').order('id',{ascending:false}),sb.from('p_attempts').select('*').eq('student_id',me.id),sb.from('p_questions').select('exam_id')]);
 return `<h2 class="sec" style="margin-top:30px">الاختبارات</h2><div class="grid">${(ex||[]).map(e=>{const a=(at||[]).find(x=>x.exam_id==e.id),n=(qs||[]).filter(q=>q.exam_id==e.id).length;
 return `<a class="card" style="text-decoration:none;color:inherit" href="#/exam/${e.id}"><div class="cover code">&lt;/&gt;</div><h3 style="margin-top:10px">${esc(e.title)}</h3><p style="color:var(--mut)">${esc(e.description)}</p><span class="tag">${n} سؤال</span> <span class="tag">⏱ ${e.duration_min} دقيقة</span> ${a?`<span class="tag good">✓ تم التسليم</span>`:''}</a>`}).join('')||'<p style="text-align:center">لا توجد اختبارات بعد.</p>'}</div>`},
async '/exam'(p){if(!me)return need();const id=+p[0];
 const [{data:e},{data:qs},{data:a}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('*').eq('exam_id',id).order('pos').order('id'),sb.from('p_attempts').select('*').eq('exam_id',id).eq('student_id',me.id).maybeSingle()]);
 if(!e)return '<p>الاختبار غير موجود</p>';
 if(a)return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p style="color:var(--mut)">تم تسليم اختبارك.</p>${resBox(a)}<br><a class="btn" href="#/exams">رجوع</a></div>`;
 if(me.admin)return `<div class="card" style="margin:40px auto;max-width:560px;text-align:center"><p>حساب المدرّس لا يؤدي الاختبارات. أدِر الأسئلة من لوحة التحكم.</p><br><a class="btn" href="#/admin/exam/${id}">إدارة الأسئلة</a></div>`;
 setTimeout(()=>startTimer(e.duration_min*60,id),0);
 return `<h2 class="sec" style="margin-top:30px;text-align:right">${esc(e.title)} <span class="timer" id="tm">--:--</span></h2><p style="color:var(--mut)">${esc(e.description)}</p>
 <div id="qs">${(qs||[]).map((q,i)=>`<div class="q" data-id="${q.id}" data-t="${q.type}"><b>${i+1}. ${esc(q.body)}</b><span class="qt">${TY[q.type]} · ${fmt(q.points)} درجة</span><div style="margin-top:8px">${inp(q)}</div></div>`).join('')}</div>
 <button class="btn" id="sbm" onclick="submitExam(${id})">تسليم الاختبار</button> <span id="res"></span>`},
async '/me'(){if(!me)return need();const [{data:at},{data:ex}]=await Promise.all([sb.from('p_attempts').select('*').eq('student_id',me.id).order('submitted_at',{ascending:false}),sb.from('p_exams').select('id,title')]);
 return `<h2 class="sec" style="margin-top:30px">أهلاً ${esc(me.name)}</h2><div class="card"><h3>نتائجي</h3>${(at||[]).map(a=>`<div class="q"><b>${esc((ex.find(e=>e.id==a.exam_id)||{}).title)}</b>${resBox(a)}</div>`).join('')||'<p style="color:var(--mut)">لم تؤدِّ أي اختبار بعد.</p>'}</div>`},
async '/admin'(p){if(!me||!me.admin)return need();
 if(p[0]=='exam')return adminExam(+p[1]);
 const [{data:ex},{data:us},{data:at},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').order('id',{ascending:false}),sb.from('p_profiles').select('*').eq('role','student').order('created_at',{ascending:false}),sb.from('p_attempts').select('*').order('submitted_at',{ascending:false}),sb.from('p_questions').select('*')]);
 const E=ex||[],U=us||[],A=at||[],Q=qs||[],nm=id=>esc((U.find(u=>u.id==id)||{}).full_name||'—'),et=id=>esc((E.find(x=>x.id==id)||{}).title);
 return `<h2 class="sec" style="margin-top:30px">لوحة التحكم</h2><div class="stats"><div><b>${U.length}</b>طالب</div><div><b>${E.length}</b>اختبار</div><div><b>${Q.length}</b>سؤال</div><div><b>${A.length}</b>تسليم</div></div>
 <form class="card" style="margin-top:20px" onsubmit="addExam(this);return false"><h3>➕ اختبار جديد</h3><div id="ae"></div><div class="row"><div><label>العنوان</label><input name="t" required></div><div><label>المدة (دقيقة)</label><input name="d" type="number" min="1" value="30" required></div></div><label>وصف</label><input name="ds"><button class="btn">إنشاء ثم إضافة الأسئلة</button></form>
 <div class="card" style="margin-top:20px"><h3>الاختبارات</h3><table>${E.map(x=>`<tr><td>${esc(x.title)}</td><td>${Q.filter(q=>q.exam_id==x.id).length} سؤال</td><td><a class="btn ghost" style="padding:4px 14px;margin:0" href="#/admin/exam/${x.id}">إدارة</a> <button class="btn ghost" style="padding:4px 14px;margin:0" onclick="delExam(${x.id})">حذف</button></td></tr>`).join('')||'<tr><td>لا توجد اختبارات</td></tr>'}</table></div>
 <div class="card" style="margin-top:20px"><h3>تسليمات الطلاب والتصحيح</h3>${A.map(a=>attemptCard(a,nm(a.student_id),et(a.exam_id),Q.filter(q=>q.exam_id==a.exam_id))).join('')||'<p style="color:var(--mut)">لا تسليمات بعد.</p>'}</div>
 <div class="card" style="margin-top:20px"><h3>الطلاب</h3><div style="overflow:auto"><table><tr><th>الاسم</th><th>المستخدم</th><th>الهاتف</th><th>الاختبارات</th></tr>${U.map(u=>`<tr><td>${esc(u.full_name)}</td><td dir="ltr">${esc(u.username)}</td><td dir="ltr">${esc(u.phone)}</td><td>${A.filter(a=>a.student_id==u.id).length}</td></tr>`).join('')||'<tr><td colspan=4>لا طلاب بعد</td></tr>'}</table></div></div>`}
};

function resBox(a){const t=total(a);return `<p>الأسئلة الموضوعية: <b class="good">${fmt(a.auto_score)}</b>${a.manual_score==null?` <span class="tag">المقالي بانتظار تصحيح المدرّس</span>`:` · المقالي: <b class="good">${fmt(a.manual_score)}</b>`}</p>${t!=null?`<h3>النتيجة النهائية: <span class="gold">${fmt(t)} / ${fmt(a.max_score)}</span></h3>`:`<p style="color:var(--mut)">الحد الأقصى: ${fmt(a.max_score)}</p>`}`}
function inp(q){const n='q'+q.id;
 if(q.type=='mcq')return (q.options||[]).map((o,j)=>`<label class="opt"><input type="radio" name="${n}" value="${j}">${esc(o)}</label>`).join('');
 if(q.type=='tf')return `<label class="opt"><input type="radio" name="${n}" value="true">صح</label><label class="opt"><input type="radio" name="${n}" value="false">خطأ</label>`;
 if(q.type=='short')return `<input name="${n}" placeholder="اكتب إجابتك">`;
 if(q.type=='code')return `<textarea name="${n}" rows="8" class="mono" placeholder="# اكتب الكود هنا"></textarea>`;
 return `<textarea name="${n}" rows="5" placeholder="اكتب إجابتك"></textarea>`}
function startTimer(sec,id){clearInterval(timer);let t=sec;const tick=()=>{const el=$('#tm');if(!el){clearInterval(timer);return}el.textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');if(t<=60)el.classList.add('pulse');if(t--<=0){clearInterval(timer);submitExam(id,true)}};tick();timer=setInterval(tick,1000)}
async function submitExam(id,auto){const b=$('#sbm');if(!b||b.disabled)return;if(!auto&&!confirm('تأكيد تسليم الاختبار؟ لا يمكن التعديل بعده.'))return;b.disabled=true;
 const ans={};document.querySelectorAll('#qs .q').forEach(d=>{const q=d.dataset.id,t=d.dataset.t;let v='';if(t=='mcq'||t=='tf'){const r=d.querySelector('input:checked');v=r?r.value:''}else v=d.querySelector('input,textarea').value;ans[q]=v});
 clearInterval(timer);const {error}=await sb.rpc('p_submit',{eid:id,ans});
 if(error){b.disabled=false;$('#res').innerHTML='<span class="bad">تعذر التسليم: '+esc(error.message)+'</span>';return}
 route()}
function attemptCard(a,name,title,qs){const ess=qs.filter(q=>!AUTO.includes(q.type)),mx=ess.reduce((s,q)=>s+ +q.points,0),t=total(a);
 return `<div class="q"><b>${name}</b> · ${title} <span class="tag">${fmt(a.auto_score)} موضوعي</span> ${t!=null?`<span class="tag good">النهائي ${fmt(t)} / ${fmt(a.max_score)}</span>`:'<span class="tag">بانتظار التصحيح</span>'}
 ${ess.map(q=>`<div style="margin-top:8px"><small class="hint">${esc(q.body)} (${fmt(q.points)})</small><div class="${q.type=='code'?'mono':''}" style="white-space:pre-wrap;color:var(--mut);background:rgba(255,255,255,.03);padding:8px;border-radius:10px">${esc((a.answers||{})[q.id])||'—'}</div></div>`).join('')}
 ${ess.length?`<div class="row" style="margin-top:10px;align-items:end"><div><label>درجة المقالي (من ${fmt(mx)})</label><input type="number" step="0.5" min="0" max="${mx}" id="g${a.id}" value="${a.manual_score??''}"></div><div><button class="btn" style="padding:8px 20px" onclick="gradeAt(${a.id},${mx})">حفظ الدرجة</button></div></div>`:''}</div>`}
async function gradeAt(id,mx){const v=+$('#g'+id).value;if(isNaN(v)||v<0||v>mx){alert('درجة غير صحيحة');return}await sb.from('p_attempts').update({manual_score:v}).eq('id',id);route()}
async function addExam(f){const d=Object.fromEntries(new FormData(f));const {data,error}=await sb.from('p_exams').insert({title:d.t.trim(),description:d.ds.trim(),duration_min:+d.d}).select().single();if(error){$('#ae').innerHTML='<div class="msg">'+esc(error.message)+'</div>';return}location.hash='#/admin/exam/'+data.id}
async function delExam(id){if(!confirm('حذف الاختبار بكل أسئلته ونتائجه؟'))return;await sb.from('p_exams').delete().eq('id',id);route()}

/* ===== إدارة اختبار + الذكاء الاصطناعي ===== */
let PV=[];
async function adminExam(id){const [{data:e},{data:qs},{data:ks}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('*').eq('exam_id',id).order('pos').order('id'),sb.from('p_keys').select('*')]);
 if(!e)return '<p>غير موجود</p>';PV=[];const gk=i=>(ks||[]).find(k=>k.question_id==i)?.answer;
 return `<p><a href="#/admin" style="color:var(--gold)">← لوحة التحكم</a></p><h2 class="sec" style="margin-top:10px;text-align:right">${esc(e.title)}</h2>
 <div class="card"><h3>الأسئلة (${(qs||[]).length})</h3>${(qs||[]).map((q,i)=>`<div class="q"><b>${i+1}. ${esc(q.body)}</b><span class="qt">${TY[q.type]} · ${fmt(q.points)}</span>${q.options?`<div style="color:var(--mut)">${q.options.map((o,j)=>`<div>${j==gk(q.id)?'✓ ':'○ '}${esc(o)}</div>`).join('')}</div>`:''}${AUTO.includes(q.type)&&q.type!='mcq'?`<div class="good">الإجابة: ${esc(gk(q.id))}</div>`:''}<button class="btn ghost" style="padding:3px 14px;margin-top:6px" onclick="delQ(${q.id},${id})">حذف</button></div>`).join('')||'<p style="color:var(--mut)">لا أسئلة بعد.</p>'}</div>
 <form class="card" style="margin-top:20px" onsubmit="addQ(this,${id},${(qs||[]).length});return false"><h3>➕ إضافة سؤال</h3><div id="qe"></div>
 <div class="row"><div><label>نوع السؤال</label><select name="t" onchange="qtype(this)">${Object.entries(TY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div><label>الدرجة</label><input name="pt" type="number" step="0.5" min="0.5" value="1"></div></div>
 <label>نص السؤال</label><textarea name="b" rows="3" required></textarea>
 <div id="qx"><label>الاختيارات (كل اختيار في سطر)</label><textarea name="o" rows="4"></textarea><label>رقم الإجابة الصحيحة (1 = أول اختيار)</label><input name="a" type="number" min="1"></div><button class="btn">حفظ السؤال</button></form>
 <div class="card" style="margin-top:20px"><h3>🤖 استخراج الأسئلة من صورة (ذكاء اصطناعي)</h3>
 <p style="color:var(--mut)">ارفع صورة لصفحة أسئلة. يقرأ المتصفح النص (OCR مجاني بالعربية والإنجليزية)، ويحوّله إلى أسئلة قابلة للتعديل قبل الحفظ. راجع كل سؤال وحدد الإجابة الصحيحة.</p>
 <div class="drop"><input type="file" id="img" accept="image/*" multiple></div>
 <details><summary>اختياري: دقة أعلى بمفتاح Gemini المجاني</summary><p>أنشئ مفتاحاً مجانياً من Google AI Studio والصقه هنا (يُحفظ في متصفحك فقط).</p><input id="gk" dir="ltr" placeholder="Gemini API key" value="${esc(localStorage.gk||'')}"><input id="gm" dir="ltr" value="${esc(localStorage.gm||'gemini-2.0-flash')}"></details>
 <div class="row"><button class="btn" onclick="ocr('ocr')">استخراج بالـ OCR المجاني</button><button class="btn ghost" onclick="ocr('gem')">استخراج بـ Gemini (اختياري)</button></div>
 <div id="ost" style="margin:10px 0;color:var(--gold)"></div><div id="pv"></div></div>`}
function qtype(s){$('#qx').style.display=s.value=='mcq'?'block':'none';const f=s.form;if(s.value=='tf'){$('#qx').style.display='block';$('#qx').innerHTML='<label>الإجابة الصحيحة</label><select name="a"><option value="true">صح</option><option value="false">خطأ</option></select>'}
 else if(s.value=='short'){$('#qx').style.display='block';$('#qx').innerHTML='<label>الإجابات المقبولة (افصل بينها بـ |)</label><input name="a">'}
 else if(s.value=='mcq'){$('#qx').style.display='block';$('#qx').innerHTML='<label>الاختيارات (كل اختيار في سطر)</label><textarea name="o" rows="4"></textarea><label>رقم الإجابة الصحيحة (1 = أول اختيار)</label><input name="a" type="number" min="1">'}
 else $('#qx').style.display='none'}
async function saveQs(id,arr){let pos=Date.now()%100000;for(const q of arr){const {data,error}=await sb.from('p_questions').insert({exam_id:id,pos:pos++,type:q.type,body:q.body,options:q.type=='mcq'?q.options:null,points:q.points}).select().single();if(error)return error;
  if(AUTO.includes(q.type)&&q.answer!==''&&q.answer!=null)await sb.from('p_keys').insert({question_id:data.id,answer:String(q.answer)})}return null}
async function addQ(f,id){const d=Object.fromEntries(new FormData(f)),e=$('#qe');const q={type:d.t,body:d.b.trim(),points:+d.pt||1,answer:''};
 if(q.type=='mcq'){q.options=(d.o||'').split('\n').map(x=>x.trim()).filter(Boolean);if(q.options.length<2||!d.a||+d.a>q.options.length){e.innerHTML='<div class="msg">أدخل اختيارين على الأقل ورقم إجابة صحيح</div>';return}q.answer=+d.a-1}
 else if(AUTO.includes(q.type)){q.answer=(d.a||'').trim();if(!q.answer){e.innerHTML='<div class="msg">أدخل الإجابة الصحيحة</div>';return}}
 const er=await saveQs(id,[q]);if(er){e.innerHTML='<div class="msg">'+esc(er.message)+'</div>';return}route()}
async function delQ(q,id){if(!confirm('حذف السؤال؟'))return;await sb.from('p_questions').delete().eq('id',q);route()}

/* OCR + محلل الأسئلة */
function parseQs(t){t=t.replace(/\r/g,'').replace(/[ \t]+/g,' ');const lines=t.split('\n').map(l=>l.trim()).filter(Boolean),out=[];let cur=null;
 const qs=/^(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[.)\-–:،]\s*(.+)/i,qa=/^(?:س|سؤال)\s*(\d{1,3})?\s*[.)\-–:،]?\s*(.+)/,op=/^\(?([A-Da-dأ-د])\s*[.)\-–:]\s*(.+)/;
 const push=()=>{if(cur&&cur.body)out.push(cur);cur=null};
 for(const l of lines){let m;
  if(cur&&(m=l.match(op))){const mk=/[✓✔*]\s*$/.test(m[2]);cur.options.push(m[2].replace(/[✓✔*]\s*$/,'').trim());if(mk)cur.answer=cur.options.length-1;continue}
  if((m=l.match(qs))||(m=l.match(qa))){push();cur={type:'essay',body:m[2].trim(),options:[],points:1,answer:''};continue}
  if(cur&&!cur.options.length)cur.body+=' '+l;else if(cur)cur.options[cur.options.length-1]+=' '+l;else cur={type:'essay',body:l,options:[],points:1,answer:''}}
 push();out.forEach(q=>{if(q.options.length>=2)q.type='mcq';else if(/(صح|true).*(خطأ|false)|(true|false)\s*\?/i.test(q.body))q.type='tf';else if(/(اكتب|برنامج|دالة|code|function|write a)/i.test(q.body))q.type='code'});return out}
async function ocr(mode){const files=[...$('#img').files],st=$('#ost');if(!files.length){st.textContent='اختر صورة أولاً';return}PV=[];
 try{if(mode=='gem'){const key=$('#gk').value.trim(),model=$('#gm').value.trim();if(!key){st.textContent='ألصق مفتاح Gemini أولاً';return}localStorage.gk=key;localStorage.gm=model;
   for(const f of files){st.textContent='جارٍ التحليل بـ Gemini...';const b64=await new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(f)});
    const prompt='Extract every exam question from this image. Return ONLY a JSON array. Each item: {"type":"mcq|tf|short|essay|code","body":"question text in its original language","options":["..."],"answer":"correct option index (0-based) for mcq, true/false for tf, text for short, or empty if unknown"}. Keep the original language.';
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:f.type||'image/png',data:b64}}]}],generationConfig:{responseMimeType:'application/json'}})});
    const j=await r.json();if(!r.ok)throw new Error(j.error?.message||'Gemini error');const arr=JSON.parse(j.candidates[0].content.parts[0].text);arr.forEach(q=>PV.push({type:['mcq','tf','short','essay','code'].includes(q.type)?q.type:'essay',body:q.body||'',options:q.options||[],points:1,answer:q.answer??''}))}}
  else{for(const f of files){st.innerHTML='<span class="pulse">جارٍ قراءة الصورة (أول مرة يحمّل نموذج اللغة، قد يستغرق دقيقة)...</span>';
   const r=await Tesseract.recognize(f,'ara+eng',{logger:m=>{if(m.status)st.textContent=m.status+' '+Math.round((m.progress||0)*100)+'%'}});PV.push(...parseQs(r.data.text));window.lastText=r.data.text}}
  st.textContent=PV.length?`تم استخراج ${PV.length} سؤال. راجعها وعدّلها ثم احفظ.`:'لم أتمكن من تمييز أسئلة. جرّب صورة أوضح أو أضف الأسئلة يدوياً.';
  if(!PV.length&&window.lastText)$('#pv').innerHTML=`<label>النص المقروء (للنسخ)</label><textarea rows="6">${esc(window.lastText)}</textarea>`;else drawPV()}
 catch(e){st.innerHTML='<span class="bad">تعذر الاستخراج: '+esc(e.message||e)+'</span>'}}
function drawPV(){$('#pv').innerHTML=PV.map((q,i)=>`<div class="pv"><div class="row"><div><label>النوع</label><select onchange="PV[${i}].type=this.value;drawPV()">${Object.entries(TY).map(([k,v])=>`<option value="${k}"${q.type==k?' selected':''}>${v}</option>`).join('')}</select></div><div><label>الدرجة</label><input type="number" step="0.5" value="${q.points}" onchange="PV[${i}].points=+this.value"></div></div>
 <label>السؤال</label><textarea rows="2" onchange="PV[${i}].body=this.value">${esc(q.body)}</textarea>
 ${q.type=='mcq'?`<label>الاختيارات (سطر لكل اختيار)</label><textarea rows="4" onchange="PV[${i}].options=this.value.split('\\n').map(x=>x.trim()).filter(Boolean);drawPV()">${esc(q.options.join('\n'))}</textarea><label>الإجابة الصحيحة</label><select onchange="PV[${i}].answer=this.value">${'<option value="">— اختر —</option>'+q.options.map((o,j)=>`<option value="${j}"${q.answer===j||q.answer==String(j)&&q.answer!==''?' selected':''}>${j+1}. ${esc(o).slice(0,50)}</option>`).join('')}</select>`:''}
 ${q.type=='tf'?`<label>الإجابة</label><select onchange="PV[${i}].answer=this.value"><option value="">— اختر —</option><option value="true"${q.answer=='true'?' selected':''}>صح</option><option value="false"${q.answer=='false'?' selected':''}>خطأ</option></select>`:''}
 ${q.type=='short'?`<label>الإجابات المقبولة (|)</label><input value="${esc(q.answer)}" onchange="PV[${i}].answer=this.value">`:''}
 <button class="btn ghost" style="padding:3px 14px" onclick="PV.splice(${i},1);drawPV()">إزالة</button></div>`).join('')+(PV.length?`<button class="btn" onclick="savePV()">حفظ كل الأسئلة في الاختبار</button>`:'')}
async function savePV(){const id=+location.hash.split('/').pop();const bad=PV.findIndex(q=>!q.body.trim()||(q.type=='mcq'&&(q.options.length<2||q.answer===''))||((q.type=='tf'||q.type=='short')&&q.answer===''));
 if(bad>=0){alert('السؤال رقم '+(bad+1)+' ناقص (نص أو اختيارات أو إجابة صحيحة)');return}
 const er=await saveQs(id,PV);if(er){alert(er.message);return}route()}

async function reg(f){const d=Object.fromEntries(new FormData(f)),u=d.u.trim();const e=$('#e');
 if(!/^[A-Za-z0-9_.]{3,20}$/.test(u)||u.toLowerCase()==ADMIN_USER){e.innerHTML='<div class="msg">اسم المستخدم غير صالح أو محجوز</div>';return false}
 const {error}=await sb.auth.signUp({email:mail(u),password:d.p,options:{data:{full_name:d.n.trim(),phone:d.ph.trim()}}});
 if(error){e.innerHTML='<div class="msg">'+(/registered/i.test(error.message)?'اسم المستخدم مستخدم':'تعذر إنشاء الحساب: '+esc(error.message))+'</div>';return false}
 await loadMe();location.hash=me?'#/exams':'#/login';route();return false}
async function login(f){const d=Object.fromEntries(new FormData(f));
 const {error}=await sb.auth.signInWithPassword({email:mail(d.u.trim()),password:d.p});
 if(error){$('#e').innerHTML='<div class="msg">بيانات غير صحيحة</div>';return false}
 await loadMe();if(!me){await sb.auth.signOut();$('#e').innerHTML='<div class="msg">هذا الحساب غير مسجّل في هذه المنصة</div>';return false}
 location.hash=me.admin?'#/admin':'#/exams';route();return false}
async function route(){clearInterval(timer);const p=location.hash.replace(/^#/,'')||'/';const a=p.split('/').filter(Boolean);const h=R['/'+(a[0]||'')]||R['/'];menu();app.innerHTML=await h(a.slice(1));window.scrollTo(0,0);fx()}
addEventListener('hashchange',route);
(async()=>{await loadMe();route()})();

/* خلفية متحركة */
(()=>{const c=$('#bg'),x=c.getContext('2d');let W,H;const S=['</>','{ }','def','if','for','0 1','fn()','=>','print','[ ]','while','int','#'];
const P=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),s:14+Math.random()*22,v:.0002+Math.random()*.0006,t:S[Math.random()*S.length|0]}));
function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);
(function f(){x.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;if(p.y<-.05)p.y=1.05;x.font=p.s+'px monospace';x.fillStyle='rgba(230,195,106,.28)';x.fillText(p.t,p.x*W,p.y*H)});requestAnimationFrame(f)})()})();
function fx(){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('in')}),{threshold:.05});document.querySelectorAll('.rv').forEach(e=>io.observe(e));
 const c=document.getElementById('code');if(c){const raw='<b>def</b> check(answer):\n    <em>if</em> answer == "42":\n        <b>return</b> "صحيح ✓"\n    <b>return</b> "حاول مرة أخرى"\n\nprint(check(<em>"42"</em>))';let i=0;(function ty(){if(!document.body.contains(c))return;i++;let k=0,res='',tag=false;for(const ch of raw){if(ch=='<')tag=true;res+=ch;if(ch=='>')tag=false;if(!tag&&ch!='>'&&++k>=i)break}c.innerHTML=res+'<span style="color:var(--gold)">▌</span>';if(k<i+1&&i<raw.length+5)setTimeout(ty,45)})()}
 const g=document.getElementById('graph');if(g){const x=g.getContext('2d');let p=0;(function d(){if(!document.body.contains(g))return;x.clearRect(0,0,500,170);x.strokeStyle='rgba(255,255,255,.08)';for(let i=0;i<500;i+=50){x.beginPath();x.moveTo(i,0);x.lineTo(i,170);x.stroke()}
  const gr=x.createLinearGradient(0,0,500,0);gr.addColorStop(0,'#22d3ee');gr.addColorStop(1,'#e6c36a');x.strokeStyle=gr;x.lineWidth=3;x.beginPath();for(let i=0;i<=500;i++){const y=85-55*Math.sin(i/40+p);i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke();p+=.04;requestAnimationFrame(d)})()}}
