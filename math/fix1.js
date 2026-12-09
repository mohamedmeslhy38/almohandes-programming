(function(){
  try{
    if(typeof R==='undefined')return;
    R['/bank']=async function(){
      setTimeout(function(){location.replace('#/admin/qb')},0);
      return '<div class="card"><p class="mut">بنفتحلك مراجعة بنك الأسئلة...</p></div>';
    };
    var EXO=R['/exams'];
    if(typeof EXO==='function'){
      R['/exams']=async function(){
        var h=await EXO.apply(this,arguments);
        try{
          return String(h).replace('لا يوجد اختبار بعد. اضغط «اختبار جديد» للبدء.','مفيش اختبار على الموقع نفسه لسه. امتحان النهاردة وامتحان الأسبوع بيتفتحوا من البوت، وتتابعهم من لوحة التحكم.');
        }catch(e){return h}
      };
    }
  }catch(e){}
})();
(function(){
  try{
    if(typeof R==='undefined')return;
    R['/ctl']=async function(){
      setTimeout(function(){location.replace('#/admin')},0);
      return '<div class="card"><p class="mut">بنفتحلك لوحة التحكم...</p></div>';
    };
    var st=document.createElement('style');
    st.textContent='.adm label{display:block;line-height:1.5;margin-bottom:6px;font-size:.85rem}';
    document.head.appendChild(st);
  }catch(e){}
})();
