/* database storage meter (admin only, enforced by the server function) */
(function(){
  if(window.__stg)return;window.__stg=1;
  var st=document.createElement('style');
  st.textContent='.stg{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:16px;margin:12px 0;box-shadow:0 6px 18px rgba(30,30,80,.06);color:#0d1020}.stg h3{margin:0 0 8px;color:#0d1020}'
  +'.stg .bar{height:22px;border-radius:99px;background:#e9ecf6;overflow:hidden;margin:10px 0}.stg .bar i{display:block;height:100%;border-radius:99px;transition:width .8s ease;min-width:6px}'
  +'.stg .big{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:800}.stg .big b{font-size:1.5rem}'
  +'.stg .ln{display:flex;justify-content:space-between;padding:7px 0;border-top:1px solid #eef0f6;font-size:.95rem}.stg .ln span:last-child{font-weight:700;direction:ltr}'
  +'.stg .wn{margin-top:10px;padding:10px 12px;border-radius:12px;font-weight:700;line-height:1.7}.stg .wn.o{background:#fff4e0;color:#8a5200}.stg .wn.r{background:#fde8e8;color:#9b1c1c}.stg .wn.g{background:#e3f6ea;color:#12643f}';
  document.head.appendChild(st);
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function mb(b){var m=b/1048576;return ar(m>=10?Math.round(m):m.toFixed(1))+' ميجا';}
  async function card(){
    try{
      var r=await sb.rpc('p_db_usage');var d=r&&r.data;if(!d)return '';
      var pct=Math.min(100,d.db_bytes/d.limit_bytes*100),col=pct>=90?'#e03131':(pct>=70?'#f08c00':'#1fae6b');
      var other=Math.max(0,d.db_bytes-d.platform_bytes-d.bot_bytes);
      var wn=pct>=90?'<div class="wn r">⚠️ المساحة قربت تخلص! امسح بيانات قديمة أو كلّم المهندس عشان نرقّي الخطة.</div>':(pct>=70?'<div class="wn o">⚠️ المساحة المستخدمة عدّت ٧٠٪، خلّي بالك.</div>':'<div class="wn g">✅ المساحة كويسة جدًا ومفيش قلق.</div>');
      return '<div class="stg"><h3>🗄️ مساحة قاعدة البيانات</h3><div class="big"><b>'+ar(pct<1?pct.toFixed(1):Math.round(pct))+'٪</b><span>مستخدم '+mb(d.db_bytes)+' من '+mb(d.limit_bytes)+'</span></div>'
        +'<div class="bar"><i style="width:'+pct+'%;background:'+col+'"></i></div>'
        +'<div class="ln"><span>المتبقي</span><span>'+mb(Math.max(0,d.limit_bytes-d.db_bytes))+'</span></div>'
        +'<div class="ln"><span>بيانات المنصة (اختبارات، أسئلة، محاولات)</span><span>'+mb(d.platform_bytes)+'</span></div>'
        +'<div class="ln"><span>بيانات بوت التليجرام</span><span>'+mb(d.bot_bytes)+'</span></div>'
        +'<div class="ln"><span>ملفات النظام الأساسية</span><span>'+mb(other)+'</span></div>'
        +'<div class="ln"><span>عدد الطلاب / المحاولات / الأسئلة</span><span>'+ar(d.rows.students)+' / '+ar(d.rows.attempts)+' / '+ar(d.rows.questions)+'</span></div>'+wn+'</div>';
    }catch(e){return '';}
  }
  var _t=R['/tgsetup'];
  if(_t)R['/tgsetup']=async function(p){var res=await Promise.all([_t(p),card()]);var h=res[0];if(typeof h!=='string'||!res[1])return h;var i=h.indexOf('class="tgp tga"');if(i<0)return res[1]+h;var j=h.indexOf('>',i);return h.slice(0,j+1)+res[1]+h.slice(j+1);};
  R['/storage']=async function(){
    var c=await card();return '<div style="max-width:560px;margin:0 auto">'+(c||'<div class="stg"><h3>للمدرّس فقط</h3></div>')+'</div>';
  };
})();
