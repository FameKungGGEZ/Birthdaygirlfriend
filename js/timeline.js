/* =========================================================
   timeline.js — live realtime counters
   ========================================================= */
window.LiveTimeline = (function(){
  let raf = null;
  let cache = {};

  function fmt(diffMs){
    if(diffMs < 0) return "ยังมาไม่ถึง";
    const sec = Math.floor(diffMs/1000);
    const days = Math.floor(sec/86400);
    const hours = Math.floor((sec%86400)/3600);
    const mins = Math.floor((sec%3600)/60);
    const secs = sec%60;
    return `${days} วัน · ${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
  }

  function fmtDays(diffMs){
    if(diffMs < 0){
      const sec = Math.floor(-diffMs/1000);
      const days = Math.floor(sec/86400);
      return `อีก ${days} วัน`;
    }
    const sec = Math.floor(diffMs/1000);
    const days = Math.floor(sec/86400);
    return `${days} Days`;
  }

  function tick(){
    const s = AppStore.get();
    const now = Date.now();
    const ftEl = document.getElementById('firstTalkCounter');
    const rsEl = document.getElementById('relStartCounter');
    const fdEl = document.getElementById('futureDays');

    if(ftEl && s.firstTalkISO){
      const t = new Date(s.firstTalkISO).getTime();
      if(!isNaN(t)) ftEl.textContent = fmt(now - t);
    }
    if(rsEl && s.relStartISO){
      const t = new Date(s.relStartISO).getTime();
      if(!isNaN(t)) rsEl.textContent = fmt(now - t);
    }
    if(fdEl){
      if(s.weddingISO){
        const t = new Date(s.weddingISO).getTime();
        if(!isNaN(t)) fdEl.textContent = fmtDays(t - now);
        else fdEl.textContent = "??? Days";
      } else {
        fdEl.textContent = "??? Days";
      }
    }
    raf = setTimeout(tick, 1000);
  }

  function start(){
    if(raf) clearTimeout(raf);
    tick();
  }
  function stop(){
    if(raf){clearTimeout(raf);raf=null}
  }
  return {start,stop};
})();
