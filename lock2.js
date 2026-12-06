/* heartbeat for the regular exam engine: a closed app stops the beat and the server locks the attempt */
(function(){
  setInterval(function(){
    try{ if(typeof X2!=='undefined'&&X2&&X2.aid&&X2.on&&window.sb&&me&&!me.admin) sb.rpc('p_beat',{aid:X2.aid}); }catch(e){}
  },10000);
})();
