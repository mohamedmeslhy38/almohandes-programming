/* phone layout for the students list: one card per student at <=560px, full phone number, no clipped text.
   Also stops the sticky header from showing the page through it (labels looked cut in half).
   Loaded after app.js / admin1.js; does not touch app.js. */
(function(){
  if(window.__cards1)return;window.__cards1=1;

  var st=document.createElement('style');
  st.textContent=[
    '@media (max-width:560px){',
    '.adm .admnav{position:sticky;top:60px;z-index:4;background:#fff;padding:8px 2px 10px;overflow:visible;flex-wrap:wrap;gap:6px}',
    '.adm .admnav a{color:#0d1020 !important;background:#f4f5fb !important;border-color:#e2e6f3 !important}',
    '.adm .admnav a.on{background:#7c3aed !important;border-color:#7c3aed !important;color:#fff !important}',
    '.slist{margin-top:6px}',
    '.slist .scard{background:#fff;border:1px solid #e6e9f4;border-radius:14px;padding:13px;margin:10px 0}',
    '.slist .snm{color:#0d1020;font-weight:800;font-size:1.02rem;line-height:1.7;margin-bottom:8px;word-break:break-word;overflow-wrap:anywhere}',
    '.slist .sln{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:6px 0;border-top:1px solid #eef0f6;font-size:.92rem}',
    '.slist .sln>span{color:#5b6178;flex:none}',
    '.slist .sln>b{color:#0d1020;font-weight:700;text-align:left;word-break:break-word;overflow-wrap:anywhere;min-width:0}',
    '.slist .sact{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}',
    '.slist .sact select{flex:1 1 150px;min-width:0;padding:8px;border-radius:10px}',
    '.slist .sact .btn{flex:none}',
    '}'
  ].join('');
  document.head.appendChild(st);

  function toCards(html){
    var d=document.createElement('div');
    d.innerHTML=html;
    var tbl=d.querySelector('table');
    if(!tbl)return html;
    var rows=[].slice.call(tbl.rows||[]).slice(1),out=[];
    rows.forEach(function(tr){
      var c=tr.children;
      if(!c||c.length<5)return;
      out.push('<div class="scard">'
        +'<div class="snm">'+c[0].innerHTML+'</div>'
        +'<div class="sln"><span>المستخدم</span><b dir="ltr">'+c[1].innerHTML+'</b></div>'
        +'<div class="sln"><span>الصف</span><b>'+c[2].innerHTML+'</b></div>'
        +'<div class="sln"><span>الهاتف</span><b dir="ltr">'+c[3].innerHTML+'</b></div>'
        +'<div class="sln"><span>الاختبارات</span><b>'+(c[4]?c[4].innerHTML:'0')+'</b></div>'
        +'<div class="sact">'+(c[5]?c[5].innerHTML:'')+'</div>'
        +'</div>');
    });
    if(!out.length)return html;
    var wrap=document.createElement('div');
    wrap.className='slist';
    wrap.innerHTML=out.join('');
    tbl.parentNode.replaceChild(wrap,tbl);
    return d.innerHTML;
  }

  var O=window.adminStudents;
  if(typeof O==='function'&&!O.__cards){
    var W=async function(p){
      var h=await O(p);
      try{ if(window.innerWidth<=560&&typeof h==='string') return toCards(h); }catch(e){}
      return h;
    };
    W.__cards=1;
    window.adminStudents=W;
  }
})();
