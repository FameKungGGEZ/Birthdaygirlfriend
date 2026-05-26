/* =========================================================
   envelope.js — background floating envelopes + center reveal overlay
   ========================================================= */
window.Envelope = (function(){
  let opened = false;
  let overlayShown = false;
  let mainReady = false;
  let userScrolled = false;
  let bgEnvelopes = [];
  let scrollRaf = null;

  function $(id){ return document.getElementById(id); }

  function applyMessage(){
    const s = AppStore.get();
    const body = $('envLetterBody');
    if(body){
      body.innerHTML = String(s.envelopeMessage || '')
        .split(/\r?\n/)
        .filter(Boolean)
        .map(line => line.replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c])))
        .join('<br/>');
    }
  }

  function setProgress(p){
    const env = $('envelope');
    if(!env) return;
    p = Math.max(0, Math.min(1, p));
    env.style.setProperty('--open', p.toFixed(3));
    if(p > 0.96 && !opened){
      opened = true;
      env.classList.add('opened');
      burstHearts();
    } else if(p < 0.5 && opened){
      opened = false;
      env.classList.remove('opened');
    }
  }

  function burstHearts(){
    const stage = $('envelopeStage');
    if(!stage) return;
    const N = 18;
    for(let i=0;i<N;i++){
      const h = document.createElement('div');
      h.className = 'heart-burst';
      h.textContent = ['♥','♡','✦','💕','✨'][Math.floor(Math.random()*5)];
      const angle = (Math.PI * 2 / N) * i + (Math.random()*0.4 - 0.2);
      const r = 160 + Math.random()*180;
      h.style.setProperty('--bx', Math.cos(angle) * r + 'px');
      h.style.setProperty('--by', (Math.sin(angle) * r) + 'px');
      h.style.setProperty('--br', (Math.random()*120 - 60) + 'deg');
      h.style.fontSize = (20 + Math.random()*22)+'px';
      stage.appendChild(h);
      setTimeout(()=>h.remove(), 1800);
    }
  }

  function spawnOverlayParticles(){
    const layer = $('envOverlayParticles');
    if(!layer) return;
    layer.innerHTML='';
    const N = 60;
    for(let i=0;i<N;i++){
      const isHeart = i % 3 === 0;
      const s = document.createElement('div');
      s.className = 'env-overlay-spark' + (isHeart ? ' heart' : '');
      if(isHeart) s.textContent = '♥';
      s.style.left = Math.random()*100+'%';
      s.style.top  = Math.random()*100+'%';
      s.style.animationDuration = (3 + Math.random()*4)+'s';
      s.style.animationDelay    = (-Math.random()*5)+'s';
      s.style.transform = `scale(${0.5+Math.random()*1.2})`;
      layer.appendChild(s);
    }
  }

  function showOverlay(){
    if(overlayShown) return;
    overlayShown = true;
    const overlay = $('envOverlay');
    if(!overlay) return;
    spawnOverlayParticles();
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden','false');
    document.body.classList.add('env-overlay-locked');
    // After landing, start scroll-driven open
    setTimeout(()=>{
      const stage = $('envelopeStage');
      if(stage) stage.classList.add('landed');
      // auto-open the envelope smoothly
      let p = 0;
      const id = setInterval(()=>{
        p += 0.04;
        setProgress(p);
        if(p >= 1){ clearInterval(id); }
      }, 30);
    }, 1300);
  }

  function hideOverlay(){
    if(!overlayShown) return;
    overlayShown = false;
    const overlay = $('envOverlay');
    if(!overlay) return;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden','true');
    document.body.classList.remove('env-overlay-locked');
    const stage = $('envelopeStage');
    if(stage) stage.classList.remove('landed');
    setProgress(0);
    opened = false;
    const env = $('envelope');
    if(env) env.classList.remove('opened');
  }

  function spawnBackgroundEnvelopes(){
    const layer = $('bgFloatingEnvelopes');
    if(!layer) return;
    layer.innerHTML='';
    bgEnvelopes = [];
    const N = 14;
    const sizes = ['size-sm','','size-lg'];
    for(let i=0;i<N;i++){
      const e = document.createElement('div');
      const size = sizes[Math.floor(Math.random()*sizes.length)];
      e.className = 'bg-envelope ' + size + (Math.random()<0.4?' fade':'');
      const heart = document.createElement('div');
      heart.className = 'bg-envelope-heart';
      e.appendChild(heart);
      const xPct = Math.random()*92 + 4;
      const yPct = Math.random()*420;
      const baseRot = Math.random()*40 - 20;
      const rotSpeed = (Math.random()*0.6 + 0.3) * (Math.random() < 0.5 ? -1 : 1);
      const floatAmp = Math.random()*16 + 6;
      const floatPhase = Math.random()*Math.PI*2;
      e.style.left = xPct + '%';
      e.style.top  = yPct + 'vh';
      bgEnvelopes.push({el:e, baseRot, rotSpeed, floatAmp, floatPhase});
      layer.appendChild(e);
    }
  }

  function updateBackground(){
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const t = performance.now() / 1000;
    bgEnvelopes.forEach(({el, baseRot, rotSpeed, floatAmp, floatPhase})=>{
      const rot = baseRot + scrollY * rotSpeed * 0.4;
      const float = Math.sin(t * 1.3 + floatPhase) * floatAmp;
      el.style.setProperty('--rot', rot.toFixed(1)+'deg');
      el.style.setProperty('--float', float.toFixed(1)+'px');
    });
    scrollRaf = requestAnimationFrame(updateBackground);
  }

  function onScroll(){
    if(!mainReady) return;
    if(!userScrolled){
      // mark first real scroll only after main site is shown — prevents
      // the trigger from firing while the opening cinematic is still on screen
      userScrolled = true;
      return;
    }
    if(overlayShown) return;
    const doc = document.documentElement;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 1;
    const fullHeight = Math.max(
      doc.scrollHeight, document.body.scrollHeight,
      doc.offsetHeight, document.body.offsetHeight
    );
    const distanceFromBottom = fullHeight - (scrollY + vh);
    if(distanceFromBottom <= 30){
      showOverlay();
    }
  }

  function markReady(){
    // called by main.js after the opening cinematic finishes and main is shown
    mainReady = true;
    userScrolled = false;
  }

  function bindOverlayClose(){
    const overlay = $('envOverlay');
    if(!overlay) return;
    overlay.addEventListener('click', hideOverlay);
    document.addEventListener('keydown', (e)=>{
      if(overlayShown && e.key === 'Escape') hideOverlay();
    });
  }

  function init(){
    applyMessage();
    setProgress(0);
    spawnBackgroundEnvelopes();
    bindOverlayClose();
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll);
    requestAnimationFrame(onScroll);
    if(scrollRaf) cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(updateBackground);
  }

  function refresh(){ applyMessage(); }

  document.addEventListener('DOMContentLoaded', init);

  return { init, refresh, show:showOverlay, hide:hideOverlay, markReady };
})();
