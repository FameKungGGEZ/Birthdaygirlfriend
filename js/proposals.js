/* =========================================================
   proposals.js — opening cinematic of 51 proposals
   - 1-50: image-only, very fast montage with date label
   - 51: dramatic slow climax with text + sub
   ========================================================= */
window.OpeningCinematic = (function(){
  const TOTAL = 51;
  const FINAL_IDX = TOTAL - 1; // 50
  const stage = ()=>document.getElementById('proposal-stage');
  const opening = ()=>document.getElementById('opening-scene');

  let timeline = null;
  let onDone = null;
  let cardsCache = [];

  function buildMontageCard(idx, p){
    const card = document.createElement('div');
    card.className = 'proposal-card montage';

    const num = document.createElement('div');
    num.className = 'pc-num';
    num.textContent = `Day ${idx+1}`;
    card.appendChild(num);

    if(p.img){
      const img = document.createElement('img');
      img.className = 'pc-img';
      img.src = p.img;
      img.alt = `Day ${idx+1}`;
      img.loading = 'eager';
      card.appendChild(img);
    } else {
      const ph = document.createElement('div');
      ph.className = 'pc-img pc-img-empty';
      ph.textContent = '💌';
      card.appendChild(ph);
    }

    if(p.dateLabel || p.date){
      const dt = document.createElement('div');
      dt.className = 'pc-date';
      dt.textContent = p.dateLabel || p.date;
      card.appendChild(dt);
    }

    return card;
  }

  function buildFinalCard(p){
    const card = document.createElement('div');
    card.className = 'proposal-card final';
    const state = AppStore.get();

    const num = document.createElement('div');
    num.className = 'pc-num';
    num.textContent = `Proposal #${TOTAL}`;
    card.appendChild(num);

    const txt = document.createElement('div');
    txt.className = 'pc-text';
    txt.textContent = state.finalTitle || 'THE 51ST PROPOSAL';
    card.appendChild(txt);

    const sub = document.createElement('div');
    sub.className = 'pc-sub';
    sub.textContent = state.finalSubtitle || 'Will you continue walking into the future with me?';
    card.appendChild(sub);

    return card;
  }

  function spawnParticles(){
    const layer = document.getElementById('opening-particles');
    if(!layer) return;
    layer.innerHTML='';
    const N = 50;
    for(let i=0;i<N;i++){
      const isHeart = i % 4 === 0;
      const p = document.createElement('div');
      p.className = 'op-particle' + (isHeart ? ' op-heart' : '');
      if(isHeart) p.textContent = '♥';
      p.style.left = Math.random()*100+'%';
      p.style.top = Math.random()*100+'%';
      p.style.animation = `opParticle ${4+Math.random()*5}s ease-in-out ${Math.random()*4}s infinite`;
      layer.appendChild(p);
    }
    if(!document.getElementById('opStyles')){
      const s = document.createElement('style');
      s.id='opStyles';
      s.textContent = `
        @keyframes opParticle{
          0%,100%{opacity:0;transform:translate(0,0) scale(.6)}
          30%{opacity:1}
          50%{transform:translate(20px,-30px) scale(1.2)}
          70%{opacity:1}
        }`;
      document.head.appendChild(s);
    }
    // Falling petals layer
    const petalLayer = document.getElementById('opening-petals');
    if(petalLayer){
      petalLayer.innerHTML='';
      const PN = 24;
      for(let i=0;i<PN;i++){
        const el = document.createElement('div');
        el.className='op-petal';
        const x = Math.random()*100;
        const dx = (Math.random()*60-30) + 'vw';
        const d = 6+Math.random()*8;
        const delay = Math.random()*d;
        const r = Math.random()*360;
        const scale = 0.6 + Math.random()*1.4;
        el.style.setProperty('--x', x+'%');
        el.style.setProperty('--dx', dx);
        el.style.setProperty('--d', d+'s');
        el.style.setProperty('--delay', '-'+delay+'s');
        el.style.transform = `scale(${scale}) rotate(${r}deg)`;
        petalLayer.appendChild(el);
      }
    }
  }

  function play(callback){
    onDone = callback;
    const state = AppStore.get();
    const list = state.proposals.slice(0, TOTAL);
    const stg = stage();
    stg.innerHTML='';
    cardsCache = list.map((p,i)=>{
      const c = i === FINAL_IDX ? buildFinalCard(p) : buildMontageCard(i, p);
      stg.appendChild(c);
      return c;
    });
    spawnParticles();
    // start a steady star rain that uses the cards already shown
    startMontageStars();

    if(timeline){timeline.kill();timeline=null;}
    timeline = gsap.timeline({
      onComplete: ()=>finish()
    });

    // Montage 1 → 50: first 10 cards visible, then accelerate hard to lightning
    cardsCache.slice(0, FINAL_IDX).forEach((card, i)=>{
      const meta = list[i];
      let inDur, outDur;
      if(i < 10){
        // 1 → 10 : easy to read, gently speeding up
        const t = i / 9;
        inDur  = 0.22 - t * 0.08;   // .22 → .14
        outDur = 0.10 - t * 0.04;   // .10 → .06
      } else {
        // 11 → 50 : crash through them — true blink-and-miss
        const t = (i - 10) / (FINAL_IDX - 11);
        inDur  = 0.06 - t * 0.04;   // .06 → .02
        outDur = 0.04 - t * 0.025;  // .04 → .015
      }
      timeline.fromTo(card,
        {opacity:0, scale:.86, filter:"blur(6px)", y:14},
        {opacity:1, scale:1.04, filter:"blur(0px)", y:0,
          duration:inDur, ease:"power2.out",
          onStart:()=>{ flashCard(card); markShown(meta, i); }
        });
      timeline.to(card,
        {opacity:0, scale:1.10, filter:"blur(8px)",
          duration:outDur, ease:"power2.in"
        });
    });

    // Slow climactic 51st — full reveal
    const final = cardsCache[FINAL_IDX];
    timeline.to({}, {duration:0.5});
    timeline.fromTo(final,
      {opacity:0, scale:.5, filter:"blur(20px)", y:60},
      {opacity:1, scale:1, filter:"blur(0px)", y:0,
        duration:1.8, ease:"power3.out"
      });
    timeline.to(final, {scale:1.04, duration:1.4, ease:"sine.inOut", yoyo:true, repeat:1});
    timeline.to({}, {duration:1.6});
    timeline.to(opening(), {opacity:0, duration:1.2, ease:"power2.inOut", onStart:stopMontageStars});
  }

  // shooting-star pool of cards already revealed in the montage
  let shownPool = [];
  let starInterval = null;
  function markShown(meta, idx){
    if(meta && meta.img){
      shownPool.push({src:meta.img, label: meta.dateLabel || meta.date || `Day ${idx+1}`});
    }
  }
  function startMontageStars(){
    shownPool = [];
    if(starInterval) clearInterval(starInterval);
    // match the homepage (dark mode) cadence: max 3 stars, ~2.2s spawn rate
    starInterval = setInterval(()=>{
      if(shownPool.length === 0) return;
      const layer = document.getElementById('opening-stars');
      if(!layer) return;
      const live = layer.querySelectorAll('.opening-shoot-star').length;
      if(live >= 3) return;
      const pick = shownPool[Math.floor(Math.random()*shownPool.length)];
      flingStar(pick, layer);
    }, 2200);
  }
  function stopMontageStars(){
    if(starInterval){ clearInterval(starInterval); starInterval = null; }
  }

  function flingStar(meta, layer){
    if(!layer || !meta || !meta.src) return;
    const star = document.createElement('div');
    star.className = 'opening-shoot-star';
    const halo = document.createElement('div');
    halo.className = 'shoot-halo';
    star.appendChild(halo);
    const img = document.createElement('img');
    img.src = meta.src;
    img.loading = 'eager';
    star.appendChild(img);
    const sparkle = document.createElement('div');
    sparkle.className = 'shoot-sparkle';
    star.appendChild(sparkle);
    const label = document.createElement('div');
    label.className = 'shoot-label';
    label.textContent = meta.label || '';
    star.appendChild(label);

    // try to keep horizontal spacing from previous spawn
    const lastX = parseFloat(layer.dataset.lastX || '50');
    let startX;
    let tries = 0;
    do {
      startX = Math.random()*100;
      tries++;
    } while(Math.abs(startX - lastX) < 12 && tries < 4);
    layer.dataset.lastX = String(startX);

    const startY = -10 - Math.random()*10;
    const endX   = startX + (Math.random()*8 - 4);
    const endY   = 110 + Math.random()*10;
    const rot    = Math.random()*180 + 90;
    const scale  = 0.55 + Math.random()*0.4;
    const dur    = 4.5 + Math.random()*2.5; // match homepage cadence

    // Use vw/vh so the values are tied to viewport, not the star's own size
    star.style.setProperty('--sx', startX+'vw');
    star.style.setProperty('--sy', startY+'vh');
    star.style.setProperty('--ex', endX+'vw');
    star.style.setProperty('--ey', endY+'vh');
    star.style.setProperty('--rot', rot+'deg');
    star.style.setProperty('--scale', scale);
    star.style.setProperty('--dur', dur+'s');
    layer.appendChild(star);
    setTimeout(()=>star.remove(), dur*1000+200);
  }

  function flashCard(card){
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
  }

  function finish(){
    const op = opening();
    if(op){op.style.display='none'}
    if(onDone) onDone();
  }

  function skip(){
    if(timeline){timeline.kill()}
    gsap.to(opening(),{opacity:0,duration:.4,ease:"power2.inOut",onComplete:finish});
  }

  document.addEventListener('click',(e)=>{
    if(e.target && e.target.id==='opening-skip') skip();
  });

  return {play, skip};
})();
