/* grades.js — الصفوف الدراسية لمنصة الرياضيات.
   المصدر الرسمي: جدول p_grades في قاعدة البيانات. القائمة الافتراضية تحت احتياط فقط
   لو النت قطع. إضافة صف جديد = صف جديد في p_grades، من غير أي تعديل في الكود. */
window.__GR = { prep:'إعدادي', g1:'الصف الأول الثانوي', bac:'الصف الثاني بكالوريا', g3:'الصف الثالث الثانوي', all:'كل الصفوف' };
window.__GICON = { prep:'🧮', g1:'📘', bac:'🎓', g3:'📐', all:'🗂' };
window.gradeKeys = function(){
  var g = window.__GR || {};
  return Object.keys(g).filter(function(k){ return k !== 'all'; });
};
window.addEventListener('load', function(){
  try{
    if (typeof sb === 'undefined' || !sb) return;
    sb.from('p_grades').select('id,name_ar,icon,ord').order('ord').then(function(res){
      var rows = (res && res.data) || [];
      if (!rows.length) return;
      var g = { all:'كل الصفوف' }, ic = {};
      rows.forEach(function(r){ g[r.id] = r.name_ar; ic[r.id] = r.icon || '📘'; });
      window.__GR = g; window.__GICON = ic;
      if (typeof route === 'function'){
        var h = location.hash || '';
        if (h === '' || h === '#/' || h === '#/exams') route();
      }
    }).catch(function(){});
  }catch(e){}
});
