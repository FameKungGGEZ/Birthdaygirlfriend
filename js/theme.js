/* =========================================================
   theme.js — light/dark mode + shooting-star photos in dark mode
   ========================================================= */
window.Theme = (function(){
  const KEY = 'proposal52_theme';

  let stars = [];
  let starRaf = null;
  let starSpawnTimer = null;
  let inFlight = new Set();

  function $(id){ return document.getElementById(id); }

  function setTheme(mode){
    const html = document.documentElement;
    if(mode === 'dark'){
      html.classList.add('theme-dark');
      try{ localStorage.setItem(KEY,'dark'); }catch(_){}
      startShootingStars();
      updateIcons('dark');
    } else {
      html.classList.remove('theme-dark');
      try{ localStorage.setItem(KEY,'light'); }catch(_){}
      stopShootingStars();
      updateIcons('light');
    }
  }

  function getTheme(){
    return document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light';
  }

  function updateIcons(mode){
    const lightIcon = $('themeIconLight');
    const darkIcon = $('themeIconDark');
    if(lightIcon) lightIcon.style.display = mode === 'dark' ? 'block' : 'none';
    if(darkIcon)  darkIcon.style.display  = mode === 'dark' ? 'none'  : 'block';
  }

  function toggle(){
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function getStarPool(){
    const s = AppStore.get();
    const album = [];
    (s.albums || []).forEach(a=>{
      if(a.locked) return;
      (a.photos || []).forEach(src=>{
        if(src) album.push({src, label: a.name || ''});
      });
    });
    if(album.length) return album;
    // fallback to proposals if no album photos
    return (s.proposals || [])
      .map((p,i)=>({src:p.img, label: p.dateLabel || p.date || `Day ${i+1}`}))
      .filter(p => p.src);
  }

  function spawnStar(){
    const layer = $('bgShootingStars');
    if(!layer) return;
    const entries = getStarPool();
    if(!entries.length) return;
    // limit concurrent stars so the screen doesn't get crowded
    const live = layer.querySelectorAll('.shoot-star').length;
    if(live >= 3) return;
    // try to avoid spawning two stars too close horizontally
    const lastX = parseFloat(layer.dataset.lastX || '50');
    let startX;
    let tries = 0;
    do {
      startX = Math.random()*100; // anywhere along the top edge
      tries++;
    } while(Math.abs(startX - lastX) < 25 && tries < 6);
    layer.dataset.lastX = String(startX);

    const pick = entries[Math.floor(Math.random()*entries.length)];
    const star = document.createElement('div');
    star.className = 'shoot-star';
    const halo = document.createElement('div');
    halo.className = 'shoot-halo';
    star.appendChild(halo);
    const img = document.createElement('img');
    img.src = pick.src;
    img.loading = 'eager';
    star.appendChild(img);
    const sparkle = document.createElement('div');
    sparkle.className = 'shoot-sparkle';
    star.appendChild(sparkle);
    if(pick.label){
      const label = document.createElement('div');
      label.className = 'shoot-label';
      label.textContent = pick.label;
      star.appendChild(label);
    }

    // Straight fall: random X across top → straight down to bottom
    const startY = -10 - Math.random()*10;
    const endX   = startX + (Math.random()*8 - 4); // slight drift
    const endY   = 110 + Math.random()*10;
    const dur    = 4.5 + Math.random()*2.5;
    const rot    = Math.random()*180 + 90;
    const scale  = 0.55 + Math.random()*0.4;
    star.style.setProperty('--sx', startX+'vw');
    star.style.setProperty('--sy', startY+'vh');
    star.style.setProperty('--ex', endX+'vw');
    star.style.setProperty('--ey', endY+'vh');
    star.style.setProperty('--rot', rot+'deg');
    star.style.setProperty('--scale', scale);
    star.style.setProperty('--dur', dur+'s');
    layer.appendChild(star);
    setTimeout(()=>{ star.remove(); }, dur*1000 + 200);
  }

  function startShootingStars(){
    if(starSpawnTimer) return;
    starSpawnTimer = setInterval(spawnStar, 2200);
    setTimeout(spawnStar, 200);
  }

  function stopShootingStars(){
    if(starSpawnTimer){ clearInterval(starSpawnTimer); starSpawnTimer = null; }
    const layer = $('bgShootingStars');
    if(layer) layer.innerHTML = '';
  }

  function bind(){
    const btn = $('theme-toggle');
    if(btn) btn.addEventListener('click', toggle);
  }

  function init(){
    let saved = 'light';
    try{ saved = localStorage.getItem(KEY) || 'light'; }catch(_){}
    setTheme(saved);
    bind();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { init, toggle, setTheme, getTheme };
})();
