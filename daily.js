/* daily motivational message editor (admin) — card inside #/ctlusers. Nothing here deletes questions; deleting a line here only removes it from the rotation list. */
(function(){
  if(window.__daily)return;window.__daily=1;
  var st=document.createElement('style');
  st.textContent='.dly{margin-top:14px}.dly .row{border-top:1px solid #eef0f6;padding:10px 0}.dly .row:first-of-type{border-top:0}.dly .row .t{display:block;font-size:.92rem;line-height:1.6;margin:2px 0 8px}.dly .row .ops{display:flex;gap:6px;flex-wrap:wrap}.dly .row .n{color:#8a90a8;font-size:.75rem;min-width:22px}.dly .mini{border:1px solid #dfe2ee;background:#fff;border-radius:8px;padding:4px 8px;font-size:.8rem;cursor:pointer}.dly textarea{width:100%;min-height:64px;border:1px solid #dfe2ee;border-radius:10px;padding:8px;font-family:inherit;font-size:.9rem}.dly .hd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.dly .hd input[type=number]{width:70px;border:1px solid #dfe2ee;border-radius:8px;padding:4px 6px;font-family:inherit}';
  document.head.appendChild(st);
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}
  var D={items:[],cfg:{}};
  function host(){
    var box=document.getElementById('dlyBox');
    if(box)return box;
    var root=document.querySelector('.bux');
    if(!root)return null;
    var c=document.createElement('div');c.className='c dly';
    c.innerHTML='<h3 style="margin:0 0 6px">💬 رسالة الصباح</h3><div id="dlyBox"></div>';
    root.appendChild(c);
    var c2=document.createElement('div');c2.className='c dly';
    c2.innerHTML='<h3 style="margin:0 0 6px">🔑 جملة سرية للبوت</h3><div id="phrBox"></div>';
    root.appendChild(c2);
    setTimeout(function(){if(window.phrLoad)phrLoad();},300);
    return document.getElementById('dlyBox');
  }
  window.phrLoad=async function(){
    var b=document.getElementById('phrBox');if(!b)return;
    try{var r=await sb.rpc('p_tg_owner_get');var d=r.data||{};b.innerHTML=(d.has?'<div style="color:#12643f;font-weight:700;margin-bottom:6px">فيه جملة سرية متسجلة ✅</div>':'<div class="warn" style="margin-bottom:8px">لسه مفيش جملة سرية. لحد ما تحددها، لوحة التحكم جوه البوت مش هتفتح.</div>')
      +'<div class="srow"><input class="in" id="phrIn" placeholder="الجملة السرية الجديدة" type="password"><button class="bt" onclick="phrSave()">حفظ</button></div>'
      +'<div style="color:#5b6179;font-size:.8rem;margin-top:6px">بتتخزن مشفّرة، ومش بتظهر تاني. وشرط كمان إنك تبعت الجملة من حساب تليجرام بتاعك بعد ما تربطه من صفحة «بوت التليجرام».</div>'
      +'<div id="phrMs" style="font-size:.85rem;margin-top:6px"></div>';}catch(e){b.innerHTML='<div class="warn">مقدرتش أقرأ الحالة.</div>';}
  };
  window.phrSave=async function(){
    var i=document.getElementById('phrIn');var v=(i.value||'').trim();
    var m=document.getElementById('phrMs');
    if(v.length<4){m.textContent='خليها ٤ حروف على الأقل.';return;}
    var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));
    var hex=[].map.call(new Uint8Array(buf),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
    var r=await sb.rpc('p_tg_owner_set',{ph:hex});
    if(r.error){m.textContent='مقدرتش أحفظ: '+r.error.message;return;}
    i.value='';m.textContent='اتحفظت ✅';phrLoad();
  };
  window.dlyLoad=async function(){
    var box=host();if(!box)return;
    var r=await sb.rpc('p_tgm_list');
    if(r.error){box.innerHTML='<div class="warn">مقدرتش أجيب القائمة: '+esc(r.error.message)+'</div>';return;}
    D.items=(r.data&&r.data.items)||[];D.cfg=(r.data&&r.data.cfg)||{};
    var on=D.cfg.on!==false,hour=D.cfg.hour==null?8:D.cfg.hour;
    box.innerHTML='<div class="hd"><label>الرسالة اليومية</label><button class="sw'+(on?' on':'')+'" onclick="dlySet()" id="dlySw"></button>'
      +'<span>الساعة</span><input type="number" min="0" max="23" id="dlyH" value="'+hour+'" onchange="dlySet()">'
      +'<span style="color:#5b6179;font-size:.8rem">بتوقيت مصر · '+ar(D.items.length)+' رسالة</span></div>'
      +'<div id="dlyList">'+D.items.map(function(x,i){
        return '<div class="row"><span class="t">'+ar(i+1)+'. '+esc(x.body)+'</span>'
          +'<span class="ops"><button class="mini" onclick="dlyMove('+i+',-1)">⬆ فوق</button><button class="mini" onclick="dlyMove('+i+',1)">⬇ تحت</button>'
          +'<button class="mini" onclick="dlyEdit('+i+')">✏️ تعديل</button><button class="mini" onclick="dlyDel('+i+')">🗑 حذف</button></span></div>';
      }).join('')+'</div>'
      +'<textarea id="dlyNew" placeholder="اكتب رسالة جديدة وأضفها للقائمة"></textarea>'
      +'<div style="margin-top:8px"><button class="bt" onclick="dlyAdd()">➕ أضف رسالة</button><span id="dlyMs" style="margin-right:10px;font-size:.85rem"></span></div>';
  };
  function say(t){var m=document.getElementById('dlyMs');if(m)m.textContent=t;}
  window.dlySet=async function(){
    var on=!document.getElementById('dlySw').classList.contains('on');
    var h=parseInt(document.getElementById('dlyH').value,10);if(isNaN(h)||h<0||h>23)h=8;
    var r=await sb.rpc('p_tgm_set',{on_:on,hour_:h});
    if(r.error){say('مقدرتش أحفظ: '+r.error.message);return;}
    document.getElementById('dlySw').classList.toggle('on',on);say('اتحفظ ✅');
  };
  window.dlyAdd=async function(){
    var t=document.getElementById('dlyNew');var v=(t.value||'').trim();
    if(!v){say('اكتب الرسالة الأول');return;}
    var r=await sb.rpc('p_tgm_save',{mid:0,body:v,pos:D.items.length+1});
    if(r.error){say('مقدرتش أضيف: '+r.error.message);return;}
    t.value='';say('اتضافت ✅');dlyLoad();
  };
  window.dlyEdit=async function(i){
    var x=D.items[i];if(!x)return;
    var v=prompt('عدّل الرسالة',x.body);if(v==null)return;
    v=v.trim();if(!v)return;
    var r=await sb.rpc('p_tgm_save',{mid:x.id,body:v,pos:x.pos});
    if(r.error){say('مقدرتش أعدّل: '+r.error.message);return;}
    dlyLoad();
  };
  window.dlyDel=async function(i){
    var x=D.items[i];if(!x)return;
    if(!confirm('تحذف الرسالة دي من القائمة؟'))return;
    var r=await sb.rpc('p_tgm_del',{mid:x.id});
    if(r.error){say('مقدرتش أحذف: '+r.error.message);return;}
    dlyLoad();
  };
  window.dlyMove=async function(i,d){
    var j=i+d;if(j<0||j>=D.items.length)return;
    var a=D.items[i],b=D.items[j];
    var pa=a.pos,pb=b.pos;
    await sb.rpc('p_tgm_save',{mid:a.id,body:a.body,pos:pb});
    await sb.rpc('p_tgm_save',{mid:b.id,body:b.body,pos:pa});
    dlyLoad();
  };
  setInterval(function(){if(location.hash.indexOf('ctlusers')>=0&&!document.getElementById('dlyList'))dlyLoad();},1500);
  addEventListener('hashchange',function(){if(location.hash.indexOf('ctlusers')>=0)setTimeout(dlyLoad,600);});
})();
