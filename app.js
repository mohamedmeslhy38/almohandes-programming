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
 const {data}=await sb.from('p_profiles').select('*').eq('id',session.user.id).maybeSingle();me=data?{id:data.id,user:data.username,name:data.full_name||data.username,admin:data.role=='admin',grade:data.grade||null,approved:!!data.approved}:null}
function navItems(){
 const admin=me&&me.admin;
 if(!me)return{main:[{h:'#/',t:'الرئيسية',e:'🏠'},{h:'#/exams',t:'الاختبارات',e:'📝'}],more:[]};
 return{main:[{h:'#/',t:'الرئيسية',e:'🏠'},{h:'#/exams',t:'الاختبارات',e:'📝'},admin?{h:'#/admin',t:'لوحة التحكم',e:'📊'}:{h:'#/me',t:'نتائجي',e:'📊'},{h:'#/ai',t:'المساعد',e:'🤖'}],
  more:[{h:'#/files',t:'الملفات',e:'📁'}].concat(admin?[{h:'#/me',t:'نتائجي',e:'📊'}]:[])};
}
let MOREOPEN=false;
function moreSheet(){MOREOPEN=!MOREOPEN;document.getElementById('more').classList.toggle('on',MOREOPEN);menu()}
function moreAct(e,h){if(h==='#dark'){e.preventDefault();toggleTheme();return}if(h==='#out'){e.preventDefault();out();return}MOREOPEN=false;document.getElementById('more').classList.remove('on')}
function menu(){
 const h=(location.hash||'#/').replace(/\/$/,'')||'#/';
 const N=navItems(),on=x=>x.h===h?'on':'';
 const m=document.getElementById('menu');if(m)m.innerHTML=N.main.map(i=>`<a href="${i.h}" class="${on(i)}">${i.t}</a>`).join('');
 const tabs=N.main.slice(0,4).concat([{h:'#more',t:'المزيد',e:'☰'}]);
 const tb=document.getElementById('tabbar');
 if(tb)tb.innerHTML=tabs.map(i=>i.h==='#more'
  ?`<button type="button" onclick="moreSheet()" class="${MOREOPEN?'on':''}"><span class="em">${i.e}</span>${i.t}</button>`
  :`<a href="${i.h}" class="${on(i)}"><span class="em">${i.e}</span>${i.t}</a>`).join('');
 const more=N.more.concat([{h:'#dark',t:'الوضع الليلي',e:'◐'},{h:'#out',t:'خروج',e:'⎋'}]);
 const mo=document.getElementById('more');
 if(mo){if(!mo.querySelector('.sheet'))mo.innerHTML=`<div class="sheet"><div class="sheet-h">المزيد</div>${more.map(i=>`<a href="${i.h}" onclick="moreAct(event,'${i.h}')">${i.e} ${i.t}</a>`).join('')}</div>`;mo.classList.toggle('on',MOREOPEN)}
 const u=document.getElementById('utils');
 if(u)u.innerHTML=`<button class="icobtn" onclick="toggleTheme()" title="الوضع الليلي / النهاري">◐</button>`+(me?`<span class="who">${esc(me.name)}</span><button class="btn ghost sm" onclick="out()">خروج</button>`:`<a class="btn ghost sm" href="#/login">دخول</a><a class="btn sm" href="#/register">سجّل مجاناً</a>`);
}
function toggleTheme(){const l=document.documentElement.dataset.theme!='light';document.documentElement.dataset.theme=l?'light':'dark';localStorage.th=l?'light':'dark'}
document.documentElement.dataset.theme=localStorage.th||'dark';
const GR={g1:'الصف الأول الثانوي',bac:'الصف الثاني بكالوريا',all:'كل الصفوف'};
const gopts=(sel,all)=>(all?['all']:[]).concat(['g1','bac']).map(k=>`<option value="${k}"${sel==k?' selected':''}>${GR[k]}</option>`).join('');
async function setGrade(g){await sb.rpc('p_set_grade',{g});await loadMe();route()}
const closedPage=()=>`<div class="box card" style="max-width:560px;margin:60px auto;text-align:center"><div class="ic" style="margin-inline:auto">⛔</div><h2>المنصة مغلقة حالياً</h2><p style="color:var(--mut);margin:10px 0 18px">تم إغلاق المنصة مؤقتاً. سيتم فتحها في أقرب وقت. للاستفسار: </p><p dir="ltr" style="color:var(--gold);font-weight:700">01068664775</p></div>`;
async function toggleOpen(){const {error}=await sb.rpc('p_set_open',{v:!OPEN});if(error){alert(error.message);return}OPEN=!OPEN;route()}
const pend=()=>`<div class="box card" style="max-width:560px;margin:60px auto;text-align:center"><div class="ic" style="margin-inline:auto">⏳</div><h2>حسابك قيد المراجعة</h2><p style="color:var(--mut);margin:10px 0 18px">تم استلام طلب تسجيلك. سيتم تفعيل حسابك بعد موافقة المدرّس، وبعدها ستظهر لك الاختبارات والملفات.</p><p dir="ltr" style="color:var(--gold);font-weight:700">01068664775</p><br><button class="btn" onclick="loadMe().then(route)">تحديث الحالة</button></div>`;
const okG=e=>me&&(me.admin||e.grade=='all'||e.grade==me.grade);
async function out(){await sb.auth.signOut();me=null;location.hash='#/';route()}
const need=()=>`<form class="box"><h2>سجّل الدخول أولاً</h2><p style="color:var(--mut)">هذه الصفحة للطلاب المسجلين.</p><br><a class="btn" href="#/login">دخول</a></form>`;
const fmt=n=>Number(n??0).toLocaleString('en',{maximumFractionDigits:2});
const total=a=>a.manual_score==null?null:+a.auto_score+ +a.manual_score;

const R={
'/'(){return `<section class="hero"><div><span class="badge">✦ منصة تعليم البرمجة · مجانية بالكامل</span>
<h1>تعلّم <span class="gold">البرمجة</span><br>واختبر مستواك</h1>
<p>اختبارات وملفات مخصصة لصفك الدراسي. سجّل، اختر صفك، وابدأ فوراً. التصحيح سريع والنتيجة واضحة.</p>
<a class="btn" href="#/register">ابدأ الآن مجاناً</a><a class="btn ghost" href="#/exams">الاختبارات</a></div>
<div class="visual"><div class="win w1"><div class="bar2"><i></i><i></i><i></i></div><div id="code"></div></div>
<div class="win w2"><div class="bar2"><i></i><i></i><i></i></div><canvas id="graph" width="500" height="170"></canvas></div>
<span class="chip" style="top:46%;right:-4px">Quiz ✓</span><span class="chip" style="top:8%;left:2%;animation-delay:1s">Python</span></div></section>
<h2 class="sec rv">اختر صفك</h2><p class="sub">كل صف له اختباراته وملفاته الخاصة</p>
<div class="grid rv"><a class="card gcard" href="#/register"><div class="ic">📘</div><h3>الصف الأول الثانوي</h3><p style="color:var(--mut)">اختبارات وملفات المنهج</p></a><a class="card gcard" href="#/register"><div class="ic">🎓</div><h3>الصف الثاني بكالوريا</h3><p style="color:var(--mut)">اختبارات وملفات المنهج</p></a></div>
<h2 class="sec rv">كيف تبدأ؟</h2><p class="sub">ثلاث خطوات بسيطة</p>
<div class="grid steps rv"><div class="card"><div class="ic">👤</div><h3>أنشئ حسابك</h3><p style="color:var(--mut)">اسم، صفك الدراسي، وكلمة مرور.</p></div><div class="card"><div class="ic">⏱</div><h3>ادخل الاختبار</h3><p style="color:var(--mut)">اختبار بوقت محدد، يفتح ويُغلق في موعده.</p></div><div class="card"><div class="ic">🏆</div><h3>اعرف نتيجتك</h3><p style="color:var(--mut)">تصحيح فوري مع ملاحظات على إجاباتك.</p></div></div>
<div class="teacher rv"><div class="avatar">م</div><div><span class="badge">مدرّس المنصة</span><h2>Eng.Mohamed Meselhy</h2><p style="color:var(--mut)">مهندس متخصص في تعليم البرمجة.</p><p dir="ltr" style="color:var(--gold);font-weight:700;text-align:right">01068664775</p></div></div>`},
'/login'(){return `<form class="box" onsubmit="login(this);return false"><h2>تسجيل الدخول</h2><div id="e"></div><label>اسم المستخدم</label><input name="u" dir="ltr" required autocomplete="username"><label>كلمة المرور</label><input type="password" name="p" required autocomplete="current-password"><button class="btn" style="width:100%">دخول</button><p style="margin-top:14px;color:var(--mut)">ليس لديك حساب؟ <a href="#/register" style="color:var(--gold)">سجّل الآن</a></p></form>`},
'/register'(){return `<form class="box" onsubmit="reg(this);return false"><h2>حساب جديد</h2><div id="e"></div><label>الاسم</label><input name="n" required><label>اسم المستخدم (حروف إنجليزية وأرقام)</label><input name="u" dir="ltr" pattern="[A-Za-z0-9_.]{3,20}" required autocomplete="username"><label>الصف الدراسي (إجباري)</label><select name="g" required><option value="">اختر صفك</option>${gopts('',false)}</select><label>رقم الهاتف</label><input name="ph" dir="ltr"><label>كلمة المرور (6 أحرف على الأقل)</label><input type="password" name="p" minlength="6" required autocomplete="new-password"><p class="hint" style="margin-bottom:10px">الصف إجباري: بيحدد الاختبارات والملفات اللي هتشوفها، ومش هتقدر تشوف صف تاني. بعد التسجيل يراجع المدرّس طلبك ويفعّل حسابك.</p><button class="btn" style="width:100%">إنشاء الحساب</button></form>`},
async '/exams'(){if(!me)return need();if(!me.admin&&!me.approved)return pend();
 if(!me.admin&&!me.grade)return `<h2 class="sec" style="margin-top:30px">اختر صفك الدراسي</h2><p class="sub">ستظهر لك اختبارات وملفات صفك فقط. يمكنك التغيير في أي وقت.</p><div class="grid gpick">${['g1','bac'].map(k=>`<button class="card gcard" onclick="setGrade('${k}')"><div class="ic">${k=='g1'?'📘':'🎓'}</div><h3>${GR[k]}</h3><p style="color:var(--mut)">ابدأ الآن</p></button>`).join('')}</div>`;
 const [{data:ex0},{data:at},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').order('id',{ascending:false}),sb.from('p_attempts').select('*').eq('student_id',me.id),sb.from('p_questions').select('exam_id')]);
 const ex=(ex0||[]).filter(okG);
 return `<div class="phead"><div><h2 class="sec" style="margin:30px 0 0;text-align:right">اختبارات ${me.admin?'كل الصفوف':GR[me.grade]}</h2></div>${me.admin?'':`<div><span class="tag">${GR[me.grade]}</span> <button class="btn ghost sm" onclick="setGrade(null)">تغيير الصف</button> <a class="btn ghost sm" href="#/files">ملفات الصف</a></div>`}</div><div class="grid">${ex.map(e=>{const a=(at||[]).find(x=>x.exam_id==e.id),n=(qs||[]).filter(q=>q.exam_id==e.id).length;
 return `<a class="card ex" href="#/exam/${e.id}"><div class="cover code">&lt;/&gt;</div><h3 style="margin-top:10px">${esc(e.title)}</h3><p style="color:var(--mut)">${esc(e.description)}</p><span class="tag">${n} سؤال</span> <span class="tag">${e.duration_min} دقيقة</span> ${me.admin?`<span class="tag">${GR[e.grade||'all']}</span>`:''} ${xbadge(e)} ${a?`<span class="tag good">✓ تم التسليم</span>`:''}</a>`}).join('')||'<p style="text-align:center;color:var(--mut)">لا توجد اختبارات لصفك الآن.</p>'}</div>`},
async '/files'(){if(!me)return need();if(!me.admin&&!me.approved)return pend();if(me.admin){location.hash='#/admin/files';return ''}
 if(!me.grade)return `<form class="box"><h2>اختر صفك أولاً</h2><a class="btn" href="#/exams">اختيار الصف</a></form>`;
 const {data}=await sb.from('p_files').select('*').order('id',{ascending:false});const L=(data||[]).filter(okG);FL=L;
 return `<div class="phead"><h2 class="sec" style="margin:30px 0 0;text-align:right">ملفات ${GR[me.grade]}</h2><span class="tag">${L.length} ملف</span></div><input id="fq" class="search" placeholder="🔍 ابحث عن ملف..." oninput="drawFiles()"><div id="fl" class="grid"></div>${setTimeout(drawFiles,0)&&''}`},
async '/exam'(p){if(!me)return need();if(!me.admin&&!me.approved)return pend();const id=+p[0];
 const [{data:e},{data:qs},{data:a}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('*').eq('exam_id',id).order('pos').order('id'),sb.from('p_attempts').select('*').eq('exam_id',id).eq('student_id',me.id).maybeSingle()]);
 if(!e)return '<p>الاختبار غير موجود</p>';
 if(!a&&!okG(e))return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><p>هذا الاختبار لصف آخر (${GR[e.grade]}).</p><br><a class="btn" href="#/exams">رجوع</a></div>`;
 if(a)return `<div class="box card" style="max-width:640px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p style="color:var(--mut)">تم تسليم اختبارك.</p>${resBox(a)}${fbBox(a,qs||[])}${revBox(a,qs||[])}<br><a class="btn" href="#/exams">رجوع</a></div>`;
 if(me.admin)return `<div class="card" style="margin:40px auto;max-width:560px;text-align:center"><p>حساب المدرّس لا يؤدي الاختبارات. أدِر الأسئلة من لوحة التحكم.</p><br><a class="btn" href="#/ex/${id}">إدارة الأسئلة</a></div>`;
 const stt=xst(e);if(stt!='open')return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p style="font-size:1.2rem">${stt=='soon'?'⏳ لم يبدأ الاختبار بعد':'⛔ انتهى وقت الاختبار'}</p>${xbadge(e)}<br><br><a class="btn" href="#/exams">رجوع</a></div>`;
 const secs=Math.max(5,Math.min(e.duration_min*60,e.closes_at?Math.floor((+new Date(e.closes_at)-Date.now())/1000):1e9));
 setTimeout(()=>startTimer(secs,id),0);
 return `<h2 class="sec" style="margin-top:30px;text-align:right">${esc(e.title)} <span class="timer" id="tm">--:--</span></h2><p style="color:var(--mut)">${esc(e.description)}</p>
 <div id="qs">${(qs||[]).map((q,i)=>`<div class="q" data-id="${q.id}" data-t="${q.type}"><b>${i+1}. ${esc(q.body)}</b><span class="qt">${TY[q.type]} · ${fmt(q.points)} درجة</span><div style="margin-top:8px">${inp(q)}</div></div>`).join('')}</div>
 <button class="btn" id="sbm" onclick="submitExam(${id})">تسليم الاختبار</button> <span id="res"></span>`},
async '/me'(){if(!me)return need();if(!me.admin&&!me.approved)return pend();const [{data:at},{data:ex}]=await Promise.all([sb.from('p_attempts').select('*').eq('student_id',me.id).order('submitted_at',{ascending:false}),sb.from('p_exams').select('id,title')]);
 return `<h2 class="sec" style="margin-top:30px">أهلاً ${esc(me.name)}</h2><div class="card lightpage"><h3>نتائجي</h3>${(at||[]).map(a=>`<div class="q"><b>${esc((ex.find(e=>e.id==a.exam_id)||{}).title)}</b>${resBox(a)}<a href="#/exam/${a.exam_id}" style="color:var(--gold)">عرض التفاصيل والملاحظات ←</a></div>`).join('')||'<p style="color:var(--mut)">لم تؤدِّ أي اختبار بعد.</p>'}</div><div style="margin-top:18px;text-align:center"><a class="btn ghost" href="#/exams">العودة لاختباراتي</a></div>`},
async '/ai'(){if(!me)return need();if(!me.admin&&!me.approved)return pend();
 if(!AIH.length)AIH.push({role:'assistant',content:'أهلاً '+me.name+' 👋 أنا مساعد المنصة. اسألني في أي حاجة في البرمجة أو المنهج، وأجاوبك بالعربي.'});
 return `<div class="phead"><h2 class="sec" style="margin:30px 0 0;text-align:right">🤖 مساعد المنصة</h2><span class="tag" id="aiu">${localStorage.aiu?'استخدمت اليوم: '+localStorage.aiu:''}</span></div>
 <div class="card" style="margin-top:16px"><div id="aichat" style="max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:10px">${AIH.map(m=>`<div class="aibub ${m.role=='user'?'me':''}">${esc(m.content).replace(/\n/g,'<br>')}</div>`).join('')}</div>
 <div class="row" style="margin-top:12px;align-items:end"><div style="flex:1"><input id="aiq" placeholder="اكتب سؤالك هنا..." onkeydown="if(event.key=='Enter'){event.preventDefault();sendAI()}"></div><div><button class="btn" onclick="sendAI()">إرسال</button></div></div>
 <p class="hint" style="margin-top:8px">المساعد مجاني بالكامل. لو وصلت للحد اليومي استنى بكرة.</p><div id="aierr"></div></div>`},
async '/admin'(p){if(!me||!me.admin)return need();
 if(p[0]=='exam')return adminExam(+p[1]);
 if(p[0]=='files')return adminFiles();
 if(p[0]=='students')return adminStudents();
 if(p[0]=='subs')return adminSubs();
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:CAIRO}).format(new Date());
 const [{count:vAll},{count:vToday},{data:ex},{data:us},{data:at},{data:qs},{data:fl}]=await Promise.all([sb.from('p_visits').select('*',{count:'exact',head:true}),sb.from('p_visits').select('*',{count:'exact',head:true}).eq('day',day),sb.from('p_exams').select('*').order('id',{ascending:false}),sb.from('p_profiles').select('id,approved').eq('role','student'),sb.from('p_attempts').select('id,exam_id'),sb.from('p_questions').select('exam_id'),sb.from('p_files').select('id,size')]);
 const E=ex||[],Q=qs||[],A=at||[];
 const pn=(us||[]).filter(u=>!u.approved).length;
 const mb=((fl||[]).reduce((s,f)=>s+(+f.size||0),0))/1048576;
 const box='background:rgba(139,92,246,.12);border:1px solid rgba(139,92,246,.32);border-radius:18px;padding:16px 10px;text-align:center';
 const big=(n,l)=>'<div style="'+box+'"><div style="font-size:30px;font-weight:800;line-height:1.15">'+n+'</div><div class="hint" style="margin-top:2px">'+l+'</div></div>';
 const cards=E.slice(0,4).map(x=>{const nq=Q.filter(q=>q.exam_id==x.id).length,na=A.filter(a=>a.exam_id==x.id).length,o=xst(x)=='open';
  return '<a class="card xcard" href="#/ex/'+x.id+'" style="display:block;text-decoration:none"><div class="exct"><b>'+esc(x.title)+'</b><span class="tag '+(o?'good':'bad')+'">'+(o?'مفتوح':'مغلق')+'</span></div><div class="exmeta"><span>'+nq+' سؤال</span><span>'+(x.duration_min||0)+' دقيقة</span><span>'+na+' تسليم</span></div></a>'}).join('');
 const hd='<div style="display:flex;justify-content:space-between;align-items:center;margin:22px 0 10px"><h3 style="margin:0">اختباراتك</h3><a class="btn ghost sm" href="#/exams">كل الاختبارات</a></div>';
 return subnav('',pn)+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+big((us||[]).length,'طالب مسجّل')+big(E.length,'اختبار')+big(A.length,'تسليم')+big(vToday??0,'زائر اليوم')+'</div>'+
 (pn?'<a class="alertbox" href="#/admin/students" style="margin-top:12px">🔔 '+pn+' طلب تسجيل جديد بانتظار موافقتك ←</a>':'')+
 '<div style="display:flex;gap:10px;margin-top:14px"><button class="btn" style="flex:1" onclick="openNew()">➕ اختبار جديد</button><a class="btn ghost" style="flex:1;text-align:center" href="#/admin/students">✅ الطلبات'+(pn?' ('+pn+')':'')+'</a></div>'+
 hd+'<div style="display:grid;gap:10px">'+(cards||'<div class="card"><p class="mut" style="margin:0">لسه مفيش اختبارات. اضغط «اختبار جديد» وابدأ.</p></div>')+'</div>'+
 '<details id="adv" style="margin-top:22px"><summary style="cursor:pointer;font-weight:700;padding:14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)">إعدادات متقدمة</summary><div style="margin-top:12px">'+
 '<div class="card openbar '+(OPEN?'on':'off')+'"><div><b>'+(OPEN?'المنصة مفتوحة للطلبة':'المنصة مغلقة')+'</b><div class="hint">'+(OPEN?'الطلبة يقدروا يدخلوا الاختبارات والملفات.':'الطلبة بيشوفوا رسالة إن المنصة مغلقة، وانت لسه تقدر تدخل وتظبط كل حاجة.')+'</div></div><button class="btn '+(OPEN?'ghost':'')+'" onclick="toggleOpen()">'+(OPEN?'اقفل المنصة':'افتح المنصة')+'</button></div>'+
 '<div class="card" style="margin-top:12px"><b>مساحة الملفات</b><div class="hint">'+mb.toFixed(1)+' ميجا من 1024 ميجا ('+((mb/1024)*100).toFixed(1)+'%)</div><div style="height:10px;border-radius:6px;background:rgba(255,255,255,.08);margin-top:8px;overflow:hidden"><div style="height:100%;width:'+Math.min(100,(mb/1024)*100).toFixed(1)+'%;background:linear-gradient(90deg,#7c3aed,#06b6d4)"></div></div></div>'+
 '<div class="stats" style="margin-top:12px"><div><b>'+(vAll??0)+'</b>إجمالي الزوار</div><div><b>'+((us||[]).length-pn)+'</b>طالب مفعّل</div><div><b>'+(fl||[]).length+'</b>ملف</div><div><b>'+Q.length+'</b>سؤال</div></div>'+
 '<div class="card" style="margin-top:12px" id="aicard"><span class="pulse">تحميل إعدادات المساعد...</span></div>'+
 '<div class="card" style="margin-top:12px"><b>إدارة</b><div class="hint" style="margin-top:6px"><a href="#/admin/students">الطلاب</a> · <a href="#/admin/files">الملفات</a> · <a href="#/bank">بنك الأسئلة</a> · <a href="#/admin/subs">التسليمات</a> · <a href="#/exams">كل الاختبارات</a></div></div>'+
 '<form class="card" style="margin-top:12px" id="newexam" onsubmit="addExam(this);return false"><h3>➕ اختبار جديد</h3><div id="ae"></div><div class="row"><div><label>العنوان</label><input name="t" required></div><div><label>الصف</label><select name="g">'+gopts('g1',true)+'</select></div><div><label>المدة (دقيقة)</label><input name="d" type="number" min="1" value="30" required></div></div><label>وصف</label><input name="ds"><div class="row"><div><label>وقت الفتح (القاهرة، اختياري)</label><input name="o" type="datetime-local"></div><div><label>وقت الإغلاق (اختياري)</label><input name="c" type="datetime-local"></div></div><button class="btn">إنشاء ثم إضافة الأسئلة</button></form>'+
 '</div></details>'}
};

window.openNew=function(){const d=document.getElementById('adv');if(d)d.open=true;const f=document.getElementById('newexam');if(f)setTimeout(()=>f.scrollIntoView({behavior:'smooth',block:'center'}),60)}

let AIH=[];
async function askAI(msgs,mode){const {data,error}=await sb.functions.invoke('ai9',{body:{messages:msgs,mode}});
 if(error){let m='تعذر الاتصال بالمساعد';try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(e){if(error.message)m=error.message}throw new Error(m)}
 if(!data||data.error)throw new Error((data&&data.error)||'رد غير مفهوم');return data}
let WQ=[];
function revBox(a,qs){const ans=a.answers||{};const items=qs.filter(q=>ans[q.id]!==''&&ans[q.id]!=null).map(q=>({q,v:ans[q.id]}));
 if(!items.length)return '';WQ=items;
 return `<div style="text-align:right;margin-top:18px"><h3>🎯 راجع غلطك مع المساعد</h3><p class="hint">لو إجابتك غلط، المساعد يشرحلك ليه وازاي توصل للإجابة الصح.</p>${items.map((x,i)=>`<div class="q"><b>${esc(x.q.body)}</b><div style="color:var(--mut);margin:6px 0">إجابتك: ${esc(x.q.type=='mcq'?((x.q.options||[])[+x.v]||x.v):x.v)}</div><button class="btn ghost sm" onclick="explainWrong(${i},this)">🤖 اشرحلي غلطي</button><div class="aix" style="margin-top:8px"></div></div>`).join('')}</div>`}
async function explainWrong(i,btn){const x=WQ[i];if(!x)return;const box=btn.parentElement.querySelector('.aix');btn.disabled=true;box.innerHTML='<span class="pulse">المساعد بيكتب الشرح...</span>';
 const opts=x.q.type=='mcq'?'الاختيارات: '+(x.q.options||[]).map((o,j)=>`${j+1}) ${o}`).join(' | '):'';
 try{const d=await askAI([{role:'system',content:'انت مساعد تعليمي مصري ودود لمادة البرمجة. لو إجابة الطالب غلط اشرحله بالعربي البسيط ليه غلط، والإجابة الصح إيه وليه، في أقل من 120 كلمة. لو إجابته صح طمنه وأكد السبب في سطرين.'},{role:'user',content:`السؤال: ${x.q.body}\n${opts}\nإجابة الطالب: ${x.q.type=='mcq'?((x.q.options||[])[+x.v]||x.v):x.v}`}],'explain');
  box.innerHTML='<div class="aibub">'+esc(d.answer).replace(/\n/g,'<br>')+'</div>';btn.textContent='✓ تم الشرح';if(d.used!=null)localStorage.aiu=d.used}
 catch(e){box.innerHTML='<span class="bad">'+esc(e.message)+'</span>';btn.disabled=false}}
let AIBUSY=false;
async function sendAI(){if(AIBUSY)return;const i=$('#aiq'),q=(i&&i.value||'').trim();if(!q)return;AIBUSY=true;const box=$('#aichat'),er=$('#aierr');i.value='';
 AIH.push({role:'user',content:q});box.insertAdjacentHTML('beforeend','<div class="aibub me">'+esc(q)+'</div><div class="aibub" id="aiw"><span class="pulse">بيكتب...</span></div>');box.scrollTop=box.scrollHeight;if(er)er.innerHTML='';
 try{const d=await askAI([{role:'system',content:'انت مساعد تعليمي مصري ودود لمادة البرمجة لطلاب ثانوي. رد بالعربي البسيط، بخطوات قصيرة، وبأمثلة كود لما يلزم. خليك مختصر (أقل من 200 كلمة). لو السؤال بعيد عن البرمجة أو المنهج اعتذر بلطف ووجّهه لسؤال في المنهج.'},...AIH.slice(-10)],'chat');
  AIH.push({role:'assistant',content:d.answer});const w=$('#aiw');if(w)w.outerHTML='<div class="aibub">'+esc(d.answer).replace(/\n/g,'<br>')+'</div>';
  if(d.used!=null){localStorage.aiu=d.used;const u=$('#aiu');if(u)u.textContent='استخدمت اليوم: '+d.used+' من '+d.cap}}
 catch(e){const w=$('#aiw');if(w)w.outerHTML='';if(er)er.innerHTML='<div class="msg">'+esc(e.message)+'</div>'}
 AIBUSY=false;if(box)box.scrollTop=box.scrollHeight}
async function fillAI(){const c=$('#aicard');if(!c)return;try{const [{data:cfg},{data:st}]=await Promise.all([sb.rpc('p_ai_get'),sb.rpc('p_ai_stats')]);const v=cfg||{on:true,cap:20};
 c.innerHTML=`<h3>🤖 مساعد الطلبة بالذكاء الاصطناعي</h3><p class="hint">الطالب يسأل المساعد في المنهج، ويطلب شرح غلطه بعد الاختبار. الرسائل محسوبة لكل طالب.</p>
 <div class="row" style="align-items:end;margin-top:10px"><div><label>الحالة</label><b class="${v.on?'good':'bad'}">${v.on?'🟢 المساعد الذكي شغّال':'⛔ المساعد متوقف مؤقتاً'}</b></div><div><label>حد الرسائل اليومي للطالب</label><input id="aicap" type="number" min="1" max="200" value="${v.cap||20}"></div><div><button class="btn sm" onclick="saveAI(${v.on?'false':'true'})">${v.on?'⛔ وقّف المساعد':'✅ شغّل المساعد'}</button> <button class="btn ghost sm" onclick="saveAI(${v.on?'true':'false'})">حفظ الحد</button></div></div>
 <p class="hint" style="margin-top:10px">استخدام اليوم: <b>${(st&&st.today)||0}</b> رسالة · الإجمالي: <b>${(st&&st.total)||0}</b> · طلبة استخدموه: <b>${(st&&st.students)||0}</b></p>`}catch(e){c.innerHTML='<h3>🤖 مساعد الطلبة</h3><p class="bad">'+esc(e.message)+'</p>'}}
async function saveAI(on){const cap=+((($('#aicap')||{}).value)||20);const {error}=await sb.rpc('p_ai_set',{on_:on,cap_:cap});if(error){alert(error.message);return}fillAI()}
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
const CAIRO='Africa/Cairo';
const fdt=s=>s?new Date(s).toLocaleString('ar-EG',{timeZone:CAIRO,dateStyle:'medium',timeStyle:'short'}):'';
function toLocalInput(s){if(!s)return'';const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:CAIRO,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(s)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`}
function fromLocalInput(v){if(!v)return null;const [d,t]=v.split('T'),[y,m,dd]=d.split('-').map(Number),[h,mi]=t.split(':').map(Number);for(const off of [2,3]){const dt=new Date(Date.UTC(y,m-1,dd,h-off,mi));if(toLocalInput(dt.toISOString())==v)return dt.toISOString()}return new Date(v).toISOString()}
function xst(e){const n=Date.now();if(e.opens_at&&n<+new Date(e.opens_at))return 'soon';if(e.closes_at&&n>+new Date(e.closes_at))return 'closed';return 'open'}
function xbadge(e){const s=xst(e);return s=='soon'?`<span class="tag">⏳ يبدأ ${fdt(e.opens_at)}</span>`:s=='closed'?`<span class="tag bad">⛔ مغلق منذ ${fdt(e.closes_at)}</span>`:`<span class="tag good">● مفتوح${e.closes_at?' حتى '+fdt(e.closes_at):''}</span>`}
function fbBox(a,qs){const f=a.feedback||{};const L=qs.filter(q=>!AUTO.includes(q.type)&&f[q.id]);if(!L.length)return '';return `<div style="text-align:right;margin-top:14px"><h3>🤖 تصحيح الذكاء الاصطناعي</h3>${L.map(q=>`<div class="q"><b>${esc(q.body)}</b><span class="qt">${fmt(f[q.id].score)} / ${fmt(q.points)}</span><div style="color:var(--mut);margin-top:6px">${esc(f[q.id].feedback)}</div></div>`).join('')}<p class="hint">التصحيح بالذكاء الاصطناعي قد يُراجَع من المدرّس.</p></div>`}

/* ===== الذكاء الاصطناعي (OpenRouter - نماذج مجانية) ===== */
let ORKEY=null;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function orKey(){if(ORKEY)return ORKEY;const {data}=await sb.from('p_secrets').select('value').eq('name','openrouter').maybeSingle();if(!data)throw new Error('مفتاح الذكاء الاصطناعي غير مضبوط');return ORKEY=data.value}
const VM=['nvidia/nemotron-3.5-super-vl:free','particle-ai/particle-1:free','nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free','google/gemma-4-31b-it:free','google/gemma-4-26b-a4b-it:free'];
const TM=['google/gemma-4-31b-it:free','nvidia/nemotron-3-ultra-550b-a55b:free','nvidia/nemotron-3.5-super-vl:free','google/gemma-4-26b-a4b-it:free'];
async function ai(content,models,say){const k=await orKey();let last='';
 for(let round=0;round<3;round++){for(const m of models){try{say&&say('🤖 جارٍ التحليل ('+m.split('/')[1].replace(':free','')+')...');
  const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+k,'Content-Type':'application/json'},body:JSON.stringify({model:m,temperature:.1,max_tokens:6000,messages:[{role:'user',content}]})});
  const j=await r.json();if(!r.ok){last=j.error?.message||('HTTP '+r.status);continue}let t=j.choices?.[0]?.message?.content;if(Array.isArray(t))t=t.map(p=>typeof p=='string'?p:(p&&(p.text||p.content))||'').join('');t=String(t||'').replace(/```json|```/gi,'').trim();if(t)return t;last='رد فارغ'}catch(e){last=e.message}}await sleep(4000)}
 throw new Error('النماذج المجانية مشغولة الآن، حاول بعد دقيقة. ('+last+')')}
function parseJ(t){t=String(t).replace(/```json|```/gi,'');const a=t.search(/[\[{]/);if(a<0)throw new Error('رد غير مفهوم');const o=t[a],c=o=='{'?'}':']',b=t.lastIndexOf(c);return JSON.parse(t.slice(a,b+1))}
const EXP='You are reading an exam page (Arabic and/or English). Extract EVERY question exactly as written. For multiple-choice questions keep exactly the options shown (usually 4) in the same order, WITHOUT their letter/number markers (أ ب ج د / A B C D). Never invent options or questions. If the correct answer is marked in the source, give its 0-based index in "answer", otherwise null. For essay/code questions also write a short ideal "model_answer" in the question language. Return ONLY JSON: {"questions":[{"type":"mcq|tf|short|essay|code","body":"...","options":["..."],"answer":null,"model_answer":""}]}';
function normQ(q){let type=['mcq','tf','short','essay','code'].includes(q.type)?q.type:'essay';let opts=(Array.isArray(q.options)?q.options:[]).map(o=>String(o).replace(/^\s*(?:\(?[A-Da-dأ-د]\s*[.)\-:]\s*)/,'').trim()).filter(Boolean);
 if(type=='mcq'&&opts.length<2)type='essay';let ans='';if(type=='mcq'){const n=parseInt(q.answer);ans=Number.isInteger(n)&&n>=0&&n<opts.length?n:''}else if(type=='tf'){ans=q.answer===true||String(q.answer)=='true'?'true':q.answer===false||String(q.answer)=='false'?'false':''}else if(type=='short')ans=q.answer==null?'':String(q.answer);
 return {type,body:String(q.body||'').trim(),options:opts,points:1,answer:ans,rubric:AUTO.includes(type)?'':String(q.model_answer||'')}}
async function shrink(f){const bm=await createImageBitmap(f);const s=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}
async function ocrOne(f){const url=await shrink(f);
 const {data,error}=await sb.functions.invoke('ai9',{body:{mode:'ocr',image:url}});
 if(error){let m='تعذر الاتصال بالسيرفر';try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(e){if(error.message)m=error.message}throw new Error(m)}
 if(!data||data.error)throw new Error((data&&data.error)||'رد غير مفهوم');
 return data}
let LASTERR='';
async function ocr(){LASTERR='';const files=[...($('#img').files||[])],st=$('#ost');if(!files.length){st.textContent='اختار صورة الأول';return}
 PV=[];$('#pv').innerHTML='';const msg=document.querySelector('#pvmsg');if(msg)msg.innerHTML='';
 st.innerHTML=files.map((f,i)=>`<div class="hint" id="pgr${i}">صفحة ${i+1}: في الانتظار...</div>`).join('')+'<div class="hint" id="pgsum"></div>';
 let done=0,fail=0;const t0=Date.now();
 await Promise.all(files.map(async(f,i)=>{const el=document.getElementById('pgr'+i);
  try{if(el)el.innerHTML='<span class="pulse">صفحة '+(i+1)+': بيقرا الصفحة...</span>';
   const d=await ocrOne(f);const j=parseJ(d.text);const qs=(j.questions||j).map(normQ).filter(q=>q.body);
   PV.push(...qs);done++;
   if(el)el.innerHTML='✓ صفحة '+(i+1)+': '+qs.length+' سؤال'+(d.ms?' · '+Math.round(d.ms/1000)+' ث':'');
  }catch(e){fail++;LASTERR=String(e.message||e);if(el)el.innerHTML='<span class="bad">✗ صفحة '+(i+1)+': '+esc(e.message||e)+'</span>'}
  const s2=document.getElementById('pgsum');
  if(s2)s2.innerHTML='خلص '+done+' من '+files.length+' صفحة'+(fail?' · فشل '+fail:'')+' · '+(Math.round((Date.now()-t0)/1000))+' ث';
  drawPV()}));
 const s3=document.getElementById('pgsum');
 if(s3)s3.innerHTML='خلص '+done+' من '+files.length+' صفحة'+(fail?' · فشل '+fail:'')+' · '+(Math.round((Date.now()-t0)/1000))+' ث';
 if(!PV.length){st.insertAdjacentHTML('beforeend','<div class="msg"><b>مقدرتش أقرا أسئلة من الصور دي.</b><br>السبب الحقيقي: '+esc(LASTERR||'مفيش تفاصيل')+'</div><button class="btn ghost" style="padding:4px 14px" onclick="ocr()">🔄 حاول تاني</button> <button class="btn ghost" style="padding:4px 14px" onclick="ocrFallback()">📷 قراءة بالمتصفح</button> <button class="btn ghost" style="padding:4px 14px" onclick="tab(1)">✍️ أدخل يدوياً</button>');return}
 if(fail){const w=document.getElementById('pgsum');if(w)w.innerHTML+=' <button class="btn ghost" style="padding:2px 12px" onclick="ocr()">🔄 أعد قراءة الصفحات</button>'}
}
async function ocrFallback(){const files=[...$('#img').files],st=$('#ost');PV=[];try{for(const f of files){const r=await Tesseract.recognize(f,'ara+eng',{logger:m=>{if(m.status)st.textContent=m.status+' '+Math.round((m.progress||0)*100)+'%'}});PV.push(...parseQs(r.data.text).map(q=>({...q,rubric:''})))}st.textContent=PV.length?`تم استخراج ${PV.length} سؤال (OCR). راجعها.`:'لم أتمكن من التمييز.';drawPV()}catch(e){st.innerHTML='<span class="bad">'+esc(e.message)+'</span>'}}
async function fromText(){const t=$('#ptxt').value.trim(),st=$('#pst');if(!t){st.textContent='الصق النص أولاً';return}PV=[];
 try{const r=await ai(EXP.replace('reading an exam page','reading exam text')+'\n\nTEXT:\n'+t,TM,s=>st.innerHTML=`<span class="pulse">${s}</span>`);const j=parseJ(r);PV=(j.questions||j).map(normQ).filter(q=>q.body);st.textContent=PV.length?`✓ ${PV.length} سؤال. راجعها ثم احفظ.`:'لم أجد أسئلة.';drawPV()}
 catch(e){st.innerHTML='<span class="bad">'+esc(e.message||e)+'</span>'}}
function drawPV(){$('#pv').innerHTML=PV.map((q,i)=>`<div class="pv"><div class="row"><div><label>النوع</label><select onchange="PV[${i}].type=this.value;drawPV()">${Object.entries(TY).map(([k,v])=>`<option value="${k}"${q.type==k?' selected':''}>${v}</option>`).join('')}</select></div><div><label>الدرجة</label><input type="number" step="0.5" value="${q.points}" onchange="PV[${i}].points=+this.value"></div></div>
 <label>السؤال</label><textarea rows="2" onchange="PV[${i}].body=this.value">${esc(q.body)}</textarea>
 ${q.type=='mcq'?`<label>الاختيارات (سطر لكل اختيار)</label><textarea rows="4" onchange="PV[${i}].options=this.value.split('\\n').map(x=>x.trim()).filter(Boolean);drawPV()">${esc(q.options.join('\n'))}</textarea><label>الإجابة الصحيحة ${q.answer===''?'<span class="tag bad">لازم تحددها</span>':''}</label><select onchange="PV[${i}].answer=this.value===''?'':+this.value"><option value="">— اختر —</option>${q.options.map((o,j)=>`<option value="${j}"${q.answer===j?' selected':''}>${j+1}. ${esc(o).slice(0,50)}</option>`).join('')}</select>`:''}
 ${q.type=='tf'?`<label>الإجابة</label><select onchange="PV[${i}].answer=this.value"><option value="">— اختر —</option><option value="true"${q.answer=='true'?' selected':''}>صح</option><option value="false"${q.answer=='false'?' selected':''}>خطأ</option></select>`:''}
 ${q.type=='short'?`<label>الإجابات المقبولة (|)</label><input value="${esc(q.answer)}" onchange="PV[${i}].answer=this.value">`:''}
 ${!AUTO.includes(q.type)?`<label>الإجابة النموذجية (يستخدمها الذكاء الاصطناعي في التصحيح)</label><textarea rows="3" onchange="PV[${i}].rubric=this.value">${esc(q.rubric||'')}</textarea>`:''}
 <button class="btn ghost" style="padding:3px 14px" onclick="PV.splice(${i},1);drawPV()">إزالة</button></div>`).join('')+(PV.length?`<button class="btn" onclick="savePV()">حفظ كل الأسئلة في الاختبار</button>`:'')}
function pvMissing(q){const m=[];if(!String(q.body||'').trim())m.push('نص السؤال');if(q.type=='mcq'&&(q.options||[]).length<2)m.push('الاختيارات');const a=String(q.answer==null?'':q.answer).trim();if(q.type=='mcq'&&!a)m.push('الإجابة الصحيحة');if((q.type=='tf'||q.type=='short')&&q.answer==='')m.push('الإجابة');return m}
async function savePV(){const id=+location.hash.split('/').pop();
 const bad=PV.map((q,i)=>({i,m:pvMissing(q)})).filter(x=>x.m.length);
 const box=document.querySelector('#pvmsg');
 if(bad.length){const txt=bad.map(x=>'السؤال '+(x.i+1)+': '+x.m.join(' و ')).join(' • ');
  if(box)box.innerHTML='<div class="msg">لسه محتاج تكمّل: '+esc(txt)+'<br>عدّل السؤال المعلّم بالأحمر ثم اضغط حفظ تاني.</div>';
  document.querySelectorAll('#pv .pv').forEach((el,i)=>{el.style.borderColor=bad.some(b=>b.i==i)?'#f87171':''});
  const first=document.querySelectorAll('#pv .pv')[bad[0].i];if(first)first.scrollIntoView({block:'center',behavior:'smooth'});
  return}
 const er=await saveQs(id,PV);if(er){if(box)box.innerHTML='<div class="msg">تعذر الحفظ: '+esc(er.message)+'</div>';return}route()}

/* ===== التصحيح بالذكاء الاصطناعي ===== */
async function gradeAI(aid,silent){const st=$('#gs'+aid);const say=s=>{if(st)st.innerHTML='<span class="pulse">'+s+'</span>'};
 try{const {data:a}=await sb.from('p_attempts').select('*').eq('id',aid).single();const [{data:qs},{data:rb}]=await Promise.all([sb.from('p_questions').select('*').eq('exam_id',a.exam_id),sb.from('p_rubrics').select('*')]);
  const ess=(qs||[]).filter(q=>!AUTO.includes(q.type));if(!ess.length)return;const fb={};const items=[];
  for(const q of ess){const ans=String((a.answers||{})[q.id]||'').trim();if(!ans)fb[q.id]={score:0,feedback:'لم تُكتب إجابة.'};else items.push({id:q.id,type:q.type,question:q.body,max_points:+q.points,model_answer:(rb||[]).find(r=>r.question_id==q.id)?.answer||'',student_answer:ans})}
  if(items.length){const prompt='You are a fair, careful programming-exam grader. For each item grade the student_answer from 0 to max_points (partial credit allowed, steps of 0.5). Compare with model_answer when given; otherwise judge correctness yourself. For code, judge logic and correctness, not style. Write "feedback" in Arabic: one or two short sentences saying what is right and what is missing. Return ONLY JSON: {"results":[{"id":<id>,"score":<number>,"feedback":"..."}]}\n\nITEMS:\n'+JSON.stringify(items);
   const r=parseJ(await ai(prompt,TM,say));for(const it of items){const x=(r.results||r).find(z=>z.id==it.id);if(x)fb[it.id]={score:Math.max(0,Math.min(it.max_points,Math.round((+x.score||0)*2)/2)),feedback:String(x.feedback||'')}}}
  if(items.some(it=>!fb[it.id]))throw new Error('رد النموذج ناقص');
  const sum=Object.values(fb).reduce((s,x)=>s+x.score,0);const {error}=await sb.from('p_attempts').update({manual_score:sum,feedback:fb}).eq('id',aid);if(error)throw error;if(!silent)route()}
 catch(e){if(st)st.innerHTML='<span class="bad">'+esc(e.message||e)+'</span>';if(silent)throw e}}
async function gradeAll(){const st=$('#gall');const {data:at}=await sb.from('p_attempts').select('id').is('manual_score',null);let n=0,f=0;for(const a of at||[]){st.innerHTML=`<span class="pulse">يتم تصحيح ${n+f+1} من ${at.length}...</span>`;try{await gradeAI(a.id,true);n++}catch(e){f++}}st.textContent=`تم تصحيح ${n}${f?' وتعذر '+f+' (حاول لاحقاً)':''}`;setTimeout(route,1500)}
function attemptCard(a,name,title,qs){const ess=qs.filter(q=>!AUTO.includes(q.type)),mx=ess.reduce((s,q)=>s+ +q.points,0),t=total(a),fb=a.feedback||{};
 return `<div class="q"><b>${name}</b> · ${title} <span class="tag">${fmt(a.auto_score)} موضوعي</span> ${t!=null?`<span class="tag good">النهائي ${fmt(t)} / ${fmt(a.max_score)}</span>`:'<span class="tag">بانتظار التصحيح</span>'}
 ${ess.map(q=>`<div style="margin-top:8px"><small class="hint">${esc(q.body)} (${fmt(q.points)})</small><div class="${q.type=='code'?'mono':''}" style="white-space:pre-wrap;color:var(--mut);background:rgba(255,255,255,.03);padding:8px;border-radius:10px">${esc((a.answers||{})[q.id])||'—'}</div>${fb[q.id]?`<div style="margin-top:4px;color:var(--gold)">🤖 ${fmt(fb[q.id].score)} / ${fmt(q.points)} · ${esc(fb[q.id].feedback)}</div>`:''}</div>`).join('')}
 ${ess.length?`<div class="row" style="margin-top:10px;align-items:end"><div><label>درجة المقالي (من ${fmt(mx)})</label><input type="number" step="0.5" min="0" max="${mx}" id="g${a.id}" value="${a.manual_score??''}"></div><div><button class="btn" style="padding:8px 20px" onclick="gradeAt(${a.id},${mx})">حفظ الدرجة</button> <button class="btn ghost" style="padding:8px 20px" onclick="gradeAI(${a.id})">🤖 صحّح بالذكاء الاصطناعي</button></div></div><div id="gs${a.id}" style="margin-top:6px"></div>`:''}</div>`}
async function gradeAt(id,mx){const v=+$('#g'+id).value;if(isNaN(v)||v<0||v>mx){alert('درجة غير صحيحة');return}await sb.from('p_attempts').update({manual_score:v}).eq('id',id);route()}
async function addExam(f){const d=Object.fromEntries(new FormData(f));const {data,error}=await sb.from('p_exams').insert({title:d.t.trim(),description:d.ds.trim(),duration_min:+d.d,grade:d.g||'all',opens_at:fromLocalInput(d.o),closes_at:fromLocalInput(d.c)}).select().single();if(error){$('#ae').innerHTML='<div class="msg">'+esc(error.message)+'</div>';return}location.hash='#/ex/'+data.id}
async function saveExam(f,id){const d=Object.fromEntries(new FormData(f)),m=$('#se');const o=fromLocalInput(d.o),c=fromLocalInput(d.c);if(o&&c&&+new Date(c)<=+new Date(o)){m.innerHTML='<div class="msg">وقت الإغلاق يجب أن يكون بعد وقت الفتح</div>';return}
 const {error}=await sb.from('p_exams').update({title:d.t.trim(),description:d.ds.trim(),duration_min:+d.d,grade:d.g||'all',opens_at:o,closes_at:c}).eq('id',id);m.innerHTML=error?'<div class="msg">'+esc(error.message)+'</div>':'<div class="ok">✓ تم حفظ الإعدادات</div>';if(!error)setTimeout(route,900)}
async function delExam(id){if(!confirm('حذف الاختبار بكل أسئلته ونتائجه؟'))return;await sb.from('p_exams').delete().eq('id',id);route()}

/* ===== إدارة اختبار ===== */
let PV=[];
function tab(n){[1,2,3].forEach(i=>{$('#t'+i).style.display=i==n?'block':'none';$('#b'+i).classList.toggle('on',i==n)})}
async function adminExam(id){const [{data:e},{data:qs},{data:ks},{data:rb}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('*').eq('exam_id',id).order('pos').order('id'),sb.from('p_keys').select('*'),sb.from('p_rubrics').select('*')]);
 if(!e)return '<p>غير موجود</p>';PV=[];const gk=i=>(ks||[]).find(k=>k.question_id==i)?.answer,gr=i=>(rb||[]).find(k=>k.question_id==i)?.answer;
 const missQ=(qs||[]).filter(q=>['mcq','tf','short'].includes(q.type)&&!(ks||[]).some(k=>k.question_id==q.id)).length;
 return `${subnav('')}${missQ?`<div class="msg">⚠️ ${missQ} سؤال بدون إجابة صحيحة — أي طالب هياخد غلط فيه. حدّد الإجابة الصح قبل ما تفتح الاختبار.</div>`:''}<h2 class="sec" style="margin-top:10px;text-align:right">${esc(e.title)} <span class="tag">${GR[e.grade||'all']}</span> ${xbadge(e)}</h2>
 <form class="card" onsubmit="saveExam(this,${id});return false"><h3>⚙️ إعدادات الاختبار ومواعيده</h3><div id="se"></div>
 <div class="row"><div><label>العنوان</label><input name="t" value="${esc(e.title)}" required></div><div><label>الصف</label><select name="g">${gopts(e.grade||'all',true)}</select></div><div><label>المدة (دقيقة)</label><input name="d" type="number" min="1" value="${e.duration_min}" required></div></div>
 <label>وصف</label><input name="ds" value="${esc(e.description)}">
 <div class="row"><div><label>🟢 وقت فتح الاختبار (بتوقيت القاهرة)</label><input name="o" type="datetime-local" value="${toLocalInput(e.opens_at)}"></div><div><label>🔴 وقت إغلاق الاختبار (بتوقيت القاهرة)</label><input name="c" type="datetime-local" value="${toLocalInput(e.closes_at)}"></div></div>
 <p class="hint">اترك الحقل فارغاً = بدون قيد. لا يستطيع الطالب رؤية الأسئلة قبل الفتح ولا التسليم بعد الإغلاق.</p><button class="btn">حفظ الإعدادات</button></form>
 <div class="card" style="margin-top:20px"><h3>➕ إضافة أسئلة</h3>
 <div class="tabs"><button class="btn ghost on" id="b2" onclick="tab(2)">🖼️ من صورة (AI)</button><button class="btn ghost" id="b1" onclick="tab(1)">✍️ يدوياً</button><button class="btn ghost" id="b3" onclick="tab(3)">📋 من نص (AI)</button></div>
 <div id="t1" style="display:none"><form onsubmit="addQ(this,${id});return false"><div id="qe"></div>
 <div class="row"><div><label>نوع السؤال</label><select name="t" onchange="qtype(this)">${Object.entries(TY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div><label>الدرجة</label><input name="pt" type="number" step="0.5" min="0.5" value="1"></div></div>
 <label>نص السؤال</label><textarea name="b" rows="3" required></textarea>
 <div id="qx"><label>الاختيارات (كل اختيار في سطر)</label><textarea name="o" rows="4"></textarea><label>رقم الإجابة الصحيحة (1 = أول اختيار)</label><input name="a" type="number" min="1"></div>
 <div id="qr" style="display:none"><label>الإجابة النموذجية (اختياري، يساعد الذكاء الاصطناعي في التصحيح)</label><textarea name="r" rows="3"></textarea></div><button class="btn">حفظ السؤال</button></form></div>
 <div id="t2"><p style="color:var(--mut)">صوّر ورقة الأسئلة بالموبايل أو ارفع صورها (تقدر ترفع 3-4 صفحات مرة واحدة). الذكاء الاصطناعي يقرأها ويكتب الأسئلة والاختيارات والإجابة الصح. راجعها قبل الحفظ.</p><div class="drop"><input type="file" id="img" accept="image/*" multiple></div><p class="hint">من الموبايل: اضغط الزر واختار الكاميرا لتصوير الورقة مباشرة.</p><button class="btn" onclick="ocr()">🤖 استخرج الأسئلة من الصور</button><div id="ost" style="margin:10px 0;color:var(--gold)"></div></div>
 <div id="t3" style="display:none"><p style="color:var(--mut)">الصق نص الأسئلة بأي شكل، والذكاء الاصطناعي ينظّمها.</p><textarea id="ptxt" rows="7" placeholder="الصق الأسئلة هنا"></textarea><button class="btn" onclick="fromText()">🤖 تنظيم الأسئلة</button><div id="pst" style="margin:10px 0;color:var(--gold)"></div></div>
 <div id="pvmsg"></div><div id="pv"></div></div>
 <div class="card" style="margin-top:20px"><h3>الأسئلة (${(qs||[]).length})</h3>${(qs||[]).map((q,i)=>`<div class="q"><b>${i+1}. ${esc(q.body)}</b><span class="qt">${TY[q.type]} · ${fmt(q.points)}</span>${q.options?`<div style="color:var(--mut)">${q.options.map((o,j)=>`<div>${j==gk(q.id)?'✓ ':'○ '}${esc(o)}</div>`).join('')}</div>`:''}${AUTO.includes(q.type)&&q.type!='mcq'?`<div class="good">الإجابة: ${esc(gk(q.id))}</div>`:''}${!AUTO.includes(q.type)?`<div style="color:var(--mut);white-space:pre-wrap">الإجابة النموذجية: ${esc(gr(q.id))||'— (لم تُحدد)'}</div><button class="btn ghost" style="padding:3px 14px;margin:6px 6px 0 0" onclick="editRub(${q.id})">تعديل الإجابة النموذجية</button>`:''}<button class="btn ghost" style="padding:3px 14px;margin-top:6px" onclick="delQ(${q.id},${id})">حذف</button></div>`).join('')||'<p style="color:var(--mut)">لا أسئلة بعد.</p>'}</div>`}
async function editRub(q){const {data}=await sb.from('p_rubrics').select('answer').eq('question_id',q).maybeSingle();const v=prompt('الإجابة النموذجية:',data?.answer||'');if(v==null)return;const {error}=await sb.from('p_rubrics').upsert({question_id:q,answer:v});if(error)alert(error.message);route()}
function qtype(s){const x=$('#qx'),r=$('#qr');r.style.display='none';x.style.display='block';
 if(s.value=='tf')x.innerHTML='<label>الإجابة الصحيحة</label><select name="a"><option value="true">صح</option><option value="false">خطأ</option></select>';
 else if(s.value=='short')x.innerHTML='<label>الإجابات المقبولة (افصل بينها بـ |)</label><input name="a">';
 else if(s.value=='mcq')x.innerHTML='<label>الاختيارات (كل اختيار في سطر)</label><textarea name="o" rows="4"></textarea><label>رقم الإجابة الصحيحة (1 = أول اختيار)</label><input name="a" type="number" min="1">';
 else{x.style.display='none';r.style.display='block'}}
async function saveQs(id,arr){let pos=Date.now()%100000;for(const q of arr){const {data,error}=await sb.from('p_questions').insert({exam_id:id,pos:pos++,type:q.type,body:q.body,options:q.type=='mcq'?q.options:null,points:q.points}).select().single();if(error)return error;
  if(AUTO.includes(q.type)&&q.answer!==''&&q.answer!=null)await sb.from('p_keys').insert({question_id:data.id,answer:String(q.answer)});
  if(!AUTO.includes(q.type)&&q.rubric&&q.rubric.trim())await sb.from('p_rubrics').insert({question_id:data.id,answer:q.rubric.trim()})}return null}
async function addQ(f,id){const d=Object.fromEntries(new FormData(f)),e=$('#qe');const q={type:d.t,body:d.b.trim(),points:+d.pt||1,answer:'',rubric:d.r||''};
 if(q.type=='mcq'){q.options=(d.o||'').split('\n').map(x=>x.trim()).filter(Boolean);if(q.options.length<2||!d.a||+d.a>q.options.length){e.innerHTML='<div class="msg">أدخل اختيارين على الأقل ورقم إجابة صحيح</div>';return}q.answer=+d.a-1}
 else if(AUTO.includes(q.type)){q.answer=(d.a||'').trim();if(!q.answer){e.innerHTML='<div class="msg">أدخل الإجابة الصحيحة</div>';return}}
 const er=await saveQs(id,[q]);if(er){e.innerHTML='<div class="msg">'+esc(er.message)+'</div>';return}route()}
async function delQ(q,id){if(!confirm('حذف السؤال؟'))return;await sb.from('p_questions').delete().eq('id',q);route()}

/* OCR احتياطي + محلل الأسئلة */
function parseQs(t){t=t.replace(/\r/g,'').replace(/[ \t]+/g,' ');const lines=t.split('\n').map(l=>l.trim()).filter(Boolean),out=[];let cur=null;
 const qs=/^(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[.)\-–:،]\s*(.+)/i,qa=/^(?:س|سؤال)\s*(\d{1,3})?\s*[.)\-–:،]?\s*(.+)/,op=/^\(?([A-Da-dأ-د])\s*[.)\-–:]\s*(.+)/;
 const push=()=>{if(cur&&cur.body)out.push(cur);cur=null};
 for(const l of lines){let m;
  if(cur&&(m=l.match(op))){const mk=/[✓✔*]\s*$/.test(m[2]);cur.options.push(m[2].replace(/[✓✔*]\s*$/,'').trim());if(mk)cur.answer=cur.options.length-1;continue}
  if((m=l.match(qs))||(m=l.match(qa))){push();cur={type:'essay',body:m[2].trim(),options:[],points:1,answer:''};continue}
  if(cur&&!cur.options.length)cur.body+=' '+l;else if(cur)cur.options[cur.options.length-1]+=' '+l;else cur={type:'essay',body:l,options:[],points:1,answer:''}}
 push();out.forEach(q=>{if(q.options.length>=2)q.type='mcq';else if(/(صح|true).*(خطأ|false)|(true|false)\s*\?/i.test(q.body))q.type='tf';else if(/(اكتب|برنامج|دالة|code|function|write a)/i.test(q.body))q.type='code'});return out}
async function reg(f){const d=Object.fromEntries(new FormData(f)),u=d.u.trim();const e=$('#e');
 if(!d.g||!['g1','bac'].includes(d.g)){e.innerHTML='<div class="msg">اختر صفك الدراسي أولاً — الصف بيحدد الاختبارات والملفات اللي هتشوفها.</div>';return false}
 if(!/^[A-Za-z0-9_.]{3,20}$/.test(u)||u.toLowerCase()==ADMIN_USER){e.innerHTML='<div class="msg">اسم المستخدم غير صالح أو محجوز</div>';return false}
 const {error}=await sb.auth.signUp({email:mail(u),password:d.p,options:{data:{full_name:d.n.trim(),phone:d.ph.trim()}}});
 if(error){e.innerHTML='<div class="msg">'+(/registered/i.test(error.message)?'اسم المستخدم مستخدم':'تعذر إنشاء الحساب: '+esc(error.message))+'</div>';return false}
 await loadMe();if(me&&d.g)await sb.rpc('p_set_grade',{g:d.g});await loadMe();location.hash=me?'#/exams':'#/login';route();return false}
async function login(f){const d=Object.fromEntries(new FormData(f));
 const {error}=await sb.auth.signInWithPassword({email:mail(d.u.trim()),password:d.p});
 if(error){$('#e').innerHTML='<div class="msg">بيانات غير صحيحة</div>';return false}
 await loadMe();if(!me){await sb.auth.signOut();$('#e').innerHTML='<div class="msg">هذا الحساب غير مسجّل في هذه المنصة</div>';return false}
 location.hash=me.admin?'#/admin':'#/exams';route();return false}
async /* ===== QUESTION BANK ===== */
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

function route(){clearInterval(timer);const p=location.hash.replace(/^#/,'')||'/';const a=p.split('/').filter(Boolean);const h=R['/'+(a[0]||'')]||R['/'];menu();if(!OPEN&&!(me&&me.admin)){app.innerHTML=closedPage();return}const _m=document.querySelector('link[rel=manifest]');if(_m)_m.href=(me&&me.admin&&p.startsWith('/admin'))?'admin-manifest.webmanifest':'manifest.json';app.innerHTML=await h(a.slice(1));document.body.classList.toggle('onlight',a[0]=='me'||a[0]=='exam');window.scrollTo(0,0);fx();if(a[0]=='admin'&&!a[1])fillAI()}
addEventListener('hashchange',route);
(async()=>{await loadMe();try{const {data:st}=await sb.rpc('p_status');OPEN=!(st&&st.open===false)}catch(e){}try{let v=localStorage.vid;if(!v){v=localStorage.vid=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now())}sb.rpc('p_visit',{v}).then(()=>{})}catch(e){}route()})();

/* خلفية متحركة */
(()=>{const c=$('#bg'),x=c.getContext('2d');let W,H;const S=['</>','01','fn','int','for','while','[]','()','def','if'];
const P=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),s:14+Math.random()*22,v:.0002+Math.random()*.0006,t:S[Math.random()*S.length|0]}));
function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);
(function f(){x.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;if(p.y<-.05)p.y=1.05;x.font=p.s+'px monospace';x.fillStyle='rgba(124,107,255,.3)';x.fillText(p.t,p.x*W,p.y*H)});requestAnimationFrame(f)})()})();
function fx(){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('in')}),{threshold:.05});document.querySelectorAll('.rv').forEach(e=>io.observe(e));
 const c=document.getElementById('code');if(c){const raw='<b>def</b> check(answer):\n    <em>if</em> answer == "42":\n        <b>return</b> "صحيح ✓"\n    <b>return</b> "حاول مرة أخرى"\n\nprint(check(<em>"42"</em>))';let i=0;(function ty(){if(!document.body.contains(c))return;i++;let k=0,res='',tag=false;for(const ch of raw){if(ch=='<')tag=true;res+=ch;if(ch=='>')tag=false;if(!tag&&ch!='>'&&++k>=i)break}c.innerHTML=res+'<span style="color:var(--gold)">▌</span>';if(k<i+1&&i<raw.length+5)setTimeout(ty,45)})()}
 const g=document.getElementById('graph');if(g){const x=g.getContext('2d');let p=0;(function d(){if(!document.body.contains(g))return;x.clearRect(0,0,500,170);x.strokeStyle='rgba(255,255,255,.08)';for(let i=0;i<500;i+=50){x.beginPath();x.moveTo(i,0);x.lineTo(i,170);x.stroke()}
  const gr=x.createLinearGradient(0,0,500,0);gr.addColorStop(0,'#22d3ee');gr.addColorStop(1,'#e6c36a');x.strokeStyle=gr;x.lineWidth=3;x.beginPath();for(let i=0;i<=500;i++){const y=85-55*Math.sin(i/40+p);i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke();p+=.04;requestAnimationFrame(d)})()}}

/* ===== الصفوف + الملفات + أقسام لوحة التحكم ===== */
let FL=[];let OPEN=true;
const SZ=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const FI=m=>/pdf/.test(m)?'📕':/image/.test(m)?'🖼️':/video/.test(m)?'🎬':/audio/.test(m)?'🎧':/zip|rar|7z/.test(m)?'🗜️':/word|document/.test(m)?'📝':/sheet|excel|csv/.test(m)?'📊':/presentation|powerpoint/.test(m)?'📽️':'📄';
function subnav(a,pn){const L=[['','🏠 نظرة عامة'],['subs','التسليمات'],['files','الملفات'],['students','👥 الطلاب'+(pn?` <span class="cnt">${pn}</span>`:'')]];return `<div class="subnav">${L.map(([k,t])=>`<a class="${a===k?'on':''}" href="#/admin${k?'/'+k:''}">${t}</a>`).join('')}</div>`}
function drawFiles(){const q=($('#fq')?.value||'').trim().toLowerCase(),dn=JSON.parse(localStorage.fdone||'[]');const L=FL.filter(f=>!q||(f.title+' '+(f.description||'')).toLowerCase().includes(q));
 $('#fl').innerHTML=L.map(f=>`<div class="card fcard"><div class="ic">${FI(f.mime||'')}</div><h3>${esc(f.title)}</h3><p style="color:var(--mut)">${esc(f.description||'')}</p><span class="tag">${SZ(f.size||0)}</span> <span class="tag">${GR[f.grade]}</span><div class="row" style="margin-top:12px"><button class="btn sm" onclick="getFile(${f.id},false)">فتح</button><button class="btn ghost sm" onclick="getFile(${f.id},true)">⬇ تحميل</button><button class="btn ghost sm${dn.includes(f.id)?' on':''}" onclick="doneFile(${f.id})">${dn.includes(f.id)?'✓ تمت':'تمت المذاكرة'}</button></div></div>`).join('')||'<p style="text-align:center;color:var(--mut)">لا توجد ملفات.</p>'}
function doneFile(id){const d=JSON.parse(localStorage.fdone||'[]'),i=d.indexOf(id);i<0?d.push(id):d.splice(i,1);localStorage.fdone=JSON.stringify(d);drawFiles()}
async function getFile(id,dl){const f=FL.find(x=>x.id==id);const {data,error}=await sb.storage.from('p-files').createSignedUrl(f.path,600,dl?{download:f.filename||f.title}:undefined);if(error){alert('تعذر فتح الملف');return}window.open(data.signedUrl,'_blank')}
async function adminFiles(){const {data}=await sb.from('p_files').select('*').order('id',{ascending:false});
 return subnav('files')+`<form class="card" onsubmit="upFile(this);return false"><h3>⬆️ رفع ملف للطلاب</h3><div id="fu"></div><div class="row"><div><label>اسم الملف (يظهر للطالب)</label><input name="t" required></div><div><label>الصف</label><select name="g">${gopts('all',true)}</select></div></div><label>وصف (اختياري)</label><input name="d"><div class="drop"><input type="file" name="f" required></div><p class="hint">أي نوع ملف (PDF، صور، فيديو، Word...). الحد الأقصى 50MB للملف، والمساحة الكلية المجانية 1GB.</p><button class="btn">رفع</button></form>
 <div class="card" style="margin-top:20px"><h3>الملفات المرفوعة (${(data||[]).length})</h3>${(data||[]).map(f=>`<div class="q"><b>${FI(f.mime||'')} ${esc(f.title)}</b> <span class="tag">${SZ(f.size||0)}</span><div style="color:var(--mut)">${esc(f.description||'')}</div><div class="row" style="margin-top:8px;align-items:center"><select onchange="fileGrade(${f.id},this.value)">${gopts(f.grade,true)}</select><button class="btn ghost sm" onclick="delFile(${f.id})">حذف</button></div></div>`).join('')||'<p style="color:var(--mut)">لا ملفات بعد.</p>'}</div>`}
async function upFile(f){const m=$('#fu'),fd=new FormData(f),file=fd.get('f');if(!file||!file.size)return;if(file.size>50*1048576){m.innerHTML='<div class="msg">الملف أكبر من 50MB (حد الخطة المجانية)</div>';return}
 m.innerHTML='<span class="pulse">جارٍ الرفع...</span>';const ext=(file.name.match(/\.[A-Za-z0-9]{1,8}$/)||[''])[0],path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+ext;
 const u=await sb.storage.from('p-files').upload(path,file,{contentType:file.type||'application/octet-stream'});if(u.error){m.innerHTML='<div class="msg">'+esc(u.error.message)+'</div>';return}
 const {error}=await sb.from('p_files').insert({title:fd.get('t').trim(),description:(fd.get('d')||'').trim(),grade:fd.get('g'),path,filename:file.name,mime:file.type,size:file.size});if(error){m.innerHTML='<div class="msg">'+esc(error.message)+'</div>';return}route()}
async function fileGrade(id,g){await sb.from('p_files').update({grade:g}).eq('id',id)}
async function delFile(id){if(!confirm('حذف الملف نهائياً؟'))return;const {data:f}=await sb.from('p_files').select('path').eq('id',id).maybeSingle();if(f)await sb.storage.from('p-files').remove([f.path]);await sb.from('p_files').delete().eq('id',id);route()}
async function adminStudents(){const [{data:us},{data:at}]=await Promise.all([sb.from('p_profiles').select('*').eq('role','student').order('created_at',{ascending:false}),sb.from('p_attempts').select('student_id')]);
 const P=(us||[]).filter(u=>!u.approved),A=(us||[]).filter(u=>u.approved);
 return subnav('students',P.length)+(P.length?`<div class="card" style="border-color:rgba(251,191,36,.5)"><h3>🔔 طلبات تسجيل بانتظار الموافقة (${P.length})</h3>${P.map(u=>`<div class="q"><b>${esc(u.full_name)}</b> <span class="tag">${u.grade?GR[u.grade]:'بدون صف'}</span><div style="color:var(--mut)" dir="ltr">${esc(u.username)} · ${esc(u.phone)}</div><div class="row" style="margin-top:8px"><button class="btn sm" onclick="apr('${u.id}',true)">✓ قبول</button></div></div>`).join('')}<button class="btn ghost sm" onclick="aprAll()">قبول الكل</button></div>`:'')+
 `<div class="card" style="margin-top:20px"><h3>الطلاب المفعّلون (${A.length})</h3><div style="overflow:auto"><table><tr><th>الاسم</th><th>المستخدم</th><th>الصف</th><th>الهاتف</th><th>الاختبارات</th><th></th></tr>${A.map(u=>`<tr><td>${esc(u.full_name)}</td><td dir="ltr">${esc(u.username)}</td><td>${u.grade?GR[u.grade]:'—'}</td><td dir="ltr">${esc(u.phone)}</td><td>${(at||[]).filter(a=>a.student_id==u.id).length}</td><td><select onchange="setG('${u.id}',this.value)" style="padding:4px 8px;border-radius:8px"><option value="">— بدون —</option><option value="g1"${u.grade=='g1'?' selected':''}>الصف الأول الثانوي</option><option value="bac"${u.grade=='bac'?' selected':''}>الصف الثاني بكالوريا</option></select> <button class="btn ghost sm" onclick="apr('${u.id}',false)">إيقاف</button></td></tr>`).join('')||'<tr><td colspan=6>لا طلاب مفعّلون</td></tr>'}</table></div></div>`}
async function setG(id,g){if(!g)return;const {error}=await sb.rpc('p_admin_set_grade',{uid:id,g});if(error){alert(error.message);return}route()}
async function apr(id,ok){const {error}=await sb.rpc('p_approve',{uid:id,ok});if(error){alert(error.message);return}route()}
async function aprAll(){const {data}=await sb.from('p_profiles').select('id').eq('role','student').eq('approved',false);for(const u of data||[])await sb.rpc('p_approve',{uid:u.id,ok:true});route()}
async function adminSubs(){const [{data:ex},{data:us},{data:at},{data:qs}]=await Promise.all([sb.from('p_exams').select('*'),sb.from('p_profiles').select('*').eq('role','student'),sb.from('p_attempts').select('*').order('submitted_at',{ascending:false}),sb.from('p_questions').select('*')]);
 const E=ex||[],U=us||[],A=at||[],Q=qs||[],nm=id=>esc((U.find(u=>u.id==id)||{}).full_name||'—'),et=id=>esc((E.find(x=>x.id==id)||{}).title);
 return subnav('subs')+`<div class="card"><h3>تسليمات الطلاب والتصحيح</h3><button class="btn sm" onclick="gradeAll()">🤖 صحّح كل التسليمات المعلّقة بالذكاء الاصطناعي</button> <span id="gall"></span><br><br>${A.map(a=>attemptCard(a,nm(a.student_id),et(a.exam_id),Q.filter(q=>q.exam_id==a.exam_id))).join('')||'<p style="color:var(--mut)">لا تسليمات بعد.</p>'}</div>`}

window.__menu0=menu;window.menu=function(){window.__menu0();document.body.classList.toggle('auth',!!me);var l=document.getElementById('mlogin');if(l)l.style.display=me?'none':''};

/* ==== EXAM WORKSPACE v1 ==== */
const EX_OLD=R['/exams'];
function exAvg(s){return s.cnt?Math.round(s.sum/s.cnt):null}
function toast(t,ms){let d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';document.body.appendChild(d)}d.textContent=t;d.classList.add('on');clearTimeout(window.__tt);window.__tt=setTimeout(()=>d.classList.remove('on'),ms||6000)}
R['/exams']=async function(p){
 if(!me)return need();
 if(!me.admin)return EX_OLD(p);
 const [{data:ex0},{data:qs},{data:at}]=await Promise.all([
  sb.from('p_exams').select('*').order('id',{ascending:false}),
  sb.from('p_questions').select('exam_id'),
  sb.from('p_attempts').select('exam_id,auto_score,manual_score,max_score')]);
 const ex=ex0||[],stat={};
 ex.forEach(e=>stat[e.id]={q:0,n:0,sum:0,cnt:0});
 (qs||[]).forEach(q=>{if(stat[q.exam_id])stat[q.exam_id].q++});
 (at||[]).forEach(a=>{const s=stat[a.exam_id];if(s){s.n++;if(+a.max_score>0){s.sum+=100*((+a.auto_score||0)+(+a.manual_score||0))/a.max_score;s.cnt++}}});
 window.__EXS=stat;
 return `<div class="exhead"><div><h2 class="sec" style="margin:0">الاختبارات</h2><p class="sub" style="margin:4px 0 0">كل اختبار له ملفه الخاص: أسئلته، محاولاته، بلاغاته وإعداداته.</p></div><a class="btn" href="#/admin">➕ اختبار جديد</a></div>
 <div class="exbar"><input id="exq" placeholder="ابحث باسم الاختبار" oninput="exFilter()"><select id="exst" onchange="exFilter()"><option value="">كل الحالات</option><option value="open">مفتوح</option><option value="closed">مغلق</option></select><select id="exg" onchange="exFilter()"><option value="">كل الصفوف</option><option value="g1">${GR.g1}</option><option value="bac">${GR.bac}</option></select></div>
 <div class="grid excards" id="excards">${ex.map(e=>exCard(e,stat[e.id]||{q:0,n:0})).join('')||'<div class="card"><p style="color:var(--mut)">لا يوجد اختبار بعد. اضغط «اختبار جديد» للبدء.</p></div>'}</div>`;
};
function exCard(e,s){const a=exAvg(s),st=xst(e);
 return `<a class="card excard" href="#/ex/${e.id}/q" data-t="${esc(e.title)}" data-s="${st}" data-g="${e.grade||''}">
  <div class="exct"><b>${esc(e.title)}</b><span class="tag ${st=='open'?'good':'bad'}">${st=='open'?'مفتوح':'مغلق'}</span></div>
  <div class="exmeta"><span>${GR[e.grade]||'كل الصفوف'}</span><span>${s.q} سؤال</span><span>${s.n} محاولة</span></div>
  <div class="exfoot"><span>متوسط الدرجات: <b>${a==null?'—':a+'%'}</b></span><span class="mut">${e.created_at?fdt(e.created_at).split('،')[0]:''}</span></div></a>`}
function exFilter(){const q=(document.getElementById('exq')||{}).value||'',st=(document.getElementById('exst')||{}).value||'',g=(document.getElementById('exg')||{}).value||'';
 document.querySelectorAll('#excards .excard').forEach(c=>{
  const ok=(!q||c.dataset.t.includes(q))&&(!st||c.dataset.s==st)&&(!g||c.dataset.g==g);
  c.style.display=ok?'':'none'})}
function exShare(id){const u=location.origin+location.pathname+'#/exam/'+id;try{navigator.clipboard.writeText(u)}catch(e){}toast('تم نسخ رابط الاختبار');return u}
async function exDelAttempt(eid,sid,name){
 if(!confirm('حذف محاولة '+name+'؟ هتتمسح درجته وإجاباته، وهيرجع يقدر يمتحن تاني.'))return;
 const {data,error}=await sb.rpc('p_reset_attempt',{eid:eid,sid:sid});
 if(error){toast('تعذر الحذف: '+error.message);return}
 await sb.from('p_del_log').insert({exam_id:eid,student_id:sid,who:me.id,kind:'attempt',student_name:name});
 toast('اتمسحت محاولة '+name+' — الطالب يقدر يمتحن تاني الآن');
 route()}
async function exDelAll(eid,title){
 const v=prompt('حذف كل محاولات «'+title+'»؟ اكتب اسم الاختبار للتأكيد:');
 if(v==null)return;if(v.trim()!==title.trim()){toast('الاسم غير مطابق، لم يُحذف شيء');return}
 const {data,error}=await sb.rpc('p_reset_exam_attempts',{eid:eid});
 if(error){toast('تعذر الحذف: '+error.message);return}
 await sb.from('p_del_log').insert({exam_id:eid,who:me.id,kind:'all',student_name:null});
 toast('اتمسحت كل المحاولات ('+((data&&data.deleted)||0)+')');route()}
async function rpDone(id){const {error}=await sb.from('p_reports').update({reviewed:true}).eq('id',id);if(error){toast('تعذر التحديث');return}route()}
async function exSave(id){
 const g=k=>{const el=document.getElementById(k);return el?el.value:null};
 const body={duration_min:+g('s_dur')||0,attempts_allowed:+g('s_att')||1,pass_pct:+g('s_pass')||50,
  show_results:g('s_show')||'now',code:(g('s_code')||'').trim(),
  shuffle:document.getElementById('s_shuf').checked,anti_cheat:document.getElementById('s_anti').checked,
  opens_at:fromLocalInput(g('s_open')),closes_at:fromLocalInput(g('s_close'))};
 const {error}=await sb.from('p_exams').update(body).eq('id',id);
 if(error){toast('تعذر الحفظ: '+error.message);return}
 toast('تم حفظ الإعدادات');route()}
R['/ex']=async function(p){
 if(!me)return need();
 if(!me.admin)return '<div class="card"><p>هذه الصفحة للمدرّس.</p></div>';
 const id=+p[0],tab=p[1]||'q';
 const [{data:e},{data:qs},{data:at},{data:pf},{data:rp}]=await Promise.all([
  sb.from('p_exams').select('*').eq('id',id).maybeSingle(),
  sb.from('p_questions').select('*').eq('exam_id',id).order('pos').order('id'),
  sb.from('p_attempts').select('*').eq('exam_id',id).order('submitted_at',{ascending:false}),
  sb.from('p_profiles').select('id,username,full_name,grade'),
  sb.from('p_reports').select('*').eq('exam_id',id).order('created_at',{ascending:false})]);
 if(!e)return '<div class="card"><p>الاختبار غير موجود.</p><a class="btn" href="#/exams">رجوع</a></div>';
 document.title=e.title+' · المهندس في البرمجة';
 const pm={};(pf||[]).forEach(x=>pm[x.id]=x);
 const st=xst(e);
 const T=[['q','الأسئلة'],['a','المحاولات والنتائج'],['r','البلاغات'],['s','الإعدادات']];
 const unreviewed=(rp||[]).filter(x=>!x.reviewed).length;
 const tabs=T.map(([k,t])=>`<a class="etab ${tab==k?'on':''}" href="#/ex/${id}/${k}">${t}${k=='r'&&unreviewed?' <i>'+unreviewed+'</i>':''}</a>`).join('');
 let body='';
 if(tab=='q'){
  body=`<div class="card"><div class="exct"><h3 style="margin:0">الأسئلة (${(qs||[]).length})</h3><a class="btn sm" href="#/ex/${id}">✏️ إدارة وتعديل الأسئلة</a></div>
  ${(qs||[]).length?(qs||[]).map((q,i)=>`<div class="qrow"><span class="qn">${i+1}</span><div><b>${esc(q.body)}</b><div class="mut">${TY[q.type]||q.type} · ${fmt(q.points)} درجة</div></div></div>`).join(''):'<p class="mut">لا يوجد أسئلة بعد. اضغط «إدارة وتعديل الأسئلة» وأضف أول سؤال.</p>'}</div>`}
 if(tab=='a'){
  const rows=(at||[]).map(a=>{const pr=pm[a.student_id]||{};const sc=(+a.auto_score||0)+(+a.manual_score||0);const mx=+a.max_score||0;
   const pct=mx?Math.round(100*sc/mx):null;
   const mins=(a.started_at&&a.submitted_at)?Math.max(1,Math.round((new Date(a.submitted_at)-new Date(a.started_at))/60000)):null;
   return `<div class="attrow"><div class="attn"><b>${esc(pr.full_name||pr.username||'طالب')}</b><span class="mut">${GR[pr.grade]||''}</span></div>
   <div class="atts"><b class="${pct!=null&&pct>=50?'good':''}">${pct==null?'—':pct+'%'}</b><span class="mut">${fmt(sc)} / ${fmt(mx)}</span></div>
   <div class="attd"><span>${a.submitted_at?fdt(a.submitted_at):'—'}</span><span class="mut">${mins!=null?mins+' دقيقة':''}</span></div>
   <button class="btn ghost sm danger" onclick="exDelAttempt(${id},'${a.student_id}','${esc(pr.full_name||pr.username||'طالب')}')">حذف المحاولة</button></div>`}).join('');
  body=`<div class="card"><div class="exct"><h3 style="margin:0">المحاولات (${(at||[]).length})</h3>${(at||[]).length?`<button class="btn ghost sm danger" onclick="exDelAll(${id},'${esc(e.title)}')">حذف كل محاولات الامتحان</button>`:''}</div>${rows||'<p class="mut">لا توجد محاولات بعد.</p>'}</div>`}
 if(tab=='r'){
  const rows=(rp||[]).map(r=>{const pr=pm[r.student_id]||{};
   const what=r.kind=='copy'?'حاول ينسخ من الصفحة':'خرج من الصفحة';
   return `<div class="attrow ${r.reviewed?'done':''}"><div class="attn"><b>${esc(pr.full_name||pr.username||'طالب')}</b><span class="mut">${GR[pr.grade]||''}</span></div>
   <div class="attd"><span>${what}</span><span class="mut">${r.created_at?fdt(r.created_at):''}</span></div>
   <div class="atts"><span class="mut">${r.answered_after!=null?('أجاب '+r.answered_after+' سؤال بعدها'):'—'}</span></div>
   ${r.reviewed?'<span class="tag">تمت المراجعة</span>':`<button class="btn ghost sm" onclick="rpDone(${r.id})">تمت المراجعة</button>`}</div>`}).join('');
  body=`<div class="card"><h3 style="margin:0 0 6px">بلاغات الغش (${(rp||[]).length})</h3><p class="mut" style="margin:0 0 10px">تسجيل لما حدث فعلاً أثناء الاختبار، وليس حكماً على الطالب.</p>${rows||'<p class="mut">لا توجد بلاغات.</p>'}</div>`}
 if(tab=='s'){
  body=`<div class="card"><h3 style="margin:0 0 10px">الإعدادات</h3>
  <div class="sf"><label>مدة الاختبار (دقيقة)</label><input id="s_dur" type="number" min="0" value="${e.duration_min||0}"></div>
  <div class="sf"><label>عدد المحاولات المسموحة</label><input id="s_att" type="number" min="1" value="${e.attempts_allowed||1}"></div>
  <div class="sf"><label>درجة النجاح (%)</label><input id="s_pass" type="number" min="0" max="100" value="${e.pass_pct||50}"></div>
  <div class="sf"><label>إظهار النتائج</label><select id="s_show"><option value="now"${e.show_results!='after'?' selected':''}>فوراً بعد التسليم</option><option value="after"${e.show_results=='after'?' selected':''}>بعد مراجعة المدرّس</option></select></div>
  <div class="sf"><label>كود دخول الاختبار (اختياري)</label><input id="s_code" value="${esc(e.code||'')}" placeholder="اتركه فاضي لو مفيش كود"></div>
  <div class="sf"><label>يفتح من</label><input id="s_open" type="datetime-local" value="${toLocalInput(e.opens_at)}"></div>
  <div class="sf"><label>يقفل في</label><input id="s_close" type="datetime-local" value="${toLocalInput(e.closes_at)}"></div>
  <label class="sw"><input id="s_shuf" type="checkbox"${e.shuffle?' checked':''}> ترتيب عشوائي للأسئلة والاختيارات لكل طالب</label>
  <label class="sw"><input id="s_anti" type="checkbox"${e.anti_cheat!==false?' checked':''}> منع النسخ وتنبيه الطالب لو خرج من الصفحة</label>
  <button class="btn" onclick="exSave(${id})">حفظ الإعدادات</button></div>`}
 return `<div class="crumbs"><a href="#/exams">الاختبارات</a> ‹ <b>${esc(e.title)}</b></div>
 <div class="card exfile"><div class="exct"><h2 style="margin:0">${esc(e.title)}</h2><span class="tag ${st=='open'?'good':'bad'}">${st=='open'?'مفتوح':'مغلق'}</span></div>
  <div class="exmeta"><span>${GR[e.grade]||'كل الصفوف'}</span><span>كود: <b>${esc(e.code||'—')}</b></span><span>${e.duration_min?e.duration_min+' دقيقة':'بلا وقت'}</span></div>
  <div class="exshare"><code dir="ltr">${esc(location.origin+location.pathname+'#/exam/'+id)}</code><button class="btn ghost sm" onclick="exShare(${id})">نسخ الرابط</button></div></div>
 <div class="etabs">${tabs}</div>${body}`;
};

/* ==== STUDENT EXAM PAGE (anti-cheat) v1 ==== */
const XS={aid:null,eid:null,deadline:null,timer:null,ans:{},dirty:false,lastCopy:0,anti:true,leaves:0};
function xfmt(ms){if(ms<0)ms=0;const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
async function xsave(){if(!XS.aid)return;XS.dirty=false;try{await sb.rpc('p_save',{aid:XS.aid,ans:XS.ans})}catch(e){}}
function xchanged(){XS.dirty=true;clearTimeout(XS.sv);XS.sv=setTimeout(xsave,900);xnav()}
function xnav(){const els=document.querySelectorAll('#xq .xq');els.forEach((el,i)=>{const b=document.querySelector('#xnav .xn[data-i="'+i+'"]');if(!b)return;const q=el.dataset.id;const v=XS.ans[q];b.classList.toggle('done',v!=null&&String(v).trim()!=='')})}
function xgo(i){const el=document.querySelectorAll('#xq .xq')[i];if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}
async function xleave(){if(!XS.aid)return;const r=await sb.rpc('p_leave',{aid:XS.aid});if(r&&r.data&&r.data.leaves){XS.leaves=r.data.leaves;toast('تنبيه: تم تسجيل خروجك من الصفحة ('+XS.leaves+'). فضل في الصفحة لحد ما تسلّم.',5000)}}
async function xcopy(){if(!XS.aid)return;const n=Date.now();if(n-XS.lastCopy<3000)return;XS.lastCopy=n;toast('النسخ غير مسموح داخل الاختبار',3000);try{await sb.rpc('p_copy',{aid:XS.aid})}catch(e){}}
function xguard(on){
 if(window.__xguard)return;window.__xguard=true;
 const block=e=>{e.preventDefault();e.returnValue='';xcopy();return false};
 document.addEventListener('copy',block);document.addEventListener('cut',block);document.addEventListener('paste',block);
 document.addEventListener('contextmenu',e=>{if(document.getElementById('xq')){e.preventDefault();xcopy()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&XS.aid)xleave()});
 window.addEventListener('blur',()=>{if(XS.aid)xleave()});
 document.addEventListener('selectstart',e=>{if(document.getElementById('xq'))e.preventDefault()});
}
async function xsubmit(force){
 if(!XS.aid)return;
 if(!force&&!confirm('تأكيد تسليم الاختبار؟ لا يمكن التعديل بعده.'))return;
 clearInterval(XS.timer);
 const {error}=await sb.rpc('p_submit',{eid:XS.eid,ans:XS.ans});
 if(error){toast('تعذر التسليم: '+(error.error_description||error.message));return}
 XS.aid=null;toast('تم تسليم الاختبار');location.hash='#/me';route();
}
R['/exam']=async function(p){
 if(!me)return need();if(!me.admin&&!me.approved)return pend();
 const id=+p[0];
 const [{data:e},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('id,exam_id,pos,type,body,options,points').eq('exam_id',id).order('pos').order('id')]);
 if(!e)return '<div class="card"><p>الاختبار غير مش موجود.</p></div>';
 if(!okG(e))return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><p>هذا الاختبار لصف آخر (${GR[e.grade]}).</p><a class="btn" href="#/exams">رجوع</a></div>`;
 if(me.admin)return `<div class="card" style="margin:40px auto;max-width:560px;text-align:center"><p>حساب المدرّس لا يؤدي الاختبارات.</p><a class="btn" href="#/ex/${id}/q">ملف الاختبار</a></div>`;
 const st=xst(e);
 if(st!='open')return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p style="font-size:1.2rem">${st=='soon'?'⏳ لم يبدأ الاختبار بعد':'⛔ انتهى وقت الاختبار'}</p>${xbadge(e)}<br><a class="btn" href="#/exams">رجوع</a></div>`;
 let code=null;
 if(e.code){code=prompt('اكتب كود الاختبار');if(code==null)return '<div class="card"><p>محتاج كود الاختبار للدخول.</p></div>'}
 const {data:r,error}=await sb.rpc('p_start',{eid:id,code:code});
 if(error){const m=(error.message||'');
  if(m.includes('already'))return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p>سبق إنك أديت هذا الاختبار.</p><a class="btn" href="#/me">نتائجي</a></div>`;
  if(m.includes('code'))return '<div class="card"><p>الكود غير صحيح.</p><a class="btn" href="#/exams">رجوع</a></div>';
  return '<div class="card"><p>تعذر بدء الاختبار الآن. جرّب تاني.</p></div>'}
 XS.aid=r.attempt_id;XS.eid=id;XS.deadline=new Date(r.deadline).getTime();XS.ans={};XS.anti=e.anti_cheat!==false;
 const order=(r.qorder&&r.qorder.length)?r.qorder:(qs||[]).map(q=>q.id);
 const byId={};(qs||[]).forEach(q=>byId[q.id]=q);
 const list=order.map(qid=>byId[qid]).filter(Boolean);
 const one=e.one_question===true;
 const html=list.map((q,i)=>{
  const opt=(q.options||[]);const oo=(r.optorder&&r.optorder[q.id])||opt.map((_,j)=>j);
  const n='xq'+q.id;
  let inner='';
  if(q.type=='mcq')inner=oo.map(j=>`<label class="opt"><input type="radio" name="${n}" value="${j}" onchange="xchanged()">${esc(opt[j])}</label>`).join('');
  else if(q.type=='tf')inner=`<label class="opt"><input type="radio" name="${n}" value="true" onchange="xchanged()">صح</label><label class="opt"><input type="radio" name="${n}" value="false" onchange="xchanged()">خطأ</label>`;
  else if(q.type=='short'||q.type=='fill')inner=`<input name="${n}" placeholder="اكتب إجابتك" oninput="xset('${q.id}',this.value)">`;
  else if(q.type=='match')inner=`<input name="${n}" placeholder="اكتب الترتيب الصحيح" oninput="xset('${q.id}',this.value)">`;
  else inner=`<textarea name="${n}" rows="5" placeholder="اكتب إجابتك" oninput="xset('${q.id}',this.value)"></textarea>`;
  return `<div class="xq" data-id="${q.id}" data-t="${q.type}"><div class="xqh"><span class="qn">${i+1}</span><div><b>${esc(q.body)}</b><div class="mut">${TY[q.type]||q.type} · ${fmt(q.points)} درجة</div></div></div><div class="xopts">${inner}</div></div>`}).join('');
 setTimeout(()=>{
  xguard();
  clearInterval(XS.timer);
  const tick=()=>{const el=document.getElementById('xtm');if(!el){clearInterval(XS.timer);return}
   const left=XS.deadline-Date.now();el.textContent=xfmt(left);el.classList.toggle('warn',left<60000);
   if(left<=0){clearInterval(XS.timer);xsave().then(()=>xsubmit(true))}};
  tick();XS.timer=setInterval(tick,1000);
  document.querySelectorAll('#xq input[type=radio]').forEach(inp=>inp.addEventListener('change',()=>{
   const box=inp.closest('.xq');XS.ans[box.dataset.id]=inp.value;xchanged()}));
 },0);
 return `<div class="xbar"><div><b>${esc(e.title)}</b><span class="mut">${list.length} سؤال</span></div><div class="xtm" id="xtm">--:--</div></div>
 <div id="xnav" class="xnav">${list.map((q,i)=>`<button class="xn" data-i="${i}" onclick="xgo(${i})">${i+1}</button>`).join('')}</div>
 <div id="xq" class="${one?'one':''}">${html}</div>
 <div class="xfoot"><button class="btn" onclick="xsubmit()">إنهاء الامتحان</button><span id="xres" class="mut"></span></div>`;
};
function xset(qid,v){XS.ans[qid]=v;xchanged()}

/* ==== EXAM PAGE v2: start card, watermark, guards ==== */
const X2={aid:null,eid:null,dl:0,timer:null,ans:{},lastCopy:0,leaves:0,on:false};
function x2wm(){
 const nm=(me&&(me.name||''))||'طالب';
 const ph=(me&&me.phone)||'01068664775';
 const d=new Date().toLocaleDateString('ar-EG');
 const t=encodeURIComponent(nm+' · '+ph+' · '+d);
 const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><text x='10' y='100' transform='rotate(-22 10 100)' font-size='15' fill='%23ffffff' fill-opacity='0.13' font-family='sans-serif'>${t}</text></svg>`;
 return `<div id="xwm" style="position:fixed;inset:0;z-index:4;pointer-events:none;background-image:url(\"data:image/svg+xml;utf8,${svg}\");background-repeat:repeat"></div>`;
}
function x2hide(on){const q=document.getElementById('xq');if(q)q.style.visibility=on?'hidden':'visible';const n=document.getElementById('xnav');if(n)n.style.visibility=on?'hidden':'visible'}
async function x2save(){if(!X2.aid)return;try{await sb.rpc('p_save',{aid:X2.aid,ans:X2.ans})}catch(e){}}
async function x2leave(){if(!X2.aid)return;x2hide(true);try{const r=await sb.rpc('p_leave',{aid:X2.aid});if(r&&r.data&&r.data.leaves){X2.leaves=r.data.leaves;toast('تنبيه: تم تسجيل خروجك من الصفحة ('+X2.leaves+')',5000)}}catch(e){}}
async function x2copy(why){if(!X2.aid)return;const n=Date.now();if(n-X2.lastCopy<2500)return;X2.lastCopy=n;toast('النسخ غير مسموح داخل الاختبار',3000);try{await sb.rpc('p_copy',{aid:X2.aid})}catch(e){}}
function x2guard(){
 if(window.__x2g)return;window.__x2g=true;
 const blk=e=>{if(!X2.aid)return;e.preventDefault();e.returnValue='';x2copy();return false};
 ['copy','cut','paste','dragstart','selectstart'].forEach(ev=>document.addEventListener(ev,blk));
 document.addEventListener('contextmenu',e=>{if(X2.aid){e.preventDefault();x2copy()}});
 document.addEventListener('keydown',e=>{if(!X2.aid)return;if(e.key=='PrintScreen'||e.code=='PrintScreen'){x2copy('print')}});
 document.addEventListener('visibilitychange',()=>{if(!X2.aid)return;if(document.hidden)x2leave();else x2hide(false)});
 window.addEventListener('blur',()=>{if(X2.aid)x2leave()});
 window.addEventListener('focus',()=>x2hide(false));
}
function x2nav(){document.querySelectorAll('#xq .xq').forEach((el,i)=>{const b=document.querySelector('#xnav .xn[data-i="'+i+'"]');if(!b)return;const v=X2.ans[el.dataset.id];b.classList.toggle('done',v!=null&&String(v).trim()!=='')})}
function x2go(i){const el=document.querySelectorAll('#xq .xq')[i];if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}
function x2set(id,v){X2.ans[id]=v;x2nav();clearTimeout(X2.sv);X2.sv=setTimeout(x2save,900)}
function x2fmt(ms){if(ms<0)ms=0;const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
async function x2submit(force){
 if(!X2.aid)return;
 if(!force&&!confirm('تأكيد تسليم الاختبار؟ لا يمكن التعديل بعده.'))return;
 clearInterval(X2.timer);
 const {error}=await sb.rpc('p_submit',{eid:X2.eid,ans:X2.ans});
 if(error){toast('تعذر التسليم: '+(error.error_description||error.message));return}
 X2.aid=null;toast('تم تسليم الاختبار');location.hash='#/me';
}
function x2render(e,qs,r,one){
 X2.aid=r.attempt_id;X2.eid=e.id;X2.dl=new Date(r.deadline).getTime();X2.ans=r.resume?{}:{};X2.on=true;
 const order=(r.qorder&&r.qorder.length)?r.qorder:(qs||[]).map(q=>q.id);
 const by={};(qs||[]).forEach(q=>by[q.id]=q);
 const list=order.map(i=>by[i]).filter(Boolean);
 const html=list.map((q,i)=>{
  const opt=(q.options||[]),oo=(r.optorder&&r.optorder[q.id])||opt.map((_,j)=>j),n='xq'+q.id;
  let inner='';
  if(q.type=='mcq')inner=oo.map(j=>`<label class="opt"><input type="radio" name="${n}" value="${j}" onchange="x2pick('${q.id}',this.value)">${esc(opt[j])}</label>`).join('');
  else if(q.type=='tf')inner=`<label class="opt"><input type="radio" name="${n}" value="true" onchange="x2pick('${q.id}',this.value)">صح</label><label class="opt"><input type="radio" name="${n}" value="false" onchange="x2pick('${q.id}',this.value)">خطأ</label>`;
  else if(q.type=='short'||q.type=='fill'||q.type=='match')inner=`<input placeholder="اكتب إجابتك" oninput="x2set('${q.id}',this.value)">`;
  else inner=`<textarea rows="5" placeholder="اكتب إجابتك" oninput="x2set('${q.id}',this.value)"></textarea>`;
  return `<div class="xq" data-id="${q.id}"><div class="xqh"><span class="qn">${i+1}</span><div><b>${esc(q.body)}</b><div class="mut">${TY[q.type]||q.type} · ${fmt(q.points)} درجة</div></div></div><div class="xopts">${inner}</div></div>`}).join('');
 document.getElementById('app').innerHTML=`<div class="xbar"><div><b>${esc(e.title)}</b> <span class="mut">${list.length} سؤال</span></div><div class="xtm" id="xtm">--:--</div></div>
 <div id="xnav" class="xnav">${list.map((q,i)=>`<button class="xn" data-i="${i}" onclick="x2go(${i})">${i+1}</button>`).join('')}</div>
 <div id="xq" class="${one?'one':''}">${html}</div>
 <div class="xfoot"><button class="btn" onclick="x2submit()">إنهاء الامتحان</button></div>`+x2wm();
 x2guard();
 clearInterval(X2.timer);
 const tick=()=>{const el=document.getElementById('xtm');if(!el){clearInterval(X2.timer);return}
  const left=X2.dl-Date.now();el.textContent=x2fmt(left);el.classList.toggle('warn',left<60000);
  if(left<=0){clearInterval(X2.timer);x2save().then(()=>x2submit(true))}};
 tick();X2.timer=setInterval(tick,1000);
}
function x2pick(id,v){x2set(id,v)}
async function x2begin(id){
 const code0=(window.__xcode||null);
 const {data:r,error}=await sb.rpc('p_start',{eid:id,code:code0});
 if(error){const m=error.message||'';toast(m.includes('grade')?'الاختبار ده مش لصفك':m.includes('code')?'الكود غير صحيح':(m.includes('already')?'سبق إنك أديت الاختبار':'تعذر بدء الاختبار، جرّب تاني'));return}
 const [{data:e},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('id,exam_id,pos,type,body,options,points').eq('exam_id',id).order('pos').order('id')]);
 x2render(e,qs||[],r,e.one_question===true);
}
R['/exam']=async function(p){
 if(!me)return need();if(!me.admin&&!me.approved)return pend();
 const id=+p[0];
 const [{data:e},{data:qs},{data:at}]=await Promise.all([
  sb.from('p_exams').select('*').eq('id',id).maybeSingle(),
  sb.rpc('p_exam_count',{eid:id}),
  sb.from('p_attempts').select('id,submitted_at,deadline_at').eq('exam_id',id).eq('student_id',me.id)]);
 if(!e)return '<div class="card wcard"><div class="ic">🔒</div><h3>الاختبار مش متاح لصفك</h3><p class="mut">الاختبار ده مش موجود أو مش متاح لصفك الدراسي.</p><a class="btn" href="#/exams">رجوع لاختباراتي</a></div>';
 if(!okG(e))return `<div class="card"><p>هذا الاختبار لصف آخر.</p><a class="btn" href="#/exams">رجوع</a></div>`;
 if(me.admin)return `<div class="card" style="max-width:560px;margin:40px auto;text-align:center"><p>حساب المدرّس لا يؤدي الاختبارات.</p><a class="btn" href="#/ex/${id}/q">ملف الاختبار</a></div>`;
 const open=(at||[]).find(a=>!a.submitted_at),done=(at||[]).filter(a=>a.submitted_at).length;
 const st=xst(e);
 if(st!='open')return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p>${st=='soon'?'⏳ لم يبدأ بعد':'⛔ انتهى وقت الاختبار'}</p>${xbadge(e)}<br><a class="btn" href="#/exams">رجوع</a></div>`;
 if(!open&&done>=1&&(e.attempts_allowed||1)<=done)return `<div class="box card" style="max-width:560px;margin:50px auto;text-align:center"><h2>${esc(e.title)}</h2><p>سبق إنك أديت هذا الاختبار.</p><a class="btn" href="#/me">نتائجي</a></div>`;
 const n=(typeof qs==='number'?qs:0);
 const rows=[['عدد الأسئلة',n+' سؤال'],['مدة الاختبار',(e.duration_min||0)?e.duration_min+' دقيقة':'بلا وقت محدد'],
  ['المحاولات المسموحة',(e.attempts_allowed||1)],['ترتيب الأسئلة','عشوائي لكل طالب'],['إظهار النتيجة',e.show_results=='after'?'بعد مراجعة المدرّس':'فوراً بعد التسليم']];
 window.__xcode=null;
 return `<div class="card startc"><h2 style="margin:0 0 4px">${esc(e.title)}</h2>
 <p class="mut" style="margin:0 0 12px">المدرّس: المهندس محمد مصيلحي</p>
 <div class="strows">${rows.map(r=>`<div><span class="mut">${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>
 <div class="rules"><b>التعليمات</b><ul><li>النسخ ممنوع داخل الاختبار.</li><li>الخروج من الصفحة بيتسجل ويتبعت للمدرّس.</li><li>الوقت بيمشي أول ما تدوس «ابدأ الامتحان».</li><li>التسليم بعد انتهاء الوقت بيحصل تلقائياً.</li></ul></div>
 <label class="sw"><input id="xok" type="checkbox" onchange="document.getElementById('xgo2').disabled=!this.checked"> أوافق على التعليمات</label>
 ${e.code?`<div class="sf"><label>كود الاختبار</label><input id="xcd" placeholder="اكتب الكود اللي خده من المدرّس" oninput="window.__xcode=this.value"></div>`:''}
 <button class="btn" id="xgo2" disabled onclick="x2begin(${id})">${open?'أكمل الامتحان':'ابدأ الامتحان'}</button>
 ${open?'<p class="mut" style="margin-top:8px">عندك محاولة شغالة بالفعل — «أكمل الامتحان» هترجعك لنفس المحاولة.</p>':''}</div>`;
};

/* ==== EXAM PAGE v3: no watermark, fullscreen + overlay ==== */
function x2wm(){return ''}
function x2ov(){
 let o=document.getElementById('xov');
 if(!o){o=document.createElement('div');o.id='xov';o.innerHTML='<div class="ovc"><div class="ic">🔒</div><h3>الامتحان متوقف مؤقتاً</h3><p>رجعت للصفحة؟ كمّل من مكانك.</p><button class="btn" onclick="x2back()">رجوع للامتحان</button></div>';document.body.appendChild(o)}
 return o;
}
function x2hide(on){const o=x2ov();o.classList.toggle('on',!!on)}
function x2back(){x2hide(false);const q=document.getElementById('xq');if(q&&q.requestFullscreen){q.requestFullscreen().catch(()=>{})}}
function x2fs(){
 const el=document.getElementById('xq');
 if(el&&el.requestFullscreen){el.requestFullscreen().catch(()=>{})}
 if(!window.__xfs){window.__xfs=true;
  document.addEventListener('fullscreenchange',()=>{
   if(!X2.aid)return;
   if(!document.fullscreenElement){x2leave();toast('تم تسجيل خروجك من وضع الامتحان',4000)}
  })}
}
async function x2begin(id){
 const {data:r,error}=await sb.rpc('p_start',{eid:id,code:(window.__xcode||null)});
 if(error){const m=error.message||'';toast(m.includes('code')?'الكود غير صحيح':(m.includes('already')?'سبق إنك أديت الاختبار':'تعذر بدء الاختبار، جرّب تاني'));return}
 const [{data:e},{data:qs}]=await Promise.all([sb.from('p_exams').select('*').eq('id',id).maybeSingle(),sb.from('p_questions').select('id,exam_id,pos,type,body,options,points').eq('exam_id',id).order('pos').order('id')]);
 x2render(e,qs||[],r,e.one_question===true);
 x2fs();
}

/* ==== STUDENT EXAM LIST (compact cards) ==== */
async function xStudentExams(){
 const [{data:ex0},{data:at},{data:qs}]=await Promise.all([
  sb.from('p_exams').select('id,title,grade,duration_min,opens_at,closes_at,attempts_allowed').order('id',{ascending:false}),
  sb.from('p_attempts').select('exam_id,submitted_at').eq('student_id',me.id),
  sb.from('p_questions').select('exam_id')]);
 const ex=(ex0||[]).filter(okG);
 const cards=ex.map(e=>{
  const mine=(at||[]).filter(a=>a.exam_id==e.id);
  const done=mine.filter(a=>a.submitted_at).length;
  const open=mine.find(a=>!a.submitted_at);
  const allowed=e.attempts_allowed||1;
  const left=Math.max(0,allowed-done);
  const st=xst(e);
  const cta=open?['أكمل الامتحان','#/exam/'+e.id]:left>0?['ابدأ الامتحان','#/exam/'+e.id]:['شوف نتيجتك','#/me'];
  const n=(qs||[]).filter(q=>q.exam_id==e.id).length;
  return `<div class="card excard xcard">
   <div class="exct"><b>${esc(e.title)}</b><span class="tag ${st=='open'?'good':'bad'}">${st=='open'?'مفتوح':'مغلق'}</span></div>
   <div class="exmeta"><span>${n} سؤال</span><span>${e.duration_min||0} دقيقة</span><span>محاولات: ${left} من ${allowed}</span></div>
   <div class="exfoot"><span class="mut">${st=='open'?'متاح الآن':'غير متاح حالياً'}</span><a class="btn sm" href="${cta[1]}">${cta[0]}</a></div></div>`}).join('');
 return `<div class="exhead"><div><h2 class="sec" style="margin:0">اختبارات ${GR[me.grade]||''}</h2><p class="sub" style="margin:4px 0 0">الاختبارات المتاحة لصفك فقط.</p></div><a class="btn ghost sm" href="#/files">ملفات الصف</a></div>
 <div class="grid excards">${cards||'<div class="card"><p class="mut">لا توجد اختبارات لصفك الآن. هتظهر هنا أول ما المدرّس يفتحها.</p></div>'}</div>`;
}
const EX_ADMIN=R['/exams'];
R['/exams']=async function(p){
 if(!me)return need();
 if(!me.admin&&!me.approved)return pend();
 if(!me.admin&&!me.grade)return `<h2 class="sec" style="margin-top:30px">اختر صفك الدراسي</h2><p class="sub">ستظهر لك اختبارات وملفات صفك فقط.</p><div class="grid gpick">${['g1','bac'].map(k=>`<button class="card gcard" onclick="setGrade('${k}')"><div class="ic">${k=='g1'?'📘':'🎓'}</div><h3>${GR[k]}</h3><p style="color:var(--mut)">ابدأ الآن</p></button>`).join('')}</div>`;
 if(!me.admin)return xStudentExams();
 return EX_ADMIN(p);
};
const __m1=window.menu;
window.menu=function(){__m1();var l=document.getElementById('mlogin');if(l&&!me){var h=location.hash||'';l.classList.toggle('hide',h.indexOf('#/exams')===0||h.indexOf('#/login')===0)}};

/* ==== CONFIRM MODAL ==== */
function xmodal(title,msg,okText,onOk,needText){
 const id='xmdl';
 let d=document.getElementById(id);
 if(!d){d=document.createElement('div');d.id=id;document.body.appendChild(d)}
 d.innerHTML=`<div class="mdlc"><h3>${esc(title)}</h3><p class="mut">${esc(msg)}</p>${needText?`<input id="xmdl_in" placeholder="${esc(needText)}">`:''}<div class="mdlb"><button class="btn" id="xmdl_ok">${esc(okText||'تأكيد')}</button><button class="btn ghost" id="xmdl_no">إلغاء</button></div></div>`;
 d.classList.add('on');
 document.getElementById('xmdl_no').onclick=()=>{d.classList.remove('on')};
 document.getElementById('xmdl_ok').onclick=async()=>{
  if(needText){const v=(document.getElementById('xmdl_in')||{}).value||'';if(v.trim()!==needText.trim()){toast('الاسم غير مطابق، لم يُحذف شيء');return}}
  d.classList.remove('on');await onOk();
 };
}
async function exDelAttempt(eid,sid,name){
 xmodal('حذف المحاولة','حذف محاولة '+name+'؟ هتتمسح درجته وإجاباته، وهيرجع يقدر يمتحن تاني.','تأكيد الحذف',async()=>{
  const {error}=await sb.rpc('p_reset_attempt',{eid:eid,sid:sid});
  if(error){toast('تعذر الحذف: '+error.message);return}
  try{await sb.from('p_del_log').insert({exam_id:eid,student_id:sid,who:me.id,kind:'attempt',student_name:name})}catch(e){}
  toast('اتمسحت محاولة '+name+' — الطالب يقدر يمتحن تاني الآن');route();
 });
}
async function exDelAll(eid,title){
 xmodal('حذف كل المحاولات','هتتمسح كل محاولات «'+title+'» ودرجاتها. اكتب اسم الاختبار للتأكيد.','تأكيد الحذف',async()=>{
  const {data,error}=await sb.rpc('p_reset_exam_attempts',{eid:eid});
  if(error){toast('تعذر الحذف: '+error.message);return}
  try{await sb.from('p_del_log').insert({exam_id:eid,who:me.id,kind:'all',student_name:null})}catch(e){}
  toast('اتمسحت كل المحاولات ('+((data&&data.deleted)||0)+')');route();
 },title);
}
