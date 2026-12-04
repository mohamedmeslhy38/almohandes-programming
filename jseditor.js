/* JavaScript code editor: sandboxed run, console, timeout, snippets, HTML/CSS preview, AI hint */
(function(){
  if(window.__jse)return;window.__jse=1;
  var st=document.createElement('style');
  st.textContent='.jse{max-width:640px;margin:0 auto;padding:6px 2px 28px;color:#e9edff}.jse h2{margin:6px 0 4px;color:#fff}.jse .m{color:#b9c2e6;line-height:1.8;margin:0 0 10px;font-size:.95rem}body.onlight .jse{color:#0d1020}body.onlight .jse h2{color:#0d1020}body.onlight .jse .m{color:#5b6178}'
  +'.jse .tabs{display:flex;gap:8px;margin:8px 0}.jse .tabs button{flex:1;padding:11px 6px;border:1px solid #cfd3e6;background:#fff;border-radius:12px;font-weight:700;font-size:.98rem;color:#2b2f55;cursor:pointer}.jse .tabs button.on{background:linear-gradient(135deg,#2aa3ef,#1d6fd6);color:#fff;border-color:transparent}'
  +'.jse textarea{width:100%;box-sizing:border-box;min-height:230px;direction:ltr;text-align:left;font-family:Consolas,Menlo,monospace;font-size:15px;line-height:1.6;padding:12px;border:1px solid #cfd3e6;border-radius:14px;background:#0f1424;color:#e6edff;tab-size:2;resize:vertical;outline:none}'
  +'.jse textarea:focus{border-color:#2a7de1;box-shadow:0 0 0 3px rgba(42,125,225,.18)}'
  +'.jse .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.jse .row button,.jse .row select{flex:1 1 auto;min-width:92px;padding:12px 10px;border:0;border-radius:12px;font-size:1rem;font-weight:700;cursor:pointer;background:#eef0fb;color:#2b2f55}'
  +'.jse .row .run{background:linear-gradient(135deg,#22c17a,#119a5c);color:#fff;flex:2 1 140px}.jse .row .ai{background:linear-gradient(135deg,#8b5cf6,#6d3ae0);color:#fff}'
  +'.jse .out{background:#0b0f1d;color:#d6e2ff;border-radius:14px;padding:12px;min-height:90px;direction:ltr;text-align:left;font-family:Consolas,Menlo,monospace;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word;margin:6px 0}'
  +'.jse .out .e{color:#ff8b8b}.jse .out .w{color:#ffd37a}.jse .out .ok{color:#7be3a6}.jse .lbl{font-weight:700;margin:12px 0 2px;color:#dfe6ff}body.onlight .jse .lbl{color:#2b2f55}'
  +'.jse iframe.pv{width:100%;height:300px;border:1px solid #cfd3e6;border-radius:14px;background:#fff}'
  +'.jse .hint{color:#1b1f3a;background:#fff;border:1px solid #d9ccff;border-radius:16px;padding:14px;margin:10px 0;line-height:1.9;box-shadow:0 6px 18px rgba(80,40,160,.08)}.jse .hint pre{direction:ltr;text-align:left;background:#0f1424;color:#e6edff;padding:10px;border-radius:10px;overflow:auto;font-size:13.5px}'
  +'.jse .snips{color:#1b1f3a;background:#fff;border:1px solid #dfe2ee;border-radius:14px;padding:8px;margin:8px 0}.jse .snip{display:flex;gap:6px;align-items:center;padding:6px;border-bottom:1px solid #eef0f6}.jse .snip:last-child{border:0}.jse .snip span{flex:1;font-weight:600}.jse .snip button{border:0;border-radius:10px;padding:8px 12px;background:#eef0fb;font-weight:700;cursor:pointer}'
  +'.jsh{display:flex;align-items:center;gap:14px;text-decoration:none;margin:14px auto;max-width:560px;padding:14px 16px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#f7b733,#e8590c);box-shadow:0 10px 26px rgba(232,89,12,.3)}'
  +'.jsh .i2{flex:none;width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.22);display:grid;place-items:center;font-size:1.3rem;font-weight:800;font-family:monospace}.jsh b{display:block;font-size:1.08rem}.jsh span{display:block;font-size:.85rem;opacity:.95;margin-top:2px}';
  document.head.appendChild(st);

  var _ni=window.navItems;
  window.navItems=function(){var n=_ni.apply(this,arguments);try{if(n.more){n.more=n.more.concat([{h:'#/code',t:'محرر الأكواد',e:'💻'}]);}}catch(e){}return n;};
  var _h=R['/'];
  R['/']=async function(p){
    var h=await _h(p);
    try{if(typeof h==='string'&&h.indexOf('class="jsh"')<0){h='<a class="jsh" href="#/code"><div class="i2">{ }</div><div><b>محرر أكواد JavaScript</b><span>اكتب كودك وشغّله على الموبايل واعرف أخطاءك فورًا</span></div></a>'+h;}}catch(e){}
    return h;
  };

  var EX=[
    {n:'أهلاً بالعالم',c:'console.log("أهلاً يا مهندس 👋");\nlet name = "محمد";\nconsole.log("اسمي " + name);'},
    {n:'جمع أرقام',c:'let a = 5;\nlet b = 7;\nconsole.log("المجموع =", a + b);\nconsole.log("الضرب =", a * b);'},
    {n:'حلقة for',c:'for (let i = 1; i <= 5; i++) {\n  console.log("الرقم", i);\n}'},
    {n:'دالة',c:'function square(x) {\n  return x * x;\n}\nconsole.log(square(4));\nconsole.log(square(9));'},
    {n:'مصفوفة',c:'const fruits = ["تفاح", "موز", "برتقال"];\nfruits.push("مانجا");\nfruits.forEach(function (f, i) {\n  console.log(i + 1, f);\n});\nconsole.log(fruits.length);'},
    {n:'فيها غلط (جرّب ساعدني)',c:'let total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total = total + i\n}\nconsole.log(totl);'}
  ];
  var HX='<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n<style>\n  body{font-family:sans-serif;text-align:center;padding:20px;background:#f4f7ff}\n  h1{color:#1d6fd6}\n  button{background:#1d6fd6;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-size:16px}\n</style>\n</head>\n<body>\n  <h1>أهلاً بيك 👋</h1>\n  <p>ده أول صفحة HTML ليك</p>\n  <button>اضغط هنا</button>\n</body>\n</html>';
  var KEY='jse_snips_v1',DKEY='jse_draft_v1';
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
  function fmtHint(t){
    var parts=String(t||'').split('```'),o='';
    for(var i=0;i<parts.length;i++){
      if(i%2===1){var c=parts[i],nl=c.indexOf('\n');if(nl>=0&&/^[\w+#.-]{0,15}$/.test(c.slice(0,nl).trim()))c=c.slice(nl+1);o+='<pre>'+esc(c.replace(/\n+$/,''))+'</pre>';}
      else{o+=esc(parts[i]).replace(/^#{1,6}\s*(.+)$/gm,'<b>$1</b>').replace(/\*\*([^*\n]+?)\*\*/g,'<b>$1</b>').replace(/`([^`\n]+?)`/g,'<code>$1</code>').replace(/^\s*[*-]\s+/gm,'• ').replace(/\n/g,'<br>');}
    }
    return o;
  }

  var S={mode:'js',js:null,html:null,err:'',busy:false,runId:0,frame:null,timer:null};
  function runJS(code){
    var out=document.getElementById('jseOut');
    stop();
    out.innerHTML='';S.err='';S.lastOut='';
    var id=++S.runId;
    function add(cls,txt){var d=document.createElement('div');if(cls)d.className=cls;d.textContent=txt;out.appendChild(d);S.lastOut+=txt+'\n';}
    var wcode='var __f=function(a){try{if(typeof a==="string")return a;if(a instanceof Error)return a.name+": "+a.message;if(typeof a==="function")return "[function]";return JSON.stringify(a,function(k,v){return typeof v==="function"?"[function]":(v===undefined?"undefined":v)});}catch(e){return String(a);}};'
      +'var console={};["log","info","warn","error"].forEach(function(k){console[k]=function(){var s=[].slice.call(arguments).map(__f).join(" ");postMessage({t:k,v:s});};});'
      +'self.alert=function(x){console.log(x)};self.prompt=function(){return null};'
      +'self.onerror=function(m){postMessage({t:"err",v:String(m)});};'
      +'try{(0,eval)('+JSON.stringify(code).replace(/</g,'\\u003c')+');}catch(e){postMessage({t:"err",v:(e&&e.name?e.name+": ":"")+(e&&e.message?e.message:String(e))});}'
      +'postMessage({t:"done"});';
    var boot='<!DOCTYPE html><html><body><script>var w=new Worker(URL.createObjectURL(new Blob(['+JSON.stringify(wcode).replace(/</g,'\\u003c')+'],{type:"text/javascript"})));'
      +'w.onmessage=function(e){parent.postMessage({jse:'+id+',m:e.data},"*")};w.onerror=function(e){parent.postMessage({jse:'+id+',m:{t:"err",v:String(e.message||"error")}},"*");e.preventDefault&&e.preventDefault()};<\/script></body></html>';
    var f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.style.display='none';f.srcdoc=boot;S.frame=f;
    var done=false;
    function fin(){done=true;clearTimeout(S.timer);window.removeEventListener('message',onm);setTimeout(function(){if(f.parentNode)f.parentNode.removeChild(f);},50);setBusy(false);}
    function onm(e){
      if(!e.data||e.data.jse!==id||e.source!==f.contentWindow)return;
      var m=e.data.m||{};
      if(m.t==='log'||m.t==='info')add('',m.v);
      else if(m.t==='warn')add('w','⚠️ '+m.v);
      else if(m.t==='error'){add('e','❌ '+m.v);}
      else if(m.t==='err'){add('e','❌ '+m.v);S.err=m.v;showAi();}
      else if(m.t==='done'){if(!out.children.length)add('ok','✔ اتنفّذ الكود من غير ما يطبع حاجة');fin();}
    }
    window.addEventListener('message',onm);
    S.stop=function(){if(!done){fin();}};
    setBusy(true);
    document.body.appendChild(f);
    S.timer=setTimeout(function(){if(done)return;add('e','⏱ الكود اتأخر أكتر من ٥ ثواني واتوقف (غالبًا حلقة مالهاش نهاية). راجع شرط الحلقة.');S.err='الكود اتوقف بعد 5 ثواني (حلقة لا نهائية محتملة)';fin();showAi();},5000);
  }
  function stop(){if(S.stop){try{S.stop();}catch(e){}S.stop=null;}}
  function setBusy(b){S.busy=b;var r=document.getElementById('jseRun');if(r){r.disabled=b;r.textContent=b?'⏳ بيشتغل...':'▶ تشغيل';}}
  function showAi(){}

  function view(){
    var snips=load(KEY,[]);
    var isJs=S.mode==='js';
    var h='<div class="jse"><h2>💻 محرر الأكواد</h2><p class="m">اكتب الكود وشغّله مباشرة. الكود بيتنفّذ في مكان معزول وآمن ومالوش علاقة بحسابك.</p>'
      +'<div class="tabs"><button id="jseTJ" class="'+(isJs?'on':'')+'">JavaScript</button><button id="jseTH" class="'+(isJs?'':'on')+'">HTML + CSS</button></div>';
    h+='<textarea id="jseCode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>';
    h+='<div class="row"><button class="run" id="jseRun">'+(isJs?'▶ تشغيل':'▶ معاينة')+'</button>'
      +(isJs?'<button class="ai" id="jseAi">🤖 ساعدني في الكود</button>':'')
      +'<button id="jseSave">💾 حفظ</button><button id="jseClr">🧹 مسح</button></div>';
    if(isJs){h+='<div class="lbl">النتيجة</div><div class="out" id="jseOut"><span style="opacity:.6">هتظهر النتيجة هنا بعد التشغيل</span></div>';}
    else{h+='<div class="lbl">المعاينة</div><iframe class="pv" id="jsePv" sandbox=""></iframe>';}
    h+='<div id="jseHint"></div>';
    h+='<div class="lbl">أمثلة جاهزة</div><div class="row">'
      +'<select id="jseEx"><option value="">اختار مثال...</option>'+(isJs?EX.map(function(x,i){return '<option value="'+i+'">'+esc(x.n)+'</option>';}).join(''):'<option value="h">صفحة HTML بسيطة</option>')+'</select></div>';
    h+='<div class="lbl">أكوادك المحفوظة على الجهاز ('+snips.length+')</div><div class="snips" id="jseSn">'
      +(snips.length?snips.map(function(s,i){return '<div class="snip"><span>'+(s.t==='h'?'🌐 ':'⚡ ')+esc(s.n)+'</span><button data-o="'+i+'">فتح</button><button data-d="'+i+'">حذف</button></div>';}).join(''):'<div style="padding:10px;color:#5b6178">لسه مفيش أكواد محفوظة.</div>')
      +'</div></div>';
    return h;
  }
  function code(){return document.getElementById('jseCode').value;}
  function setCode(v){document.getElementById('jseCode').value=v;if(S.mode==='js')S.js=v;else S.html=v;save(DKEY,{js:S.js,html:S.html});}
  function preview(){var f=document.getElementById('jsePv');if(f)f.srcdoc=code();}
  function bind(){
    var ta=document.getElementById('jseCode');if(!ta)return;
    ta.value=S.mode==='js'?(S.js==null?EX[0].c:S.js):(S.html==null?HX:S.html);
    if(S.js==null)S.js=EX[0].c;if(S.html==null)S.html=HX;
    ta.addEventListener('input',function(){if(S.mode==='js')S.js=ta.value;else S.html=ta.value;save(DKEY,{js:S.js,html:S.html});});
    ta.addEventListener('keydown',function(e){if(e.key==='Tab'){e.preventDefault();var s=ta.selectionStart;ta.value=ta.value.slice(0,s)+'  '+ta.value.slice(ta.selectionEnd);ta.selectionStart=ta.selectionEnd=s+2;ta.dispatchEvent(new Event('input'));}});
    document.getElementById('jseTJ').onclick=function(){stop();S.mode='js';rerender();};
    document.getElementById('jseTH').onclick=function(){stop();S.mode='html';rerender();};
    document.getElementById('jseRun').onclick=function(){if(S.mode==='js')runJS(ta.value);else preview();};
    document.getElementById('jseClr').onclick=function(){setCode('');var o=document.getElementById('jseOut');if(o)o.innerHTML='';var hh=document.getElementById('jseHint');hh.innerHTML='';};
    document.getElementById('jseEx').onchange=function(){var v=this.value;if(v==='')return;if(v==='h')setCode(HX);else setCode(EX[+v].c);this.value='';};
    document.getElementById('jseSave').onclick=function(){
      var n=prompt('اسم الكود المحفوظ:','');if(n===null)return;n=(n||'').trim()||'كود بدون اسم';
      var l=load(KEY,[]);l.unshift({n:n.slice(0,40),c:ta.value,t:S.mode==='js'?'j':'h'});l=l.slice(0,30);
      if(!save(KEY,l)){alert('مقدرتش أحفظ الكود على الجهاز.');return;}rerender();
    };
    document.getElementById('jseSn').onclick=function(e){
      var t=e.target,l=load(KEY,[]);
      if(t.getAttribute('data-o')!=null){var s=l[+t.getAttribute('data-o')];if(!s)return;S.mode=s.t==='h'?'html':'js';if(S.mode==='js')S.js=s.c;else S.html=s.c;rerender();}
      else if(t.getAttribute('data-d')!=null){if(!confirm('تحذف الكود ده؟'))return;l.splice(+t.getAttribute('data-d'),1);save(KEY,l);rerender();}
    };
    var ai=document.getElementById('jseAi');
    if(ai)ai.onclick=async function(){
      var hh=document.getElementById('jseHint');
      if(typeof me==='undefined'||!me){hh.innerHTML='<div class="hint">سجّل دخولك الأول عشان المساعد يقدر يساعدك. <a href="#/login">تسجيل الدخول</a></div>';return;}
      var c=ta.value.slice(0,4000);
      ai.disabled=true;hh.innerHTML='<div class="hint">🤖 بفكر في الغلط...</div>';
      try{
        var r=await sb.functions.invoke('tgbot',{body:{mode:'codehint',code:c,error:String(S.err||'').slice(0,600),out:String(S.lastOut||'').slice(0,600)}});
        var d=r.data,msg='';
        if(d&&d.text){hh.innerHTML='<div class="hint">'+fmtHint(d.text)+'</div>';}
        else{
          try{var tx=r.error&&r.error.context&&await r.error.context.json();msg=(tx&&tx.error)||'';}catch(e){}
          hh.innerHTML='<div class="hint">'+esc(msg||'المساعد مش متاح دلوقتي، جرّب بعد شوية.')+'</div>';
        }
      }catch(e){hh.innerHTML='<div class="hint">المساعد مش متاح دلوقتي، جرّب بعد شوية.</div>';}
      ai.disabled=false;
    };
    if(S.mode==='html')preview();
  }
  var host=null;
  function rerender(){var el=document.getElementById('jseHost');if(!el)return;el.innerHTML=view();bind();}
  R['/code']=async function(){
    var d=load(DKEY,null);if(d){if(S.js==null)S.js=d.js;if(S.html==null)S.html=d.html;}
    var tries=0;(function w(){if(document.getElementById('jseCode'))bind();else if(tries++<40)setTimeout(w,50);})();
    return '<div id="jseHost">'+view()+'</div>';
  };
})();
