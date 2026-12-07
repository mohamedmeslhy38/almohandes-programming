/* امتحان الأسبوع يظهر جوه قائمة الاختبارات نفسها: عنصر واضح باسمه وحالته والصف المستهدف وعدد الأسئلة والدرجة،
   ومنه زر «تعديل الامتحان» يفتح شاشة التعديل. الأرقام كلها من قاعدة البيانات لحظيًا. */
(function(){
  if(window.__ex2)return;window.__ex2=1;
  var O=R['/exams'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function day(d){if(!d)return '';var x=new Date(d);var w=['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][x.getDay()];return w+' '+x.toLocaleDateString('ar-EG',{day:'numeric',month:'long'})}
  function st(s){return s==='open'?['مفتوح الآن','on']:(s==='closed'?['مقفل','off']:['لم يفتح بعد','wait'])}
  function tg(t){return t==='g1'?'الصف الأول الثانوي':(t==='bac'?'الصف الثاني بكالوريا':'كل الصفوف')}
  R['/exams']=async function(p){
    var h=await O(p);
    try{
      if(!me||!me.admin)return h;
      var r=await sb.rpc('p_adm_wk_list');
      var d=(r&&r.data)||{},rows=d.rows||[];
      if(!d.ok)return h;
      var cards=rows.map(function(w){
        var s=st(w.state);
        return '<div class="card"><h3>امتحان الأسبوع · '+esc(day(w.opens||w.closes))+' <span class="pill '+s[1]+'">'+s[0]+'</span></h3>'
          +'<p class="sub" style="margin:0 0 6px">'+esc(w.title||('امتحان الأسبوع رقم '+w.num))+'</p>'
          +'<div class="line">الصف المستهدف: <b>'+esc(tg(w.target))+'</b></div>'
          +'<div class="line">الأسئلة: <b>'+w.nq+'</b> · الدرجة من <b>'+w.max+'</b> · سلّموا: <b>'+w.submitted+'</b></div>'
          +'<div class="line">اختيار: <b>'+(w.nq_mcq||0)+'</b> سؤال ('+(w.max_mcq||0)+' درجة) · مقالي: <b>'+(w.nq_essay||0)+'</b> سؤال ('+(w.max_essay||0)+' درجة)</div>'
          +'<div class="row"><a class="btn" href="#/admin/wk/'+w.id+'">تعديل الامتحان</a>'
          +'<a class="btn ghost" href="#/admin">حالة الامتحانات</a></div></div>';
      }).join('');
      return h+'<div class="adm"><h2 class="sec" style="margin-top:26px">امتحان الأسبوع</h2>'
        +'<p class="sub">بيتغيّر لوحده كل أسبوع. من هنا تعدّل اسمه ووقت فتحه وقفله وأسئلته ودرجاته.</p>'
        +(cards||'<div class="card"><div class="line">مفيش امتحان أسبوعي متسجل لحد الآن.</div></div>')+'</div>';
    }catch(e){return h}
  };
})();
