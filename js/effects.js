/* =========================================================
   effects.js — petals, fireflies, cake sparkles
   ========================================================= */
window.Effects = (function(){

  function spawnPetals(){
    const layer = document.getElementById('petals');
    if(!layer) return;
    layer.innerHTML='';
    const s = AppStore.get();
    const count = +s.petalCount || 0;
    for(let i=0;i<count;i++){
      const p = document.createElement('div');
      p.className='petal';
      const x = Math.random()*100;
      const dx = (Math.random()*60-30) + 'vw';
      const d = (12+Math.random()*16)/(+s.animSpeed||1);
      const delay = Math.random()*d;
      const r = Math.random()*360;
      const scale = 0.6 + Math.random()*1.2;
      p.style.setProperty('--x', x+'%');
      p.style.setProperty('--dx', dx);
      p.style.setProperty('--d', d+'s');
      p.style.setProperty('--delay', '-'+delay+'s');
      p.style.setProperty('--r', r+'deg');
      p.style.transform = `scale(${scale}) rotate(${r}deg)`;
      layer.appendChild(p);
    }
  }

  function spawnFireflies(){
    const layer = document.getElementById('fireflies');
    if(!layer) return;
    layer.innerHTML='';
    const s = AppStore.get();
    const count = +s.fireflyCount || 0;
    for(let i=0;i<count;i++){
      const f = document.createElement('div');
      f.className='firefly';
      const x = Math.random()*100;
      const y = 30 + Math.random()*60;
      const dx = (Math.random()*100 - 50) + 'px';
      const dy = (Math.random()*-80 - 20) + 'px';
      const d = (8+Math.random()*10)/(+s.animSpeed||1);
      const delay = Math.random()*d;
      const scale = 0.6 + Math.random()*1.4;
      f.style.setProperty('--x', x+'%');
      f.style.setProperty('--y', y+'%');
      f.style.setProperty('--dx', dx);
      f.style.setProperty('--dy', dy);
      f.style.setProperty('--d', d+'s');
      f.style.setProperty('--delay', '-'+delay+'s');
      f.style.transform = `scale(${scale})`;
      layer.appendChild(f);
    }
  }

  function spawnCakeParticles(){
    const layer = document.getElementById('cakeParticles');
    if(!layer) return;
    layer.innerHTML='';
    const s = AppStore.get();
    const N = Math.max(8, Math.round((+s.petalCount||30)*0.4));
    for(let i=0;i<N;i++){
      const c = document.createElement('div');
      c.className='cp';
      c.style.setProperty('--x', (Math.random()*100)+'%');
      c.style.setProperty('--delay','-'+(Math.random()*4)+'s');
      c.style.animationDuration = (3+Math.random()*3)+'s';
      layer.appendChild(c);
    }
  }

  function applyVisualVars(){
    const s = AppStore.get();
    const root = document.documentElement.style;
    root.setProperty('--c-primary', s.colorPrimary || '#ff8fb1');
    root.setProperty('--c-accent',  s.colorAccent  || '#ffd29a');
    root.setProperty('--glow', s.glowIntensity ?? 0.85);
    const speed = +s.animSpeed || 1;
    root.setProperty('--anim-speed', speed);
    // global animation rate via *
    document.documentElement.style.setProperty('animation-duration-ratio', String(1/speed));
  }

  function rebuildAll(){
    applyVisualVars();
    spawnPetals();
    spawnFireflies();
    spawnCakeParticles();
  }

  return {spawnPetals,spawnFireflies,spawnCakeParticles,applyVisualVars,rebuildAll};
})();
