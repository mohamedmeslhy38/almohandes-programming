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
