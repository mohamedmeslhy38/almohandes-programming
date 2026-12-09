/* fig.js — رسومات الأسئلة (SVG) — نسخة منصة الرياضة */
(function(){
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
  function ar(s){return '<tspan unicode-bidi="isolate" direction="rtl">'+esc(s)+'</tspan>'}
  function num(s){return '<tspan unicode-bidi="isolate" direction="ltr" style="font-family:ui-monospace,monospace">'+esc(s)+'</tspan>'}
  function label(s){ // يقسم النص: أرقام ورموز لاتجاه LTR، والعربي RTL
    var out="",re=/([A-Za-z0-9+\-=<>%°∠∆√^_\/\\.,:;()\[\]{}]+)/g,last=0,m;
    s=String(s==null?"":s);
    while((m=re.exec(s))){ if(m.index>last) out+=ar(s.slice(last,m.index)); out+=num(m[1]); last=m.index+m[1].length; }
    if(last<s.length) out+=ar(s.slice(last));
    return out||ar(s);
  }
  function item(it){
    if(!it||!it.t) return "";
    var st='stroke="'+(it.stroke||'#e8ecff')+'" stroke-width="'+(it.sw||2)+'" stroke-linejoin="round" stroke-linecap="round" fill="'+(it.fill||'none')+'"';
    if(it.dash) st+=' stroke-dasharray="'+it.dash+'"';
    switch(it.t){
      case 'poly': {
        var p=(it.pts||[]).map(function(q){return q[0]+","+q[1]}).join(" ");
        var tag=it.closed===false?'polyline':'polygon';
        return '<'+tag+' points="'+p+'" '+st+'/>';
      }
      case 'line': return '<line x1="'+it.x1+'" y1="'+it.y1+'" x2="'+it.x2+'" y2="'+it.y2+'" '+st+'/>';
      case 'circle': return '<circle cx="'+it.cx+'" cy="'+it.cy+'" r="'+it.r+'" '+st+' fill="'+(it.fill||'none')+'"'+(it.dash?' stroke-dasharray="'+it.dash+'"':'')+'/>';
      case 'dot': return '<circle cx="'+it.cx+'" cy="'+it.cy+'" r="'+(it.r||3)+'" fill="'+(it.fill||'#e8ecff')+'"/>';
      case 'text': {
        var sz=it.size||15, an=it.anchor||'middle', w=(it.weight||600);
        return '<text x="'+it.x+'" y="'+it.y+'" font-size="'+sz+'" font-weight="'+w+'" text-anchor="'+an+'" fill="'+(it.fill||'#e8ecff')+'" font-family="Cairo,IBM Plex Sans Arabic,system-ui">'+label(it.s)+'</text>';
      }
      case 'angle': { // قوس الزاوية عند نقطة
        var r=it.r||26, a1=(it.a1||0)*Math.PI/180, a2=(it.a2||0)*Math.PI/180;
        var x1=it.x+r*Math.cos(a1), y1=it.y+r*Math.sin(a1), x2=it.x+r*Math.cos(a2), y2=it.y+r*Math.sin(a2);
        var large=Math.abs(a2-a1)>Math.PI?1:0, sweep=(a2>a1)?1:0;
        return '<path d="M '+x1+' '+y1+' A '+r+' '+r+' 0 '+large+' '+sweep+' '+x2+' '+y2+'" fill="none" stroke="'+(it.stroke||'#22D3EE')+'" stroke-width="'+(it.sw||2)+'"/>';
      }
      case 'path': return '<path d="'+esc(it.d)+'" '+st+'/>';
      case 'arrow': { // سهم إحداثيات
        var mk='<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="'+(it.stroke||'#e8ecff')+'"/></marker></defs>';
        return mk+'<line x1="'+it.x1+'" y1="'+it.y1+'" x2="'+it.x2+'" y2="'+it.y2+'" '+st+' marker-end="url(#ah)"/>';
      }
      default: return "";
    }
  }
  function render(spec,opt){
    if(!spec) return "";
    opt=opt||{};
    var w=spec.w||300,h=spec.h||220,vb=spec.vb||("0 0 "+w+" "+h);
    var items=(spec.items||[]).map(item).join("");
    var cls="figsvg"+(opt.cls?" "+opt.cls:"");
    return '<svg class="'+cls+'" viewBox="'+vb+'" width="'+(opt.w||w)+'" height="'+(opt.h||h)+'" role="img" aria-label="'+(spec.alt?esc(spec.alt):"رسم السؤال")+'" xmlns="http://www.w3.org/2000/svg">'+
      '<rect x="0" y="0" width="100%" height="100%" fill="'+(spec.bg||'transparent')+'"/>'+items+'</svg>';
  }
  window.MathFig={render:render,label:label};
})();
