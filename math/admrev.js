/* admrev — كارت في لوحة التحكم (الصفحة الرئيسية بس): الامتحانات اللي محتاجة عين المهندس (تصحيح مقالي أولي أو لسه بيتصحح).
   الأرقام كلها من p_adm_need_review على السيرفر، ومفيش أي تعديل على درجات. */
(function(){
  if(window.__admrev)return;window.__admrev=1;
  var O=R['/admin'];
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function when(iso){try{return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(e){return String(iso||'')}}
  async function fixCfg(){
    try{
      var e=document.getElementById('adm_dmcq');
      if(!e||e.value!=='')return;
      var r=await sb.rpc('p_adm_dx_state'),c=(r&&r.data&&r.data.cfg)||null;
      if(!c)return;
      [['adm_dmcq',c.dmcq],['adm_dess',c.dess],['adm_mmp',c.mmp],['adm_mep',c.mep],['adm_hour',c.hour],
       ['adm_wmcq',c.wmcq],['adm_wess',c.wess],['adm_wmmp',c.wmmp],['adm_wmep',c.wmep]].forEach(function(p){
        var el=document.getElementById(p[0]); if(el&&p[1]!=null&&el.value==='')el.value=p[1];
      });
    }catch(e){}
  }

  R['/admin']=async function(p){
    var h=await O(p);
    try{
      if(p&&p[0])return h;
      var me0=(typeof me!=='undefined')?me:null;
      if(!me0||!me0.admin)return h;
      var r=await sb.rpc('p_adm_need_review');
      var rows=(r&&r.data)||[];
      if(!rows.length)return h;
      var cards=rows.map(function(x){
        var prov=x.provisional||0, pend=x.pending||0;
        return '<div class="xcard"><b>'+esc(x.student||'')+'</b> <span class="tag bad">محتاج مراجعتك</span>'
          +'<div class="m"><span>'+esc(x.exam||'')+'</span><span>سلّم: '+esc(when(x.at))+'</span>'
          +'<span>الدرجة الحالية: <b>'+esc(x.total==null?'—':x.total)+'</b></span>'
          +(prov?'<span>مقالي بتصحيح أولي: '+prov+'</span>':'')
          +(pend?'<span>لسه بيتصحح: '+pend+'</span>':'')+'</div></div>';
      }).join('');
      var box='<div class="card" id="admrev"><h3>امتحانات محتاجة عينك</h3>'
        +'<p class="sub">أي إجابة مقالية مكتوب عليها «تصحيح أولي» محسوبة تلقائيًا ومحتاجة تتأكد منها قبل ما تعتمدها. العدد: '+rows.length+'</p>'
        +cards+'</div>';
      setTimeout(fixCfg,1500);
      var i=h.indexOf('<div class="adm"');
      if(i>=0){var j=h.indexOf('>',i)+1;return h.slice(0,j)+box+h.slice(j);}
      return box+h;
    }catch(e){return h}
  };
})();
