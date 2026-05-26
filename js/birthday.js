/* =========================================================
   birthday.js — Happy Birthday cake overlay
   - Click cake → cake flies to center, screen darkens, candles glow
   - Plays HBD song for ~60s with bgm fade-out, then bgm fade back in
   - Tap anywhere on overlay to dismiss
   ========================================================= */
window.Birthday = (function(){
  const HBD_DURATION_MS = 60_000;          // play 1 minute then auto-close
  const BGM_FADE_MS = 1200;
  const HBD_FADE_IN_MS = 600;
  const HBD_FADE_OUT_MS = 800;
  const HBD_TARGET_VOLUME = 0.85;

  let active = false;
  let autoCloseTimer = null;
  let bgmFadeRaf = null;
  let hbdFadeRaf = null;
  let bgmVolumeBeforeOpen = 0.5;
  let bgmWasPlaying = false;

  function $(id){ return document.getElementById(id); }

  function fadeAudio(audio, fromVol, toVol, durationMs, onDone){
    if(!audio) { onDone && onDone(); return null; }
    const start = performance.now();
    const delta = toVol - fromVol;
    const handle = { stopped:false };
    function tick(now){
      if(handle.stopped) return;
      const t = Math.min(1, (now - start) / durationMs);
      const v = Math.max(0, Math.min(1, fromVol + delta * t));
      try { audio.volume = v; } catch(_){}
      if(t < 1) requestAnimationFrame(tick);
      else onDone && onDone();
    }
    requestAnimationFrame(tick);
    return handle;
  }

  function ensureHbdSrc(){
    const audio = $('hbdAudio');
    if(!audio) return null;
    const s = AppStore.get();
    const src = s.happyBirthdaySrc || 'assets/music/happy-birthday.mp3';
    if(audio.src !== src && !audio.src.endsWith(src)){
      audio.src = src;
    }
    audio.preload = 'auto';
    return audio;
  }

  function spawnSparks(){
    const layer = $('hbdParticles');
    if(!layer) return;
    layer.innerHTML='';
    const N = 60;
    for(let i=0;i<N;i++){
      const s = document.createElement('div');
      s.className='hbd-spark';
      s.style.left = Math.random()*100+'%';
      s.style.top  = Math.random()*100+'%';
      s.style.animationDuration = (3 + Math.random()*4)+'s';
      s.style.animationDelay    = (-Math.random()*5)+'s';
      s.style.transform = `scale(${0.5+Math.random()*1.2})`;
      layer.appendChild(s);
    }
  }

  function open(){
    if(active) return;
    active = true;
    const overlay = $('hbdOverlay');
    if(!overlay) return;

    // remember bgm state
    const bgm = $('bgm');
    if(bgm){
      bgmWasPlaying = !bgm.paused;
      bgmVolumeBeforeOpen = isFinite(bgm.volume) ? bgm.volume : (parseFloat(AppStore.get().musicVolume ?? 0.5));
      // fade bgm down then pause
      if(bgmFadeRaf){ bgmFadeRaf.stopped = true; }
      bgmFadeRaf = fadeAudio(bgm, bgm.volume, 0, BGM_FADE_MS, ()=>{
        try{ bgm.pause(); }catch(_){}
      });
    }

    // show overlay
    spawnSparks();
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden','false');
    document.body.classList.add('hbd-locked');

    // start hbd song faded in
    const hbd = ensureHbdSrc();
    if(hbd){
      try { hbd.currentTime = 0; } catch(_){}
      hbd.volume = 0;
      const playPromise = hbd.play();
      if(playPromise && playPromise.catch){ playPromise.catch(()=>{ /* autoplay blocked */ }); }
      if(hbdFadeRaf){ hbdFadeRaf.stopped = true; }
      hbdFadeRaf = fadeAudio(hbd, 0, HBD_TARGET_VOLUME, HBD_FADE_IN_MS);
    }

    // auto close after 1 min
    clearTimeout(autoCloseTimer);
    autoCloseTimer = setTimeout(close, HBD_DURATION_MS);
  }

  function close(){
    if(!active) return;
    active = false;
    clearTimeout(autoCloseTimer);

    const overlay = $('hbdOverlay');
    const hbd = $('hbdAudio');
    const bgm = $('bgm');

    // fade hbd out and stop
    if(hbd){
      if(hbdFadeRaf){ hbdFadeRaf.stopped = true; }
      const fromVol = hbd.volume;
      hbdFadeRaf = fadeAudio(hbd, fromVol, 0, HBD_FADE_OUT_MS, ()=>{
        try { hbd.pause(); hbd.currentTime = 0; } catch(_){}
      });
    }

    // fade bgm back in (resume from where it was)
    if(bgm && bgmWasPlaying){
      bgm.volume = 0;
      const playPromise = bgm.play();
      if(playPromise && playPromise.catch){ playPromise.catch(()=>{}); }
      if(bgmFadeRaf){ bgmFadeRaf.stopped = true; }
      bgmFadeRaf = fadeAudio(bgm, 0, bgmVolumeBeforeOpen, BGM_FADE_MS);
    }

    if(overlay){
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden','true');
    }
    document.body.classList.remove('hbd-locked');
  }

  function bind(){
    const cake = $('cakeWrap');
    if(cake){
      cake.addEventListener('click', open);
      cake.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); }
      });
    }
    const overlay = $('hbdOverlay');
    if(overlay){
      overlay.addEventListener('click', close);
      overlay.addEventListener('touchstart', (e)=>{
        // touchstart will produce click too; this just gives instant feel on iOS
      }, {passive:true});
    }
    document.addEventListener('keydown', (e)=>{
      if(active && e.key === 'Escape') close();
    });
  }

  document.addEventListener('DOMContentLoaded', bind);

  return { open, close, isActive: ()=>active };
})();
