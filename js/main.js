/* =========================================================
   main.js — boot + applyState glue
   ========================================================= */
window.Main = (function(){

  function applyState(){
    const s = AppStore.get();

    // top texts
    setText('site-title', s.siteTitle);
    setText('label-school', s.leftLabel);
    setText('label-wedding', s.rightLabel);
    setText('firstTalkLabel', s.firstTalkLabel);
    setText('firstTalkDate', s.firstTalkDate);
    setText('relStartLabel', s.relStartLabel);
    setText('relStartDate', s.relStartDate);
    setText('albumsTitle', s.albumsTitle);
    document.getElementById('siteFooter').innerHTML = s.footerText || '';

    // cake age — used by HBD overlay headline
    const hbdYear = document.querySelector('.hbd-year');
    if(hbdYear) hbdYear.textContent = (s.cakeAge || '17').toString();

    // images
    const imgSchool = document.getElementById('img-school');
    const phSchool = document.getElementById('ph-school');
    if(s.schoolImg){
      imgSchool.src = s.schoolImg; imgSchool.style.display='block';
      phSchool.style.display='none';
    } else {
      imgSchool.removeAttribute('src'); imgSchool.style.display='none';
      phSchool.style.display='grid';
    }
    const imgWed = document.getElementById('img-wedding');
    const phWed = document.getElementById('ph-wedding');
    if(s.weddingImg){
      imgWed.src = s.weddingImg; imgWed.style.display='block';
      phWed.style.display='none';
    } else {
      imgWed.removeAttribute('src'); imgWed.style.display='none';
      phWed.style.display='grid';
    }

    // visual vars + effects
    Effects.applyVisualVars();

    // albums
    Albums.renderHomeAlbums();

    // envelope letter text
    if(window.Envelope && Envelope.refresh) Envelope.refresh();
  }

  function setText(id,v){
    const el = document.getElementById(id);
    if(el) el.textContent = v ?? '';
  }

  // ---------- music ----------
  function applyMusic(){
    const s = AppStore.get();
    const audio = document.getElementById('bgm');
    if(!audio) return;
    const src = s.musicSrc || 'assets/music/bgm.mp3';
    if(src && audio.src !== src && !audio.src.endsWith(src)){
      audio.src = src;
    }
    audio.volume = parseFloat(s.musicVolume ?? 0.5);
  }

  function tryAutoplayMusic(){
    const s = AppStore.get();
    const audio = document.getElementById('bgm');
    if(!audio || !audio.src) return;
    if(s.musicAutoplay === 'yes'){
      audio.play().catch(()=>{
        const resume = ()=>{audio.play().catch(()=>{});window.removeEventListener('click',resume);window.removeEventListener('keydown',resume);window.removeEventListener('touchstart',resume);};
        window.addEventListener('click',resume,{once:true});
        window.addEventListener('keydown',resume,{once:true});
        window.addEventListener('touchstart',resume,{once:true});
      });
    }
  }

  function bindMusicToggle(){
    const btn = document.getElementById('music-toggle');
    const audio = document.getElementById('bgm');
    if(!btn || !audio) return;
    btn.addEventListener('click', ()=>{
      if(!audio.src){ alert('ยังไม่มีเพลง — เปิดตั้งค่า > เพลง เพื่ออัพโหลด'); return; }
      // don't fight the birthday overlay
      if(window.Birthday && Birthday.isActive && Birthday.isActive()) return;
      if(audio.paused) audio.play().catch(()=>{});
      else audio.pause();
    });
  }

  function showMain(){
    const main = document.getElementById('main-site');
    main.classList.remove('hidden');
    main.classList.add('fade-in');
    LiveTimeline.start();
    // bgm already started during opening; ensure it stays on
    tryAutoplayMusic();
    // tell the envelope module the main site is now visible — it will only
    // start watching for "scrolled to bottom" after this point.
    if(window.Envelope && Envelope.markReady) Envelope.markReady();
  }

  function replayOpening(){
    const op = document.getElementById('opening-scene');
    op.style.display='flex';
    op.style.opacity='1';
    OpeningCinematic.play(()=>{});
  }

  function boot(){
    applyState();
    applyMusic();
    Effects.rebuildAll();
    Admin.init();
    bindMusicToggle();
    // start bgm during the opening cinematic so the user hears it from frame 0
    tryAutoplayMusic();
    OpeningCinematic.play(showMain);
  }

  document.addEventListener('DOMContentLoaded', boot);

  return {applyState, applyMusic, replayOpening};
})();
