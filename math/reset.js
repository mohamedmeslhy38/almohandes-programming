/* per-student exam reset (teacher): button label, confirm dialog, server-side log */
(function(){
  try{
    var _ex=R['/ex'];
    R['/ex']=async function(p){
      var h=await _ex(p);
      try{
        if(!h||typeof h!=='string')return h;
        h=h.replace(/<button[^>]*onclick="exDelAll\([^"]*\)">[^<]*<\/button>/g,'');
        h=h.replace(/onclick="exDelAttempt\(([^"]*)\)">حذف المحاولة/g,'onclick="exResetStudent($1)">↻ إعادة الامتحان');
      }catch(e){}
      return h;
    };
  }catch(e){}
  window.exResetStudent=async function(eid,sid,name){
    if(!confirm('إعادة الامتحان للطالب «'+name+'»؟\nهتتمسح إجاباته ودرجته نهائياً، ويقدر يدخل الامتحان من جديد (محاولة واحدة).'))return;
    var r=await sb.rpc('p_reset_student',{eid:eid,sid:sid});
    if(r.error){toast('تعذر إعادة الامتحان');return;}
    toast('تمت إعادة الامتحان للطالب '+name+'، يقدر يبدأ من جديد الآن');
    route();
  };
})();
