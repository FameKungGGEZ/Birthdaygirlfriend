/* =========================================================
   albums.js — scrapbook + viewer
   ========================================================= */
window.Albums = (function(){

  function renderHomeAlbums(){
    const grid = document.getElementById('albumsGrid');
    if(!grid) return;
    grid.innerHTML='';
    const s = AppStore.get();
    const albums = s.albums || [];
    albums.forEach(a=>{
      const card = document.createElement('div');
      card.className = 'album-card' + (a.locked ? ' locked' : '');
      card.dataset.id = a.id;

      const photos = a.photos || [];
      const cover = photos[0] || '';
      const rest = photos.slice(1, 5);

      const pagesHtml = rest.length
        ? rest.map((src,i)=>`<div class="album-page album-page-${i+1}" style="background-image:url('${escAttr(src)}')"></div>`).join('')
        : (a.locked ? '' : '<div class="album-page album-page-1 empty">ยังไม่มีรูปเพิ่ม</div>');

      card.innerHTML = `
        <div class="album-book">
          <div class="album-pages">${pagesHtml}</div>
          <div class="album-cover">
            <div class="album-tape"></div>
            <div class="album-sticker">${a.sticker || (a.locked ? '🔒' : '🌸')}</div>
            <div class="album-thumb${cover? '' : ' empty'}" ${cover? `style="background-image:url('${escAttr(cover)}')"` : ''}>
              ${cover ? '' : (a.locked ? '🔒' : 'no photo yet')}
            </div>
            <div class="album-name${a.locked ? ' locked' : ''}">${esc(a.name||'Album')}</div>
          </div>
        </div>
      `;
      card.addEventListener('click', ()=>openViewer(a.id));
      grid.appendChild(card);
    });
  }

  function openViewer(id){
    const s = AppStore.get();
    const a = (s.albums||[]).find(x=>x.id===id);
    const modal = document.getElementById('albumModal');
    const titleEl = document.getElementById('albumViewerTitle');
    const grid = document.getElementById('albumViewerGrid');
    const lockMsg = document.getElementById('albumLockedMsg');
    if(!a){return}

    titleEl.textContent = a.name || 'Album';
    grid.innerHTML='';
    if(a.locked){
      grid.classList.add('hidden');
      lockMsg.classList.remove('hidden');
    } else {
      grid.classList.remove('hidden');
      lockMsg.classList.add('hidden');
      const photos = a.photos || [];
      if(photos.length === 0){
        const ph = document.createElement('div');
        ph.className='photo empty';
        ph.textContent = 'ยังไม่มีรูปในอัลบั้มนี้';
        grid.appendChild(ph);
      } else {
        photos.forEach((src,i)=>{
          const el = document.createElement('div');
          el.className='photo';
          el.style.setProperty('--rot',((i%2===0?-1:1)*(1+Math.random()*2))+'deg');
          el.style.backgroundImage = `url('${escAttr(src)}')`;
          grid.appendChild(el);
        });
      }
    }
    modal.classList.add('active');
  }

  function esc(s){return String(s||'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))}
  function escAttr(s){return String(s||'').replace(/'/g,"\\'")}

  return {renderHomeAlbums, openViewer};
})();
