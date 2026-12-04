/* exam edit + safe delete (admin only; limits enforced in the database) */
(function(){
  if(window.__exe)return;window.__exe=1;
  var st=document.createElement('style');
  st.textContent='.exe-card{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:16px;margin:14px 0;color:#0d1020;box-shadow:0 6px 18px rgba(30,30,80,.06)}.exe-card h3{margin:0 0 8px;color:#0d1020}.exe-card label{display:block;font-weight:700;margin:10px 0 4px}'
  +'.exe-card input,.exe-card textarea,.exe-ov input,.exe-ov textarea{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cfd3e6;border-radius:12px;font-family:inherit;font-size:1rem;background:#fff;color:#0d1020}.exe-card textarea,.exe-ov textarea{min-height:90px;line-height:1.7}'
  +'.exe-b{display:block;width:100%;border:0;border-radius:12px;padding:13px;font-weight:700;font-size:1rem;cursor:pointer;margin-top:12px;background:linear-gradient(135deg,#2aa3ef,#1d6fd6);color:#fff}.exe-b.d{background:#e03131}.exe-b.g{background:#eef0fb;color:#2b2f55}'
  +'.exe-card.dz{border-color:#f0b4b4;background:#fff7f7}.exe-edit{border:0;border-radius:10px;padding:8px 12px;background:#e8f1ff;color:#1d4f9c;font-weight:700;cursor:pointer;margin:4px}'
  +'.exe-ov{position:fixed;inset:0;background:rgba(8,10,25,.6);z-index:9999;display:flex;align-items:flex-end;justify-content:center}.exe-box{background:#fff;color:#0d1020;border-radius:20px 20px 0 0;padding:16px;width:100%;max-width:560px;max-height:88vh;overflow:auto;box-sizing:border-box}'
  +'.exe-box h3{margin:0 0 8px}.exe-warn{background:#fff4e0;color:#8a5200;border-radius:12px;padding:10px 12px;font-weight:700;line-height:1.7;margin:8px 0}.exe-box label{display:block;font-weight:700;margin:10px 0 4px}.exe-box input:disabled,.exe-box textarea:disabled{background:#f1f2f7;color:#777}';
  document.head.appendChild(st);
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  var LOCKMSG='فيه طلاب حلّوا الامتحان ده، فنوع السؤال والاختيارات والإجابة الصح والدرجة مقفولة عشان درجاتهم ما تتغيرش. نص السؤال والشرح بس هم اللي يتعدلوا. لو لازم تغيّر الباقي احذف المحاولات الأول من «حذف المحاولة».';
  function closeOv(){var o=document.querySelector('.exe-ov');if(o)o.remove();}
  function overlay(html){closeOv();var o=document.createElement('div');o.className='exe-ov';o.innerHTML='<div class="exe-box">'+html+'</div>';o.addEventListener('click',function(e){if(e.target===o)closeOv();});document.body.appendChild(o);return o;}
  function isLock(e){return e&&/LOCKED_ATTEMPTS/.test(String(e.message||e));}

  var _ex=R['/ex'];
  R['/ex']=async function(p){
    var h=await _ex(p);
    try{
      if(typeof h!=='string'||!me||!me.admin)return h;
      var id=p&&p[0],tab=p&&p[1];
      if(tab==='s'){
        var ex=await sb.from('p_exams').select('id,title,description,grade').eq('id',id).single();
        var e=ex.data;if(e){
          h+='<div class="exe-card"><h3>✏️ بيانات الامتحان</h3><label>اسم الامتحان</label><input id="exeT" value="'+esc(e.title)+'"><label>الصف</label><input id="exeG" value="'+esc(e.grade)+'"><label>الوصف</label><textarea id="exeD">'+esc(e.description)+'</textarea><button class="exe-b" onclick="exeSave('+Number(id)+')">💾 حفظ البيانات</button></div>'
           +'<div class="exe-card dz"><h3>🗑️ حذف الامتحان</h3><p style="margin:0 0 6px;line-height:1.8;color:#5b6178">الحذف نهائي، وبيمسح معاه الأسئلة وكل محاولات الطلاب وتقارير الغش الخاصة بالامتحان.</p><button class="exe-b d" onclick="exeDel('+Number(id)+')">حذف الامتحان</button></div>';
        }
      }else if(!tab||tab==='q'){var n=0;(function w(){if(document.querySelector('.qrow')){decorate(id);}else if(n++<60)setTimeout(w,100);})();}
    }catch(er){}
    return h;
  };
  async function decorate(eid){
    var r=await sb.from('p_questions').select('id,body').eq('exam_id',eid);var qs=r.data||[];
    document.querySelectorAll('.qrow').forEach(function(row){
      if(row.querySelector('.exe-act'))return;
      var bt=row.querySelector('b');if(!bt)return;var t=bt.textContent.trim();
      var q=qs.filter(function(x){return String(x.body).trim()===t;})[0];if(!q)return;
      var d=document.createElement('div');d.className='exe-act';d.style.cssText='display:flex;gap:6px;margin-top:6px';
      var e=document.createElement('button');e.className='exe-edit';e.textContent='✏️ تعديل';e.onclick=function(ev){ev.preventDefault();exeEditQ(q.id,eid);};
      var x=document.createElement('button');x.className='exe-edit';x.style.background='#fde8e8';x.style.color='#9b1c1c';x.textContent='🗑️ حذف';x.onclick=function(ev){ev.preventDefault();delQ(q.id,eid);};
      d.appendChild(e);d.appendChild(x);(bt.parentElement||row).appendChild(d);
    });
  }
  window.exeSave=async function(id){
    var t=document.getElementById('exeT').value.trim();if(!t){toast('اكتب اسم الامتحان');return;}
    var r=await sb.from('p_exams').update({title:t,grade:document.getElementById('exeG').value.trim(),description:document.getElementById('exeD').value}).eq('id',id);
    if(r.error){toast('تعذر الحفظ');return;}toast('تم حفظ بيانات الامتحان ✅');
  };
  window.exeDel=async function(id){
    var s=await sb.rpc('p_exam_stats',{eid:id});if(s.error||!s.data){toast('تعذر قراءة بيانات الامتحان');return;}
    var ex=await sb.from('p_exams').select('title').eq('id',id).single();var title=(ex.data&&ex.data.title)||'';
    var d=s.data;
    var msg='هتتمسح نهائيًا: '+ar(d.questions)+' سؤال، '+ar(d.attempts)+' محاولة طلاب، '+ar(d.reports)+' تقرير غش.\nلتأكيد الحذف اكتب اسم الامتحان بالظبط:\n«'+title+'»';
    xmodal('حذف الامتحان',msg,'حذف نهائي',async function(){
      var r=await sb.rpc('p_exam_delete',{eid:id});
      if(r.error){toast('تعذر الحذف');return;}
      toast('تم حذف الامتحان وكل بياناته');location.hash='#/exams';
    },title);
  };
  window.delQ=async function(q,id){
    if(!confirm('حذف السؤال؟'))return;
    var r=await sb.from('p_questions').delete().eq('id',q);
    if(r.error){if(isLock(r.error))alert(LOCKMSG);else toast('تعذر حذف السؤال');return;}
    route();
  };
  window.exeEditQ=async function(q,eid){
    var r=await sb.from('p_questions').select('id,exam_id,type,body,options,points,p_keys(answer,explanation)').eq('id',q).single();
    var d=r.data;if(!d){toast('تعذر فتح السؤال');return;}
    var k=Array.isArray(d.p_keys)?d.p_keys[0]:d.p_keys;k=k||{};
    var s=await sb.rpc('p_exam_stats',{eid:d.exam_id});var locked=!!(s.data&&s.data.attempts>0);
    var opts=Array.isArray(d.options)&&d.options.every(function(o){return typeof o==='string';})?d.options:null;
    var dis=locked?' disabled':'';
    var h='<h3>✏️ تعديل السؤال</h3>'+(locked?'<div class="exe-warn">'+LOCKMSG+'</div>':'')
      +'<label>نص السؤال</label><textarea id="exeQB">'+esc(d.body)+'</textarea>'
      +(opts?'<label>الاختيارات (كل اختيار في سطر)</label><textarea id="exeQO"'+dis+'>'+esc(opts.join('\n'))+'</textarea>':'')
      +'<label>الإجابة الصح</label><input id="exeQA"'+dis+' value="'+esc(k.answer)+'">'
      +'<label>الدرجة</label><input id="exeQP" type="number" step="0.5"'+dis+' value="'+esc(d.points)+'">'
      +'<button class="exe-b" id="exeQS">💾 حفظ التعديل</button><button class="exe-b g" onclick="document.querySelector(\'.exe-ov\').remove()">إلغاء</button>';
    overlay(h);
    document.getElementById('exeQS').onclick=async function(){
      var body=document.getElementById('exeQB').value.trim();if(!body){toast('اكتب نص السؤال');return;}
      var up={body:body};
      if(!locked){
        var oe=document.getElementById('exeQO');if(oe){var arr=oe.value.split('\n').map(function(x){return x.trim();}).filter(Boolean);if(arr.length<2){toast('لازم اختيارين على الأقل');return;}up.options=arr;}
        var pts=parseFloat(document.getElementById('exeQP').value);if(isNaN(pts)||pts<0){toast('الدرجة غلط');return;}up.points=pts;
      }
      var u=await sb.from('p_questions').update(up).eq('id',q);
      if(u.error){if(isLock(u.error))alert(LOCKMSG);else toast('تعذر الحفظ');return;}
      if(!locked){
        var ans=document.getElementById('exeQA').value.trim();
        if(ans!==String(k.answer==null?'':k.answer)){var u2=await sb.from('p_keys').update({answer:ans}).eq('question_id',q);if(u2.error){if(isLock(u2.error))alert(LOCKMSG);else toast('تعذر حفظ الإجابة');return;}}
      }
      closeOv();toast('تم حفظ السؤال ✅');route();
    };
  };
})();
