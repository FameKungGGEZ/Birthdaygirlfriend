/* =========================================================
   storage.js — central state, persistence and defaults
   ========================================================= */
window.AppStore = (function(){
  const KEY = 'proposal52_state_v5';
  const TOTAL = 51;

  // Generated from the user's wedding screenshots (Mar 27 → May 26 2026, ~50 days)
  const proposalImageMap = [
    {file:'01.webp', date:'2026-03-27'},
    {file:'02.webp', date:'2026-03-28'},
    {file:'03.webp', date:'2026-03-29'},
    {file:'04.webp', date:'2026-03-31'},
    {file:'05.webp', date:'2026-03-31'},
    {file:'06.webp', date:'2026-04-02'},
    {file:'07.webp', date:'2026-04-06'},
    {file:'08.webp', date:'2026-04-07'},
    {file:'09.jpg',  date:'2026-04-08'},
    {file:'10.webp', date:'2026-04-09'},
    {file:'11.webp', date:'2026-04-11'},
    {file:'12.webp', date:'2026-04-12'},
    {file:'13.webp', date:'2026-04-13'},
    {file:'14.webp', date:'2026-04-14'},
    {file:'15.webp', date:'2026-04-15'},
    {file:'16.webp', date:'2026-04-16'},
    {file:'17.webp', date:'2026-04-16'},
    {file:'18.webp', date:'2026-04-17'},
    {file:'19.webp', date:'2026-04-18'},
    {file:'20.webp', date:'2026-04-19'},
    {file:'21.webp', date:'2026-04-20'},
    {file:'22.webp', date:'2026-04-21'},
    {file:'23.webp', date:'2026-04-22'},
    {file:'24.webp', date:'2026-04-24'},
    {file:'25.webp', date:'2026-04-26'},
    {file:'26.webp', date:'2026-04-28'},
    {file:'27.webp', date:'2026-04-29'},
    {file:'28.webp', date:'2026-04-30'},
    {file:'29.webp', date:'2026-05-01'},
    {file:'30.webp', date:'2026-05-02'},
    {file:'31.webp', date:'2026-05-03'},
    {file:'32.webp', date:'2026-05-03'},
    {file:'33.webp', date:'2026-05-05'},
    {file:'34.webp', date:'2026-05-07'},
    {file:'35.webp', date:'2026-05-08'},
    {file:'36.webp', date:'2026-05-10'},
    {file:'37.webp', date:'2026-05-11'},
    {file:'38.webp', date:'2026-05-12'},
    {file:'39.webp', date:'2026-05-12'},
    {file:'40.webp', date:'2026-05-15'},
    {file:'41.webp', date:'2026-05-16'},
    {file:'42.webp', date:'2026-05-17'},
    {file:'43.webp', date:'2026-05-17'},
    {file:'44.webp', date:'2026-05-18'},
    {file:'45.webp', date:'2026-05-19'},
    {file:'46.webp', date:'2026-05-20'},
    {file:'47.webp', date:'2026-05-23'},
    {file:'48.webp', date:'2026-05-23'},
    {file:'49.webp', date:'2026-05-25'},
    {file:'50.webp', date:'2026-05-26'},
  ];

  const schoolAlbumPhotos = Array.from({length:15}, (_,i)=>
    `assets/images/albums/school/${String(i+1).padStart(2,'0')}.webp`);
  const chiangmaiAlbumPhotos = Array.from({length:4}, (_,i)=>
    `assets/images/albums/chiangmai/${String(i+1).padStart(2,'0')}.webp`);
  const TH_MONTHS = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  function fmtThaiDate(iso){
    if(!iso) return '';
    const d = new Date(iso);
    if(isNaN(d.getTime())) return iso;
    return `${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${d.getFullYear()+543}`;
  }

  const defaultProposals = proposalImageMap.map((m,i)=>({
    text: '',
    date: m.date,
    dateLabel: fmtThaiDate(m.date),
    img: 'assets/images/proposals/' + m.file,
  }));
  // Slot #51 — the climactic proposal (no image, dramatic text)
  defaultProposals.push({
    text: '',
    date: '',
    dateLabel: '',
    img: '',
  });

  const defaults = {
    siteTitle:"A Love Story",
    cakeAge:"17",
    leftLabel:"เริ่มต้นที่โรงเรียน",
    rightLabel:"เดินไปด้วยกันตลอดไป",
    firstTalkLabel:"FIRST CONVERSATION",
    firstTalkISO:"2025-04-13T16:49",
    firstTalkDate:"Friday 13 April 2025 · 16:49",
    relStartLabel:"RELATIONSHIP START",
    relStartISO:"2025-09-26",
    relStartDate:"26 September 2025",
    weddingISO:"",
    albumsTitle:"📖 Memory Scrapbook",
    footerText:'"We started as students, made memories together,<br/>and are slowly walking toward forever."',
    finalTitle:"สุขสันต์วันเกิดครับ",
    finalSubtitle:"ขอให้อยู่กับเค้าไปตลอดเลยนะ มีความสุขด้วยกันะอิๆ",
    envelopeMessage:"แต่งงานกันนะ\nสุขสันต์วันเกิดอายุ 17 ปีนะค่ะ ที่รัก\nไปปลดล็อคที่บนโลกด้วยกันนะอิๆ",

    schoolImg: "assets/images/school.png",
    weddingImg: "assets/images/wedding.png",

    colorPrimary:"#ff6fa3",
    colorAccent:"#ffc7d8",
    glowIntensity:0.95,
    animSpeed:1,
    petalCount:40,
    fireflyCount:30,

    musicSrc:"assets/music/bgm.mp3",
    happyBirthdaySrc:"assets/music/happy-birthday.mp3",
    musicVolume:0.5,
    musicAutoplay:"yes",

    proposals: structuredClone(defaultProposals),

    albums:[
      {id:"sch", name:"โรงเรียน", sticker:"🌸", locked:false, photos:[...schoolAlbumPhotos]},
      {id:"cm",  name:"เชียงใหม่", sticker:"⛰️", locked:false, photos:[...chiangmaiAlbumPhotos]},
      {id:"jp",  name:"Japan", sticker:"🗾", locked:true, photos:[]},
      {id:"ch",  name:"Switzerland", sticker:"🏔️", locked:true, photos:[]},
      {id:"fr",  name:"France", sticker:"🗼", locked:true, photos:[]}
    ]
  };

  let state = load();

  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(!raw) return structuredClone(defaults);
      const parsed = JSON.parse(raw);
      const merged = {...structuredClone(defaults),...parsed};
      // proposals: trim or fill to TOTAL
      if(!Array.isArray(merged.proposals)) merged.proposals = [];
      if(merged.proposals.length > TOTAL) merged.proposals = merged.proposals.slice(0, TOTAL);
      while(merged.proposals.length < TOTAL){
        merged.proposals.push(structuredClone(defaultProposals[merged.proposals.length] || {text:'',date:'',dateLabel:'',img:''}));
      }
      // backfill image / date defaults for items missing one (e.g. data from older versions)
      merged.proposals.forEach((p,i)=>{
        if(p && typeof p === 'object'){
          if(!p.img && defaultProposals[i] && defaultProposals[i].img) p.img = defaultProposals[i].img;
          if(!p.date && defaultProposals[i] && defaultProposals[i].date) p.date = defaultProposals[i].date;
          if(!p.dateLabel && p.date) p.dateLabel = fmtThaiDate(p.date);
        }
      });
      // Asset fallbacks
      if(!merged.musicSrc || (typeof merged.musicSrc === 'string' && merged.musicSrc.startsWith('assets/'))){
        merged.musicSrc = defaults.musicSrc;
      }
      if(!merged.happyBirthdaySrc || (typeof merged.happyBirthdaySrc === 'string' && merged.happyBirthdaySrc.startsWith('assets/'))){
        merged.happyBirthdaySrc = defaults.happyBirthdaySrc;
      }
      if(!merged.schoolImg || (typeof merged.schoolImg === 'string' && merged.schoolImg.startsWith('assets/'))){
        merged.schoolImg = defaults.schoolImg;
      }
      if(!merged.weddingImg || (typeof merged.weddingImg === 'string' && merged.weddingImg.startsWith('assets/'))){
        merged.weddingImg = defaults.weddingImg;
      }
      if(!Array.isArray(merged.albums)) merged.albums = structuredClone(defaults.albums);
      return merged;
    }catch(e){
      console.warn("storage load fail",e);
      return structuredClone(defaults);
    }
  }

  let saveTimer = null;
  function save(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(()=>{
      try{
        localStorage.setItem(KEY,JSON.stringify(state));
        flashSaved();
      }catch(e){
        console.warn("save fail",e);
        alert("⚠️ บันทึกไม่ได้: พื้นที่เต็ม (รูปอาจใหญ่เกินไป) — ลองลดขนาดรูปก่อนอัพโหลด");
      }
    },120);
  }
  function flashSaved(){
    const t = document.getElementById('savedTag');
    if(!t) return;
    t.classList.add('show');
    clearTimeout(flashSaved._t);
    flashSaved._t = setTimeout(()=>t.classList.remove('show'),1200);
  }

  function get(){return state}
  function set(key,val){state[key]=val;save()}
  function update(patch){Object.assign(state,patch);save()}
  function reset(){state = structuredClone(defaults);save();return state}
  function getDefaults(){return structuredClone(defaults)}

  return {get,set,update,save,load,reset,getDefaults,defaultProposals,TOTAL,fmtThaiDate};
})();
