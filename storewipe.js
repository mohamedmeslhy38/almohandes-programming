/* storage wipe (admin) on #/storage: backup download, typed confirmation, then clears bot logs and history. Admin check is enforced server-side. */
(function(){
  if(window.__stw)return;window.__stw=1;
  var st=document.createElement('style');
  st.textContent='.stw{background:#fff;border:1px solid #dfe2ee;border-radius:16px;padding:16px;margin:12px 0;color:#0d1020;box-shadow:0 6px 18px rgba(30,30,80,.06)}.stw h3{margin:0 0 8px}.stw ul{margin:6px 0 10px;padding:0 18px;line-height:1.9}.stw .del{background:#fdeeee;border-radius:12px;padding:8px 12px;margin:8px 0}.stw .keep{background:#e9f7ef;border-radius:12px;padding:8px 12px;margin:8px 0}.stw b.t{display:block;margin-bottom:2px}.stw .bt2{display:block;width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:12px;font-weight:800;font-size:1rem;margin:8px 0;color:#fff;background:#2a7de1}.stw .bt2.rd{background:#c0392b}.stw .bt2[disabled]{opacity:.4}.stw input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cfd4e6;border-radius:12px;font-size:1rem;text-align:center;color:#0d1020;background:#fff}.stw .ok{background:#e3f6ea;color:#12643f;border-radius:12px;padding:10px 12px;font-weight:700;line-height:1.7;margin-bottom:10px}.stw .ms{min-height:20px;font-weight:700;margin-top:6px}';
  document.head.appendChild(st);
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}
  function sz(b){b=+b||0;return b>=1048576?ar((b/1048576).toFixed(2))+' ميجا':ar(Math.round(b/1024))+' كيلو';}
  function say(t,ok){var m=document.getElementById('stwMs');if(m){m.style.color=ok?'#12643f':'#9b1c1c';m.textContent=t;}}
  window.stwBackup=async function(){
    say('بجهّز النسخة...',1);
    var r=await sb.rpc('p_stg_export');if(r.error||!r.data){say('مقدرتش أجهّز النسخة: '+(r.error&&r.error.message),0);return;}
    var blob=new Blob([JSON.stringify(r.data,null,1)],{type:'application/json'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='backup-bot-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();
    window.__stwB=1;say('النسخة اتنزّلت ✅ ('+ar(blob.size)+' بايت)',1);stwChk();
  };
  window.stwChk=function(){var v=(document.getElementById('stwIn').value||'').trim();document.getElementById('stwGo').disabled=!(v==='تفريغ');};
  window.stwWipe=async function(){
    var v=(document.getElementById('stwIn').value||'').trim();if(v!=='تفريغ'){say('اكتب كلمة تفريغ بالظبط',0);return;}
    if(!window.__stwB&&!confirm('لسه منزّلتش نسخة احتياطية. تكمّل التفريغ من غيرها؟'))return;
    var b=await sb.rpc('p_stg_info');var before=b.data||{};
    var r=await sb.rpc('p_stg_wipe',{c:v});if(r.error){say('التفريغ ماتمش: '+r.error.message,0);return;}
    try{sessionStorage.setItem('stwDone',JSON.stringify({w:r.data,bot_before:before.bot_bytes}));}catch(e){}
    location.reload();
  };
  async function card(){
    var res=await Promise.all([sb.rpc('p_stg_info')]);var d=res[0].data;if(!d)return '';
    var done=null;try{done=JSON.parse(sessionStorage.getItem('stwDone')||'null');sessionStorage.removeItem('stwDone');}catch(e){}
    var h='<div class="stw"><h3>🧹 تفريغ المساحة</h3>';
    if(done){h+='<div class="ok">✅ التفريغ تم. اتمسح '+ar(done.w.hist)+' رسالة و'+ar(done.w.log)+' حدث و'+ar(done.w.quiz)+' سؤال مفتوح. بيانات البوت كانت '+sz(done.bot_before)+' وبقت '+sz(d.bot_bytes)+'. المساحة الكلية دلوقتي '+sz(d.db_bytes)+' من ٥٠٠ ميجا.</div>';}
    h+='<small style="color:#5b6179">تمسح سجلات البوت القديمة عشان قاعدة البيانات ماتقربش من ٥٠٠ ميجا. حجم بيانات البوت دلوقتي: <b>'+sz(d.bot_bytes)+'</b></small>';
    h+='<div class="del"><b class="t">🗑️ اللي هيتمسح</b><ul><li>محادثات البوت (أسئلة الطلاب وإجاباتها): '+ar(d.hist_rows)+' رسالة</li><li>سجل الأحداث في صفحة مستخدمي البوت: '+ar(d.log_rows)+' حدث</li><li>أسئلة «اختبرني» المفتوحة: '+ar(d.quiz_rows)+'</li><li>أكواد الربط المنتهية: '+ar(d.codes_rows)+'</li><li>عدّاد محرر الأكواد للأيام اللي فاتت: '+ar(d.cu_rows)+'</li></ul></div>';
    h+='<div class="keep"><b class="t">🔒 اللي مش هيتمسح أبدًا</b><ul><li>حسابك والطلاب وكلمات المرور</li><li>الطلاب المربوطين بالبوت وقائمة اللي دخلوا البوت وحظرهم وحدودهم</li><li>إعدادات البوت وأزراره ورسالة الترحيب ومفاتيح الذكاء</li><li>الاختبارات والأسئلة والمحاولات والدرجات والملفات</li><li>عدد الأسئلة اللي كل طالب سأله (الإجمالي بيفضل زي ما هو)</li></ul></div>';
    h+='<small style="color:#5b6179">البوت بيكمّل شغل عادي بعد التفريغ، بس بينسى الكلام اللي فات في كل محادثة.</small>';
    h+='<button class="bt2" onclick="stwBackup()">⬇️ نزّل نسخة احتياطية الأول (JSON)</button>';
    h+='<label style="font-weight:700;display:block;margin:8px 0 4px">للتأكيد اكتب كلمة: <span style="color:#c0392b">تفريغ</span></label><input id="stwIn" oninput="stwChk()" placeholder="اكتب هنا" autocomplete="off">';
    h+='<button class="bt2 rd" id="stwGo" onclick="stwWipe()" disabled>🧹 تفريغ المساحة</button><div class="ms" id="stwMs"></div>';
    if(d.last&&d.last.at){h+='<small style="color:#5b6179">آخر تفريغ: '+new Date(d.last.at).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+' ('+ar(d.last.hist)+' رسالة)</small>';}
    return h+'</div>';
  }
  var _s=R['/storage'];
  if(_s)R['/storage']=async function(p){
    var res=await Promise.all([_s(p),card()]);var h=String(res[0]);if(!res[1])return h;
    var i=h.lastIndexOf('</div>');return i<0?h+res[1]:h.slice(0,i)+res[1]+h.slice(i);
  };
})();
