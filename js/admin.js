/* =========================================================
   admin.js — full dashboard wiring
   ========================================================= */
window.Admin = (function(){

  // ---------- helpers ----------
  function fileToDataURL(file, max=1600){
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = e=>{
        const img = new Image();
        img.onload = ()=>{
          // resize if needed to keep storage usage sane
          let {width:w, height:h} = img;
          if(w>max || h>max){
            const ratio = Math.min(max/w, max/h);
            w = Math.round(w*ratio);
            h = Math.round(h*ratio);
            const canvas = document.createElement('canvas');
            canvas.width=w;canvas.height=h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img,0,0,w,h);
            resolve(canvas.toDataURL('image/png',0.9));
          } else {
            resolve(e.target.result);
          }
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function audioToDataURL(file){
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ---------- TEXT TAB ----------
  function bindTextInputs(){
    document.querySelectorAll('[data-pane="texts"] [data-key]').forEach(input=>{
      const k = input.dataset.key;
      const s = AppStore.get();
      input.value = s[k] ?? '';
      input.addEventListener('input', ()=>{
        AppStore.set(k, input.value);
        Main.applyState();
      });
    });
  }

  // ---------- IMAGE TAB ----------
  function bindImageInputs(){
    const slots = ['schoolImg','weddingImg'];
    const previews = {schoolImg:'prevSchool', weddingImg:'prevWedding'};
    const refresh = ()=>{
      const s = AppStore.get();
      slots.forEach(k=>{
        const el = document.getElementById(previews[k]);
        if(el){
          el.style.backgroundImage = s[k] ? `url('${s[k]}')` : '';
        }
      });
    };
    refresh();

    document.querySelectorAll('[data-imgkey]').forEach(inp=>{
      inp.addEventListener('change', async (e)=>{
        const f = e.target.files[0]; if(!f) return;
        const dataUrl = await fileToDataURL(f, 1400);
        AppStore.set(inp.dataset.imgkey, dataUrl);
        Main.applyState();
        refresh();
      });
    });
    document.querySelectorAll('[data-clear]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        AppStore.set(btn.dataset.clear,'');
        Main.applyState();
        refresh();
      });
    });
  }

  // ---------- PROPOSALS TAB ----------
  function renderProposalEditors(){
    const grid = document.getElementById('proposalsEditGrid');
    if(!grid) return;
    grid.innerHTML='';
    const s = AppStore.get();
    s.proposals.forEach((p,i)=>{
      const isFinal = i === (AppStore.TOTAL - 1);
      const card = document.createElement('div');
      card.className='proposal-edit-card';
      card.innerHTML = `
        <div class="num">Day ${i+1}${isFinal?' ✨ (Final)':''}</div>
        <textarea data-pi="${i}" data-pf="text" placeholder="${isFinal?'ข้อความหลัก (เว้นว่าง = ใช้จาก finalTitle)':'ข้อความ (เลือกใส่หรือไม่ก็ได้)'}">${escapeHtml(p.text||'')}</textarea>
        <input type="text" data-pi="${i}" data-pf="dateLabel" placeholder="เช่น ${isFinal?'(ไม่ต้อง)':'27 มี.ค. 2569'}" value="${escAttrSafe(p.dateLabel||'')}" style="margin-top:6px;width:100%;padding:6px 8px;border:1px solid #ffd9e3;border-radius:8px;font-size:12px"/>
        <div class="pe-img" style="${p.img? `background-image:url('${escAttrSafe(p.img)}')` : ''}"></div>
        <div class="pe-actions">
          <input type="file" accept="image/*" data-pi="${i}" data-pf="img"/>
          <button class="btn-ghost" data-clearimg="${i}">ลบรูป</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('textarea[data-pi],input[type=text][data-pi]').forEach(el=>{
      el.addEventListener('input', ()=>{
        const i = +el.dataset.pi;
        const f = el.dataset.pf;
        const s = AppStore.get();
        s.proposals[i][f] = el.value;
        AppStore.save();
      });
    });
    grid.querySelectorAll('input[type=file][data-pi]').forEach(inp=>{
      inp.addEventListener('change', async (e)=>{
        const f = e.target.files[0]; if(!f) return;
        const i = +inp.dataset.pi;
        const data = await fileToDataURL(f, 1200);
        const s = AppStore.get();
        s.proposals[i].img = data;
        AppStore.save();
        renderProposalEditors();
      });
    });
    grid.querySelectorAll('[data-clearimg]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const i = +b.dataset.clearimg;
        const s = AppStore.get();
        s.proposals[i].img = '';
        AppStore.save();
        renderProposalEditors();
      });
    });

    const fillBtn = document.getElementById('proposalAddDefaults');
    if(fillBtn){
      fillBtn.onclick = ()=>{
        const s = AppStore.get();
        const def = AppStore.defaultProposals;
        def.forEach((d,i)=>{
          if(!s.proposals[i]) s.proposals[i] = {};
          if(!s.proposals[i].img) s.proposals[i].img = d.img || '';
          if(!s.proposals[i].date) s.proposals[i].date = d.date || '';
          if(!s.proposals[i].dateLabel) s.proposals[i].dateLabel = d.dateLabel || '';
        });
        AppStore.save();
        renderProposalEditors();
      };
    }
  }

  // ---------- ALBUM TAB ----------
  function renderAlbumEditors(){
    const list = document.getElementById('albumsEditList');
    if(!list) return;
    list.innerHTML='';
    const s = AppStore.get();
    (s.albums||[]).forEach((a,idx)=>{
      const card = document.createElement('div');
      card.className='album-edit-card';
      card.innerHTML = `
        <div class="album-edit-row">
          <label>ชื่ออัลบั้ม
            <input value="${escAttrSafe(a.name||'')}" data-al="${idx}" data-af="name"/>
          </label>
          <label>สติกเกอร์
            <input value="${escAttrSafe(a.sticker||'')}" data-al="${idx}" data-af="sticker"/>
          </label>
          <label>สถานะ
            <select data-al="${idx}" data-af="locked">
              <option value="false" ${!a.locked?'selected':''}>ปลดล็อค</option>
              <option value="true" ${a.locked?'selected':''}>ล็อค</option>
            </select>
          </label>
          <label>&nbsp;
            <button class="btn-danger" data-aldel="${idx}">ลบ</button>
          </label>
        </div>
        <div class="album-edit-photos" data-photos="${idx}"></div>
      `;
      list.appendChild(card);

      const photoGrid = card.querySelector(`[data-photos="${idx}"]`);
      (a.photos||[]).forEach((src,pi)=>{
        const ph = document.createElement('div');
        ph.className='album-edit-photo';
        ph.style.backgroundImage = `url('${src}')`;
        ph.innerHTML = `<button data-rmphoto="${idx}|${pi}">×</button>`;
        photoGrid.appendChild(ph);
      });
      const addBtn = document.createElement('label');
      addBtn.className='album-edit-add';
      addBtn.innerHTML = `+<input type="file" accept="image/*" multiple data-addphoto="${idx}"/>`;
      photoGrid.appendChild(addBtn);
    });

    list.querySelectorAll('input[data-al],select[data-al]').forEach(inp=>{
      inp.addEventListener('input', ()=>{
        const i = +inp.dataset.al;
        const f = inp.dataset.af;
        const s = AppStore.get();
        if(f==='locked') s.albums[i].locked = inp.value==='true';
        else s.albums[i][f] = inp.value;
        AppStore.save();
        Albums.renderHomeAlbums();
      });
    });

    list.querySelectorAll('[data-aldel]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const i = +b.dataset.aldel;
        if(!confirm('ลบอัลบั้มนี้?')) return;
        const s = AppStore.get();
        s.albums.splice(i,1);
        AppStore.save();
        renderAlbumEditors();
        Albums.renderHomeAlbums();
      });
    });

    list.querySelectorAll('[data-rmphoto]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const [ai,pi] = b.dataset.rmphoto.split('|').map(Number);
        const s = AppStore.get();
        s.albums[ai].photos.splice(pi,1);
        AppStore.save();
        renderAlbumEditors();
        Albums.renderHomeAlbums();
      });
    });

    list.querySelectorAll('[data-addphoto]').forEach(inp=>{
      inp.addEventListener('change', async (e)=>{
        const ai = +inp.dataset.addphoto;
        const files = Array.from(e.target.files||[]);
        const s = AppStore.get();
        for(const f of files){
          const url = await fileToDataURL(f, 1200);
          s.albums[ai].photos = s.albums[ai].photos || [];
          s.albums[ai].photos.push(url);
        }
        AppStore.save();
        renderAlbumEditors();
        Albums.renderHomeAlbums();
      });
    });

    const addBtn = document.getElementById('albumAdd');
    if(addBtn){
      addBtn.onclick = ()=>{
        const s = AppStore.get();
        const id = 'a'+Math.random().toString(36).slice(2,7);
        s.albums.push({id, name:'อัลบั้มใหม่', sticker:'💖', locked:false, photos:[]});
        AppStore.save();
        renderAlbumEditors();
        Albums.renderHomeAlbums();
      };
    }
  }

  // ---------- VISUAL TAB ----------
  function bindVisualInputs(){
    document.querySelectorAll('[data-pane="visual"] [data-key]').forEach(input=>{
      const k = input.dataset.key;
      const s = AppStore.get();
      input.value = s[k] ?? '';
      input.addEventListener('input', ()=>{
        let v = input.value;
        if(input.type==='range' || input.type==='number') v = parseFloat(v);
        AppStore.set(k, v);
        Effects.rebuildAll();
      });
    });
  }

  // ---------- MUSIC TAB ----------
  function bindMusicInputs(){
    document.querySelectorAll('[data-pane="music"] [data-key]').forEach(input=>{
      const k = input.dataset.key;
      const s = AppStore.get();
      input.value = s[k] ?? '';
      input.addEventListener('input', ()=>{
        let v = input.value;
        if(input.type==='range') v = parseFloat(v);
        AppStore.set(k, v);
        Main.applyMusic();
      });
    });
    const upload = document.getElementById('musicUpload');
    if(upload){
      upload.addEventListener('change', async (e)=>{
        const f = e.target.files[0]; if(!f) return;
        const data = await audioToDataURL(f);
        AppStore.set('musicSrc', data);
        Main.applyMusic();
        alert('อัพโหลดเพลงพื้นหลังเรียบร้อย ✓');
      });
    }
    const hbdUpload = document.getElementById('hbdUpload');
    if(hbdUpload){
      hbdUpload.addEventListener('change', async (e)=>{
        const f = e.target.files[0]; if(!f) return;
        const data = await audioToDataURL(f);
        AppStore.set('happyBirthdaySrc', data);
        alert('อัพโหลดเพลงวันเกิดเรียบร้อย ✓');
      });
    }
  }

  // ---------- DATA TAB ----------
  function bindDataActions(){
    document.getElementById('dataExport').onclick = ()=>{
      const s = AppStore.get();
      const blob = new Blob([JSON.stringify(s,null,2)],{type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'proposal52-data.json';
      a.click(); URL.revokeObjectURL(url);
    };
    document.getElementById('dataImport').onchange = (e)=>{
      const f = e.target.files[0]; if(!f) return;
      const reader = new FileReader();
      reader.onload = ()=>{
        try{
          const obj = JSON.parse(reader.result);
          AppStore.update(obj);
          Main.applyState();
          renderProposalEditors();
          renderAlbumEditors();
          bindTextInputs();
          bindVisualInputs();
          bindMusicInputs();
          Albums.renderHomeAlbums();
          alert('นำเข้าข้อมูลสำเร็จ ✓');
        }catch(err){ alert('ไฟล์ไม่ถูกต้อง'); }
      };
      reader.readAsText(f);
    };
    document.getElementById('dataReset').onclick = ()=>{
      if(!confirm('รีเซ็ตทุกอย่างกลับค่าเริ่มต้น?')) return;
      AppStore.reset();
      Main.applyState();
      renderProposalEditors();
      renderAlbumEditors();
      bindTextInputs();
      bindVisualInputs();
      bindMusicInputs();
      Albums.renderHomeAlbums();
    };
    document.getElementById('replayOpening').onclick = ()=>{
      closeAdmin();
      Main.replayOpening();
    };
  }

  // ---------- TABS ----------
  function setupTabs(){
    document.querySelectorAll('.tab-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        document.querySelectorAll('.tab-btn').forEach(x=>x.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        const pane = document.querySelector(`[data-pane="${b.dataset.tab}"]`);
        if(pane) pane.classList.add('active');
      });
    });
  }

  // ---------- OPEN/CLOSE ----------
  function openAdmin(){
    document.getElementById('adminModal').classList.add('active');
    bindTextInputs();
    bindVisualInputs();
    bindMusicInputs();
    renderProposalEditors();
    renderAlbumEditors();
  }
  function closeAdmin(){
    document.getElementById('adminModal').classList.remove('active');
  }

  function init(){
    setupTabs();
    bindImageInputs();
    bindDataActions();
    document.getElementById('settings-btn').addEventListener('click', openAdmin);
    document.querySelectorAll('[data-close]').forEach(el=>{
      el.addEventListener('click', ()=>{
        const id = el.dataset.close;
        document.getElementById(id).classList.remove('active');
      });
    });
    // ESC to close modals
    window.addEventListener('keydown', (e)=>{
      if(e.key==='Escape'){
        document.querySelectorAll('.modal.active').forEach(m=>m.classList.remove('active'));
      }
    });
  }

  // ---------- helpers ----------
  function escapeHtml(s){return String(s||'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))}
  function escAttrSafe(s){return String(s||'').replace(/"/g,'&quot;')}

  return {init, openAdmin, closeAdmin};
})();
