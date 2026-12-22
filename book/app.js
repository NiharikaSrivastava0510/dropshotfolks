/* ---------- Club rules ---------- */
const LEVELS = [
  {code:"E-", key:"Em", name:"New Beginner", court:null, desc:"Can hit the shuttle back and forth from one spot to another, but not yet the different shots, a full game or any pace."},
  {code:"E", key:"E", name:"Beginner", court:null, desc:"Plays proper games, but clears don't reach the back yet, there's no real smash or drop, and fast shuttles get past."},
  {code:"D-", key:"Dm", name:"Lower Intermediate", court:1, desc:"Social player. Clears from one end to the other, smashes from the front, tries drops, knows the basic serves and how doubles works, but medium-paced games are still a stretch."},
  {code:"D+", key:"Dp", name:"Intermediate", court:2, desc:"Rallies of 6–10 shots, knows doubles rotation, plays clears, smashes and net shots, and enjoys fast-paced badminton."},
  {code:"C-", key:"Cm", name:"Mid Intermediate", court:3, desc:"Fast-paced player. Hits smashes, keeps rallies of 10–15 shots, kills at the net, clears and smashes with only a few mistakes."},
  {code:"C+", key:"Cp", name:"High Intermediate (upper)", court:4, desc:"Plays tournaments regularly, knows every shot and makes hardly any mistakes."}
];
// Club rule: no beginners (E- or E) on Thursday sessions unless the organiser puts a beginner level on a court.
const NO_BEGINNER_DAYS = [4];   // 0 = Sunday … 4 = Thursday
const beginnersBarred = s => !!s?.date && NO_BEGINNER_DAYS.includes(new Date(s.date+"T12:00:00").getDay());
const lvByCode = c => LEVELS.find(l=>l.code===c);
// a session can have its own fee (e.g. coaching); otherwise the club's usual fee
const money = x => { const t=String(x||"").trim(); return /^\d+(\.\d{1,2})?$/.test(t) ? "£"+t : t };   // "15" -> "£15"
const feeOf = s => money(s?.price || S.cfg?.price || "");
const feeNum = s => parseFloat(feeOf(s).replace(/[^0-9.]/g,""));
// Saturday Train & Play with Coach at Mulberry: all levels on every court
const TRAIN_PLAY = {start:"13:00", end:"16:00", title:"Train & Play with Coach", venue:"Mulberry Sports & Leisure Centre", address:"Richard St, London E1 2JR", price:"£30", note:"Coaching first, then games. All levels welcome."};
const BEGINNER = ["E-","E"];
const MAX_GUESTS = 5;   // friends (guests) one player can bring to a session; keep in step with firestore.rules
const lvByCourt = n => LEVELS.find(l=>l.court===n);
const CLR = {1:"var(--d1)",2:"var(--d2)",3:"var(--c1)",4:"var(--c2)"};
const COACHING = "https://dropshotfolks.co.uk/#coaching";
const PER_COURT = 8, GAME_MINS = 10;
// Level quiz: 12 questions on what you can actually do on court, doubles rotation and tournaments.
// On-court answers run from 0 to 4: 0 only hits the shuttle back and forth (E-), 1 beginner playing games (E),
// 2 lower intermediate (D-), 3 intermediate to mid (D+/C-), 4 upper (C+).
// Placement is strict: your weaker shots count as much as your average, and each level needs every shot that defines it.
const QUIZ = [
  {e:"🌈", img:"court-wide-1", call:"Warm-up · clear", k:"clear", q:"You're right at your back line. Hit a forehand clear. Where does it land, honestly?", ic:["🙈","🤏","👍","🚀","🎯"], a:["Mid-court or shorter","In the back half, but only if I wind up and I'm standing still","Near the back line most times, when I have time","Between the back lines nearly every time, even when I'm moving","Deep every time, and I can play it flat and fast to attack"]},
  {e:"🏸", img:"service-ready", call:"Rally 1 · after the serve", tag:"serve", q:"Doubles. You low-serve. The receiver pushes it flat past you to the mid-court sideline. Your partner is behind you. Who takes it, and what do they play?", a:["You, the server: turn and chase it","Your partner: lift it high and deep to reset","Your partner: drive or push it flat back, keeping the attack","Leave it: pushes like that usually go out"], correct:2, why:"After a low serve the server holds the net. The back player takes the mid-court and keeps it flat, because lifting hands them the attack."},
  {e:"🧰", img:"court-three", call:"Warm-up · your shots", k:"shots", multi:true, q:"Tick every shot you can play on purpose in a real game and land where you meant. Be strict: only the ones that work most of the time.", ic:["🌈","🪶","💥","🥅","➡️","🎈","👉","⚡"], a:["Clear to the back line","Drop shot from the back","Smash from the back","Tight net shot","Flat drive","Deep lift from the net","Push to mid-court","Flick serve"]},
  {e:"🔙", img:"backhand-defence", call:"Warm-up · backhand", k:"backhand", q:"A high shuttle drops into your backhand back corner and you can't get round it. What happens?", ic:["🏃","😬","↗️","🎯","🪄"], a:["I miss it or frame it","It gets over the net, but short and high","Lifts to mid-court, so they attack it","A backhand clear to the back third, or a decent drop, most times","Backhand clear, drop or smash, with control"]},
  {e:"💥", img:"jump-reach", call:"Warm-up · smash", k:"smash", q:"Smashing from the back of the court against players at your level:", ic:["🤷","📉","👌","⚡","🔨"], a:["I don't really smash from the back","It goes flat, long or into the net a lot","It's steep, but they get it back easily","Steep and fast, and it often wins the point or forces a weak reply","I can smash, follow it in and finish the reply, rally after rally"]},
  {e:"🔁", img:"court-wide-2", call:"Rally 2 · after a lift", tag:"rotation", q:"You and your partner are front-and-back, attacking. Your partner at the back gets stuck and has to lift. You're at the net. What now?", a:["Stay at the net to cut off their reply","Step back to the service line and wait","Go side by side with your partner, ready to defend","Swap: you go back, your partner comes forward"], correct:2, why:"Once your side lifts, you're defending. Get side by side and cover the smash; staying at the net leaves a hole behind you."},
  {e:"🥅", img:"net-high-five", call:"Warm-up · at the net", k:"net", multi:true, q:"At the net, tick everything you can do in a game, most of the time:", ic:["🎯","🔨","🎈","↗️","🌀"], a:["Play a tight net shot from below the tape","Kill a shuttle that pops up above the net","Lift from the net right to the back line","Play a cross-court net shot","Hold the shot, then flick it to the back"]},
  {e:"🛡️", img:"backhand-defence", call:"Warm-up · defence", k:"defence", multi:true, q:"When they smash at you, tick everything you can do most of the time:", ic:["🎈","🧱","🔙","🔄","🎯"], a:["Lift a smash back deep to the back line","Block a smash short to the net","Return a smash on my backhand side","Counter-drive a smash back flat","Return a smash aimed at my body"]},
  {e:"🧱", img:"court-wide-1", call:"Rally 3 · after a block", tag:"defence", q:"You're defending side by side. You block their smash short to the net and it's a good block. What do you do next?", a:["Stay side by side and wait","Go back to the baseline","Follow your block in to the net; your partner covers the back","Both rush forward to the net"], correct:2, why:"A good block turns defence into attack. Follow it in to take the net, and your partner moves back: front-and-back."},
  {e:"⚡", img:"court-wide-2", call:"Warm-up · pace", k:"pace", q:"What pace can you keep up with for a whole game, not just a few rallies?", ic:["🐌","🐢","🚶","🏃","🚀"], a:["Gentle hitting back and forth; I don't play real games yet","Slow games; fast shuttles get past me","Social pace; medium-paced games are a stretch","Medium to fast rallies, all game","Fast tournament pace, game after game"]},
  {e:"👯", img:"group-high-five", call:"Warm-up · doubles", k:"doubles", multi:true, q:"In a fast doubles game, tick everything you do without being told:", ic:["↕️","↔️","🏃","🧭","🎯","🗣️"], a:["Go front-and-back when my side attacks","Go side by side when my side lifts","Follow my drop or block into the net","Take the back after a low serve or return","Cover the middle with my partner without clashing","Pick which opponent to target"]},
  {e:"🏆", img:"kneel-celebrate", call:"Match point · tournaments", k:"tgrade", q:"Tournaments: what's the highest grade you've played, and won at least one match?", ic:["🙈","🎪","🥉","🥈","🥇"], a:["I've never played one","Fun or social tournaments only","E or D grade","C grade","B grade or higher (A, open, county)"]}
];
// answers that describe your shots and game (the tournament answer is counted separately)
const SHOT_KEYS = ["clear","shots","backhand","smash","net","defence","pace","doubles"];
const packQuiz = ans => ({v:7, a:QUIZ.map((_,i)=>ans?.[i] ?? "").join(",")});
const knowCount = ans => QUIZ.filter((x,i)=>x.correct!=null && ans?.[i]===x.correct).length;
// tick-box questions store a bitmask; their value 0–4 comes from how many boxes are ticked (all of them for a 4)
const ticks = a => { let n=0; for(let b=Number(a)||0; b; b>>=1) n+=b&1; return n };
const qval = (x,a) => { if(a==null || !x.multi) return a; const c=ticks(a), f=c/x.a.length; return c===0?0 : f<0.34?1 : f<0.6?2 : f<1?3 : 4 };
const qv = (ans,k) => { const i=QUIZ.findIndex(x=>x.k===k); return qval(QUIZ[i], ans[i]) };
const LV_ORDER = ["E-","E","D-","D+","C-","C+"];
function levelFrom(ans){
  if(QUIZ.some((_,i)=>ans?.[i]==null)) return null;
  const v = k => qv(ans,k), shots = SHOT_KEYS.map(v).sort((a,b)=>a-b);
  const mean = shots.reduce((a,b)=>a+b,0)/shots.length, weak = shots[2];
  // half your average, half your third-weakest answer: one or two strong answers can't lift you
  const sc = (mean+weak)/2;
  let i = sc<0.9 ? 0 : sc<1.6 ? 1 : sc<2.25 ? 2 : sc<2.85 ? 3 : sc<3.45 ? 4 : 5;
  // only hits it back and forth, no proper games yet: new beginner
  if(v("pace")===0 || v("shots")===0 && v("clear")===0) i = 0;
  // can't clear past mid-court, has 1 or no shots, or hasn't played doubles: beginner at most
  if(v("clear")===0 || v("shots")===0 || v("doubles")===0) i = Math.min(i,1);
  // each level needs every shot that defines it
  const core = ["clear","net","defence","pace","doubles"].map(v), g = v("tgrade");
  const can = {
    2: core.every(x=>x>=1) && v("shots")>=2,
    3: core.every(x=>x>=2) && v("shots")>=2 && v("smash")>=2,
    4: core.every(x=>x>=3) && v("backhand")>=2 && v("smash")>=3 && v("shots")>=3,
    5: SHOT_KEYS.every(k=>v(k)>=3) && shots.filter(x=>x===4).length>=4 && g>=3
  };
  while(i>=2 && !can[i]) i--;
  // the 3 doubles situations: players at a level read these without thinking
  const know = knowCount(ans);
  if(know<3) i = Math.min(i,3);
  if(know<2) i = Math.min(i,2);
  if(know<1) i = Math.min(i,1);
  // tournament grade is hard evidence: B grade or higher = at least C-, C grade = D+, E/D grade = D-
  const floor = g===4 ? 4 : g===3 ? 3 : g===2 ? 2 : 0;
  return LV_ORDER[Math.max(i, floor)];
}
const STATUS = {
  awaiting:{label:"Awaiting payment", cls:"st-awaiting"},
  paid:{label:"Payment sent · checking", cls:"st-paid"},
  confirmed:{label:"Confirmed", cls:"st-confirmed"},
  waitlist:{label:"Waiting list", cls:"st-waitlist"},
  cancelled:{label:"Cancelled", cls:"st-cancelled"}
};
const ACTIVE = ["awaiting","paid","confirmed"];
const DEFAULT_CFG = {club:"Dropshot Folks", venue:"", address:"", price:"", bankName:"", accountName:"", sortCode:"", accountNumber:"", payLink:"", orgName:"", orgPhone:"", orgEmail:"", whatsapp:"", rules:"", policy:"Pay within 24 hours to keep your place. Cancel at least 24 hours before for a refund."};

/* ---------- helpers ---------- */
const LOCAL = location.protocol==="file:" || ["localhost","127.0.0.1"].includes(location.hostname);
const ADMINS = (window.DSF_ADMINS||[]).map(x=>String(x).toLowerCase());
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const emailKey = s => String(s||"").trim().toLowerCase().replace(/[^a-z0-9_\-.~:@+]/g,"").slice(0,190);
const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s||"").trim());
const nowIso = () => new Date().toISOString();
const fmtDate = d => new Date(d+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
const fmtLong = d => new Date(d+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
const fmtStamp = iso => new Date(iso).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const hhmm = d => d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
const sessStart = s => new Date(`${s.date}T${s.start||"00:00"}:00`);
const sessEnd = s => new Date(`${s.date}T${s.end||s.start||"23:59"}:00`);
const lvChip = code => { const l=lvByCode(code); return l?`<span class="lv lv-${l.key}">${esc(l.code)}</span>`:"" };
const stChip = st => `<span class="chip ${STATUS[st]?.cls||""}">${esc(STATUS[st]?.label||st)}</span>`;
const payRef = (name, s) => (`DSF ${String(name||"").split(/\s+/)[0].toUpperCase().replace(/[^A-Z]/g,"").slice(0,8)} ${s.date.slice(8,10)}${s.date.slice(5,7)}`).slice(0,18);
const venueOf = s => ({venue: s?.venue || S.cfg.venue, address: s?.address || S.cfg.address});
const mapsFor = v => "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(v.address||v.venue);
// practice mode (book/?practice): a pretend session in this browser only; nothing touches the club's real data
const PRACTICE = /[?&]practice\b/.test(location.search);
const lsKey = k => PRACTICE ? "practice:"+k : k;
const ls = { get(k,d){try{const v=localStorage.getItem(lsKey(k));return v==null?d:JSON.parse(v)}catch{return d}}, set(k,v){try{localStorage.setItem(lsKey(k),JSON.stringify(v))}catch{}} };
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3000)}
async function copyText(text, fallbackEl){
  try{await navigator.clipboard.writeText(text);toast("Copied")}
  catch{ if(fallbackEl){fallbackEl.hidden=false;fallbackEl.value=text;fallbackEl.select()} toast("Select the text and copy it") }
}
function hue(str){ let h=0; for(const ch of String(str)) h=(h*31+ch.charCodeAt(0))%360; return h }
// what everyone else sees: first name and last initial ("Helen Carter" -> "Helen C."); friends lose the "(guest of ...)" part
const shortName = n => { const t=String(n||"").replace(/\s*\(guest of[^)]*\)/i,"").trim().split(/\s+/).filter(Boolean); if(!t.length) return "Player";
  return t[0] + (t.length>1 ? " "+t[t.length-1][0].toUpperCase()+"." : "") };
// the organiser and the reception screen see full names; everyone else sees short names
const pubName = n => (S.isAdmin && S.view==="organiser") ? String(n||"Player") : shortName(n);
function avatar(id, name, cls=""){
  const img = S.photos[id];
  if(typeof img==="string" && /^data:image\/(jpeg|png|webp);base64,/.test(img)) return `<img class="av ${cls}" src="${esc(img)}" alt="">`;
  const ini = String(name||"?").replace(/\(.*\)/,"").trim().split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase();
  return `<span class="av ${cls}" style="background:hsl(${hue(id)} 38% 38%)" aria-hidden="true">${esc(ini)}</span>`;
}
function toThumb(file){
  return new Promise((res,rej)=>{
    const img=new Image();
    img.onload=()=>{ const n=160, c=document.createElement("canvas"); c.width=c.height=n;
      const k=Math.max(n/img.width,n/img.height), w=img.width*k, h=img.height*k;
      c.getContext("2d").drawImage(img,(n-w)/2,(n-h)/2,w,h); URL.revokeObjectURL(img.src); res(c.toDataURL("image/jpeg",.82)) };
    img.onerror=()=>rej(new Error("bad image")); img.src=URL.createObjectURL(file);
  });
}

/* ---------- storage: shared db when available, this browser otherwise ---------- */
const Store = {
  mode:"local", db:null, listeners:{}, ready:false,
  async init(){
    if(!window.FIREBASE_CONFIG?.apiKey || PRACTICE){ this.ready=true; return }
    try{ firebase.initializeApp(window.FIREBASE_CONFIG); this.db=firebase.firestore(); this.mode="db"
      // local testing only: point at the Firebase emulators
      if(window.FIREBASE_EMULATOR){ firebase.auth().useEmulator("http://127.0.0.1:9099"); this.db.useEmulator("127.0.0.1",8080) } }catch(e){ console.error(e) }
    this.ready=true;
  },
  listen(coll, cb){
    if(this.mode==="db"){
      return this.db.collection(coll).onSnapshot(s=>cb(s.docs.map(d=>({id:d.id,...d.data()}))), e=>{ if(e.code!=="unavailable") toast("Live updates stopped. Reload the page.") });
    }
    (this.listeners[coll] ||= []).push(cb);
    cb(this._local(coll));
    return ()=>{};
  },
  _local(coll){ const o=ls.get("dsf:"+coll,{}); return Object.entries(o).map(([id,v])=>({id,...v})) },
  async set(coll,id,data){
    if(this.mode==="db"){ await this.db.collection(coll).doc(id).set(data); return }
    const o=ls.get("dsf:"+coll,{}); o[id]=data; ls.set("dsf:"+coll,o); (this.listeners[coll]||[]).forEach(f=>f(this._local(coll)));
  },
  async del(coll,id){
    if(this.mode==="db"){ await this.db.collection(coll).doc(id).delete(); return }
    const o=ls.get("dsf:"+coll,{}); delete o[id]; ls.set("dsf:"+coll,o); (this.listeners[coll]||[]).forEach(f=>f(this._local(coll)));
  }
};
async function save(coll,id,data,okMsg){
  try{ await Store.set(coll,id,data); if(okMsg) toast(okMsg); return true }
  catch(e){
    if(e?.code==="invalid_argument"||e?.code==="permission-denied") toast("You don't have permission to do that. Sign in again or contact the organiser.");
    else if(e?.code==="quota_exceeded") toast("Booking list is full. Contact the organiser.");
    else toast("Couldn't save. Check your connection and try again.");
    return false;
  }
}

/* ---------- state ---------- */
const TABS = {
  player:[["book","Book a session"],["mine","My bookings"],["court","Host view"],["level","Level guide"],["venue","Venue & contact"]],
  organiser:[["o-overview","Overview"],["o-sessions","Sessions & bookings"],["o-reception","Reception"],["live","Live courts"],["o-players","Players"],["o-club","Club details"]]
};
const S = {
  view: ls.get("dsf:view","player"),
  tab: ls.get("dsf:kiosk",null) ? "court" : ls.get("dsf:tab","book"),
  cfg: {...DEFAULT_CFG},
  sessions: [], bookings: [], players: [], photos: {}, partners: {},   // partners: player id → ids they want to play with
  me: null, uid: null, isAdmin:false, loaded:false,
  quiz: {},                         // level-guide self-check
  reg: {ans:{}, photo:null, quick:new URLSearchParams(location.search).has("tp")},   // registration questions and photo; quick = Train & Play only, no level check
  gq: {}, guests: [],               // guest questions and guests waiting to be booked
  liveSess: null, result: null, liveKey: "",
  ftype: ls.get("dsf:ftype","all"),   // session filter chips on the Book page
  coachNotes: {},   // players' notes for the coach, by booking id (private)
  picks: new Set(ls.get("dsf:picks",[])),   // sessions ticked but not booked yet (kept through sign-in)
  qpos: {}, qfb: {}, fx: ls.get("dsf:fx", true),                // level quiz: card on screen and last answer feedback, per quiz
  rotEdit: {}, pedit: null,         // organiser: game being edited per court, player being edited
  kiosk: ls.get("dsf:kiosk", null), // session this device has open in host view
  reception: ls.get("dsf:reception", null), // session this device shows as the check-in screen at the door
  cdisplay: ls.get("dsf:cdisplay", null),   // session this device shows as the court rotation screen (display mode)
  cdScores: ls.get("dsf:cdscores", false), cdTab: ls.get("dsf:cdtab", 1), cdAuto: ls.get("dsf:cdauto", false),
  unlock: null, secrets: {}         // this device's unlock; organiser: session codes
};
const meP = () => S.players.find(p=>p.id===S.me) || null;
const upcoming = () => S.sessions.filter(s=>sessEnd(s) >= new Date()).sort((a,b)=>sessStart(a)-sessStart(b));
// an unpaid place is held for 24 hours (the payment policy); after that it stops blocking the court for others
// counted from when the place was given (booking made, or taken / offered from the waiting list: the latest log entry)
const heldSince = b => Math.max(Date.parse(b.createdAt)||0, ...(b.log||[]).map(e=>Date.parse(e.at)||0));
const lapsed = b => b.status==="awaiting" && heldSince(b)>0 && Date.now()-heldSince(b) > 24*3600e3;
const holds = b => ACTIVE.includes(b.status) && !lapsed(b);
const activeIn = (sid, court) => S.bookings.filter(b=>b.sessionId===sid && b.court===court && holds(b));
const cap = (s,court) => { const v = Number(s.capacity?.[court] ?? s.capacity ?? PER_COURT); return Number.isFinite(v) ? v : PER_COURT };
const courtsOf = s => [1,2,3,4].filter(c => cap(s,c) > 0);
// each session can name its courts and choose which levels play on each (default: court n = level n)
// the levels the organiser chose for a court (the database rules check the same), else the built-in one
const courtLevels = (s,c) => { const v=s?.courts?.[c]?.levels;
  return Array.isArray(v) && v.length ? v : [lvByCourt(c).code] };
// the club's standard court setup for a session's day and time (saved by the organiser), if there is one
const stdOf = s => s?.date ? S.cfg?.std?.[slotKey(s)] || null : null;
const courtName = (s,c) => s?.courts?.[c]?.label || lvByCourt(c).name;
const courtChips = (s,c) => courtLevels(s,c).map(lvChip).join(" ");
// a player only ever goes on a court that includes their level: the first one with space, else the first one (waiting list)
const courtFor = (s,level) => { const cs=courtsOf(s).filter(c=>courtLevels(s,c).includes(level)); return cs.find(c=>activeIn(s.id,c).length<cap(s,c)) ?? cs[0] ?? null };
const myBookings = () => S.bookings.filter(b=>b.playerId===S.me || b.hostId===S.me);
// partners: you pick up to MAX_PARTNERS players; when two players pick each other they team up whenever they share a court
const MAX_PARTNERS = 3;
const partnerIds = id => { const v=S.partners[id]; return Array.isArray(v) ? v.filter(x=>typeof x==="string").slice(0,MAX_PARTNERS) : [] };
const mates = (a,b) => partnerIds(a).includes(b) && partnerIds(b).includes(a);

/* ---------- rotation: same answer for everyone, worked out from the roster and the clock ---------- */
function rotInfo(s){
  // a session's rotation only runs on its own day, between its start and end times
  const rs = /^\d\d:\d\d$/.test(s.rotStart||"") ? new Date(`${s.date}T${s.rotStart}:00`) : null;
  const startT = rs && rs>=sessStart(s) && rs<sessEnd(s) ? rs : sessStart(s);
  const re = /^\d\d:\d\d$/.test(s.rotEnd||"") ? new Date(`${s.date}T${s.rotEnd}:00`) : null;
  const mins = Number(s.gameMins)||GAME_MINS, ms = mins*60e3, now = Date.now();
  let end = re && re>startT && re<=sessEnd(s) ? re : sessEnd(s);
  const mx = mixOf(s); if(mx){ const e2=new Date(Math.min(sessEnd(s).getTime(), mx.toT+ms)); if(e2>end) end=e2 }   // mixed games run until the stop time
  const total = Math.max(1, Math.floor((end-startT)/ms));
  const idx = now<startT ? -1 : Math.min(total-1, Math.floor((now-startT)/ms));
  // live: the rotation is running · on: anywhere in the booked session (warm-up, rotation, free play after it) · free: rotation over, session still on
  return {startT, endT:end, mins, total, idx, live: now>=startT && now<end, on: now>=sessStart(s) && now<sessEnd(s), free: now>=end && now<sessEnd(s), done: now>=sessEnd(s), at:i=>new Date(startT.getTime()+i*ms)};
}
// a court's rotation is only the people who have checked in at reception, in the order they arrived
const ciStarted = s => S.bookings.some(b=>b.sessionId===s.id && ACTIVE.includes(b.status) && b.checkedIn);
const courtBooked = (s,c) => S.bookings.filter(b=>b.sessionId===s.id && b.court===c && ACTIVE.includes(b.status)).sort((a,b)=>String(a.name).localeCompare(b.name));
// a player moved mid-game finishes that game first (joinAfter = the game on their old court)
const stillFinishing = (s,b) => { const j=b.joinAfter; return !!(j && j.c!==b.court && Number.isInteger(j.gi) && !scoreOf(s,j.c,j.gi)) };
// players in a game on another court that hasn't finished yet (locked when mixing started or stopped)
function busyElsewhere(s,c){
  const out=new Set(); [1,2,3,4].forEach(cc=>{ if(cc===c) return; const done=Object.keys(s.scores?.[cc]||{}).map(Number).filter(i=>scoreOf(s,cc,i)), cur=done.length?Math.max(...done)+1:0, o=s.rot?.[cc]?.[cur];
    if(Array.isArray(o) && !scoreOf(s,cc,cur)) o.forEach(id=>out.add(id)) });
  return out;
}
function courtRoster(s,c){
  const busy=busyElsewhere(s,c);
  return S.bookings.filter(b=>b.sessionId===s.id && b.court===c && ACTIVE.includes(b.status) && !b.absent && b.checkedIn && !b.outAt && !stillFinishing(s,b) && !busy.has(b.playerId))
    .sort((a,b)=>String(a.inAt||"~").localeCompare(String(b.inAt||"~")) || String(a.createdAt).localeCompare(b.createdAt)) }
function schedule(ids,total,mate=mates){
  const n=ids.length; if(n<4) return [];
  const played={}, last={}, pc={}, key=(a,b)=>a<b?a+"|"+b:b+"|"+a;
  ids.forEach(i=>{played[i]=0;last[i]=-1});
  const out=[];
  for(let g=0; g<total; g++){
    const order = ids.map((id,ix)=>({id,ix})).sort((x,y)=>played[x.id]-played[y.id] || last[x.id]-last[y.id] || ((x.ix-g)%n+n)%n-((y.ix-g)%n+n)%n).map(o=>o.id);
    const four = order.slice(0,4);
    // bring a partner into the game in place of someone who hasn't played less than them, so nobody sits out extra
    four.slice().forEach(p=>{ if(!four.includes(p)) return; const q=order.slice(4).find(x=>mate(p,x) && !four.includes(x)); if(!q) return;
      const out=[...four].reverse().find(x=>x!==p && !four.some(y=>y!==x && mate(x,y)) && played[x]>=played[q]);
      if(out) four[four.indexOf(out)]=q });
    const [a,b,c,d]=four, opts=[[[a,b],[c,d]],[[a,c],[b,d]],[[a,d],[b,c]]];
    let best=opts[0], bs=1e9;
    // partners always play on the same side; otherwise mix up who plays with whom
    opts.forEach(o=>{const sc=(pc[key(...o[0])]||0)+(pc[key(...o[1])]||0) - 1000*(mate(...o[0])+mate(...o[1])); if(sc<bs){bs=sc;best=o}});
    best.forEach(t=>pc[key(...t)]=(pc[key(...t)]||0)+1);
    four.forEach(i=>{played[i]++;last[i]=g});
    out.push({teams:best, sit:ids.filter(i=>!four.includes(i))});
  }
  return out;
}
// Rotation with fixed partners and gender-aware game styles.
// ids: player ids in booking order; total: games in the session
// opt.gender: {id:"M"|"F"}; opt.style: "any"|"fair"|"mixed"|"womens"; opt.pairs: [{a,b,from,to}] (game numbers, 1-based, inclusive; empty = whole session)
const planCache = new Map();
const GAME_STYLES = [["any","Any mix"],["fair","Fair: mixed, women's or men's doubles"],["mixed","Mixed doubles first"],["womens","Women's doubles first"]];
const GENDERS = [["","–"],["M","Man"],["F","Woman"]];
function smartSchedule(ids, total, opt={}){
  const n=ids.length; if(n<4) return [];
  const G=opt.gender||{}, style=opt.style||"any", pairs=opt.pairs||[];
  const played={}, last={}, pc={}, key=(a,b)=>a<b?a+"|"+b:b+"|"+a;
  ids.forEach(i=>{played[i]=0;last[i]=-1});
  const quads=[];   // every group of four, in a fixed order so all phones agree
  for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) for(let c=b+1;c<n;c++) for(let d=c+1;d<n;d++) quads.push([ids[a],ids[b],ids[c],ids[d]]);
  const teamG = t => { const g=t.map(i=>G[i]); return g.includes(undefined)||g.includes("")||g.includes(null) ? "?" : g.slice().sort().join("") }; // "FM","FF","MM" or "?"
  function stylePenalty(t1,t2){
    const a=teamG(t1), b=teamG(t2);
    if(style==="any" || a==="?" || b==="?") return 0;
    const fair = a===b;                                   // MF v MF, FF v FF, MM v MM
    if(style==="fair") return fair?0:150;
    if(style==="mixed") return (a==="FM"?0:50)+(b==="FM"?0:50)+(fair?0:150);
    if(style==="womens") return [...t1,...t2].filter(i=>G[i]==="M").length*40 + (fair?0:150);
    return 0;
  }
  const out=[];
  for(let g=0; g<total; g++){
    const gn=g+1, active=pairs.filter(p=>ids.includes(p.a)&&ids.includes(p.b)&&(!p.from||gn>=p.from)&&(!p.to||gn<=p.to));
    const partnerOf={}; active.forEach(p=>{partnerOf[p.a]=p.b; partnerOf[p.b]=p.a});
    const minP=Math.min(...ids.map(i=>played[i]));
    const order=ids.map((id,ix)=>({id,ix})).sort((x,y)=>played[x.id]-played[y.id] || last[x.id]-last[y.id] || ((x.ix-g)%n+n)%n-((y.ix-g)%n+n)%n);
    const rank={}; order.forEach((o,r)=>rank[o.id]=r);
    let best=null, bs=Infinity;
    for(const q of quads){
      if(q.some(i=>partnerOf[i] && !q.includes(partnerOf[i]))) continue;          // partners play together or not at all
      let fair=0; q.forEach(i=>{ fair += (played[i]-minP)*60 + rank[i]*5 });
      ids.forEach(i=>{ if(!q.includes(i) && last[i] < g-2 && g>=2) fair += 200 });   // nobody rests three games running
      const [a,b,c,d]=q;
      for(const o of [[[a,b],[c,d]],[[a,c],[b,d]],[[a,d],[b,c]]]){
        if(o.some(t=>partnerOf[t[0]] && partnerOf[t[0]]!==t[1])) continue;        // keep fixed partners on the same side
        const rep=o.reduce((t,tm)=>t+(partnerOf[tm[0]]===tm[1]?0:(pc[key(...tm)]||0)*15),0);
        const sc=fair+rep+stylePenalty(o[0],o[1]);
        if(sc<bs){bs=sc;best=o}
      }
    }
    if(!best){ // pairs make four impossible (e.g. 5 players with two pairs): fall back to ignoring pairs for this game
      const f=order.slice(0,4).map(o=>o.id); best=[[f[0],f[1]],[f[2],f[3]]];
    }
    best.forEach(t=>pc[key(...t)]=(pc[key(...t)]||0)+1);
    const four=best.flat(); four.forEach(i=>{played[i]++;last[i]=g});
    out.push({teams:best, sit:ids.filter(i=>!four.includes(i))});
  }
  return out;
}
/* The rotation planner. Each next game is chosen, in order of importance, so that:
   1. everyone gets the same number of games;
   2. nobody plays more than 2 games in a row, anyone who plays 2 in a row sits out the next 2, nobody plays back to back
      while someone else could play instead, and nobody sits out long;
   3. nobody partners the same person again until they've partnered everyone else on the court (fixed partners excepted);
   4. every game is a new group of four, and opponents are mixed up too;
   5. two women and two men always play as mixed partners (man and woman on each side), never two women v two men; and the court's game style (mixed, women's, fair) is followed where genders are known.
   Games that already have a score (or that the organiser edited) are kept exactly as played, and the rest of the
   night is planned from there, so late arrivals and people leaving are handled. Deterministic: every phone agrees. */
function rotate(ids, total, opt={}){
  const n=ids.length;
  if(n<4){ const fx=opt.fixed||{}, out=[]; for(let g=0; g<total && fx[g]; g++) out.push({teams:fx[g].teams, sit:[], ...(fx[g].edited?{edited:true}:{})}); return out }   // too few for a rotation, but games already played or locked stay
  const G=opt.gender||{}, style=opt.style||"any", pairs=opt.pairs||[], fixed=opt.fixed||{}, prior=opt.prior||{}, nb=opt.notBefore||{};
  const key=(a,b)=>a<b?a+"|"+b:b+"|"+a, played={}, last={}, prev={}, pc={}, oc={}, tc={}, pl={}, qc={}, mc={}, qk=q=>[...q].sort().join("|"), mk=o=>o.map(t=>[...t].sort().join("+")).sort().join("v");
  ids.forEach(i=>{played[i]=prior[i]||0;last[i]=-9;prev[i]=-9});   // games already played on another court count too
  const quads=[]; for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) for(let c=b+1;c<n;c++) for(let d=c+1;d<n;d++) quads.push([ids[a],ids[b],ids[c],ids[d]]);
  const teamG = t => { const g=t.map(i=>G[i]); return g.some(x=>!x) ? "?" : g.slice().sort().join("") };
  const stylePen = (t1,t2) => { const a=teamG(t1), b=teamG(t2); if(style==="any"||a==="?"||b==="?") return 0; const same=a===b;
    // the organiser's chosen style outranks partner variety (but not equal games)
    if(style==="fair") return same?0:6000; if(style==="mixed") return (a==="FM"?0:3000)+(b==="FM"?0:3000)+(same?0:6000);
    if(style==="womens") return [...t1,...t2].filter(i=>G[i]==="M").length*1500+(same?0:6000); return 0 };
  const record=(teams,g)=>{ teams.forEach(t=>{ pc[key(...t)]=(pc[key(...t)]||0)+1; pl[key(...t)]=g }); qc[qk(teams.flat())]=(qc[qk(teams.flat())]||0)+1; mc[mk(teams)]=(mc[mk(teams)]||0)+1;
    teams[0].forEach(x=>teams[1].forEach(y=>oc[key(x,y)]=(oc[key(x,y)]||0)+1));
    const f4=teams.flat(); f4.forEach((x,i)=>f4.slice(i+1).forEach(y=>tc[key(x,y)]=(tc[key(x,y)]||0)+1));   // on court together (partners or opponents)
    teams.flat().forEach(i=>{ if(i in played){ played[i]++; prev[i]=last[i]; last[i]=g } }) };
  const out=[];
  for(let g=0; g<total; g++){
    const f=fixed[g];
    if(f){ record(f.teams,g); out.push({teams:f.teams, sit:ids.filter(i=>!f.teams.flat().includes(i)), ...(f.edited?{edited:true}:{})}); continue }
    const gn=g+1, partnerOf={};
    pairs.filter(p=>ids.includes(p.a)&&ids.includes(p.b)&&(!p.from||gn>=p.from)&&(!p.to||gn<=p.to)).forEach(p=>{ if(!partnerOf[p.a]&&!partnerOf[p.b]){ partnerOf[p.a]=p.b; partnerOf[p.b]=p.a } });
    const ok=i=>!(nb[i]>g), minP=Math.min(...ids.filter(ok).map(i=>played[i]));
    // a pair "still has someone new to partner" if either player hasn't partnered someone else on the court as often
    const fresh=(a,b)=>{ const k=pc[key(a,b)]||0; return ids.some(x=>x!==a&&x!==b&&!partnerOf[a]&&(pc[key(a,x)]||0)<k) || ids.some(x=>x!==a&&x!==b&&!partnerOf[b]&&(pc[key(b,x)]||0)<k) };
    let best=null, bs=Infinity;
    for(const q of quads){
      if(q.some(i=>partnerOf[i] && !q.includes(partnerOf[i]))) continue;
      if(!q.every(ok)) continue;                                   // moved here mid-session: not before their first game here
      let sc=0;
      q.forEach(i=>{ sc += (played[i]-minP)*30000;               // equal games
        if(last[i]===g-1) sc += 150;                               // back to back
        if(last[i]===g-1 && prev[i]===g-2) sc += 100000;           // never three in a row (comes first of all)
        if(last[i]===g-2 && prev[i]===g-3) sc += 3000 });          // after two in a row, sit out two games
      ids.forEach(i=>{ if(!q.includes(i) && ok(i)){ const rest=g-1-last[i]; if(rest>=2) sc += 200*(rest-1) } });   // sitting out too long
      sc += 2500*(qc[qk(q)]||0);                                   // always a new group of four
      { let sp=0; for(let x=0;x<4;x++) for(let y=x+1;y<4;y++){ const k=tc[key(q[x],q[y])]||0; sp += 400*k*k } sc += Math.min(sp, 25000) }   // spread people out: the same faces shouldn't keep sharing a court
      const [a,b,c,d]=q;
      for(const o of [[[a,b],[c,d]],[[a,c],[b,d]],[[a,d],[b,c]]]){
        if(o.some(t=>partnerOf[t[0]] && partnerOf[t[0]]!==t[1])) continue;
        let t=sc;
        o.forEach(tm=>{ if(partnerOf[tm[0]]===tm[1]) return; const k=pc[key(...tm)]||0; if(k) t += 60*k + (fresh(...tm)?900:0) + (pl[key(...tm)]===g-1?4000:pl[key(...tm)]===g-2?1500:0) });   // if a partner must repeat, never the one from the last game   // repeat partners
        o[0].forEach(x=>o[1].forEach(y=>{ t += 25*(oc[key(x,y)]||0) }));                                                              // repeat opponents
        t += 600*(mc[mk(o)]||0);                                   // never the exact same match again
        { const ga=teamG(o[0]), gb=teamG(o[1]); if((ga==="FF"&&gb==="MM")||(ga==="MM"&&gb==="FF")) t += 50000 }   // two women and two men: always mixed partners, never women v men
        t += stylePen(o[0],o[1]);
        if(t<bs){ bs=t; best=o }
      }
    }
    if(!best){ let f4=[...ids].filter(ok).sort((x,y)=>played[x]-played[y]||last[x]-last[y]).slice(0,4); if(f4.length<4) f4=[...ids].sort((x,y)=>played[x]-played[y]||last[x]-last[y]).slice(0,4); best=[[f4[0],f4[1]],[f4[2],f4[3]]] }
    record(best,g); out.push({teams:best, sit:ids.filter(i=>!best.flat().includes(i))});
  }
  return out;
}
function basePlan(s,c){
  const roster=courtRoster(s,c), r=rotInfo(s), ids=roster.map(b=>b.playerId), ov=s.rot?.[c]||{};
  const style=s.style?.[c]||"any", gender=Object.fromEntries(roster.map(b=>[b.playerId,b.gender||""]));
  // partners: the organiser's pairs, then friends who picked each other
  const pairs=(s.pairs||[]).filter(p=>ids.includes(p.a)&&ids.includes(p.b));
  ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{ if(mates(a,b) && !pairs.some(p=>[p.a,p.b].includes(a)||[p.a,p.b].includes(b))) pairs.push({a,b}) }));
  // games already played (scored) or edited by the organiser stay as they are
  // games move on when a score is saved, so a fast court must never run out: always plan at least 6 games past the last score
  const scored=Object.keys(s.scores?.[c]||{}).map(Number).filter(i=>scoreOf(s,c,i)), total=s.rotMode==="clock" ? r.total : Math.max(r.total, (scored.length?Math.max(...scored):-1)+7);
  const fixed={}, here=new Set(S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status) && b.checkedIn && !b.outAt).map(b=>b.playerId));
  for(let i=0;i<total;i++){ const sc=scoreOf(s,c,i), o=ov[i];
    if(sc) fixed[i]={teams:[sc.a,sc.b]};
    else if(Array.isArray(o) && o.length===4 && new Set(o).size===4 && o.every(id=>ids.includes(id) || here.has(id))) fixed[i]={teams:[[o[0],o[1]],[o[2],o[3]]], edited:true} }
  // moved here mid-session: from the first game on this court that starts after their old game ended
  const notBefore={}, startedBy=end=>Object.keys(s.scores?.[c]||{}).map(Number).filter(i=>{ const y=scoreOf(s,c,i); return y && Date.parse(y.at)<=end }).length;
  roster.forEach(b=>{ const j=b.joinAfter, x=j && scoreOf(s,j.c,j.gi); if(!x || j.c===c) return;
    notBefore[b.playerId]=startedBy(Date.parse(x.at)||0)+1 });
  // after mixing: a game they played on another court must be over before they play here again
  roster.forEach(b=>{ let last=0; [1,2,3,4].forEach(cc=>{ if(cc===c) return; Object.keys(s.scores?.[cc]||{}).forEach(i=>{ const y=scoreOf(s,cc,Number(i)); if(y && [...y.a,...y.b].includes(b.playerId)) last=Math.max(last, Date.parse(y.at)||0) }) });
    if(last){ const nb=startedBy(last)+1; if(!(notBefore[b.playerId]>=nb)) notBefore[b.playerId]=nb } });
  const prior={}; Object.entries(s.scores||{}).forEach(([cc,gs])=>{ if(Number(cc)===c) return; Object.keys(gs||{}).forEach(i=>{ const x=scoreOf(s,Number(cc),Number(i)); if(x) [...x.a,...x.b].forEach(id=>{ if(ids.includes(id)) prior[id]=(prior[id]||0)+1 }) }) });
  const ck=JSON.stringify([ids,total,style,pairs,gender,fixed,prior,notBefore]);
  const games = planCache.get(ck) || (planCache.size>200 && planCache.clear(), planCache.set(ck, rotate(ids, total, {gender, style, pairs, fixed, prior, notBefore})).get(ck));
  return {roster, r, games, names:Object.fromEntries(roster.map(b=>[b.playerId,b.name]))} }

/* ---------- mixed courts at the end of the night ----------
   From the mix time (default 20:30 on Thursdays) every court plays mixed games drawn from everyone checked in on all
   courts, until the stop time (default 21:18; no new game starts after it). Courts finish at different times, so each
   time a court frees up it gets the four fairest available players: fewest mixed games first, then whoever has waited
   longest. Court 1 and Court 4 players never share a game (at most two courts apart: 1 with 2-3, 4 with 2-3), teams are
   balanced by level, two women v two men is avoided, and repeat partners/opponents are kept low.
   Games already started or scored are worked out from saved facts only, so every screen agrees and the game on now
   never changes; games further ahead are a forecast and can change as courts finish. */
const MIX_DEFAULT = {from:"20:30", to:"21:18"};
const MIX_SINCE = "2026-12-03";   // mixing is on by default for Thursday sessions from this date
// the scheduled end-of-night mixing (Rotation settings)
function mixSched(s){
  const m=s?.mix||{};
  if(m.on===false) return null;
  if(!m.on && !(beginnersBarred(s) && String(s.date)>=MIX_SINCE)) return null;
  const from=/^\d\d:\d\d$/.test(m.from||"")?m.from:MIX_DEFAULT.from, to=/^\d\d:\d\d$/.test(m.to||"")?m.to:MIX_DEFAULT.to;
  if(!(from<to) || from<s.start || from>=s.end) return null;
  return {from, to, fromT:new Date(`${s.date}T${from}:00`).getTime(), toT:new Date(`${s.date}T${to}:00`).getTime()};
}
// mixing groups: each is 2+ courts whose players play together; courts in no group keep their own rotation
// (saved as text like "1+2", because the database can't hold a list of lists)
const mixGroups = (s, gs) => { const cs=courtsOf(s), seen=new Set(); return (Array.isArray(gs)?gs:[cs]).map(g=>(Array.isArray(g)?g:String(g||"").split(/[^0-9]+/)).map(Number).filter(c=>cs.includes(c) && !seen.has(c) && seen.add(c))).filter(g=>g.length>=2) };
// what's mixing right now: the organiser's "Mix courts now" (s.mixNow) wins over the scheduled mixing while it runs
function mixOf(s){
  const sched=mixSched(s), mn=s?.mixNow, now=Date.now();
  if(mn && mn.fromAt){
    const f=Date.parse(mn.fromAt), t=mn.toAt ? Date.parse(mn.toAt) : null, groups=mixGroups(s, mn.groups);
    if(Number.isFinite(f) && groups.length && (t==null || t>now)){
      const gm=(Number(s.gameMins)||GAME_MINS)*60e3, lastAt=sched?.toT ?? new Date(`${s.date}T${(s.mix?.to && /^\d\d:\d\d$/.test(s.mix.to))?s.mix.to:MIX_DEFAULT.to}:00`).getTime();
      const endT=sessEnd(s).getTime()-gm, toT = Math.min(f < lastAt ? lastAt : endT, endT);   // last games by the usual time, and never past the session's end
      return {from:hhmm(new Date(f)), to:hhmm(new Date(toT)), fromT:f, toT, groups, live:true};
    }
    if(t!=null && sched && t>sched.fromT) return null;   // the organiser stopped mixing during or after the 8:30 mixing: back to normal courts
  }
  return sched ? {...sched, groups:mixGroups(s, null)} : null;
}
const LV_RANK = c => Math.max(0, LEVELS.findIndex(l=>l.code===c));
const mixCache = new Map();
function mixPlan(s){
  const m=mixOf(s); if(!m) return null;
  const parts=m.groups.map(g=>mixPlanFor(s,m,g)).filter(Boolean); if(!parts.length) return null;
  return {m, courts:Object.assign({}, ...parts.map(x=>x.courts)), names:Object.assign({}, ...parts.map(x=>x.names)), pool:parts.flatMap(x=>x.pool)};
}
function mixPlanFor(s, m, courts){
  const now=Date.now(), r=rotInfo(s), gm=r.mins*60e3;
  const poolB=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status) && !b.absent && b.checkedIn && !b.outAt && courts.includes(b.court))
    .sort((a,b)=>String(a.inAt||"~").localeCompare(String(b.inAt||"~")) || String(a.createdAt).localeCompare(b.createdAt));
  const ck=JSON.stringify([courts, s.scores||{}, s.rot||{}, poolB.map(b=>[b.playerId,b.court,b.level,b.gender||""]), m, r.mins, s.rotMode, Math.floor(now/60e3), r.startT.getTime()]);
  if(mixCache.has(ck)) return mixCache.get(ck);
  const info={}; poolB.forEach((b,ix)=>info[b.playerId]={id:b.playerId, home:b.court, lv:LV_RANK(b.level), g:b.gender||"", ix});
  const pool=poolB.map(b=>b.playerId), inPool=new Set(pool);
  const key=(a,b)=>a<b?a+"|"+b:b+"|"+a, pc={}, oc={}, tc={}, played={}, mixN={}, lastEnd={};
  pool.forEach(i=>{played[i]=0;mixN[i]=0;lastEnd[i]=-Infinity});
  const record=(teams,end,isMix)=>{ teams.forEach(t=>pc[key(...t)]=(pc[key(...t)]||0)+1); teams[0].forEach(x=>teams[1].forEach(y=>oc[key(x,y)]=(oc[key(x,y)]||0)+1));
    const f=teams.flat(); f.forEach((x,i)=>f.slice(i+1).forEach(y=>tc[key(x,y)]=(tc[key(x,y)]||0)+1));
    f.forEach(i=>{ if(i in played){ played[i]++; if(isMix) mixN[i]++; lastEnd[i]=Math.max(lastEnd[i],end) } }) };
  const at=(c,i)=>{ const x=scoreOf(s,c,i); return x?.at ? Date.parse(x.at) : null };
  const active=[];   // games on court: {c, ids, start, end}
  const state={};
  for(const c of courts){
    const base=basePlan(s,c), g=base.games, done=Object.keys(s.scores?.[c]||{}).map(Number).filter(i=>scoreOf(s,c,i)), cur=done.length?Math.max(...done)+1:0;
    let idx=null, freeAt=null;
    if(!g.length){ idx=0; freeAt=Math.max(m.fromT, r.startT.getTime()) }   // not enough players for the usual rotation: this court only plays mixed games
    else {
      let t=r.startT.getTime();
      for(let i=0;;i++){
        const st = i===0 ? r.startT.getTime() : (at(c,i-1) ?? t);
        if(st>=m.fromT){ idx=i; freeAt=st; break }
        const sc=scoreOf(s,c,i), teams = sc ? [sc.a,sc.b] : g[i]?.teams;
        if(!teams){ idx=i; freeAt=Math.max(st, m.fromT); break }
        const end = sc ? (at(c,i) ?? st+gm) : (st<=now ? Math.max(st+gm, now+60e3) : st+gm);
        record(teams, end, false);
        active.push({c, ids:teams.flat(), start:st, end});
        t=end; if(i>200){ idx=i+1; freeAt=end; break }
      }
    }
    state[c]={idx, next:idx, freeAt, games:[], done:false};
  }
  // games locked in when a score was saved are taken from the moment they start, whichever court is worked out first
  courts.forEach(c=>Object.keys(s.scores?.[c]||{}).forEach(k=>{ const i=Number(k), x=scoreOf(s,c,i), nx=x?.next;
    if(!Array.isArray(nx) || nx.length!==4 || i+1<state[c].idx || !x.at) return;
    const st=Date.parse(x.at), e=at(c,i+1); active.push({c, ids:nx, start:st, end: e ?? (st<=now ? Math.max(st+gm, now+60e3) : st+gm), locked:true}) }));
  const pairPen=(t)=>(pc[key(...t)]||0);
  function choose(avail, T){
    const order=[...avail].sort((x,y)=>mixN[x]-mixN[y] || played[x]-played[y] || lastEnd[x]-lastEnd[y] || info[x].ix-info[y].ix);
    const rank={}; order.forEach((id,k)=>rank[id]=k);
    const minM=Math.min(...order.map(i=>mixN[i]));
    let best=null, bs=Infinity;
    const tryFrom=list=>{ const n=list.length;
      for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) for(let c=b+1;c<n;c++) for(let d=c+1;d<n;d++){
        const q=[list[a],list[b],list[c],list[d]], homes=q.map(i=>info[i].home);
        if(Math.max(...homes)-Math.min(...homes)>2) continue;            // Court 1 and Court 4 never in the same game
        let sc=0;
        q.forEach(i=>{ sc += (mixN[i]-minM)*30000 + rank[i]*60; if(lastEnd[i]>=T-60e3) sc += 4000 });   // fair share, longest wait first, not straight back on while others wait
        const distinct=new Set(homes).size; sc += distinct===1 ? 2500 : distinct===2 ? 300 : 0;      // mix the courts
        for(let x=0;x<4;x++) for(let y=x+1;y<4;y++){ const k=tc[key(q[x],q[y])]||0; sc += 150*k*k }
        for(const o of [[[q[0],q[1]],[q[2],q[3]]],[[q[0],q[2]],[q[1],q[3]]],[[q[0],q[3]],[q[1],q[2]]]]){
          const sa=o[0].reduce((t,i)=>t+info[i].lv,0), sb=o[1].reduce((t,i)=>t+info[i].lv,0);
          let t=sc + 2500*Math.abs(sa-sb);                                  // balanced teams (comes right after fair shares)
          o.forEach(tm=>{ const k=pairPen(tm); if(k) t += 900*k; if(info[tm[0]].home===info[tm[1]].home) t += 150 });   // new partners, ideally from different courts
          o[0].forEach(x=>o[1].forEach(y=>{ t += 60*(oc[key(x,y)]||0) }));
          const gs=tm=>tm.map(i=>info[i].g).sort().join(""); if((gs(o[0])==="FF"&&gs(o[1])==="MM")||(gs(o[0])==="MM"&&gs(o[1])==="FF")) t += 50000;
          if(t<bs){ bs=t; best=o }
        }
      } };
    tryFrom(order.slice(0,10));
    if(!best && order.length>10) tryFrom(order.slice(0,16));
    return best;
  }
  let guard=0;
  while(guard++<200){
    const open=courts.filter(c=>!state[c].done && state[c].freeAt!=null).sort((a,b)=>state[a].freeAt-state[b].freeAt || a-b);
    if(!open.length) break;
    const c=open[0], st=state[c], T=st.freeAt, i=st.next;
    const sc=scoreOf(s,c,i), ov=s.rot?.[c]?.[i];
    let teams=null, edited=false;
    const busy=new Set(active.filter(x=>x.c!==c && x.end>T && (x.start<=T || x.locked)).flatMap(x=>x.ids));   // locked-in games hold their players even if a clock is a little out
    const avail=pool.filter(id=>!busy.has(id));
    if(sc) teams=[sc.a,sc.b];
    else if(T<m.fromT){ st.freeAt=m.fromT; continue }   // mixing hasn't started yet: no mixed game before it
    else if(T>m.toT){ st.done=true; continue }   // last games start by the stop time (inclusive)
    else if(Array.isArray(ov) && ov.length===4 && new Set(ov).size===4 && ov.every(id=>inPool.has(id))){ teams=[[ov[0],ov[1]],[ov[2],ov[3]]]; edited=true }
    else { const nx=scoreOf(s,c,i-1)?.next;   // locked in when the score before it was saved, so the game on now never changes
      teams = Array.isArray(nx) && nx.length===4 && new Set(nx).size===4 && nx.every(id=>inPool.has(id)) ? [[nx[0],nx[1]],[nx[2],nx[3]]] : avail.length>=4 ? choose(avail,T) : null }
    if(!teams){   // not enough free players right now: try again when the next game elsewhere ends
      const nxt=active.filter(x=>x.end>T).map(x=>x.end).sort((a,b)=>a-b)[0];
      if(nxt==null || nxt>m.toT){ st.done=true } else st.freeAt=nxt; continue }
    const end = sc ? (at(c,i) ?? T+gm) : (T<=now ? Math.max(T+gm, now+60e3) : T+gm);
    const ids=teams.flat();
    st.games.push({teams, sit:avail.filter(id=>!ids.includes(id)), mix:true, start:T, ...(edited?{edited:true}:{})});
    record(teams, end, true); active.push({c, ids, start:T, end});
    st.next++; st.freeAt=end;
  }
  const names=Object.fromEntries(poolB.map(b=>[b.playerId,b.name]));
  const out={m, courts:Object.fromEntries(courts.map(c=>[c,{idx:state[c].idx, games:state[c].games}])), names, pool:poolB};
  if(mixCache.size>50) mixCache.clear(); mixCache.set(ck,out); return out;
}
// a court's scores with a new score saved; during the mixed games the next game's players are locked in with it
function scoresWith(s,c,gi,entry){
  const scores={...(s.scores||{})}; scores[c]={...(scores[c]||{}), [gi]:entry};
  if(mixOf(s)){ try{ const cm=mixPlan({...s, scores})?.courts?.[c], nx=cm?.games?.[gi+1-cm.idx];
    if(nx?.mix && !nx.edited && nx.start<=Date.parse(entry.at)+2000) scores[c][gi]={...entry, next:nx.teams.flat()} }catch(e){ console.error(e) } }
  return scores;
}
// the courts' plans: the usual rotation, and from the mix time the mixed games
function courtPlan(s,c){
  const base=basePlan(s,c), mp=mixOf(s) ? mixPlan(s) : null, cm=mp?.courts?.[c];
  if(!cm || cm.idx==null) return base;
  const now=Date.now(), known=cm.games.filter((g,j)=>scoreOf(s,c,cm.idx+j) || g.start<=now+2000);   // a mixed game exists once a court is free and 4 players are free
  return {...base, games:[...base.games.slice(0,cm.idx), ...known], names:{...mp.names, ...base.names}, mixIdx:cm.idx, mix:mp, mixMore:cm.games.length>known.length};
}
// a player's next mixed game on any court (for the waiting list)
function mixNextFor(mp, id, after){
  let best=null; Object.entries(mp?.courts||{}).forEach(([c,x])=>x.games.forEach(g=>{ if(g.start>after && g.teams.flat().includes(id) && (!best||g.start<best.start)) best={c:Number(c), start:g.start} }));
  return best;
}

/* ---------- Court 4 points ---------- */
// Winners of a scored Court 4 game each earn the winning margin in points.
// Points on every court. The winning margin is shared by the two winners (win 21–15: 3 points each);
// a game won at deuce (loser on 20 or more) is worth 1 point, so 0.5 each.
// 200 points: £2 off your next 2 sessions. 500 points: £4 off your next 3 sessions.
const POINTS_COURT = 4;   // court whose card shows the points leaderboard
const gamePts = x => (Math.min(x.sa,x.sb)>=20 ? 1 : Math.abs(x.sa-x.sb)) / 2;   // points per winner
const fmtPts = n => Number.isInteger(n) ? String(n) : n.toFixed(1);
const TIERS = [{at:200, off:2, n:2}, {at:500, off:4, n:3}];
function scoreOf(s,c,gi){ const x=s?.scores?.[c]?.[gi], ok=n=>Number.isInteger(n) && n>=0 && n<=30;
  return x && Array.isArray(x.a) && Array.isArray(x.b) && x.a.length===2 && x.b.length===2 && ok(x.sa) && ok(x.sb) ? x : null }
let ptsCache = null;
function pointsState(){
  if(ptsCache && ptsCache.sess===S.sessions && ptsCache.bk===S.bookings) return ptsCache.v;
  const pts={}, cross={}, off={};
  [...S.sessions].sort((a,b)=>sessStart(a)-sessStart(b)).forEach(s=>{
    [1,2,3,4].forEach(c=>Object.keys(s.scores?.[c]||{}).map(Number).sort((a,b)=>a-b).forEach(gi=>{
      const x=scoreOf(s,c,gi); if(!x || x.sa===x.sb) return;
      const m=gamePts(x);
      (x.sa>x.sb?x.a:x.b).forEach(id=>{ if(String(id).startsWith("guest-")) return;
        if(!S.bookings.some(b=>b.sessionId===s.id && b.playerId===id && b.status!=="cancelled")) return;
        const before=pts[id]||0; pts[id]=before+m;
        TIERS.forEach((t,ti)=>{ if(before<t.at && pts[id]>=t.at) (cross[id] ||= [])[ti]=sessStart(s).getTime() }) });
    }));
  });
  // each reward covers the player's next sessions booked after the one where they reached it
  Object.keys(cross).forEach(pid=>{
    const own=S.bookings.filter(b=>b.playerId===pid && !b.hostId && b.status!=="cancelled")
      .map(b=>({b,s:S.sessions.find(x=>x.id===b.sessionId)})).filter(x=>x.s).sort((a,b)=>sessStart(a.s)-sessStart(b.s));
    TIERS.forEach((t,ti)=>{ const at=cross[pid][ti]; if(at==null) return; let n=0;
      for(const x of own){ if(n>=t.n) break; if(sessStart(x.s).getTime()<=at || off[x.b.id]) continue; off[x.b.id]=t.off; n++ } });
  });
  const v={pts,cross,off}; ptsCache={sess:S.sessions, bk:S.bookings, v}; return v;
}
const canRun = s => (S.isAdmin && S.view==="organiser") || (!!s && S.kiosk===s.id && (Store.mode!=="db" || S.unlock?.sessionId===s.id));
const offChip = b => { const o=pointsState().off[b.id]; return o?` <span class="chip off">Points reward · £${o} off</span>`:"" };
function scoreForm(s,c,gi,sc,idp){
  return `<div class="scorein"><span class="lbl">Score</span><input type="number" min="0" max="30" inputmode="numeric" id="${idp}a-${esc(s.id)}-${c}-${gi}" value="${sc?sc.sa:""}" aria-label="Team A score"><span>–</span><input type="number" min="0" max="30" inputmode="numeric" id="${idp}b-${esc(s.id)}-${c}-${gi}" value="${sc?sc.sb:""}" aria-label="Team B score">
    <button class="btn small primary" data-score="${esc(s.id)}" data-c="${c}" data-gi="${gi}">${sc?"Update":"Save score"}</button>${sc?`<button class="btn small ghost danger" data-unscore="${esc(s.id)}" data-c="${c}" data-gi="${gi}">Clear</button>`:""}</div>`;
}
// Which game is on now: each court moves on as soon as its game's score is saved.
function courtNow(s,c,games,r){
  const done=Object.keys(s.scores?.[c]||{}).map(Number).filter(i=>scoreOf(s,c,i));
  const byS = done.length ? Math.min(Math.max(...done)+1, Math.max(0,games.length-1)) : 0;
  if(s.rotMode==="clock" && r.live) return {cur: Math.min(Math.max(byS, r.idx), Math.max(0,games.length-1)), byScore:false};
  return {cur: byS, byScore:true};
}
function gameBox(s,c,i,x,names,r,cur=0){
  const sc = scoreOf(s,c,i), teams = sc ? [sc.a,sc.b] : x.teams;
  const nm = id => pubName(names[id] ?? S.players.find(p=>p.id===id)?.name ?? "Player");
  const won = sc ? (sc.sa>sc.sb?0:1) : -1, now = r.live && i===cur && !sc;
  const side = (t,k) => `<div class="team ${won===k?"won":""}">${t.map(id=>`<div class="nm ${id===S.me?"me":""}">${avatar(id,nm(id),"sm")}<span>${esc(nm(id))}</span></div>`).join("")}</div>`;
  const mid = sc ? `<div class="sc">${sc.sa}–${sc.sb}<small>+${fmtPts(gamePts(sc))} pts each</small></div>` : `<div class="vs">vs</div>`;
  const org = canRun(s);
  return `<div class="game ${now?"now":""} ${sc?"done":""}">
    <div class="gh"><span class="lbl">Game ${i+1}</span>${sc?'<span class="chip st-confirmed">Finished</span>':now?'<span class="chip st-awaiting">On court</span>':""}${x.edited&&!sc?'<span class="chip st-paid">edited</span>':""}</div>
    <div class="teams">${side(teams[0],0)}${mid}${side(teams[1],1)}</div>
    ${x.sit.length && !sc ? `<div class="rest">Resting: ${x.sit.map(id=>esc(nm(id))).join(", ")}</div>` : ""}
    ${org ? scoreForm(s,c,i,sc,"g") : ""}
  </div>`;
}
function leaderboard(){
  const {pts}=pointsState(), name=id=>S.players.find(p=>p.id===id)?.name || S.bookings.find(b=>b.playerId===id)?.name || "Player";
  const top=Object.entries(pts).sort((a,b)=>b[1]-a[1]).slice(0,10);
  return `<details id="lb-${POINTS_COURT}"><summary>Points leaderboard</summary>
    <p class="muted" style="font-size:.85rem;margin-top:6px">Win a game on any court and you and your partner share the winning margin (21–15 = 3 points each; a deuce win = 0.5 each). ${TIERS.map(t=>`<b>${t.at} points</b>: £${t.off} off your next ${t.n} sessions`).join(" · ")}.</p>
    ${top.length?`<ol class="lb">${top.map(([id,n])=>`<li>${avatar(id,name(id),"sm")}<span>${esc(name(id))}</span><b>${fmtPts(n)}</b></li>`).join("")}</ol>`:`<div class="empty" style="margin-top:8px">No scores yet.</div>`}
  </details>`;
}
function pointsPanel(p){
  const {pts,cross,off}=pointsState(), n=pts[p.id]||0, next=TIERS.find(t=>n<t.at);
  const used=S.bookings.filter(b=>b.playerId===p.id && off[b.id]).map(b=>({b,s:S.sessions.find(x=>x.id===b.sessionId)})).filter(x=>x.s).sort((a,b)=>sessStart(a.s)-sessStart(b.s));
  return `<section class="panel"><div><h2>Your points</h2><p class="muted">Win a game on any court and you and your partner share the winning margin: win 21–15 and you each get 3. A game won at deuce is worth 0.5 each. Points are yours alone, whoever you partner.</p></div>
    <div class="pts"><div class="row" style="justify-content:space-between"><b style="font-family:var(--display);font-size:1.6rem">${fmtPts(n)} points</b><span class="muted">${next?`${fmtPts(next.at-n)} to go for £${next.off} off ${next.n} sessions`:"All rewards unlocked"}</span></div>
      <div class="meter"><i style="width:${Math.min(100,n/TIERS[TIERS.length-1].at*100)}%"></i></div>
      <div class="row" style="font-size:.85rem">${TIERS.map((t,ti)=>`<span class="chip ${cross[p.id]?.[ti]!=null?"off":"st-waitlist"}">${t.at} pts · £${t.off} off ${t.n} sessions${cross[p.id]?.[ti]!=null?" ✓":""}</span>`).join("")}</div></div>
    ${used.length?`<p style="font-size:.9rem">Discount applied to: ${used.map(({b,s})=>`${fmtDate(s.date)} (£${off[b.id]} off)`).join(", ")}. Book more sessions to use any rewards left.</p>`:cross[p.id]?`<p style="font-size:.9rem">You have a reward waiting. It comes off your next sessions automatically when you book.</p>`:""}
  </section>`;
}

/* ---------- "you're on" pop-ups ---------- */
let prevNow = null;
function checkAlerts(){
  const now={}, changed=[];
  S.sessions.filter(s=>rotInfo(s).live).forEach(s=>courtsOf(s).forEach(c=>{
    const {games,names,r}=courtPlan(s,c); if(!games.length) return;
    const {cur}=courtNow(s,c,games,r), k=s.id+"|"+c; now[k]=cur;
    if(prevNow && k in prevNow && prevNow[k]!==cur) changed.push({s,c,cur,games,names});
  }));
  const first=!prevNow; prevNow=now;
  // no "you're on" pop-ups on phones: the court display shows who's on and who's next
  void first; void changed;
}
function showAlerts(list){
  const team=(t,names)=>t.map(id=>`<span class="pl ${id===S.me?"me":""}">${avatar(id,names[id],"sm")}<span>${esc(names[id]||"Player")}</span></span>`).join("");
  const match=(g,names)=>`<div class="al-match"><div>${team(g.teams[0],names)}</div><i>vs</i><div>${team(g.teams[1],names)}</div></div>`;
  let mine="", host="";
  list.forEach(({s,c,cur,games,names})=>{
    const g=games[cur], nx=games[cur+1];
    if(g.teams.flat().includes(S.me)) mine+=`<div class="al-me now"><b>You're on now · Court ${c}</b>${match(g,names)}</div>`;
    else if(nx?.teams.flat().includes(S.me)) mine+=`<div class="al-me"><b>Get ready · you're next on Court ${c}</b>${match(nx,names)}</div>`;
    if(canRun(s)) host+=`<div class="al-court"><span class="lbl">Court ${c} · game ${cur+1} · on now</span>${match(g,names)}${nx?`<span class="lbl">Get ready · game ${cur+2}</span><p class="al-next">${nx.teams.map(t=>t.map(id=>esc(names[id]||"Player")).join(" & ")).join(" <i>vs</i> ")}</p>`:""}</div>`;
  });
  if(!mine && !host) return;
  const el=$("#alert"); if(!el) return;
  el.querySelector(".al-body").innerHTML = mine + host;
  el.hidden=false; try{ navigator.vibrate?.([200,100,200]) }catch{}
  clearTimeout(showAlerts.t); showAlerts.t=setTimeout(()=>{ el.hidden=true }, 25000);
}

/* ---------- "next up" keeps popping up during each game ---------- */
// on a player's phone: every 2 minutes while they're next, a "get ready" pop-up (with a buzz)
// on the court display: every minute, a full-screen "Next up" card for every court, for 12 seconds
const NAG_MS = 120000, CD_POP_EVERY = 60000, CD_POP_FOR = 12000;
function nextUps(onlyMe){
  const list=[];
  S.sessions.filter(s=>rotInfo(s).live).forEach(s=>courtsOf(s).forEach(c=>{
    const {games,names,r}=courtPlan(s,c); if(!games.length) return;
    const {cur}=courtNow(s,c,games,r), nx=games[cur+1]; if(!nx) return;
    if(onlyMe && (!nx.teams.flat().includes(S.me) || games[cur].teams.flat().includes(S.me))) return;
    list.push({s,c,cur,nx,names});
  }));
  return list;
}
function nagNext(){
  if(!S.loaded || document.body.classList.contains("reception-on") || !S.me) return;
  const due=nextUps(true).filter(({s,c,cur})=>{ const k=s.id+"|"+c+"|"+cur; if(S.nag?.[k] && Date.now()-S.nag[k]<NAG_MS) return false; (S.nag ||= {})[k]=Date.now(); return true });
  if(!due.length) return;
  const team=(t,names)=>t.map(id=>`<span class="pl ${id===S.me?"me":""}">${avatar(id,names[id],"sm")}<span>${esc(names[id]||"Player")}</span></span>`).join("");
  const el=$("#alert"); if(!el) return;
  el.querySelector(".al-body").innerHTML = due.map(({c,nx,names})=>`<div class="al-me"><b>🔔 Get ready · you're next on Court ${c}</b><div class="al-match"><div>${team(nx.teams[0],names)}</div><i>vs</i><div>${team(nx.teams[1],names)}</div></div></div>`).join("");
  el.hidden=false; try{ navigator.vibrate?.([200,100,200]) }catch{} sfx("power",true);
  clearTimeout(showAlerts.t); showAlerts.t=setTimeout(()=>{ el.hidden=true }, 20000);
}
// court display pop-ups: "now on" straight after a score is saved; "next up" (with a bell) halfway through each game, then every 2 minutes
function cdPopNext(force, mode="now", only){
  if(!document.body.classList.contains("display-on") || !S.cdisplay) return;
  const s=S.sessions.find(x=>x.id===S.cdisplay); if(!s || !rotInfo(s).live) return;
  if(!force && document.activeElement?.closest?.(".scorein")) return;   // someone is typing a score: don't cover it
  const tab=S.cdTab, courts=(only||courtsOf(s).filter(c=>tab==="all"||tab===c||!courtsOf(s).includes(tab)));
  const nm=(names,id)=>esc(shortName(names[id]||"Player")), pair=(t,names)=>t.map(id=>nm(names,id)).join(" &amp; ");
  const rows=courts.map(c=>{ const {games,names,r}=courtPlan(s,c); if(!games.length) return null; const {cur}=courtNow(s,c,games,r), g=games[cur], nx=games[cur+1]; if(mode!=="next" && scoreOf(s,c,cur)) return null; return (mode==="next"?nx:g)?{c,g,nx,names}:null }).filter(Boolean);
  if(!rows.length) return;
  let el=$("#cdPop"); if(!el){ el=document.createElement("div"); el.id="cdPop"; el.className="cd-pop"; el.setAttribute("role","status"); el.setAttribute("aria-live","polite"); document.body.append(el) }
  const next=mode==="next";
  el.className="cd-pop"+(next?" is-next":"");
  el.innerHTML=`<div class="cd-pop-card"><button type="button" class="cd-pop-x" data-cdpopx="1" aria-label="Close and go back to the scores">✕ Close</button><p class="cd-pop-hd">${next?`<span class="bell" aria-hidden="true">🔔</span> Next up · get ready!`:(rows.length===1?`Court ${rows[0].c}`:"All courts")}</p><div class="cd-pop-grid">${rows.map(({c,g,nx,names})=>{ const m=next?nx:g;
    return `<div class="cd-pop-court" style="--cc:${CLR[c]}">${rows.length>1||next?`<b>Court ${c}</b>`:""}<div class="cd-pop-row ${next?"next":"now"}"><span class="cd-pop-lbl">${next?"🔔 Next up on court "+c:"🏸 Now on · go to court "+c}</span><div class="cd-pop-m"><span>${pair(m.teams[0],names)}</span><i>vs</i><span>${pair(m.teams[1],names)}</span></div></div></div>` }).join("")}</div></div>`;
  el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); sfx(next?"bell":"power",true);
  clearTimeout(cdPopNext.t); cdPopNext.t=setTimeout(()=>el.classList.remove("show"), next?20000:CD_POP_FOR);
}
// when did this court's current game start? the previous game's score, else the start of the rotation
function cdGameStart(s,c,cur,r){ if(cur>0){ const p=s.scores?.[c]?.[cur-1]; if(p?.at) return new Date(p.at).getTime() } return r.startT.getTime() }
const NEXT_REPEAT = 120000;
function cdNextCheck(){
  if(!document.body.classList.contains("display-on") || !S.cdisplay) return;
  const s=S.sessions.find(x=>x.id===S.cdisplay); if(!s || !rotInfo(s).live) return;
  if(document.activeElement?.closest?.(".scorein") || $("#cdPop.show")) return;
  const tab=S.cdTab, half=(Number(s.gameMins)||GAME_MINS)*60e3/2, now=Date.now(), due=[];
  courtsOf(s).filter(c=>tab==="all"||tab===c||!courtsOf(s).includes(tab)).forEach(c=>{
    const {games,r}=courtPlan(s,c); if(!games.length) return; const {cur}=courtNow(s,c,games,r); if(!games[cur+1] || games[cur+1].mix) return;   // mixed games are only known when a court frees up
    const start=cdGameStart(s,c,cur,r), k=s.id+"|"+c+"|"+cur, last=(S.nextPopAt ||= {})[k];
    if(now-start>=half && (!last || now-last>=NEXT_REPEAT)){ S.nextPopAt[k]=now; due.push(c) } });
  if(due.length) cdPopNext(false,"next",due);
}
setInterval(cdNextCheck, 10000);
document.addEventListener("click", e=>{ const pop=e.target.closest?.("#cdPop.show"); if(!pop) return; e.preventDefault(); e.stopImmediatePropagation(); pop.classList.remove("show"); clearTimeout(cdPopNext.t) }, true);

/* ---------- little celebrations ---------- */
function burst(icons=["🏸","🎉","✨","🪶","🎊","🏆"]){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el=document.createElement("div"); el.className="burst"; el.setAttribute("aria-hidden","true");
  el.innerHTML=Array.from({length:28},(_,k)=>`<span style="left:${Math.random()*100}%;animation-delay:${(Math.random()*.5).toFixed(2)}s;animation-duration:${(2.2+Math.random()*1.4).toFixed(2)}s">${icons[k%icons.length]}</span>`).join("");
  document.body.append(el); setTimeout(()=>el.remove(),4200);
}
// "next session" chip in the header, with a live countdown
function nextChip(){
  const s=upcoming()[0]; if(!s) return "";
  const r=rotInfo(s), v=venueOf(s);
  return r.on ? `<span class="nc-live"></span><b>Live now</b> · ${esc(v.venue||"on court")}${liveAllowed(s)?` · <a href="#" data-golive="${esc(s.id)}">Live courts →</a>`:""}`
    : `🏸 Next: <b>${fmtDate(s.date)} · ${esc(s.start)}</b> · starts in <span class="cd" data-at="${sessStart(s).toISOString()}">–</span>`;
}

/* ---------- check-in and host view ---------- */
function checkinList(s){
  const list=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).sort((a,b)=>a.court-b.court || String(a.name).localeCompare(b.name));
  if(!list.length) return `<div class="empty">No one booked yet.</div>`;
  const left=b=>b.checkedIn && b.outAt, onCourt=list.filter(b=>b.checkedIn && !b.outAt).length, gone=list.filter(left).length, away=list.filter(b=>b.absent && !b.checkedIn).length, org=S.isAdmin && S.view==="organiser";
  const tm=iso=>iso?esc(hhmm(new Date(iso))):"";
  return `<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><p><b>${onCourt} of ${list.length} here</b>${gone?` · ${gone} left`:""}${away?` · ${away} not coming`:""}</p>${org&&list.some(b=>b.inAt||b.checkedIn||b.absent)?`<span class="row" style="gap:6px"><button class="btn small ghost" data-cicsv="${esc(s.id)}">⬇️ Arrival &amp; leaving times (CSV)</button><button class="btn small ghost danger" data-cireset="${esc(s.id)}">↺ Reset all check-ins</button></span>`:""}</div>
  <p class="muted" style="font-size:.85rem">Tap <b>Here</b> when someone arrives and <b>Leaving</b> when they go: the times are saved automatically, and people who leave drop out of the rotation.</p>
  <div class="ci">${list.map(b=>`<div class="ci-row ${b.checkedIn&&!b.outAt?"in":""} ${b.absent?"out":""}">
    <span class="pl">${avatar(b.playerId,b.name,"sm")}<span>${esc(b.name)}${b.inAt?`<br><span class="muted" style="font-size:.8rem">In ${tm(b.inAt)}${b.outAt?` · Out ${tm(b.outAt)}`:""}</span>`:""}</span></span>
    <span class="muted" style="font-size:.82rem">Court ${esc(b.court)}${org?" "+stChip(b.status):""}</span>
    <span class="row" style="gap:6px;margin-left:auto">${
      !b.checkedIn ? `<button class="btn small" data-checkin="${esc(b.id)}" data-v="in">Here</button><button class="btn small ${b.absent?"out-on":"ghost"}" data-checkin="${esc(b.id)}" data-v="${b.absent?"reset":"out"}" aria-pressed="${!!b.absent}">Not here</button>`
      : b.outAt ? `<span class="chip st-cancelled">Left ${tm(b.outAt)}</span><button class="btn small" data-checkin="${esc(b.id)}" data-v="back">Back</button>${org?`<button class="btn small ghost danger" data-checkin="${esc(b.id)}" data-v="reset" title="Clear the check-in and times (e.g. a test)">↺ Reset</button>`:""}`
      : `<span class="chip st-confirmed">✓ In ${tm(b.inAt)||"here"}</span><button class="btn small ghost" data-checkin="${esc(b.id)}" data-v="leave">Leaving</button>${org?`<button class="btn small ghost danger" data-checkin="${esc(b.id)}" data-v="reset" title="Clear the check-in and times (e.g. a test)">↺ Reset</button>`:""}`}</span>
  </div>`).join("")}</div>`;
}
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n=>CODE_CHARS[n % CODE_CHARS.length]).join("");
async function tryUnlock(code){
  const cands = [...upcoming(), ...S.sessions.filter(s=>Date.now()-sessEnd(s) < 12*3600e3 && Date.now() >= sessEnd(s))].filter((s,i,a)=>a.indexOf(s)===i).slice(0,10);
  for(const s of cands){
    if(Store.mode!=="db"){ if(S.secrets[s.id]===code){ S.kiosk=s.id; ls.set("dsf:kiosk",s.id); render(); return true } continue }
    try{ await Store.db.collection("unlocks").doc(S.uid).set({sessionId:s.id, code, at:nowIso()});
      S.kiosk=s.id; S.unlock={sessionId:s.id, code}; ls.set("dsf:kiosk",s.id); render(); toast("Host view is open on this device"); return true }
    catch(e){ if(e?.code!=="permission-denied") { toast("Couldn't check the code. Check your connection."); return false } }
  }
  toast("That code doesn't match an upcoming session"); return false;
}
/* ---------- reception: a screen at the door; people find their name, tap it, and get their court ---------- */
function viewReception(s){
  const all=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).sort((a,b)=>String(a.name).localeCompare(b.name));
  const q=String(document.getElementById("rc-q")?.value||"").trim().toLowerCase();
  const showAll = S.rcAll && Date.now() < S.rcAll;
  const list = q.length>=2 ? all.filter(b=>String(b.name).toLowerCase().split(/\s+/).some(w=>w.startsWith(q)) || String(b.name).toLowerCase().startsWith(q)) : showAll ? all : [];
  const tm=iso=>iso?esc(hhmm(new Date(iso))):"", v=venueOf(s), here=all.filter(b=>b.checkedIn&&!b.outAt).length;
  const done=S.rcDone && Date.now()<S.rcDone.until && all.find(b=>b.id===S.rcDone.id);
  if(done){ const pos=courtRoster(s,done.court).findIndex(b=>b.id===done.id)+1;
    return `<section class="rc rc-done" aria-live="assertive"><p class="rc-hi">${S.rcDone.out?"👋 See you next time":"🎉 Welcome"}, ${esc(String(done.name).split(" ")[0])}!</p>
      ${S.rcDone.out?`<p class="rc-sub">Checked out at ${tm(done.outAt)}. Thanks for playing!</p>`:`<div class="ci-court rc-court"><span class="lbl">Your court</span><b>Court ${esc(done.court)}</b><span>${esc(courtName(s,done.court))} ${courtChips(s,done.court)}</span></div>
      <p class="rc-sub">Checked in at ${tm(done.inAt)}${pos>0?` · you're <b>#${pos}</b> to arrive on Court ${esc(done.court)}`:""}${pos>0&&pos<=4?" · you're in the first game!":""}</p>`}
      <button class="btn primary" data-rcok="1">Done</button></section>`; }
  const pick=S.rcPick && all.find(b=>b.id===S.rcPick);
  if(pick && pick.outAt) return `<section class="rc rc-done"><p class="rc-hi">${esc(pick.name)} left at ${tm(pick.outAt)}</p>
      <div class="row" style="justify-content:center;gap:12px;flex-wrap:wrap"><button class="btn primary rc-big" data-rcgo="${esc(pick.id)}|in">✅ Check in again</button><button class="btn rc-big" data-rcundo="${esc(pick.id)}" title="Organiser only: needs the PIN">↺ Undo check-in</button><button class="btn rc-big" data-rcok="1">Cancel</button></div></section>`;
  if(pick) return `<section class="rc rc-done"><p class="rc-hi">${pick.checkedIn&&!pick.outAt?`${esc(pick.name)} is checked in`:`Are you ${esc(pick.name)}?`}</p>
      <p class="rc-sub">${pick.checkedIn&&!pick.outAt?`Court ${esc(pick.court)} · arrived ${tm(pick.inAt)}. Leaving now?`:`Court ${esc(pick.court)} · ${esc(courtName(s,pick.court))}`}</p>
      <div class="row" style="justify-content:center;gap:12px;flex-wrap:wrap">${pick.checkedIn&&!pick.outAt?`<button class="btn primary rc-big" data-rcgo="${esc(pick.id)}|out">👋 Check out</button><button class="btn rc-big" data-rcundo="${esc(pick.id)}" title="Organiser only: needs the PIN">↺ Undo check-in</button>`:`<button class="btn primary rc-big" data-rcgo="${esc(pick.id)}|in">✅ Yes, check me in</button>`}<button class="btn rc-big" data-rcok="1">${pick.checkedIn&&!pick.outAt?"Cancel":"No, go back"}</button></div></section>`;
  return `<section class="rc"><div class="rc-head"><div><span class="lbl">${esc(fmtLong(s.date))} · ${esc(s.start)}–${esc(s.end)}${v.venue?` · ${esc(v.venue)}`:""}</span>
      <h2>Welcome to Dropshot Folks 🏸</h2><p class="rc-sub" style="text-align:left">Type your first or last name, then tap it to check in.</p></div><span class="chip st-confirmed">${here} of ${all.length} here</span></div>
    <input id="rc-q" class="rc-q" type="search" placeholder="🔎 Type your name…" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Find your name">
    ${(()=>{ const tile=b=>{ const st=b.checkedIn&&!b.outAt?"in":b.outAt?"left":"";
        return `<button type="button" class="rc-name ${st}" data-rcpick="${esc(b.id)}"><b>${esc(b.name)}</b><span>${st==="in"?`✓ Here since ${tm(b.inAt)}`:st==="left"?`Left ${tm(b.outAt)}`:"Tap to check in"}</span></button>` };
      if(list.length) return `<div class="rc-grid">${list.map(tile).join("")}</div>`;
      if(q.length>=2) return `<div class="rc-err" role="alert">😕 We can't find “${esc(q)}”.<br><span>Check the spelling, or ask at reception for help.</span></div>`;
      return `<p class="rc-sub">👆 Start typing your name above (at least 2 letters).</p>`; })()}
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><p class="muted" style="font-size:.85rem">Can't find your name? Ask at reception.</p><span class="row" style="gap:6px">${showAll?`<button class="btn small" data-rcall="0">🙈 Hide names</button>`:`<button class="btn small ghost" data-rcall="1" title="Receptionist: needs the PIN">🔑 Show all names</button>`}<button class="btn small ghost" data-rcexit="1" title="Needs the PIN">🔒 Exit display mode</button></span></div></section>`;
}
/* ---------- court display: a locked screen in the hall with one big tab per court (swipe, arrow keys or tap) ---------- */
function viewCourtDisplay(s){
  const r=rotInfo(s), courts=courtsOf(s), tabs=[...courts,"all"], cur=tabs.includes(S.cdTab)?S.cdTab:courts[0];
  const nm=(names,id)=>esc(shortName(names[id]||S.players.find(p=>p.id===id)?.name||"Player"));
  const team=(t,names,side=0)=>`<div class="cd-team side${side}">${t.map(id=>`<span class="cd-pl">${avatar(id,names[id]||"Player","cd-av")}<span>${nm(names,id)}</span></span>`).join("")}</div>`;
  const vs=sc=>`<span class="cd-vs">${sc?`<b>${sc.sa}–${sc.sb}</b>`:`<em aria-hidden="true">🏸</em><b>VS</b>`}</span>`;
  const mxs=mixOf(s), mixLive = mxs && Date.now()>=mxs.fromT && Date.now()<mxs.toT;
  const status = mixLive ? `<span class="dot pulse"></span>🔀 ${mxs.groups.length===1&&mxs.groups[0].length===courtsOf(s).length?"Mixed courts · everyone plays across the courts":"Mixing "+mxs.groups.map(g=>"Courts "+g.join(" + ")).join(" · ")} · last games start by ${esc(mxs.to)}`
    : mxs && Date.now()>=mxs.toT && r.live ? `<span class="dot pulse"></span>🏁 Last games on court · free play after` : r.live ? (s.rotMode==="clock"?`<span class="dot pulse"></span>Live · next game in <span class="cd" data-at="${r.at(r.idx+1).toISOString()}">–</span>`:`<span class="dot pulse"></span>Live · courts move on when the score is saved`)
    : r.free ? `🏸 Rotation finished · free play until ${esc(s.end)}` : r.done ? "Session finished" : `First game at ${hhmm(r.startT)} · starts in <span class="cd" data-at="${r.startT.toISOString()}">–</span>`;
  const mx=mixOf(s);
  // during mixing: who's free right now (not in a game that's on)
  const busyNow = mx ? new Set(courts.flatMap(cc=>{ const P=courtPlan(s,cc), n=courtNow(s,cc,P.games,P.r).cur, gg=P.games[n]; return gg && !scoreOf(s,cc,n) ? gg.teams.flat() : [] })) : null;
  const court=(c,big)=>{ const {roster,games,names,mix,mixMore}=courtPlan(s,c), {cur:gi}=courtNow(s,c,games,r), g=games[gi], nx=games[gi+1], sc=scoreOf(s,c,gi);
    const mixWait = mx && sc && !nx && mixMore;                          // waiting for 4 free players for the next mixed game
    const wrapped = mx && sc && !nx && !mixMore && (g?.mix || Date.now()>=mx.toT);   // the last mixed game is done: no more games tonight
    const resting = mix ? mix.pool.map(b=>b.playerId).filter(id=>!busyNow.has(id)) : [];
    const head=`<div class="cd-hd" style="--cc:${CLR[c]}"><b>Court ${c}</b><span>${esc(courtName(s,c))} ${courtChips(s,c)}</span><span class="cd-pill">${roster.length} here · ${courtBooked(s,c).length} booked</span></div>`;
    if(!g) return `<div class="cd-court ${big?"big":""}" style="--cc:${CLR[c]}">${head}<div class="cd-body"><p class="cd-empty">Rotation starts once 4 players have checked in at reception · ${roster.length} here so far</p>
      <div class="cl-names" style="justify-content:center">${courtBooked(s,c).map(b=>{ const st=b.checkedIn&&!b.outAt?"in":b.outAt?"left":""; return `<span class="cl-nm ${st}"><span>${esc(b.name)}</span>${st==="in"?" ✓":""}</span>` }).join("")}</div></div></div>`;
    const teams=sc?[sc.a,sc.b]:g.teams;
    return `<div class="cd-court ${big?"big":""}" style="--cc:${CLR[c]}">${head}<div class="cd-body">
      <span class="cd-live ${r.live?"on":""}"><i aria-hidden="true"></i>${wrapped?"Last game":r.live?"Live":"First up"} · Game ${gi+1}${g.mix?" · 🔀 Mixed courts":""}</span>
      <div class="cd-match">${team(teams[0],names,0)}${vs(sc)}${team(teams[1],names,1)}</div>
      ${S.cdScores && canRun(s) && big ? scoreForm(s,c,gi,sc,"d") : ""}
      ${big && canRun(s) && !cdUnlocked() ? `<div class="row" style="justify-content:flex-end"><button type="button" class="btn small ghost cd-tools" data-cdadmin="1">🔒 Organiser tools</button></div>` : ""}
      ${big && canRun(s) && cdUnlocked() ? `<div class="row" style="justify-content:space-between;align-items:center"><span class="chip st-awaiting">🔓 Organiser tools open · hidden again in a few minutes</span><button type="button" class="btn small" data-cdlock="1">Done · hide</button></div>` : ""}
      ${big && canRun(s) && cdUnlocked() ? cdPlayed(s,c,names) : ""}
      ${big && S.isAdmin && cdUnlocked() ? `<details class="cd-played cd-edit" id="cdm-${esc(s.id)}"><summary data-cdsum="1">🔀 Mix courts</summary><div style="margin-top:8px">${mixPanel(s)}</div></details>` : ""}
      ${big && canRun(s) && cdUnlocked() ? `<details class="cd-played cd-edit" id="cde-${esc(s.id)}-${c}"><summary data-cdsum="1">✏️ Change players for a game</summary>${rotEditor(s,c,games,roster,r,true)}<p class="muted" style="font-size:.85rem;margin:6px 0 0">The games after it are re-planned automatically.</p></details>` : ""}
      ${mixWait?`<div class="banner info" style="justify-content:center;text-align:center"><div class="grow"><b>⏳ Next mixed game coming up</b><br>It's picked as soon as another court finishes and 4 players are free.</div></div>`:""}
      ${nx && !nx.mix?`<div class="cd-next"><span class="cd-next-pill"><span class="bell" aria-hidden="true">🔔</span> ${nx.mix?"Likely next · depends which court finishes first":"Next up · get ready"}</span><div class="cd-match sm">${team(nx.teams[0],names,0)}<span class="cd-vs sm"><b>VS</b></span>${team(nx.teams[1],names,1)}</div></div>`:""}
      ${wrapped?`<div class="banner ok" style="justify-content:center;text-align:center"><div class="grow"><b>🏁 That's the rotation done for tonight!</b><br>Free play until ${esc(s.end)} · thanks for playing 💛</div></div>`:waitList(mix && (g.mix||mixWait) ? resting : g.sit,games,gi,names,nm,mix && (g.mix||mixWait) ? mix : null)}
    </div></div>` };
  return `<section class="cdisp">
    <div class="cd-top"><div><span class="lbl">${esc(fmtLong(s.date))} · ${esc(s.start)}–${esc(s.end)}${venueOf(s).venue?` · ${esc(venueOf(s).venue)}`:""}</span><p class="cd-status">${status}</p></div>
      <span class="row" style="gap:6px"><button class="btn small ${S.cdAuto?"primary":"ghost"}" data-cdauto="1" aria-pressed="${!!S.cdAuto}">${S.cdAuto?"⏸ Auto-cycle on":"▶ Auto-cycle"}</button><button class="btn small ghost" data-cdexit="1" title="Needs the PIN">🔒 Exit</button></span></div>
    <div class="cd-tabs" role="tablist">${tabs.map(c=>`<button role="tab" data-cdtab="${c}" aria-selected="${c===cur}" style="--cc:${c==="all"?"var(--ink)":CLR[c]}">${c==="all"?"All courts":`Court ${c}`}</button>`).join("")}</div>
    <div class="cd-stage" id="cdStage">${cur==="all"?`<div class="cd-grid">${courts.map(c=>court(c,false)).join("")}</div>`:court(cur,true)}</div>
    <p class="cd-hint">Swipe left or right${matchMedia("(hover:hover)").matches?", or use the ← → keys,":""} to see the other courts.</p>
  </section>`;
}
// separate waiting list on the court display: everyone resting, in the order they go back on
function waitList(sit,games,gi,names,nm,mp){
  if(!sit.length) return "";
  const g=games[gi], mixNext = mp ? id=>mixNextFor(mp,id,Date.now()) : null;
  const when=id=>{ if(mixNext){ const n=mixNext(id); return {k:n?n.start:Infinity, t:"Waiting"} }
    for(let j=gi+1;j<games.length;j++) if(games[j].teams.flat().includes(id)) return {k:j-gi, t:j-gi===1?"Next game":`In ${j-gi} games`}; return {k:99, t:"Waiting"} };
  const q=sit.map(id=>({id,...when(id)})).sort((a,b)=>a.k-b.k);
  const first=q[0]?.k;
  return `<div class="cd-rest cd-wait"><span class="lbl">⏳ Waiting list · grab water &amp; make friends 💛</span><ol class="cd-wait-list">${q.map((x,i)=>`<li class="${(mixNext?false:x.k===1)?"soon":""}"><b class="n">${i+1}</b><span class="wl-who">${nm(names,x.id)}</span><span class="when">${x.t}</span></li>`).join("")}</ol></div>`;
}
// organiser tools on the court display stay hidden until the PIN or host code is entered (3 minutes)
const CD_ADMIN_MS = 180000;
const cdUnlocked = () => !!S.cdAdminUntil && Date.now() < S.cdAdminUntil;
// games already played on this court, with Edit and Delete for the organiser or host (needs the PIN or host code)
function cdPlayed(s,c,names){
  const done=Object.keys(s.scores?.[c]||{}).map(Number).filter(i=>scoreOf(s,c,i)).sort((a,b)=>b-a);
  if(!done.length) return "";
  const nm=id=>esc(names[id]||S.players.find(p=>p.id===id)?.name||"Player"), pair=t=>t.map(nm).join(" &amp; ");
  return `<details class="cd-played" id="cdh-${esc(s.id)}-${c}"><summary data-cdsum="1">🕑 Played games (${done.length}) · edit or delete a score</summary><div class="cd-played-list">
    ${done.map(i=>{ const x=scoreOf(s,c,i); return `<div class="cd-pg"><b>Game ${i+1}</b><span>${pair(x.a)} <b class="sc">${x.sa}–${x.sb}</b> ${pair(x.b)}</span>
      <span class="row" style="gap:6px"><button type="button" class="btn small" data-cdedit="${esc(s.id)}|${c}|${i}">✏️ Edit</button><button type="button" class="btn small ghost danger" data-cddel="${esc(s.id)}|${c}|${i}">🗑 Delete</button></span></div>` }).join("")}
    <p class="muted" style="font-size:.85rem;margin:0">Deleting a score puts that game back on court.</p></div></details>`;
}
// a saved score on the court display: confetti and a quick "game done" flash
function cdCelebrate(c,gi,sa,sb){
  burst(["🏸","🎉","🔥","⭐","🏆","✨"]); sfx("match",true);
  const el=document.createElement("div"); el.className="cd-flash"; el.setAttribute("role","status");
  el.innerHTML=`<div><b>Game ${gi+1} done!</b><span>Court ${c} · ${sa}–${sb}</span></div>`; document.body.append(el); setTimeout(()=>el.remove(),2200);
  // straight after: who's on now and who's next
  document.activeElement?.blur?.(); setTimeout(()=>cdPopNext(true,"now",[c]), 2000);
}
function cdMove(dir){ const s=S.sessions.find(x=>x.id===S.cdisplay); if(!s) return; const tabs=[...courtsOf(s),"all"], i=Math.max(0,tabs.indexOf(S.cdTab));
  S.cdTab=tabs[(i+dir+tabs.length)%tabs.length]; ls.set("dsf:cdtab",S.cdTab); render();
  const st=$("#cdStage"); if(st){ st.classList.remove("slide-l","slide-r"); void st.offsetWidth; st.classList.add(dir>0?"slide-l":"slide-r") } }
// swipe (touch), two-finger swipe (trackpad) and arrow keys move between courts
(()=>{ let x0=null, y0=null, wheelAt=0;
  document.addEventListener("touchstart",e=>{ if(!S.cdisplay||!document.body.classList.contains("display-on")) return; x0=e.touches[0].clientX; y0=e.touches[0].clientY },{passive:true});
  document.addEventListener("touchend",e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0; x0=null; if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5) cdMove(dx<0?1:-1) },{passive:true});
  document.addEventListener("wheel",e=>{ if(!document.body.classList.contains("display-on")||!S.cdisplay) return; if(Math.abs(e.deltaX)<30||Math.abs(e.deltaX)<Math.abs(e.deltaY)) return; const now=Date.now(); if(now-wheelAt<700) return; wheelAt=now; cdMove(e.deltaX>0?1:-1) },{passive:true});
  document.addEventListener("keydown",e=>{ if(!document.body.classList.contains("display-on")||!S.cdisplay||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||"")) return; if(e.key==="ArrowRight") cdMove(1); if(e.key==="ArrowLeft") cdMove(-1) });
  setInterval(()=>{ if(S.cdisplay && S.cdAuto && document.body.classList.contains("display-on") && !/INPUT/.test(document.activeElement?.tagName||"")) cdMove(1) }, 12000);
})();
// the organiser's PIN for the locked screens (reception and court display), kept with the host codes where only the organiser can read it
const CLUB_PIN_ID = "displaypin";
const clubPin = () => S.secrets?.[CLUB_PIN_ID] || null;
// Reception PIN: a new 4-digit PIN for each session, set by the organiser (like the host code).
// The organiser's copy sits with the host codes (secrets/rc-<session>); the session keeps only a salted hash so reception screens on any device can check it.
const rcKey = sid => "rc-"+sid;
const rcPin = sid => S.secrets?.[rcKey(sid)] || null;
async function sha(t){ const b=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("") }
const rcHash = (sid,pin) => sha("dropshotfolks-reception:"+sid+":"+String(pin).trim());
const newRcPin = sid => { let p; do { p=String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,"0") } while(p===String(clubPin()||"") || p===String(S.secrets?.[sid]||"")); return p };
async function setRcPin(sid, pin){
  const s=S.sessions.find(x=>x.id===sid); if(!s) return false;
  if(Store.mode==="db") await Store.db.collection("secrets").doc(rcKey(sid)).set({code:pin}); else S.secrets[rcKey(sid)]=pin;
  const {id,...body}=s; return save("sessions",id,{...body, rcPinHash:await rcHash(sid,pin)});
}
// the reception screen accepts this session's Reception PIN (or the organiser's own PIN); never a host code. 5 wrong tries lock it for a minute.
async function rcPinOk(pin, sid){
  if(await masterOk(pin)){ S.rcBad=0; return true }   // the master PIN always works
  if(S.rcLockUntil && Date.now()<S.rcLockUntil){ toast(`Too many wrong tries. Wait ${Math.ceil((S.rcLockUntil-Date.now())/1000)} seconds.`); return false }
  const p=String(pin||"").trim(), s=S.sessions.find(x=>x.id===sid);
  let ok;
  if(!s?.rcPinHash) ok = pinOk(p, sid);                                   // no Reception PIN for this session yet: as before
  else ok = (clubPin() && p===String(clubPin())) || (rcPin(sid) ? p===String(rcPin(sid)) : (!!p && await rcHash(sid,p)===s.rcPinHash));
  if(ok){ S.rcBad=0; return true }
  S.rcBad=(S.rcBad||0)+1; if(S.rcBad>=5){ S.rcBad=0; S.rcLockUntil=Date.now()+60000 }
  return false;
}
function pinPanel(){
  const pin=clubPin();
  return `<section class="panel"><div><h2>🔒 Master PIN</h2><p class="muted">One PIN that always unlocks and exits the court display and reception, on any device, even one that isn't signed in. Only you can see it here.</p></div>
    <div class="row" style="flex-wrap:wrap;gap:8px;align-items:end"><label class="f" style="max-width:220px">${pin?"Change PIN":"Set a 4-digit PIN"}<input id="c-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" style="letter-spacing:.4em;font-family:var(--mono)"></label>
      <button class="btn small primary" data-pinsave="1">${pin?"Change PIN":"Save PIN"}</button>${pin?`<button class="btn small ghost" data-pinshow="1">${S.pinShown?`PIN: <b class="mono">${esc(pin)}</b>`:"Show PIN"}</button><button class="btn small ghost danger" data-pinclear="1">Remove PIN</button>`:""}</div>
    <p class="muted" style="font-size:.85rem">${pin?"✅ PIN set. Screens you open on any of your devices use it.":"No PIN yet: you'll be asked to choose one each time you open a screen."} Hosts opening a screen from Host view can also unlock it with that session's host code.</p></section>`;
}
async function setClubPin(code){
  if(Store.mode==="db"){ const ref=Store.db.collection("secrets").doc(CLUB_PIN_ID); if(code) await ref.set({code}); else await ref.delete() }
  else { if(code) S.secrets[CLUB_PIN_ID]=code; else delete S.secrets[CLUB_PIN_ID] }
}
const RC_HELP = "Wrong PIN. Your master PIN (Club details) always works, or use this session's Reception PIN.";
const PIN_HELP = "Wrong PIN. Your master PIN (Club details) always works, or use the session's host code.";
// the PIN a locked screen accepts: the organiser's PIN, this device's own PIN, or the session's host code
function pinOk(pin, sid){
  const p=String(pin||"").trim();
  const ok=[clubPin(), ls.get("dsf:rcpin",null), S.secrets?.[sid], S.unlock?.sessionId===sid ? S.unlock?.code : null].filter(Boolean).map(String);
  if(!ok.length) return !(S.lock?.hash || ls.get("dsf:lockhash",null));   // no PIN anywhere (e.g. removed while the screen was open): don't lock the organiser out
  if(!p) return false;
  return ok.includes(p) || ok.map(x=>x.toUpperCase()).includes(p.toUpperCase());
}
// ONE master PIN (the Club details PIN): unlocks every locked screen on any device, signed in or not.
// Only a salted hash is public (config/lock); each screen also remembers it so it works offline.
const lockHash = pin => sha("dropshotfolks-exit:"+String(pin).trim());
async function masterOk(pin){
  const p=String(pin||"").trim(); if(!/^\d{4}$/.test(p)) return false;
  const h=S.lock?.hash || ls.get("dsf:lockhash",null);
  return (!!clubPin() && p===String(clubPin())) || (!!h && await lockHash(p)===h);
}
async function syncLock(){   // the organiser's device keeps the public hash in step with the Club details PIN
  if(!S.isAdmin || PRACTICE) return; const pin=clubPin();
  if(!pin){ if(S.lock?.hash && Store.mode==="db"){ await Store.db.collection("config").doc("lock").delete().catch(()=>{}) } return }
  const h=await lockHash(pin); ls.set("dsf:lockhash",h);
  if(S.lock?.hash!==h){ S.lock={hash:h}; if(Store.mode==="db") await Store.db.collection("config").doc("lock").set({hash:h}).catch(e=>console.error(e)) }
}
// any PIN a locked screen accepts: the master PIN first, then the usual ones
async function anyPinOk(pin, sid){ return await masterOk(pin) || pinOk(pin, sid) }
// ask for a new device PIN only when the organiser hasn't set one
function choosePin(what){
  if(clubPin()) { ls.set("dsf:rcpin",null); return true }
  const pin=prompt(`${what} locks this screen.\n\nChoose a 4-digit PIN. You'll need it to leave display mode.\n(Tip: set one PIN for all screens in Club details.)`);
  if(pin==null) return false; if(!/^\d{4}$/.test(pin.trim())){ toast("The PIN must be 4 numbers"); return false }
  ls.set("dsf:rcpin",pin.trim()); return true;
}
// organiser's Reception tab: pick a session and turn this device into the check-in screen at the door
function orgReception(){
  if(!S.isAdmin) return notOrg;
  if(!S.loaded) return `<section class="panel"><div class="empty loading">Loading…</div></section>`;
  const ups=upcoming().slice(0,6);
  if(!ups.length) return `<section class="panel"><h2>🛎️ Reception</h2><div class="empty">No sessions coming up.</div></section>`;
  const today=new Date().toDateString();
  return `<section class="panel"><div><h2>🛎️ Reception</h2><p class="muted">Turn this tablet or phone into the check-in screen at the door. People find their name, tap it, and see their court. Their arrival time is saved, and each court's rotation follows the order people arrive.</p></div>
    <div style="display:grid;gap:12px">${ups.map(s=>{ const all=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)), here=all.filter(b=>b.checkedIn&&!b.outAt).length, isToday=new Date(s.date+"T12:00:00").toDateString()===today;
      return `<div class="bk" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;${isToday?"background:color-mix(in srgb,var(--gold) 25%,var(--surface))":""}">
        <div><b>${isToday?"Today · ":""}${esc(fmtLong(s.date))}</b><br><span class="muted">${esc(s.title||"Session")} · ${esc(s.start)}–${esc(s.end)} · ${here} of ${all.length} checked in</span></div>
        <span class="row" style="gap:8px"><button class="btn ${isToday?"primary":""}" data-rcopen="${esc(s.id)}">🛎️ Open reception</button><button class="btn" data-cdopen="${esc(s.id)}">📺 Court display</button></span></div>` }).join("")}</div>
    <p class="muted" style="font-size:.85rem"><b>📺 Court display</b> shows the rotation on a laptop or tablet in the hall, one big tab per court: swipe, use the ← → keys, or turn on auto-cycle. It's locked with a PIN too.</p>
    <p class="muted" style="font-size:.85rem">Opening it puts the device in <b>display mode</b>: players can only check in. You choose a 4-digit PIN, and you need it to leave. For a host's own device, they open Host view with the session code and tap Open reception screen there.</p></section>`;
}
// players' notes for the coach (private: only the organiser, the coach with the Coach code, and the player can read them)
function coachList(s, org){
  const bk=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).sort((a,b)=>String(a.name).localeCompare(b.name));
  const wait=S.bookings.filter(b=>b.sessionId===s.id && b.status==="waitlist").length;
  if(!bk.length) return `<div class="empty">No one's booked yet.</div>`;
  return `<div class="coach-list">${bk.map(b=>{ const n=S.coachNotes[b.hostId ? `${b.sessionId}_${b.hostId}` : b.id], own=!b.hostId;
      return `<div class="coach-row ${n?.health?"has-health":""}">${avatar(b.playerId,b.name,"lg")}<div class="grow"><div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><b>${esc(b.name)}</b> ${lvChip(b.level)} ${b.hostId?'<span class="chip st-waitlist">guest</span>':""}</div>
        ${own ? (n ? `<div class="cn-line"><span class="lbl">🩹 Injuries / conditions</span><span>${n.health?esc(n.health):'<span class="muted">None</span>'}</span></div>
          <div class="cn-line"><span class="lbl">📝 Notes</span><span>${n.notes?esc(n.notes):'<span class="muted">None</span>'}</span></div>
          <div class="muted" style="font-size:.8rem">${n.waiver?"✅ Agreed to the injury terms":"⚠️ Didn't agree to the injury terms"}</div>`
          : `<div class="muted" style="font-size:.85rem">No notes yet</div>`)
          : `<div class="muted" style="font-size:.85rem">Friend of ${esc(shortName(S.bookings.find(x=>x.sessionId===b.sessionId&&x.playerId===b.hostId)?.name||""))}; see their notes</div>`}
        ${org && own ? (()=>{ const k=b.id.replace(/\W/g,""); return `<details class="cn-edit" id="cne-${k}"><summary>${n?"✏️ Edit notes":"✏️ Add notes"}</summary><div style="display:grid;gap:8px;margin-top:8px">
          <label class="f">Injuries or medical conditions<textarea id="cno-h-${k}" maxlength="500" rows="2">${esc(n?.health||"")}</textarea></label>
          <label class="f">Notes for the coach<textarea id="cno-n-${k}" maxlength="500" rows="2">${esc(n?.notes||"")}</textarea></label>
          <label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="cno-w-${k}" style="width:auto" ${n?.waiver?"checked":""}> <span>Agreed to the injury terms${n?.by==="organiser"?" (in person)":""}</span></label>
          <div class="row"><button type="button" class="btn small primary" data-cnsave="${esc(b.id)}">Save notes</button></div></div></details>` })() : ""}
      </div></div>` }).join("")}</div>${wait?`<p class="muted" style="font-size:.85rem">${wait} on the waiting list.</p>`:""}`;
}
function viewCoach(s){
  const v=venueOf(s);
  return `<section class="panel"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px"><div><span class="lbl">Coach view · ${esc(s.title||"Train & Play")}</span><h2>${fmtLong(s.date)} · ${esc(s.start)}–${esc(s.end)}</h2><p class="muted">${esc(v.venue||"")}</p></div><button class="btn small ghost" data-kexit="1">Close coach view</button></div>
    <p class="muted" style="font-size:.88rem">Everyone booked, with any injuries or conditions they told us about and their notes for you. Please keep this private.</p>
    ${coachList(s,false)}</section>`;
}
function viewCourt(){
  if(!S.loaded) return `<section class="panel"><div class="empty loading">Loading…</div></section>`;
  const s = S.kiosk && S.sessions.find(x=>x.id===S.kiosk);
  if(s && canRun(s) && kindOf(s)==="coach") return viewCoach(s);
  if(!s || !canRun(s)) return `<section class="panel"><div><h2>Host view</h2><p class="muted">For whoever is hosting the session. Enter the code the organiser gives you. Once it's open on this device you can check people in, enter scores and see the rotation for that session.</p></div>
    <div class="row" style="max-width:440px;flex-wrap:nowrap"><input id="k-code" placeholder="Session code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" style="text-transform:uppercase;letter-spacing:.2em;font-family:var(--mono)"><button class="btn primary" data-kopen="1">Open</button></div></section>`;
  const r=rotInfo(s), v=venueOf(s);
  return `<section class="panel"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="lbl">Host view · you're hosting</span><h2>${fmtLong(s.date)} · ${esc(s.start)}–${esc(s.end)}</h2><p class="muted">${esc(v.venue||"")}${r.done?" · finished":r.live?" · live now":` · starts ${esc(s.start)}`}</p></div><span class="row" style="gap:6px"><button class="btn small primary" data-rcopen="${esc(s.id)}">🛎️ Open reception screen</button><button class="btn small" data-cdopen="${esc(s.id)}">📺 Court display</button><button class="btn small ghost" data-kexit="1">Close host view</button></span></div>
    <p class="muted" style="font-size:.88rem">Players check themselves in on the reception screen at the door. Enter each game's score below to keep the courts moving. When you save a score, the next four players pop up on screen and everyone's phone with the booking page open tells them they're on or up next.</p>
</section>
  <div class="court-grid">${courtsOf(s).map(c=>courtLive(s,c)).join("")}</div>`;
}

/* ---------- rendering ---------- */
function render(){
  // keep what people are typing when live data redraws the page
  const keep={}; document.querySelectorAll("#main input[id], #main select[id], #main textarea[id]").forEach(el=>{ if(el.type!=="file" && !el.dataset.pick) keep[el.id]= (el.type==="checkbox"||el.type==="radio") ? {c:el.checked} : {v:el.value} });
  const focusId=document.activeElement?.id;
  const openD=new Set([...document.querySelectorAll("#main details[id][open]")].map(d=>d.id));
  const shut=new Set([...document.querySelectorAll("#main details[id]:not([open])")].map(d=>d.id));
  // players only ever get the player view; the organiser can switch
  const view = S.isAdmin ? S.view : "player", tabs = TABS[view];
  const tab = tabs.some(([k])=>k===S.tab) || (S.tab==="live" && view==="player") ? S.tab : tabs[0][0];   // players reach Live courts from My bookings
  const anyLive = S.sessions.some(s=>rotInfo(s).on);
  $("#viewbar").hidden = !S.isAdmin;
  document.querySelectorAll("#viewbar [data-view]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.view===view)));
  $("#tabs").innerHTML = tabs.map(([k,label])=>`<button role="tab" data-tab="${k}" aria-selected="${k===tab}">${k==="live"&&anyLive?'<span class="dot pulse"></span>':""}${esc(label)}</button>`).join("");
  const p = meP();
  $("#who").innerHTML = (view==="organiser" ? `<span class="org-flag">Organiser</span>` : p ? `${avatar(p.id,p.name,"sm")}<span>${esc(p.name)}</span> ${lvChip(p.level)}` : "")
    + (Store.mode==="db" && S.uid ? ` <button class="btn small" id="signOut" type="button">Sign out</button>` : "");
  const views = {court:viewCourt, book:viewBook, live:viewLive, mine:viewMine, partners:viewPartners, level:viewLevel, venue:viewVenue,
    "o-overview":orgOverview, "o-sessions":orgSessions, "o-players":orgPlayers, "o-club":orgClub, "o-reception":orgReception};
  const head = view==="organiser" ? modeBanner() : profileBanner() + reminderBanner() + modeBanner();
  const rs = S.reception && S.sessions.find(x=>x.id===S.reception), rcOn = !!(rs && canRun(rs));
  const ds_ = !rcOn && S.cdisplay && S.sessions.find(x=>x.id===S.cdisplay), cdOn = !!(ds_ && canRun(ds_));
  document.body.classList.toggle("reception-on", rcOn || cdOn);
  document.body.classList.toggle("display-on", cdOn);
  // while the page is still connecting, show Loading (not the "couldn't load" error)
  $("#main").innerHTML = (Store.mode!=="db" && !LOCAL && !PRACTICE) ? (Store.ready || S.bootSlow ? setupPanel() : `<section class="panel"><div class="empty loading">Loading…</div></section>`) : rcOn ? viewReception(rs) : cdOn ? viewCourtDisplay(ds_) : head + (views[tab]||viewBook)();
  if(S.lastTab!==tab){ const m=$("#main"); m.classList.remove("swap"); void m.offsetWidth; m.classList.add("swap"); S.lastTab=tab }
  const nc=$("#nextup"); if(nc){ const h=S.loaded?nextChip():""; nc.innerHTML=h; nc.hidden=!h }
  tickCountdowns();
  popIn(view+"|"+tab);
  Object.entries(keep).forEach(([id,k])=>{ const el=document.getElementById(id); if(!el) return; if("c" in k){ if(!el.disabled) el.checked=k.c } else el.value=k.v });
  document.querySelectorAll("#main details[id]").forEach(d=>{ if(openD.has(d.id)) d.open=true; else if(shut.has(d.id)) d.open=false });
  if(focusId) document.getElementById(focusId)?.focus({preventScroll:true});
  S.liveKey = liveKey();
  checkAlerts();
}
// a pretend session happening now: 2 courts, 16 pretend players, nobody checked in yet
// practice night like a real Thursday: 4 courts by level, 25 pretend players, mixing at the end of the night
const PRACTICE_PEOPLE = [[1,"E","Alex Green"],[1,"D-","Bea Khan"],[1,"E","Chris Doe"],[1,"D-","Dina Patel"],[1,"E","Eli Brown"],[1,"D-","Fay Ahmed"],
  [2,"D+","Gus Lee"],[2,"D+","Hana Okoro"],[2,"D+","Ivan Silva"],[2,"D+","Jade Wu"],[2,"D+","Kofi Mensah"],[2,"D+","Lena Novak"],[2,"D+","Max Rossi"],
  [3,"C-","Nia Clarke"],[3,"C-","Omar Aziz"],[3,"C-","Priya Shah"],[3,"C-","Raj Mehta"],[3,"C-","Sara Lund"],[3,"C-","Tom Reid"],[3,"C-","Uma Bose"],
  [4,"C+","Vic Hale"],[4,"C+","Wen Li"],[4,"C+","Xavi Ruiz"],[4,"C+","Yara Haddad"],[4,"C+","Zack Owen"]];
function seedPractice(force){
  const d=new Date(), pad=n=>String(n).padStart(2,"0"), today=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`, hm=t=>`${pad(t.getHours())}:${pad(t.getMinutes())}`;
  if(!force && ls.get("dsf:sessions",{}).practice?.date===today && ls.get("dsf:sessions",{}).practice?.v===2) return;
  const st=new Date(d.getTime()-10*60e3), en=new Date(Math.min(d.getTime()+170*60e3, new Date(today+"T23:59:00").getTime()));
  const mf=new Date(st.getTime()+120*60e3), mt=new Date(mf.getTime()+48*60e3);
  ls.set("dsf:sessions",{practice:{v:2,date:today,start:hm(st),end:hm(en),title:"Practice Thursday",venue:"Practice hall",gameMins:10,rotMode:"score",open:true,
    courts:{1:{label:"Lower Intermediate",levels:["E","D-"]},2:{label:"Intermediate",levels:["D+"]},3:{label:"Mid Intermediate",levels:["C-"]},4:{label:"High Intermediate (upper)",levels:["C+"]}},
    capacity:{1:7,2:7,3:7,4:7}, mix:{on:true, from:hm(mf), to:hm(mt<en?mt:en)}}});
  const players={}, bookings={};
  PRACTICE_PEOPLE.forEach(([court,level,n],i)=>{ const id="pp"+(i+1), g=i%3===1?"F":"M";
    players[id]={name:n,email:"",level,gender:g};
    bookings["pb"+(i+1)]={sessionId:"practice",playerId:id,name:n,level,court,status:"confirmed",gender:g,ref:"PRACTICE",createdAt:new Date(d.getTime()-(30-i)*60e3).toISOString(),log:[]} });
  ls.set("dsf:players",players); ls.set("dsf:bookings",bookings); ls.set("dsf:reception",null); ls.set("dsf:cdisplay",null);
}

function modeBanner(){
  if(PRACTICE && S.loaded){ const ps=S.sessions.find(x=>x.id==="practice"), mx=ps&&mixOf(ps), here=S.bookings.filter(b=>b.sessionId==="practice"&&b.checkedIn&&!b.outAt).length;
    const byC=[1,2,3,4].map(c=>{ const xs=S.bookings.filter(b=>b.sessionId==="practice"&&b.court===c&&ACTIVE.includes(b.status)); return xs.length?`<b>Court ${c}:</b> ${xs.map(b=>esc(b.name)).join(", ")}`:"" }).filter(Boolean).join(" · ");
    return `<div class="banner warn"><div class="grow"><b>🧪 Practice Thursday.</b> A pretend session like tomorrow's: 4 courts, ${PRACTICE_PEOPLE.length} pretend players, games move on when you save a score${mx?`, and <b>mixing from ${esc(mx.from)} to ${esc(mx.to)}</b>`:""}. Nothing here is real or saved to the club. ${here} checked in.
    <br><span style="font-size:.85rem">${byC}. On the reception screen, type 2 letters of a name (e.g. "al").</span>
    <br><span style="font-size:.85rem">Tip: open the court display in one tab and reception in another tab of this browser; they keep in step.</span></div>
    <span class="row" style="flex-wrap:wrap;gap:6px"><button class="btn small" data-practiceallin="1">✅ Check everyone in</button><button class="btn small" data-practicemix="1">⏩ Start the 8:30 mixing now</button><button class="btn small" data-practicereset="1">↺ Start again</button><a class="btn small ghost" href="./">Leave practice</a></span></div>` }
  if(Store.mode==="db" || !S.loaded) return "";
  return `<div class="banner warn"><div class="grow"><b>Preview mode.</b> Bookings are saved in this browser only. Add the Firebase settings to firebase-config.js to share bookings between players.</div></div>`;
}
function reminderBanner(){
  if(!S.me) return "";
  const soon = S.bookings.filter(b=>b.playerId===S.me && b.status==="confirmed").map(b=>({b,s:S.sessions.find(x=>x.id===b.sessionId)}))
    .filter(x=>x.s && sessStart(x.s)-new Date() < 48*3600e3 && sessEnd(x.s) > new Date());
  const due = myBookings().filter(b=>b.status==="awaiting");
  let out = soon.map(({b,s})=>{ const v=venueOf(s); return `<div class="banner ok"><div class="grow"><b>Reminder:</b> you're on Court ${esc(b.court)} ${sessStart(s).toDateString()===new Date().toDateString()?"today":fmtLong(s.date)} from ${esc(s.start)}${v.venue?`, ${esc(v.venue)}`:""}. Check Live courts for your games.</div>${v.address?`<a href="${mapsFor(v)}" target="_blank" rel="noopener">Get directions</a>`:""}</div>` }).join("");
  if(due.length) out += `<div class="banner warn"><div class="grow"><b>Payment needed:</b> ${due.length} place${due.length>1?"s are":" is"} waiting for payment. Places are held for 24 hours.</div><button class="btn small" data-go="mine">Pay now</button></div>`;
  return out;
}

/* ----- registration (new players answer the level questions first) ----- */
/* ---- level check as a mini match against the coach ---- */
const qScore = ans => { let you=0, coach=0, power=0;
  QUIZ.forEach((x,k)=>{ const a=ans[k]; if(a==null) return; if(x.correct==null) power+=qval(x,a); else if(a===x.correct) you++; else coach++ }); return {you,coach,power} };
function quizFields(prefix, ans){
  const n=QUIZ.length; let i=S.qpos[prefix];
  if(i==null){ i=QUIZ.findIndex((_,k)=>ans[k]==null); if(i<0) i=n }
  const sc=qScore(ans), maxPow=QUIZ.filter(x=>x.correct==null).length*4;
  const board=`<div class="qboard"><span class="qside">🙋 <small>You</small> <b>${sc.you}</b></span><span class="qpow" title="Warm-up power">⚡ <i><em style="width:${Math.round(sc.power/maxPow*100)}%"></em></i></span><span class="qside"><b>${sc.coach}</b> <small>Coach</small> 🧢</span>
    <button type="button" class="qsnd" data-qfx="1" aria-label="${S.fx?"Mute the umpire":"Turn on the umpire voice"}">${S.fx?"🔊":"🔇"}</button></div>`;
  const bar=`<div class="qbar" aria-hidden="true">${QUIZ.map((_,k)=>`<i class="${ans[k]!=null?"done":""} ${k===i?"on":""}"></i>`).join("")}</div>`;
  const f=S.qfb[prefix];
  const fb = f && f.i===i-1 ? (f.self ? `<div class="qfb pow">🔥 Warm-up done: +${f.v} power</div>`
    : `<div class="qfb ${f.ok?"ok":"no"}">🗣️ ${f.ok?"Point to you! ":"Out! Point to Coach. "}${esc(QUIZ[f.i].why)}</div>`) : "";
  if(i>=n){
    const lv=levelFrom(ans), l=lv&&lvByCode(lv), right=k=>ans[k]===QUIZ[k].correct;
    const tagged=t=>QUIZ.every((x,k)=>x.tag!==t || right(k));
    const badges=[["🏸","Serve sense",tagged("serve")],["🔄","Rotation pro",tagged("rotation")],["🛡️","Defence to attack",tagged("defence")]];
    const confetti=Array.from({length:18},(_,k)=>`<span style="left:${(k*53)%100}%;animation-delay:${(k%6)*.18}s">${["🏸","🎉","✨","🏆","🪶","🎊"][k%6]}</span>`).join("");
    return `<div class="qcard qres">${board}${fb}<div class="qconf" aria-hidden="true">${confetti}</div>
      <div class="qemoji">🏆</div><p class="lbl">Game, set and match</p>
      ${l?`<h3 class="qq">${prefix==="gq"?"They're":"You're"} ${lvChip(l.code)} ${esc(l.name)}</h3><p class="muted">${esc(l.desc)}</p>`:`<h3 class="qq">Almost there</h3><p class="muted">A rally was skipped. Go back to play it.</p>`}
      <p class="qfinal">Rallies <b>${sc.you}–${sc.coach}</b> · Power <b>${sc.power}/${maxPow}</b></p>
      <div class="row qbadges">${badges.map(([e,t,ok])=>`<span class="qbadge ${ok?"got":""}">${e} ${t}${ok?" ✓":""}</span>`).join("")}</div>
      <div class="row qnav"><button type="button" class="btn small ghost" data-qback="${prefix}">← Back</button><button type="button" class="btn small" data-qredo="${prefix}">🔁 Rematch</button></div></div>`;
  }
  const x=QUIZ[i], a=ans[i], know=x.correct!=null;
  return `<div class="qcard ${know?"rally":"warm"}">${board}${bar}${fb}
    <div class="qphoto" style="background-image:url('../images/site/${x.img}.jpg')"><span class="qcall">${esc(x.call)}</span><span class="qemoji">${x.e}</span>
      <div class="qcourt" aria-hidden="true"><span class="qnet"></span><span class="qshuttle">🏸</span></div></div>
    <div class="row" style="justify-content:space-between"><span class="lbl">${know?"Rally":"Warm-up"} · ${i+1} of ${n}</span>${i>0?`<button type="button" class="btn small ghost" data-qback="${prefix}">← Back</button>`:""}</div>
    <fieldset class="q"><legend class="qq">${esc(x.q)}</legend>
      ${x.multi?`<p class="muted" style="font-size:.85rem;margin:0 0 6px">Tick all that apply, then tap Next. ${ticks(a)} ticked.</p>`:""}
      <div class="qopts">${x.a.map((t,j)=>{ const on = x.multi ? !!((Number(a)||0)&(1<<j)) : a===j;
        return `<label class="qopt ${on?"picked":""}"><input type="${x.multi?"checkbox":"radio"}" id="${prefix}${i}_${j}" name="${prefix}${i}" value="${j}" ${on?"checked":""}><span>${x.ic?`<span class="qic">${x.ic[j]}</span> `:""}${esc(t)}</span></label>` }).join("")}</div>
    </fieldset>
    ${a!=null||x.multi?`<div class="row qnav"><button type="button" class="btn small primary" data-qnext="${prefix}">${i===n-1?"🏆 See my level":"Next rally →"}</button></div>`:""}
  </div>`;
}
/* umpire voice and racket sounds (Web Speech and Web Audio, nothing to download) */
let audioCtx=null;
function sfx(kind, force=false){
  if(!S.fx && !force) return;
  try{
    audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
    const t=audioCtx.currentTime, tone=(f,at,d,type="sine",vol=.18)=>{ const o=audioCtx.createOscillator(), g=audioCtx.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(vol,t+at); g.gain.exponentialRampToValueAtTime(.001,t+at+d); o.connect(g).connect(audioCtx.destination); o.start(t+at); o.stop(t+at+d) };
    if(kind==="hit"){ const len=.07, buf=audioCtx.createBuffer(1,audioCtx.sampleRate*len,audioCtx.sampleRate), d=buf.getChannelData(0);
      for(let k=0;k<d.length;k++) d[k]=(Math.random()*2-1)*Math.pow(1-k/d.length,3);
      const src=audioCtx.createBufferSource(), bp=audioCtx.createBiquadFilter(), g=audioCtx.createGain(); bp.type="bandpass"; bp.frequency.value=2200; g.gain.value=.9;
      src.buffer=buf; src.connect(bp).connect(g).connect(audioCtx.destination); src.start(t) }
    if(kind==="win"){ tone(660,.08,.18); tone(880,.22,.3) }
    if(kind==="lose"){ tone(330,.08,.2,"triangle"); tone(220,.24,.3,"triangle") }
    if(kind==="power"){ tone(520,.06,.12,"triangle",.12); tone(700,.16,.16,"triangle",.12) }
    if(kind==="bell"){ [0,.5].forEach(at=>{ tone(1046,at,.9,"sine",.28); tone(1568,at+.02,.7,"sine",.14); tone(2093,at+.04,.5,"triangle",.06) }) }
    if(kind==="error"){ tone(240,0,.16,"square",.13); tone(170,.19,.32,"square",.13) }
    if(kind==="match"){ [523,659,784,1046].forEach((f,k)=>tone(f,.1+k*.14,.35)) }
  }catch{}
}
// a warm female voice: the best match the phone or browser has
const FEMALE = /female|woman|libby|sonia|maisie|hazel|susan|serena|kate|stephanie|martha|fiona|moira|tessa|karen|samantha|victoria|zira|aria|jenny|emma|amy|ava|allison|google uk english female/i;
function umpireVoice(){
  const vs=("speechSynthesis" in window) ? speechSynthesis.getVoices() : [];
  const en=vs.filter(v=>/^en/i.test(v.lang)), gb=en.filter(v=>/GB/i.test(v.lang));
  return gb.find(v=>FEMALE.test(v.name)) || en.find(v=>FEMALE.test(v.name)) || gb[0] || en[0] || null;
}
if("speechSynthesis" in window) try{ speechSynthesis.getVoices(); speechSynthesis.addEventListener?.("voiceschanged", ()=>speechSynthesis.getVoices()) }catch{}
function say(text){
  if(!S.fx || !("speechSynthesis" in window)) return;
  try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text), v=umpireVoice();
    u.lang=v?.lang||"en-GB"; if(v) u.voice=v; u.rate=1; u.pitch=1.2; speechSynthesis.speak(u) }catch{}
}
function quizCall(prefix, ans){
  let i=S.qpos[prefix]; if(i==null){ i=QUIZ.findIndex((_,k)=>ans[k]==null); if(i<0) i=QUIZ.length }
  const f=S.qfb[prefix], lead = f && f.i===i-1 ? (f.self ? "" : f.ok ? "Point to you! " : "Out! Point to Coach. ") : "";
  if(i>=QUIZ.length){ const l=lvByCode(levelFrom(ans)||""); sfx("match"); say(`${lead}Game, set and match! ${l?`${prefix==="gq"?"They're":"You're"} ${l.name}.`:""}`); return }
  say(lead + (i===0 ? "Love all, play! " : "") + QUIZ[i].q);
}
function levelVerdict(lv, who="you"){
  if(!lv) return `<p class="muted">Answer all the questions to see ${who==="you"?"your":"their"} court.</p>`;
  const l=lvByCode(lv);
  return `<div class="banner ok"><div class="grow">${who==="you"?"You're":"They're"} ${lvChip(l.code)} <b>${esc(l.name)}</b>. ${who==="you"?"You'll":"They'll"} play on the court for this level at each session.</div></div>`;
}
function signInPanel(){
  const c=S.code;   // {email} once a login code has been emailed
  const codeForm = c?.email
    ? `<form id="codeIn" class="signin"><p style="margin:0">📧 We've emailed a code to <b>${esc(c.email)}</b>. It works for 10 minutes; check spam if you can't see it.</p>
        <label class="f">6-digit login code<input id="in-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" style="font-size:1.4rem;letter-spacing:.3em;text-align:center"></label>
        <button class="btn primary" type="submit">Sign in</button>
        <div class="row"><button class="btn small ghost" data-coderesend="1" type="button">Send a new code</button><button class="btn small ghost" data-codeback="1" type="button">Use a different email</button></div></form>`
    : `${S.codeErr ? `<div class="banner warn"><div class="grow">${esc(S.codeErr)}</div></div>` : ""}
       <form id="emailIn" class="signin">
        <label class="f">Your email<input id="in-email" type="email" required placeholder="you@example.com" autocomplete="email"></label>
        <button class="btn" type="submit">Email me a login code</button></form>`;
  return `<section class="panel">
    <div><h2>Sign in to book</h2><p class="muted">Sign in with your email and password. New here? Type your email, choose a password and press <b>Create account</b>.</p></div>
    <form id="pwForm" class="signin">
      <label class="f">Email<input id="pw-email" type="email" required placeholder="you@example.com" autocomplete="username"></label>
      <label class="f">Password<span class="row" style="flex-wrap:nowrap;gap:6px"><input id="pw-pass" type="password" minlength="6" placeholder="At least 6 characters" autocomplete="current-password" style="flex:1"><button class="btn small ghost" id="pwShow" type="button">Show</button></span></label>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="pwIn" type="submit">Sign in</button><button class="btn" id="pwNew" type="button">Create account</button><button class="btn small ghost" id="pwReset" type="button">Forgot password?</button></div>
      <p class="muted" style="font-size:.85rem;margin:0">Signed in before with a code or Google and never set a password? Type your email and press <b>Forgot password?</b> to set one.</p>
    </form>
    <div class="row" style="align-items:center;gap:10px"><span class="muted">or</span><button class="btn" id="googleIn" type="button">Continue with Google</button></div>
    <details id="codeBox" ${c?.email?"open":""}><summary><b>Or get a login code by email</b></summary><div class="signin" style="margin-top:10px">${codeForm}</div></details>
  </section>`;
}
function setupPanel(){
  const configured = !!window.FIREBASE_CONFIG?.apiKey;
  return `<section class="panel"><h2>${configured?"Booking couldn't load":"Online booking is coming soon"}</h2>
    <p class="muted">${configured?"Check your internet connection and refresh the page. If you use an ad blocker, try turning it off for this site. You can also message us on WhatsApp to book.":"Until then, message us on WhatsApp to book your place."}</p>
    <div><a class="btn primary" href="https://chat.whatsapp.com/KLVWEt809gZ3aqLaBhuNL2?mode=gi_t" target="_blank" rel="noopener">Message us on WhatsApp</a></div></section>`;
}
function registerPanel(fixed){
  if(Store.mode==="db" && !S.uid) return signInPanel();
  const lv = levelFrom(S.reg.ans);
  return `<section class="panel">
    <div><h2>Join Dropshot Folks</h2><p class="muted">${S.reg.quick?"Just your name and you're in. Your email is already filled in.":"Register once. New players answer a few quick questions so we can put you on the right court, and the coach checks levels on the night."}</p></div>
    <form id="regForm" class="quiz">
      <input id="r-website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0" placeholder="Leave this empty">
      <div class="grid2">
        <label class="f">Full name<input id="r-name" placeholder="First and last name" autocomplete="name"></label>
        <label class="f">Email<input id="r-email" type="email" required placeholder="you@example.com" autocomplete="email" ${S.email?`value="${esc(S.email)}" readonly`:""}></label>
        <label class="f">Mobile (optional)<input id="r-phone" inputmode="tel" placeholder="07…" autocomplete="tel"></label>
        <label class="f">Your photo (shown on the live courts)<input id="r-photo" type="file" accept="image/*"></label>
      </div>
      ${S.reg.photo?`<div class="row"><img class="av lg" src="${esc(S.reg.photo)}" alt="Your photo"><span class="muted">Looking good.</span></div>`:""}
      ${fixed?"":`<div class="row regmode"><button type="button" class="btn small ${S.reg.quick?"primary":""}" data-regquick="1">🏸 Train &amp; Play with Coach only</button><button type="button" class="btn small ${S.reg.quick?"":"primary"}" data-regquick="0">Thursday games too (level check)</button></div>`}
      ${S.reg.quick?`<p class="muted" style="margin:0">No level check needed for Train &amp; Play: the coach sees you on the day. Want Thursday games later? Take the level check from the Level guide tab.</p>
      `:`
      <h3>Your level</h3>
      ${quizFields("rq", S.reg.ans)}
      ${levelVerdict(lv)}`}
      <div class="row"><button class="btn primary" type="submit" >${Store.mode==="db"?"Register":"Continue"}</button><span class="muted" style="font-size:.85rem">The organiser checks levels on the night and can move you.</span></div>
    </form>
  </section>`;
}


/* ----- session "tickets": the cards players tick to book, grouped by month with filter chips ----- */
const kindOf = s => needsCheck(s) ? "games" : "coach";
const kindLabel = (k, list) => { const ts=list.filter(x=>kindOf(x)===k).map(x=>x.title||"").filter(Boolean), top=ts.sort((a,b)=>ts.filter(t=>t===b).length-ts.filter(t=>t===a).length)[0];
  return k==="games" ? (list.filter(x=>kindOf(x)==="games").every(x=>new Date(x.date+"T12:00:00").getDay()===4) ? "🏸 Thursday games" : "🏸 Level-wise games") : `🎯 ${top && top.length<=28 ? top : "Coaching"}` };
// faces of who's going, inside a session card (photos first); up to 5 faces then "+N"
function faces(s){
  const bk=S.bookings.filter(b=>b.sessionId===s.id && holds(b)).sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt));
  if(!bk.length) return `<span class="tix-faces tf-none">👋 Be the first to join</span>`;
  const show=[...bk.filter(b=>S.photos[b.playerId]), ...bk.filter(b=>!S.photos[b.playerId])].slice(0,5);
  return `<span class="tix-faces" title="${esc(bk.map(b=>shortName(b.name)).join(", "))}"><span class="stack">${show.map(b=>avatar(b.playerId,b.name,"face")).join("")}${bk.length>show.length?`<span class="av face more">+${bk.length-show.length}</span>`:""}</span><b>${bk.length} going</b></span>`;
}
// who's booked on a games session, by court (first name and last initial)
function whoPlaying(s, opt={}){
  if(kindOf(s)!=="games" && !opt.any) return "";
  const bk=S.bookings.filter(b=>b.sessionId===s.id && holds(b)).sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt));
  const wait=S.bookings.filter(b=>b.sessionId===s.id && b.status==="waitlist").length;
  if(!bk.length) return `<p class="muted who-empty" style="font-size:.85rem;margin:6px 4px 0">👥 No one's booked yet · be the first!</p>`;
  const short=n=>esc(shortName(n));
  const order=opt.court ? [opt.court, ...courtsOf(s).filter(c=>c!==opt.court)] : courtsOf(s);
  return `<details class="whoplay" id="who-${esc(s.id)}${opt.court?"-pay":""}" ${opt.open?"open":""}><summary>👥 Who's playing (${bk.length})${wait?` · ${wait} waiting`:""}</summary>
    <div style="display:grid;gap:8px;margin-top:8px">${order.map(c=>{ const on=bk.filter(b=>b.court===c); if(!on.length) return "";
      return `<div><span class="lbl">Court ${c} · ${esc(courtName(s,c))} ${courtChips(s,c)}${opt.court===c?" · your court":""}</span><div class="cl-names" style="margin-top:4px">${on.map(b=>`<span class="cl-nm who-nm">${avatar(b.playerId,b.name,"sm")}<span>${short(b.name)}</span>${b.hostId?' <small class="muted">guest</small>':""}</span>`).join("")}</div></div>` }).join("")}</div></details>`;
}
// a club photo across the top of each session card (games: on-court shots, coaching: technique shots); same photo for a session every time
const CARD_PICS = {games:["court-wide-1","group-high-five","court-wide-2","mixed-doubles","net-high-five","jump-smash"], coach:["backhand-defence","service-ready","ready-stance","eyes-on-shuttle"]};
const cardPic = x => { const list=CARD_PICS[kindOf(x)]||CARD_PICS.games; let h=0; for(const ch of String(x.date||x.id)) h=(h*31+ch.charCodeAt(0))>>>0; return `../images/cards/${list[h%list.length]}.jpg` };
const PIC_LIB = ["court-wide-1","court-wide-2","group-high-five","net-high-five","mixed-doubles","jump-smash","jump-reach","net-lunge","court-lunge","court-three","kneel-celebrate","hero-hall","backhand-defence","service-ready","ready-stance","eyes-on-shuttle","shuttles"];
const clampN = (v,a,b,d) => { v=Number(v); return Number.isFinite(v) ? Math.min(b,Math.max(a,v)) : d };
// {src, x, y, z} for a session card: the organiser's saved (or being edited) photo, else the automatic one
function picOf(x, draft){
  const p = draft || x.pic;
  if(p && typeof p.src==="string"){
    const src = p.src.startsWith("lib:") && PIC_LIB.includes(p.src.slice(4)) ? `../images/cards/lib/${p.src.slice(4)}.jpg`
      : /^data:image\/(jpeg|png|webp);base64,/.test(p.src) ? p.src : null;
    if(src) return {src, x:clampN(p.x,0,100,50), y:clampN(p.y,0,100,40), z:clampN(p.z,1,3,1)};
  }
  return {src:cardPic(x), x:50, y:50, z:1};
}
const picImg = (x, draft, id="") => { const p=picOf(x,draft); return `<img ${id?`id="${id}"`:""} src="${esc(p.src)}" alt="" loading="lazy" decoding="async" style="object-position:${p.x}% ${p.y}%;transform-origin:${p.x}% ${p.y}%;--z:${p.z}">` };
// organiser: mix courts whenever you like, in groups of courts (e.g. 1+2 and 3+4); stop to go back to normal courts
function mixPanel(s){
  const m=mixOf(s), now=Date.now(), live=m && now>=m.fromT && now<=m.toT, cs=courtsOf(s), sid=esc(s.id);
  const cur=live ? m.groups : (s.mixNow?.groups && mixGroups(s,s.mixNow.groups).length ? mixGroups(s,s.mixNow.groups) : [cs.slice(0,2), cs.slice(2,4)].filter(g=>g.length>=2));
  const gOf=c=>{ const i=cur.findIndex(g=>g.includes(c)); return i<0?"":String.fromCharCode(65+i) };
  const presets=[[[1,2],[3,4]],[cs],[[1,2]],[[2,3]],[[3,4]],[[1,2,3]],[[2,3,4]]].map(gs=>gs.map(g=>g.filter(c=>cs.includes(c))).filter(g=>g.length>=2)).filter((gs,i,a)=>gs.length && a.findIndex(x=>JSON.stringify(x)===JSON.stringify(gs))===i);
  return `<div style="display:grid;gap:12px">
    ${live?`<div class="banner ok"><div class="grow"><b>🔀 ${m.live && now<new Date(`${s.date}T${s.start}:00`).getTime() ? "Mixing from the start of the session" : `Mixing now${m.live?` since ${esc(m.from)}`:` (the ${esc(m.from)} mixing)`}`}:</b> ${m.groups.map(g=>`Courts ${g.join(" + ")}`).join(" · ")}. Last mixed games start by ${esc(m.to)}.</div></div>`
      :`<p class="muted" style="margin:0">Not mixing right now. Each court plays its own level-wise rotation${mixSched(s)?` until the ${esc(mixSched(s).from)} mixing`:""}.</p>`}
    <div><span class="lbl">Which courts mix together</span>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${presets.map(gs=>`<button type="button" class="btn small" data-mixpreset="${sid}|${esc(JSON.stringify(gs))}">${gs.map(g=>g.join("+")).join(" & ")}${gs.length===1&&gs[0].length===cs.length?" (all)":""}</button>`).join("")}</div>
      <div class="mix-grid">${cs.map(c=>`<label class="f">Court ${c}<select id="mxg-${sid}-${c}"><option value="" ${gOf(c)===""?"selected":""}>Own court (no mixing)</option>${["A","B"].map(k=>`<option value="${k}" ${gOf(c)===k?"selected":""}>Mix group ${k}</option>`).join("")}</select></label>`).join("")}</div>
      <p class="muted" style="font-size:.82rem;margin:4px 0 0">Courts in the same group share their players: e.g. group A = Courts 1 and 2, group B = Courts 3 and 4. Teams are balanced by level and Court 1 and Court 4 players never meet.</p></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-mixstart="${sid}">${live?"🔁 Change groups now":"🔀 Start mixing now"}</button>${live?`<button type="button" class="btn ghost danger" data-mixstop="${sid}">⏹ Stop mixing · back to normal courts</button>`:""}</div>
    <p class="muted" style="font-size:.82rem;margin:0">Games already on court carry on exactly as they are. Mixing starts with the next game on each court; when you stop, everyone goes back to their own court's rotation after the game they're in.</p>
  </div>`;
}
// lock the game on now on every court, so starting, changing or stopping mixing never changes a game in progress
function lockCurrent(s){
  const rot={...(s.rot||{})};
  for(const c of courtsOf(s)){ const P=courtPlan(s,c); if(!P.games.length) continue; const n=courtNow(s,c,P.games,P.r).cur, g=P.games[n];
    if(g && !scoreOf(s,c,n) && g.teams?.length===2 && (g.start==null || g.start<=Date.now()+2000)) rot[c]={...(rot[c]||{}), [n]:g.teams.flat()} }
  return rot;
}
// organiser: choose and adjust a session's card photo
function picPanel(s){
  const d=S.picDraft?.[s.id], p=d || s.pic || null, cur=picOf(s,d);
  const libSel = p?.src?.startsWith("lib:") ? p.src.slice(4) : null;
  return `<div style="display:grid;gap:12px">
    <p class="muted" style="font-size:.88rem;margin:0">The photo across the top of this session's card on the booking page. ${s.pic?"<b>Custom photo set.</b>":"Right now it's picked automatically."}</p>
    <div class="pic-prev tix"><span class="tix-cover">${picImg(s,d,"picprev-"+s.id)}<span class="tix-cover-kind">${kindOf(s)==="games"?"🏸 Games":"🎯 Coaching"}</span>${feeOf(s)?`<span class="tix-cover-fee">${esc(feeOf(s))}</span>`:""}</span></div>
    <div><span class="lbl">Choose a club photo</span><div class="pic-lib">${PIC_LIB.map(n=>`<button type="button" class="${n===libSel?"on":""}" data-picpick="${esc(s.id)}|${n}" aria-pressed="${n===libSel}" title="${n.replace(/-/g," ")}"><img src="../images/cards/lib/${n}.jpg" alt="${n.replace(/-/g," ")}" loading="lazy"></button>`).join("")}</div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label class="btn small" for="picup-${esc(s.id)}">⬆️ Upload your own photo</label><input id="picup-${esc(s.id)}" data-picup="${esc(s.id)}" type="file" accept="image/*" hidden><span class="muted" style="font-size:.82rem">e.g. a venue photo. It's shrunk to load fast.</span></div>
    <div class="grid2">
      <label class="f">↔️ Left – right<input type="range" min="0" max="100" value="${cur.x}" data-picadj="${esc(s.id)}" data-k="x"></label>
      <label class="f">↕️ Up – down<input type="range" min="0" max="100" value="${cur.y}" data-picadj="${esc(s.id)}" data-k="y"></label>
      <label class="f">🔍 Zoom<input type="range" min="1" max="3" step="0.05" value="${cur.z}" data-picadj="${esc(s.id)}" data-k="z"></label>
    </div>
    <label class="row" style="gap:6px"><input type="checkbox" style="width:auto" id="pic-all-${esc(s.id)}"> Use this photo for every upcoming ${esc(slotLabel(s))} session</label>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn small primary" data-picsave="${esc(s.id)}" ${d?"":"disabled"}>Save photo</button>${d?`<button class="btn small ghost" data-picundo="${esc(s.id)}">Undo changes</button>`:""}${s.pic?`<button class="btn small ghost danger" data-picreset="${esc(s.id)}">Back to automatic</button>`:""}</div>
  </div>`;
}
// an uploaded photo, shrunk so the longest side is at most 900px (JPEG)
function toCover(file){
  return new Promise((res,rej)=>{ const img=new Image();
    img.onload=()=>{ const r=Math.min(1,900/Math.max(img.width,img.height)), c=document.createElement("canvas"); c.width=Math.round(img.width*r); c.height=Math.round(img.height*r);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height); let q=.72, out=c.toDataURL("image/jpeg",q); while(out.length>260000 && q>.35){ q-=.1; out=c.toDataURL("image/jpeg",q) } URL.revokeObjectURL(img.src); res(out) };
    img.onerror=rej; img.src=URL.createObjectURL(file) });
}
function ticket(x, o){
  const v=venueOf(x), d=new Date(x.date+"T12:00:00"), fee=feeOf(x), k=kindOf(x), pct=o.places>0 ? Math.min(100, Math.round((o.places-Math.max(0,o.left))*100/o.places)) : 100;
  const beg = x.id===S.begId && !o.checked && !o.disabled;   // the next session nobody's picked yet asks to be tapped
  return `<label class="tix k-${k} ${o.checked?"on":""} ${o.disabled?"off":""} ${beg?"beg":""}">${beg?`<span class="beg-tag" aria-hidden="true">👆 Next up · tap me!</span>`:""}<input type="checkbox" id="pick-${x.id}" data-pick="${x.id}" ${o.disabled?"disabled":""} ${o.checked?"checked":""} aria-label="${esc(fmtLong(x.date))} ${esc(x.title||"session")}">
    <span class="tix-cover">${picImg(x)}<span class="tix-cover-kind">${k==="games"?"🏸 Games":"🎯 Coaching"}</span>${fee?`<span class="tix-cover-fee">${esc(fee)}</span>`:""}</span>
    <span class="tix-stub"><b>${esc(d.toLocaleDateString("en-GB",{weekday:"short"}))}</b><span class="d">${d.getDate()}</span><span>${esc(d.toLocaleDateString("en-GB",{month:"short"}))}</span></span>
    <span class="tix-body">
      <b class="tix-title">${esc(x.title||"Session")}</b>
      <span class="tix-meta"><span>🕒 ${esc(x.start)}–${esc(x.end)}</span>${v.venue?`<span>📍 ${esc(v.venue)}</span>`:""}</span>
      ${faces(x)}
      <span class="tix-cap" title="${pct}% full"><i style="width:${pct}%"></i></span>
      <span class="tix-foot">${o.status}</span></span>
    <span class="tix-tick" aria-hidden="true"></span></label>`;
}
function ticketList(list, card){
  const kinds=[...new Set(list.map(kindOf))], f=kinds.includes(S.ftype)?S.ftype:"all", shown=list.filter(x=>f==="all"||kindOf(x)===f);
  const chips = kinds.length>1 ? `<div class="fchips" role="group" aria-label="Show">${[["all","All sessions"],...kinds.map(k=>[k,kindLabel(k,list)])].map(([k,l])=>`<button type="button" data-ftype="${k}" aria-pressed="${f===k}">${esc(l)} <span>${k==="all"?list.length:list.filter(x=>kindOf(x)===k).length}</span></button>`).join("")}</div>` : "";
  const months={}; shown.forEach(x=>(months[x.date.slice(0,7)] ||= []).push(x));
  S.begId = shown.find(x=>!S.picks.has(x.id) && x.open!==false && !x.cancelled && !S.bookings.some(b=>b.sessionId===x.id && b.playerId===S.me && b.status!=="cancelled"))?.id;
  return chips + Object.entries(months).map(([m,xs])=>`<h3 class="tix-month">${esc(new Date(m+"-15T12:00:00").toLocaleDateString("en-GB",{month:"long",year:"numeric"}))}</h3><div class="tixgrid">${xs.map(card).join("")}</div>`).join("");
}
// "coming up" ticker that scrolls across the top of Book a session
function ticker(list){
  const xs=list.filter(x=>x.open!==false && !x.cancelled).slice(0,8); if(xs.length<2) return "";
  const item=x=>{ const places=courtsOf(x).reduce((t,c)=>t+cap(x,c),0), left=places-S.bookings.filter(b=>b.sessionId===x.id && ACTIVE.includes(b.status)).length;
    return `<span>${kindOf(x)==="games"?"🏸":"🎯"} <b>${esc(new Date(x.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}))}</b> ${esc(x.title||"Session")} · ${left>0?(left<=3?`<span class="hotk">🔥 ${left} left</span>`:`${left} spots`):`<span class="hotk">full · waiting list</span>`}</span>` };
  const row=xs.map(item).join("");
  return `<div class="ticker" aria-label="Coming up"><div class="ticker-track">${row}${row}</div></div>`;
}
// motion: cards pop in one after another when a tab opens (once per visit, not on every live update)
function popIn(tab){
  if(S.popTab!==tab){ S.popTab=tab; S.popped=new Set() }
  let i=0;
  document.querySelectorAll("#main .panel, #main .tix, #main .bk, #main .court-live, #main .tile, #main .pcard").forEach((el,idx)=>{
    const key=el.querySelector?.("[data-pick]")?.dataset.pick || el.id || el.className.split(" ")[0]+"#"+idx;
    if(S.popped.has(key)) return; S.popped.add(key);
    el.classList.add("pop"); el.style.animationDelay=Math.min(i++*55,800)+"ms";
  });
}
const placesNote = left => left>0 ? (left<=3 ? `<b class="hot">🔥 Only ${left} left!</b>` : `${left} places left`) : `<b class="hot">Full · waiting list</b>`;
const pickChips = list => list.length ? `<div class="pchips">${list.map(x=>`<span>${esc(new Date(x.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}))}</span>`).join("")}</div>` : "";
const picksTotal = list => list.reduce((a,x)=>a+(feeNum(x)||0),0);
/* ----- book: pick sessions, we assign the court ----- */
// sessions that welcome beginners (Train & Play, coaching) need no level check; level-wise sessions (Thursdays) do
const needsCheck = s => courtsOf(s).some(c=>!courtLevels(s,c).some(l=>BEGINNER.includes(l)));
const savePicks = () => ls.set("dsf:picks",[...S.picks]);
const pickedSessions = () => [...S.picks].map(id=>S.sessions.find(x=>x.id===id)).filter(Boolean);
// before signing in: everyone sees the sessions first, ticks what they want, then makes an account
function guestBook(){
  const ups=upcoming().filter(x=>x.open!==false && !x.cancelled);
  [...S.picks].forEach(id=>{ if(!ups.some(x=>x.id===id)) S.picks.delete(id) });
  const picked=pickedSessions(), n=picked.length;
  if(S.step==="account" || (ls.get("dsf:step",null)==="account" && n)) return accountStep(picked);   // after Continue (kept through the sign-in reload)
  if(!ups.length) return `<section class="panel"><h2>Book a session</h2><div class="empty">No sessions are open yet. They'll appear here as soon as the organiser adds them.</div><div><button class="btn small ghost" data-gostep="account">Sign in or create an account</button></div></section>`;
  const tot=picksTotal(picked);
  return `${ticker(ups)}<section class="panel bookhero"><div><span class="lbl">Book a session</span><h2>Pick your games 🏸</h2><p class="muted">Tap the sessions you'd like, then press Continue. ${ups.length} coming up.</p></div>
    ${ticketList(ups, x=>{ const places=courtsOf(x).reduce((t,c)=>t+cap(x,c),0), left=places-S.bookings.filter(b=>b.sessionId===x.id && ACTIVE.includes(b.status)).length;
      return ticket(x,{checked:S.picks.has(x.id), places, left, status:`${placesNote(left)}${needsCheck(x)?`<span class="chip st-waitlist">Level check needed</span>`:`<span class="chip st-confirmed">All welcome · no level check</span>`}`}) })}</section>
  <section class="panel bookbar ${n?"on":""}"><div class="bb-row"><div class="bb-info"><h3>${n?`${n} session${n>1?"s":""} picked${tot>0?` · <span class="bb-tot">£${tot.toFixed(2).replace(/\.00$/,"")}</span>`:""}`:"Pick your sessions"}</h3>
    ${n?pickChips(picked):`<p class="muted">Tap a session above to pick it.</p>`}</div>
    <div class="row"><button class="btn primary" data-gostep="account" ${n?"":"disabled"}>Continue →</button><button class="btn small ghost" data-gostep="account">I already have an account</button></div></div></section>`;
}
// password accounts confirm their email once (Google and email-link sign-ins already have)
function verifyPanel(){
  return `<section class="panel"><h2>📧 Confirm your email</h2>
    <p>We've sent a link to <b>${esc(S.email)}</b>. Open it to confirm it's really you, then come back here and press <b>I've confirmed</b>. Can't see it? Check your spam folder.</p>
    <div class="row"><button class="btn primary" data-vdone="1">I've confirmed</button><button class="btn" data-vsend="1">Send the link again</button><button class="btn ghost" id="signOut" type="button">Use a different account</button></div>
    <p class="muted" style="font-size:.85rem">This stops robots booking with made-up email addresses.</p></section>`;
}
function accountStep(picked){
  const quick=picked.length ? !picked.some(needsCheck) : null;
  if(quick!=null) S.reg.quick=quick;
  const sum=picked.length?`<section class="panel"><div class="row" style="justify-content:space-between"><div><span class="lbl">Your sessions</span><p style="margin:4px 0 0">${picked.map(x=>`<b>${esc(fmtDate(x.date))}</b> ${esc(x.title||"")}`).join(" · ")}</p>
    <p class="muted" style="margin:4px 0 0">${quick?"These sessions welcome everyone: no level check needed.":"You picked a level-wise session, so new players take a quick level check."}</p></div><button class="btn small ghost" data-gostep="">← Change sessions</button></div></section>`
    :`<section class="panel"><button class="btn small ghost" data-gostep="">← See the sessions</button></section>`;
  return sum + (Store.mode==="db" && !S.uid ? signInPanel() : Store.mode==="db" && !S.verified ? verifyPanel() : registerPanel(quick!=null));
}
function viewBook(){
  const p = meP();
  if(!S.loaded) return `<section class="panel"><div class="empty">Loading sessions…</div></section>`;
  if(!p) return guestBook();
  if(Store.mode==="db" && !S.verified && !S.isAdmin) return verifyPanel();
  const ups = upcoming(), lv = lvByCode(p.level);
  const bookable = sid => { const x=ups.find(y=>y.id===sid); return x && x.open!==false && courtFor(x,lv.code) && !S.bookings.some(b=>b.sessionId===sid && b.playerId===p.id && b.status!=="cancelled") };
  [...S.picks].forEach(id=>{ if(!bookable(id)) S.picks.delete(id) });
  const nPick = S.picks.size; if(!nPick) S.multi=false;
  if(S.needPhoto && !S.photos[p.id]) return photoStepPanel(p);
  if(S.payStep) return payStepPanel(S.payStep);
  let html = "";
  if(S.result) html += `<div class="banner ${S.result.ok?"ok":"warn"}"><div class="grow"><b>${esc(S.result.title)}</b><ul>${S.result.lines.map(l=>`<li>${l}</li>`).join("")}</ul></div><button class="btn small" data-go="mine">See my bookings</button></div>`;
  if(!ups.length) return html + `<section class="panel"><h2>Book a session</h2><div class="empty">No sessions are open yet. They'll appear here as soon as the organiser adds them.</div></section>`;
  html += ticker(ups) + `<section class="panel">
    <details class="rulesbox" id="rulesBox"><summary>📜 Session rules</summary><div class="rules-t">${htmlText(S.cfg.rules||DEFAULT_RULES)}${[...new Map(ups.filter(x=>x.rules).map(x=>[(x.title||"")+x.rules,x])).values()].map(x=>`<p><b>${esc(x.title||"This session")}</b><br>${htmlText(x.rules)}</p>`).join("")}</div></details>
    <div><h2>Book a session</h2><p class="muted">Tick as many sessions as you like. You're ${lvChip(lv.code)} ${esc(lv.name)}, and we'll put you on the court for your level at each session, with rotating doubles.</p></div>
    ${ticketList(ups, s=>{
      const myB = S.bookings.find(b=>b.sessionId===s.id && b.playerId===p.id && b.status!=="cancelled");
      const ct = courtFor(s,lv.code), left = ct ? cap(s,ct) - activeIn(s.id,ct).length : 0, noCourt = !ct, closed = s.open===false || noCourt || s.cancelled;
      const status = myB ? `<span class="chip st-confirmed">✓ Booked</span> Court ${esc(myB.court)} ${stChip(myB.status)}`
        : closed ? `<span class="chip st-waitlist">${s.cancelled?"Cancelled":noCourt?`Not running for ${esc(lv.code)} players`:"Booking closed"}</span>`
        : `${placesNote(left)} <span class="muted">· Court ${ct} · ${esc(courtName(s,ct))}</span>`;
      return ticket(s,{checked:!!myB||(!closed&&S.picks.has(s.id)), disabled:!!myB||closed, places:ct?cap(s,ct):1, left:ct?left:0, status}) })}
  </section>
  <section class="panel">
    <div><h2>Bring a friend</h2><p class="muted">Bring up to ${MAX_GUESTS} friends. Add each friend's name and the level they play. They go on the court for their level and are added to every session you tick above. Already booked? Add friends from <a href="#" data-go="mine">My bookings</a>.</p></div>
    ${S.guests.length?`<div class="picks">${S.guests.map((g,i)=>`<div class="pick booked">${avatar("guest"+i,g.name)}<span class="t"><b>${esc(g.name)}</b><span>${lvChip(g.level)} ${esc(lvByCode(g.level).name)}</span></span><button class="btn small ghost danger" data-rmguest="${i}" style="margin-left:auto">Remove</button></div>`).join("")}</div>`:""}
    <details id="guestBox"><summary><b>➕ Add a friend</b></summary>
      <div class="quiz" style="margin-top:10px">
        ${guestFields("g")}
        <div><button class="btn" type="button" id="addGuest">Add friend</button></div>
      </div>
    </details>
  </section>
  ${nPick===1 && !S.multi ? sessSheet([...S.picks][0], p) : ""}
  <section class="panel bookbar ${nPick>1||(nPick&&S.multi)?"on":""}">
    <div class="row" style="justify-content:space-between"><div><h3>${nPick?`${nPick} session${nPick>1?"s":""} picked`:"Ready to book?"}</h3>${pickChips([...S.picks].map(id=>ups.find(x=>x.id===id)).filter(Boolean))}<p class="muted">${nPick?"Your place isn't held until you press Book. ":"Tick the sessions you want above. "}${(()=>{ const ps=[...S.picks].map(id=>ups.find(x=>x.id===id)).filter(Boolean), tot=ps.reduce((a,x)=>a+(feeNum(x)||0),0);
      return nPick && tot>0 ? `£${tot.toFixed(2).replace(/\.00$/,"")} per person in total. ` : S.cfg.price?`${esc(money(S.cfg.price))} per person per session${ups.some(x=>x.price)?", unless a session shows its own fee":""}. `:"" })()}You'll see how to pay on the next step.</p></div>
    <button class="btn primary" id="bookSel" ${nPick?"":"disabled"}>${nPick?`Book ${nPick} session${nPick>1?"s":""}`:"Book selected sessions"}${S.guests.length?` + ${S.guests.length} guest${S.guests.length>1?"s":""}`:""}</button></div>
  </section>
  ${remindPanel(p)}`;
  return html;
}

/* ----- booking reminders (weekly calendar event + organiser list) ----- */
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const BOOK_URL = location.origin + location.pathname;
const slotKey = s => `${new Date(s.date+"T12:00:00").getDay()}|${s.start}`;
function slotLabel(s){ return `${DAYS[new Date(s.date+"T12:00:00").getDay()]}s · ${s.start}–${s.end}` }
function slots(){ const m=new Map(); upcoming().forEach(s=>{ const k=slotKey(s); if(!m.has(k)) m.set(k,s) }); return [...m].map(([k,s])=>({k,s,label:slotLabel(s)})) }
function remindDay(s){ const d=new Date(s.date+"T12:00:00"); d.setDate(d.getDate()-1); return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}` }
function remindText(sl){ const v=venueOf(sl.s); return `${sl.label}${v.venue?" at "+v.venue:""}. Book your place: ${BOOK_URL}` }
function remindGcal(sl){
  const d=remindDay(sl.s);
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent("Book your Dropshot Folks session")+
    `&dates=${d}T100000/${d}T101500&ctz=Europe/London&recur=`+encodeURIComponent("RRULE:FREQ=WEEKLY")+"&details="+encodeURIComponent(remindText(sl));
}
function remindIcs(sl){
  const d=remindDay(sl.s), esc2=t=>t.replace(/[,;]/g,m=>"\\"+m);
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Dropshot Folks//Reminder//EN","BEGIN:VEVENT",`UID:remind-${sl.k.replace(/\W/g,"")}-${S.me||"guest"}@dropshotfolks`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g,"").slice(0,15)}Z`,`DTSTART;TZID=Europe/London:${d}T100000`,`DTEND;TZID=Europe/London:${d}T101500`,"RRULE:FREQ=WEEKLY",
    "SUMMARY:Book your Dropshot Folks session",`DESCRIPTION:${esc2(remindText(sl))}`,`URL:${BOOK_URL}`,
    "BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:Book your Dropshot Folks session","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"})); a.download=`dropshotfolks-reminder-${DAYS[Number(sl.k.split("|")[0])].toLowerCase()}.ics`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function remindPanel(p){
  const sl=slots(); if(!sl.length) return "";
  const on=p.remind||[];
  return `<section class="panel">
    <div><h2>Remind me to book</h2><p class="muted">Get a weekly reminder the day before, so you don't miss a session. Tick the sessions you want, then add the reminder to your calendar.</p></div>
    <div class="picks">${sl.map(x=>{ const v=venueOf(x.s), isOn=on.includes(x.k); return `<div class="pick" style="cursor:default;flex-wrap:wrap">
      <input type="checkbox" id="rem-${x.k.replace(/\W/g,"")}" data-remind="${esc(x.k)}" ${isOn?"checked":""} aria-label="Remind me about ${esc(x.label)}">
      <span class="t" style="flex:1"><b>${esc(x.label)}</b><span class="muted">${esc(v.venue||"Venue to be confirmed")}</span>
        ${isOn?`<span class="row" style="margin-top:6px"><a class="btn small" href="${remindGcal(x)}" target="_blank" rel="noopener">Add to Google Calendar</a><button class="btn small" type="button" data-remics="${esc(x.k)}">Apple / Outlook calendar</button></span>`:""}</span>
    </div>` }).join("")}</div>
    <p class="muted" style="font-size:.85rem">The organiser can also message players who asked for reminders.</p>
  </section>`;
}

/* ----- live courts ----- */
function liveKey(){ return S.sessions.map(s=>s.id+":"+rotInfo(s).idx).join(",") }
// players only see the live courts of sessions they're booked on (the organiser sees all)
const liveAllowed = s => (S.isAdmin && S.view==="organiser") || canRun(s) || S.bookings.some(b=>b.sessionId===s.id && (b.playerId===S.me || b.hostId===S.me) && ACTIVE.includes(b.status));
function pickLiveSession(){
  const ups = upcoming().filter(liveAllowed);
  if(S.liveSess && ups.find(s=>s.id===S.liveSess)) return ups.find(s=>s.id===S.liveSess);
  return ups.find(s=>rotInfo(s).on) || ups[0] || null;
}
function teamHtml(team, names){
  return team.map(id=>`<div class="pl ${id===S.me?"me":""}">${avatar(id,names[id])}<span>${esc(pubName(names[id]))}</span></div>`).join("");
}
function viewLive(){
  if(!S.loaded) return `<section class="panel"><div class="empty loading">Loading…</div></section>`;
  const ups = upcoming().filter(liveAllowed), s = pickLiveSession();
  if(!s) return `<section class="panel"><h2>Live courts</h2><div class="empty">Live courts are for players booked on a session. Once you're booked, open them from <a href="#" data-go="mine">My bookings</a>.</div></section>`;
  const r = rotInfo(s), v = venueOf(s);
  return `<section class="panel">
    ${canRun(s)?`<div class="row" style="justify-content:flex-end"><button class="btn small primary" data-cdopen="${esc(s.id)}">📺 Open court display</button></div>`:""}
    <div><h2>Live courts</h2><p class="muted">Four play doubles while the others rest, and everyone gets the same number of games. When a game's score is saved, the next four go on.</p></div>
    <div class="sess">${ups.slice(0,6).map(x=>`<button data-live="${x.id}" aria-pressed="${x.id===s.id}"><b>${fmtDate(x.date)}</b><span>${esc(x.start)}–${esc(x.end)}${rotInfo(x).live?" · live now":""}</span></button>`).join("")}</div>
    <p>${r.live?`<span class="dot pulse"></span><b>Live now</b> · ${s.rotMode==="clock"?`${r.mins}-minute games · next game in <span class="cd" data-at="${r.at(r.idx+1).toISOString()}">–</span>`:"each court moves to its next game when the score is saved"}`:r.free?`🏸 <b>Rotation finished</b> · free play until ${esc(s.end)}`:r.done?"This session has finished.":`First game at <b>${hhmm(r.startT)}</b> · starts in <span class="cd" data-at="${r.startT.toISOString()}">–</span>`} ${v.venue?` · ${esc(v.venue)}`:""}</p>
  </section>
  <div class="court-grid">${courtsOf(s).map(c=>courtLive(s,c)).join("")}</div>
  <section class="panel">${leaderboard()}</section>`;
}
function courtLive(s,c){
  const {roster,r,games,names}=courtPlan(s,c);
  const {cur, byScore} = courtNow(s,c,games,r), g = games[cur], nx = games[cur+1];
  let body;
  if(!games.length) body = `<div class="empty">Rotation starts once 4 players have checked in at reception. ${roster.length} of ${courtBooked(s,c).length} here so far.</div>`;
  else body = `
    <div class="lbl">${r.live?`Game ${cur+1} · on court now`:`Game ${cur+1} · first up`}</div>
    ${(()=>{ const sc = scoreOf(s,c,cur), tm = sc ? [sc.a,sc.b] : g.teams;
      return `<div class="match"><div class="side">${teamHtml(tm[0],names)}</div>${sc?`<div class="vs" style="font-style:normal;font-weight:700;color:var(--accent)">${sc.sa}–${sc.sb}</div>`:`<div class="vs">vs</div>`}<div class="side">${teamHtml(tm[1],names)}</div></div>`
        + (canRun(s) ? scoreForm(s,c,cur,sc,"m") : ""); })()}
    ${g.sit.length?`<div class="row"><span class="lbl">Resting</span><span class="stack">${g.sit.map(id=>avatar(id,names[id],"sm")).join("")}</span><span class="muted" style="font-size:.85rem">${g.sit.map(id=>esc(names[id])).join(", ")}</span></div>`:""}
    ${nx?`<div class="row"><span class="lbl">Next up · get ready</span><span style="font-size:.88rem">${nx.teams.map(t=>t.map(id=>esc(names[id])).join(" & ")).join(" <i class='muted'>vs</i> ")}</span></div>`:""}
    <details id="rot-${s.id}-${c}"><summary>Full rotation (${games.length} games)</summary><div class="games">
      ${games.map((x,i)=>gameBox(s,c,i,x,names,r,cur)).join("")}
    </div></details>`;
  return `<div class="court-live ${r.live?"live":""}" style="--cc:${CLR[c]}">
    <div class="hd"><span class="num">Court ${c}</span><span>${courtChips(s,c)} ${esc(courtName(s,c))}</span><span class="muted" style="font-size:.85rem">${roster.length} here · ${courtBooked(s,c).length}/${cap(s,c)} booked</span></div>
    ${courtBooked(s,c).length?`<div class="cl-names">${courtBooked(s,c).map(b=>{ const st=b.checkedIn&&!b.outAt?"in":b.outAt?"left":""; return `<span class="cl-nm ${st}">${avatar(b.playerId,b.name,"sm")}<span>${esc(b.name)}</span>${st==="in"?" ✓":st==="left"?" (left)":""}</span>` }).join("")}</div>`:""}
    ${body}
    ${canRun(s) ? (()=>{ const away=S.bookings.filter(b=>b.sessionId===s.id&&b.court===c&&ACTIVE.includes(b.status)&&b.absent);
      return (S.isAdmin && S.view==="organiser" ? rotEditor(s,c,games,roster,r) : "") + `<details id="ctl-${s.id}-${c}"><summary>Who's here (${roster.length})</summary><div style="display:grid;gap:6px;margin-top:8px">
        ${[...roster,...away].map(b=>`<div class="row" style="justify-content:space-between"><span class="pl">${avatar(b.playerId,b.name,"sm")}<span>${esc(b.name)}</span></span><button class="btn small ghost" data-absent="${esc(b.id)}">${b.absent?"Back in rotation":"Not here"}</button></div>`).join("")}
      </div></details>` })() : ""}
  </div>`;
}

function rotEditor(s,c,games,roster,r,inner){
  if(!games.length) return "";
  const k=`${s.id}-${c}`, gi=Math.min(S.rotEdit[k] ?? courtNow(s,c,games,r).cur, games.length-1), g=games[gi], cur=g.teams.flat();
  const opts = g.mix ? (mixPlan(s)?.pool || roster) : roster;   // mixed games: anyone checked in on any court
  const pick=(slot)=>`<select id="re-${k}-${gi}-${slot}" aria-label="Player ${slot+1}">${opts.map(b=>`<option value="${esc(b.playerId)}" ${b.playerId===cur[slot]?"selected":""}>${esc(b.name)}</option>`).join("")}</select>`;
  const anyEdits = Object.keys(s.rot?.[c]||{}).length>0;
  const body=`<div style="display:grid;gap:10px;margin-top:8px">
    <label class="f">Game<select data-regame="${k}">${games.map((x,i)=>`<option value="${i}" ${i===gi?"selected":""}>Game ${i+1}${scoreOf(s,c,i)?" (played)":""}${x.edited?" (edited)":""}</option>`).join("")}</select></label>
    <div class="grid2"><div style="display:grid;gap:6px"><span class="lbl">Team A</span>${pick(0)}${pick(1)}</div><div style="display:grid;gap:6px"><span class="lbl">Team B</span>${pick(2)}${pick(3)}</div></div>
    <div class="row"><button class="btn small primary" data-resave="${k}" data-sid="${esc(s.id)}" data-c="${c}" data-gi="${gi}">Save game ${gi+1}</button>
      ${g.edited?`<button class="btn small" data-rereset="${k}" data-sid="${esc(s.id)}" data-c="${c}" data-gi="${gi}">Undo edit</button>`:""}
      ${anyEdits?`<button class="btn small ghost danger" data-reall="${esc(s.id)}" data-c="${c}">Reset all edits</button>`:""}</div>
  </div>`;
  return inner ? body : `<details id="red-${k}"><summary>Edit rotation</summary>${body}</details>`;
}

// guest's name and the level they play (no quiz)
// My bookings: bring a friend (guest) to a session you're already booked on (up to MAX_GUESTS)
function guestAdd(b,s,past){
  if(b.hostId || past || b.status==="cancelled" || s.cancelled || s.open===false) return "";
  const n=S.bookings.filter(x=>x.hostId===b.playerId && x.sessionId===s.id && x.status!=="cancelled").length;
  if(n>=MAX_GUESTS) return "";
  const pre="mg-"+b.id.replace(/\W/g,"");
  return `<details class="guestadd" id="${pre}-box"><summary><b>➕ Bring a friend to this session</b> <span class="muted">(up to ${MAX_GUESTS})</span>${n?` <span class="muted">(${n} added)</span>`:""}</summary>
    <div class="quiz" style="margin-top:10px">${guestFields(pre)}<div><button class="btn small primary" type="button" data-addguest="${esc(b.id)}">Add friend</button></div></div></details>`;
}
function guestFields(pre){
  return `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">
    <label class="f" style="flex:1 1 220px">Friend's full name<input id="${pre}-name" maxlength="80" placeholder="First and last name" autocomplete="off"></label>
    <label class="f" style="flex:1 1 220px">Level they play<select id="${pre}-level"><option value="">Choose a level…</option>${LEVELS.map(l=>`<option value="${l.code}">${l.code} · ${esc(l.name)}</option>`).join("")}</select></label></div>
    <p class="muted" style="font-size:.85rem;margin:0">Not sure? See the <a href="#" data-go="level">Level guide</a>. The organiser checks levels on the night and can move them.</p>`;
}
function readGuest(pre){
  const name=String($(`#${pre}-name`)?.value||"").trim().replace(/\s+/g," "), level=$(`#${pre}-level`)?.value||"";
  if(!name){ toast("Add your guest's name"); return null }
  if(name.length>80){ toast("That name is too long"); return null }
  if(!lvByCode(level)){ toast("Choose the level your guest plays"); return null }
  return {name, level};
}
/* ----- my bookings ----- */
function viewMine(){
  const p = meP();
  if(!p) return registerPanel();
  const mine = myBookings().filter(b=>b.status!=="cancelled").map(b=>({b,s:S.sessions.find(x=>x.id===b.sessionId)})).filter(x=>x.s)
    .sort((a,b)=>sessStart(a.s)-sessStart(b.s) || (a.b.hostId?1:-1));
  const lv = lvByCode(p.level);
  let html = `<section class="panel">
    <div class="row" style="justify-content:space-between"><div class="row">${avatar(p.id,p.name,"lg")}<div><h2>${esc(p.name)}</h2><label class="btn small ghost" for="photoChange" style="margin-top:6px">${S.photos[p.id]?"Change photo":"Add your photo"}</label><input id="photoChange" type="file" accept="image/*" hidden></div></div>${Store.mode==="db"?"":`<button class="btn small ghost" id="signOut">Switch player</button>`}</div>
    <dl class="kv"><dt>Email</dt><dd>${esc(p.email)}</dd>${p.phone?`<dt>Mobile</dt><dd>${esc(p.phone)}</dd>`:""}
      <dt>Level</dt><dd>${lvChip(p.level)} ${esc(lv?.name||"")} ${p.verified?'<span class="chip st-confirmed">Checked by organiser</span>':""}</dd>
      ${p.levelRequest?`<dt>Level change</dt><dd>Asked to move to ${lvChip(p.levelRequest)}. The organiser will review it.</dd>`:""}</dl>
    ${p.levelRequest?"":`<details id="reqBox"><summary>Ask the organiser to change my level</summary>
      <div class="row" style="margin-top:8px"><select id="reqLevel" style="max-width:280px">${LEVELS.filter(l=>l.code!==p.level).map(l=>`<option value="${l.code}">${l.code} · ${l.name}</option>`).join("")}</select><button class="btn small" id="reqBtn">Send request</button></div></details>`}
  </section>`;
  html += pointsPanel(p);
  const upc = mine.filter(x=>sessEnd(x.s)>=new Date()), past = mine.filter(x=>sessEnd(x.s)<new Date()).reverse();
  html += `<section class="panel"><h2>My bookings</h2>${upc.length?upc.map(({b,s})=>bookingCard(b,s)).join(""):`<div class="empty">No bookings. <a href="#" data-go="book">Book a session</a></div>`}</section>`;
  html += viewPartners();   // choose friends to play with (no separate tab)
  if(past.length) html += `<section class="panel"><details id="pastBox"><summary><b>Past sessions (${past.length})</b></summary><div style="display:grid;gap:10px;margin-top:10px">${past.map(({b,s})=>bookingCard(b,s)).join("")}</div></details></section>`;
  return html;
}
function bookingCard(b,s){
  const c = S.cfg, past = sessEnd(s) < new Date(), v = venueOf(s), isGuest = !!b.hostId;
  const guests = isGuest ? [] : S.bookings.filter(x=>x.hostId===b.playerId && x.sessionId===s.id && x.status==="awaiting");
  // amount to transfer: the session fee (e.g. "£15") times you + guests, when the fee is a plain number
  const people = guests.length+1, fee = feeNum(s);
  const off = pointsState().off[b.id] || 0;
  const amount = Number.isFinite(fee) && fee>0 ? "£"+Math.max(0,fee*people-off).toFixed(2).replace(/\.00$/,"") : "";
  const allDetails = [c.accountName&&`Name: ${c.accountName}`, c.sortCode&&`Sort code: ${c.sortCode}`, c.accountNumber&&`Account number: ${c.accountNumber}`, amount&&`Amount: ${amount}`, `Reference: ${b.ref}`].filter(Boolean).join("\n");
  const host = isGuest ? S.bookings.find(x=>x.sessionId===s.id && x.playerId===b.hostId && !x.hostId) : null;
  const ownPay = isGuest && b.status==="awaiting" && host?.status!=="awaiting";   // guest added after the host paid: pay for the guest on its own
  const pay = b.status==="awaiting" && (!isGuest || ownPay) ? `
    <p><b>Pay ${amount?amount:(feeOf(s)?esc(feeOf(s)):"the session fee")}${guests.length?` (you + ${guests.length} guest${guests.length>1?"s":""})`:""}</b>${off?` <span class="chip off">£${off} points reward taken off</span>`:""} by bank transfer from your banking app, using this reference so the organiser can match it.</p>
    <dl class="paybox">
      ${c.accountName?`<dt>Name</dt><dd>${esc(c.accountName)}</dd><span></span>`:""}
      ${c.bankName?`<dt>Bank</dt><dd>${esc(c.bankName)}</dd><span></span>`:""}
      ${c.sortCode?`<dt>Sort code</dt><dd class="sel">${esc(c.sortCode)}</dd><button class="btn small ghost" data-copy="${esc(c.sortCode)}">Copy</button>`:""}
      ${c.accountNumber?`<dt>Account</dt><dd class="sel">${esc(c.accountNumber)}</dd><button class="btn small ghost" data-copy="${esc(c.accountNumber)}">Copy</button>`:""}
      ${amount?`<dt>Amount</dt><dd class="sel">${amount}</dd><button class="btn small ghost" data-copy="${amount}">Copy</button>`:""}
      <dt>Reference</dt><dd class="sel">${esc(b.ref)}</dd><button class="btn small ghost" data-copy="${esc(b.ref)}">Copy</button>
    </dl>
    ${c.accountNumber?`<div class="row"><button class="btn small" data-copy="${esc(allDetails)}">Copy all payment details</button><span class="muted" style="font-size:.85rem">Then open your banking app and paste.</span></div>`:""}
    ${!c.accountNumber && !c.payLink?`<p class="muted">The organiser hasn't added payment details yet. Check Venue &amp; contact or message them.</p>`:""}
    <div class="row">${c.payLink?`<a class="btn" href="${esc(c.payLink)}" target="_blank" rel="noopener">Pay online</a>`:""}<button class="btn primary small" data-paid="${esc(b.id)}">I've paid${guests.length?" for everyone":""}</button></div>` : "";
  let games = "";
  if(!isGuest && ACTIVE.includes(b.status) && !past){
    const {games:gs, r} = courtPlan(s,b.court), {cur} = courtNow(s,b.court,gs,r);
    const mineIdx = gs.map((g,i)=>g.teams.flat().includes(b.playerId)?i:-1).filter(i=>i>=0);
    games = gs.length ? `<p><span class="lbl">Your games</span> ${mineIdx.map(i=>`<span class="chip ${r.live&&i===cur?"st-confirmed":"st-waitlist"}">#${i+1}${i===cur&&r.live?" · on now":i<cur?" · played":""}</span>`).join(" ")} <a href="#" data-golive="${s.id}">Live court</a></p>`
      : `<p class="muted">Your rotation starts once 4 players have checked in at reception on Court ${esc(b.court)}. Tap your name on the reception screen when you arrive. <a href="#" data-golive="${s.id}">Live courts</a></p>`;
  }
  const cal = b.status==="confirmed" && !past && !isGuest ? `<div class="row"><a class="btn small" href="${gcalUrl(b,s)}" target="_blank" rel="noopener">Add to Google Calendar</a><button class="btn small" data-ics="${esc(b.id)}">Download calendar reminder</button>${v.address?`<a class="btn small" href="${mapsFor(v)}" target="_blank" rel="noopener">Directions</a>`:""}</div>` : "";
  return `<div class="bk">
    <div class="row" style="justify-content:space-between"><h3>${isGuest?`Guest: ${esc(b.name)} · `:""}${fmtLong(s.date)} · ${esc(s.start)}–${esc(s.end)}</h3>${stChip(b.status)}</div>
    <p>Court ${esc(b.court)} · ${esc(courtName(s,b.court))} ${courtChips(s,b.court)}${v.venue?` · ${esc(v.venue)}`:""}${offChip(b)}</p>
    ${b.status==="waitlist"?(freeOn(s,b.court)>0&&!past?`<div class="banner ok"><div class="grow"><b>🎉 A place is free on Court ${esc(b.court)}!</b> The first person on the waiting list to take it gets it.</div><button class="btn small primary" data-takeplace="${esc(b.id)}">Take the place</button></div>`:`<p class="muted">This court is full. If someone cancels, you'll get an email, and the first person to tap Take the place gets it.</p>`):""}
    ${b.status==="paid"?`<p class="muted">Thanks. The organiser will confirm once the payment arrives.</p>`:""}
    ${isGuest&&b.status==="awaiting"&&!ownPay?`<p class="muted">Paid together with your own place for this session.</p>`:""}
    ${!isGuest && kindOf(s)==="coach" && S.coachNotes[b.id] ? `<div class="coach-mine"><span class="lbl">🩹 Sent to your coach</span><span>Injuries / conditions: ${esc(S.coachNotes[b.id].health||"none")}</span><span>Notes: ${esc(S.coachNotes[b.id].notes||"none")}</span></div>` : ""}
    ${pay}${kindOf(s)==="coach"?"":games}${cal}${guestAdd(b,s,past)}
    <div class="log">${(b.log||[]).slice().reverse().map(e=>`<span>${fmtStamp(e.at)} — ${esc(e.text)}</span>`).join("")}</div>
    ${!past && b.status!=="cancelled"?`<div class="row"><button class="btn small ghost danger" data-cancel="${esc(b.id)}">Cancel ${isGuest?"guest":"booking"}</button><span class="muted" style="font-size:.82rem">${esc(S.cfg.policy)}</span></div>`:""}
  </div>`;
}

/* ----- level guide ----- */
/* ----- partners ----- */
function viewPartners(){
  const p = meP();
  if(!p) return registerPanel();
  // players you can pick: everyone who has booked a session (names come from bookings; contact details stay private)
  const known = {};
  S.bookings.forEach(b=>{ if(!b.hostId && b.playerId && b.playerId!==p.id && !String(b.playerId).startsWith("guest-") && b.status!=="cancelled") known[b.playerId]=b.name });
  const mine = partnerIds(p.id), full = mine.length>=MAX_PARTNERS;
  const askingMe = Object.keys(S.partners).filter(id=>id!==p.id && partnerIds(id).includes(p.id) && !mine.includes(id));
  const nm = id => known[id] || "A player";
  const chosen = mine.length ? mine.map(id=>`<div class="pcard">${avatar(id,nm(id))}<div class="grow"><b>${esc(nm(id))}</b><br>${mates(p.id,id)?`<span class="chip st-confirmed">🤝 Partners</span> <span class="muted" style="font-size:.85rem">You play on the same side whenever you're on the same court.</span>`:`<span class="chip st-awaiting">Waiting for ${esc(nm(id).split(" ")[0])}</span> <span class="muted" style="font-size:.85rem">You'll team up once they pick you too.</span>`}</div><button class="btn small ghost danger" data-unpartner="${esc(id)}">Remove</button></div>`).join("")
    : `<div class="empty">No partners yet. Pick someone below.</div>`;
  const asks = askingMe.length ? `<section class="panel"><h2>Want to partner you</h2><div style="display:grid;gap:10px">${askingMe.map(id=>`<div class="pcard">${avatar(id,nm(id))}<div class="grow"><b>${esc(nm(id))}</b> picked you as a partner.</div><button class="btn small primary" data-partner="${esc(id)}" ${full?"disabled":""}>Partner up</button></div>`).join("")}</div>${full?`<p class="muted" style="font-size:.85rem">You have ${MAX_PARTNERS} partners already. Remove one to add another.</p>`:""}</section>` : "";
  const others = Object.entries(known).filter(([id])=>!mine.includes(id)).sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
  return `<section class="panel"><div><h2>🤝 Play with friends</h2><p class="muted">Want to play with a friend? Pick up to ${MAX_PARTNERS} people you want to practise and play with. When you both pick each other, the court rotation puts you on the same side whenever you're on the same court. You can change this at any time, even during a session.</p></div>
    <div style="display:grid;gap:10px">${chosen}</div></section>
    ${asks}
    <section class="panel"><h2>Choose a friend to play with</h2>
      ${others.length ? `<div class="row"><select id="partnerPick" style="max-width:320px"><option value="">Choose a player…</option>${others.map(([id,n])=>`<option value="${esc(id)}">${esc(n)}</option>`).join("")}</select><button class="btn small primary" id="partnerAdd" ${full?"disabled":""}>Add partner</button></div>
        ${full?`<p class="muted" style="font-size:.85rem">You have ${MAX_PARTNERS} partners. Remove one to choose someone else.</p>`:""}
        <p class="muted" style="font-size:.85rem">Partners only play together on a court that suits both your levels, so book the same session and you'll be paired when you land on the same court.</p>`
      : `<div class="empty">Players appear here once they've booked a session.</div>`}
    </section>`;
}
async function setPartners(ids){
  if(await save("partners", S.me, {ids:[...new Set(ids)].slice(0,MAX_PARTNERS), updatedAt:nowIso()})) toast("Partners updated");
}
// level guide: one card per level, a skill meter, what you can do, and where each level plays at the next sessions
const LV_VIBE = {
  "E-":{e:"🌱",tag:"Just starting out",can:["Hits it back and forth","Learning the shots","Building up pace"]},
  "E": {e:"🐣",tag:"Getting into games",can:["Plays proper games","Working on deep clears","Smash and drop coming"]},
  "D-":{e:"🙂",tag:"Social player",can:["End-to-end clears","Smash from the front","Basic serves and doubles"]},
  "D+":{e:"😎",tag:"Rally lover",can:["6–10 shot rallies","Knows doubles rotation","Loves a fast game"]},
  "C-":{e:"🔥",tag:"Fast and sharp",can:["10–15 shot rallies","Kills at the net","Only a few mistakes"]},
  "C+":{e:"🏆",tag:"Tournament ready",can:["Plays tournaments","Every shot in the bag","Hardly any mistakes"]}
};
function viewLevel(){
  const res = levelFrom(S.quiz), p = meP(), mine = p?.level;
  const sl = slots().slice(0,3);
  const where = code => sl.map(({s})=>{ const cs=courtsOf(s).filter(c=>courtLevels(s,c).includes(code)); const day=new Date(s.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short"});
    return `<span class="lg-where ${cs.length?"":"no"}">${esc(day)} ${esc(s.start)} · ${cs.length?cs.map(c=>`Court ${c}`).join(" or "):"not this session"}</span>` }).join("");
  const card = (l,i) => { const v=LV_VIBE[l.code]||{e:"🏸",tag:"",can:[]};
    return `<article class="lg-card ${l.code===mine?"me":""}" style="--lc:var(--lvc-${l.key})">
      ${l.code===mine?`<span class="lg-you">That's you! 🙌</span>`:""}
      <div class="lg-top"><span class="lg-badge">${esc(l.code)}</span><div><b class="lg-name">${esc(l.name)} ${v.e}</b><span class="lg-tag">${esc(v.tag)}</span></div></div>
      <div class="lg-meter" aria-label="Level ${i+1} of ${LEVELS.length}">${LEVELS.map((_,k)=>`<i class="${k<=i?"on":""}"></i>`).join("")}</div>
      <div class="lg-can">${v.can.map(c=>`<span>✓ ${esc(c)}</span>`).join("")}</div>
      <details class="lg-more"><summary>More detail</summary><p>${esc(l.desc)}</p></details>
      ${sl.length?`<div class="lg-wheres"><span class="lbl">Where you'll play</span>${where(l.code)}</div>`:""}
    </article>` };
  return `<section class="panel lg-hero"><div><span class="lbl">Level guide</span><h2>Find your level 🏸</h2>
      <p class="muted">Everyone plays on a court with people at their level, so every game is a good one. Your court depends on the session: the organiser sets which levels play on each court.</p></div>
      ${mine?`<div class="lg-mine"><span class="lg-badge" style="--lc:var(--lvc-${lvByCode(mine)?.key})">${esc(mine)}</span><div><span class="lbl">Your level</span><b>${esc(lvByCode(mine)?.name||"")}</b></div></div>`:""}</section>
    <div class="lg-grid">${LEVELS.map(card).join("")}</div>
  <section class="panel"><div><h2>Levelled up? 🚀</h2><p class="muted">Take the questions again. If the answer changes, ask the organiser to move you.</p></div>
    <form class="quiz" id="quiz">${quizFields("q", S.quiz)}</form>
${res ? `<div class="banner ok"><div class="grow">Suggested level: ${lvChip(res)} <b>${lvByCode(res).name}</b>.</div>${p?(p.level!==res?`<button class="btn small" id="quizReq" data-lv="${res}">Ask organiser to change my level</button>`:`<span>That's your current level.</span>`):`<button class="btn small primary" data-go="book">Register</button>`}</div>` : levelVerdict(res)}
    <p class="muted">Still unsure? <a href="#" data-go="venue">Message the organiser</a>.</p>
  </section>`;
}

/* ----- venue & contact ----- */
function waUrl(text){ const n=(S.cfg.whatsapp||S.cfg.orgPhone||"").replace(/\D/g,"").replace(/^0/,"44"); return n?`https://wa.me/${n}?text=${encodeURIComponent(text)}`:"" }
function viewVenue(){
  const c=S.cfg;
  const wa = waUrl("Hi, I have a question about a Dropshot Folks session.");
  const venues=[]; [...upcoming().map(venueOf), {venue:c.venue,address:c.address}].forEach(v=>{
    if((v.venue||v.address) && !venues.some(x=>x.venue===v.venue && x.address===v.address)) venues.push(v) });
  const days = v => [...new Set(upcoming().filter(s=>venueOf(s).venue===v.venue).map(s=>`${new Date(s.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long"})}s · ${t12(s.start)}–${t12(s.end)}`))];
  const nextAt = v => upcoming().find(s=>venueOf(s).venue===v.venue && !s.cancelled);
  const icon = v => /school|academy|college/i.test(v.venue||"") ? "🏫" : /leisure|sports|centre|center/i.test(v.venue||"") ? "🏟️" : "📍";
  const tint = ["var(--d2)","var(--c2)","var(--d1)","var(--c1)"];
  // one price per session type, written the same way ("15£", "15" and "£15" all show as £15)
  const nice = f => { const m=String(f||"").match(/\d+(?:\.\d{1,2})?/); return m ? "£"+m[0] : String(f||"") };
  const fees=[...new Map(upcoming().filter(x=>!x.cancelled && feeOf(x)).map(x=>[(x.title||"Session")+"|"+nice(feeOf(x)), [x.title||"Session", nice(feeOf(x))]])).values()];
  return `<section class="panel vn-hero"><span class="lbl">Venue &amp; contact</span><h2>Come play with us 📍</h2><p class="muted">Where we play, how to reach the organiser, and what it costs.</p></section>
  <div class="vn-grid">${venues.length?venues.map((v,k)=>{ const nx=nextAt(v);
    return `<article class="vn-card" style="--vc:${tint[k%tint.length]}">
      <div class="vn-band"><span class="vn-ic">${icon(v)}</span><div><b>${esc(v.venue||"Venue")}</b>${v.address?`<span>${esc(v.address)}</span>`:""}</div></div>
      <div class="vn-body">
        ${days(v).length?`<div class="vn-chips">${days(v).map(d=>`<span>🗓️ ${esc(d)}</span>`).join("")}</div>`:""}
        ${nx?`<p class="vn-next">Next: <b>${esc(fmtDate(nx.date))} · ${esc(t12(nx.start))}</b> · <span class="cd" data-at="${sessStart(nx).toISOString()}">–</span> to go</p>`:""}
        <div class="row"><a class="btn primary" href="${mapsFor(v)}" target="_blank" rel="noopener">🗺️ Get directions</a>${v.address?`<button class="btn small" data-copy="${esc(v.address)}">📋 Copy address</button>`:""}</div>
      </div></article>` }).join("")
    :`<div class="empty">The organiser hasn't added a venue yet.</div>`}</div>
  <section class="vn-contact">
    <div class="vn-who"><span class="vn-av">${esc(String(c.orgName||"D").trim().charAt(0).toUpperCase())}</span><div><span class="lbl">Your organiser</span><b>${esc(c.orgName||"Dropshot Folks")}</b></div></div>
    <h2>Got a question? 💬</h2>
    <p>Level reviews, refunds, or can't book? Just reach out.</p>
    ${c.orgPhone||c.orgEmail||wa?`<div class="vn-acts">
      ${wa?`<a class="vn-act wa" href="${wa}" target="_blank" rel="noopener"><span>💬</span><b>WhatsApp</b></a>`:""}
      ${c.orgPhone?`<a class="vn-act" href="tel:${esc(String(c.orgPhone).replace(/[^\d+]/g,""))}"><span>📞</span><b>Call</b></a>`:""}
      ${c.orgEmail?`<a class="vn-act" href="mailto:${esc(c.orgEmail)}?subject=${encodeURIComponent("Dropshot Folks question")}"><span>✉️</span><b>Email</b></a>`:""}
    </div>`:`<p>Contact details will appear here once the organiser adds them.</p>`}
  </section>
  <section class="panel vn-pay"><h2>💷 Prices &amp; paying</h2>
    <div class="vn-fees">${fees.length?fees.map(([t,f])=>`<div class="vn-fee"><b>${esc(f)}</b><span>${esc(t)}</span></div>`).join(""):c.price?`<div class="vn-fee"><b>${esc(money(c.price))}</b><span>per session</span></div>`:""}</div>
    ${fees.length||c.price?`<p class="muted" style="font-size:.88rem">Per person, per session.</p>`:""}
    <div class="vn-policy">⏱️ ${esc(c.policy||"")}</div></section>`;
}

/* ---------- organiser ---------- */
function orgParts(){
  const c=S.cfg, ups=upcoming(), reqs=S.players.filter(p=>p.levelRequest);
  const f=(id,label,ph="")=>`<label class="f">${label}<input id="c-${id}" value="${esc(c[id])}" placeholder="${esc(ph)}"></label>`;
  const requests = reqs.length?`<section class="panel"><h2>Level change requests</h2><div class="tbl"><table><thead><tr><th>Player</th><th>Now</th><th>Wants</th><th></th></tr></thead><tbody>
    ${reqs.map(p=>`<tr><td>${esc(p.name)} <span class="muted">${esc(p.email)}</span></td><td>${lvChip(p.level)}</td><td>${lvChip(p.levelRequest)}</td><td class="row"><button class="btn small primary" data-approve="${esc(p.id)}">Approve</button><button class="btn small ghost" data-decline="${esc(p.id)}">Decline</button></td></tr>`).join("")}
  </tbody></table></div></section>`:"";
  const sessions = `<section class="panel"><h2>Sessions &amp; bookings</h2>
    ${ups.length?`<p class="muted">Tap a session to open it. Everything for that session (bookings, adding players, check-in, emails and editing) is inside.</p>
      ${S.mail?.url?"":`<p class="muted" style="font-size:.85rem">📧 Emails to players open in your mail app. To send them straight to players' inboxes, set up 📧 Emails to players in Club details.</p>`}
      <div class="row selbar">${S.selOn?`<b>${S.sel?.size||0} selected</b><button class="btn small" data-selall="1">Select all</button><button class="btn small ghost danger" data-selcanc="1" ${S.sel?.size?"":"disabled"}>Cancel selected</button><button class="btn small ghost danger" data-seldel="1" ${S.sel?.size?"":"disabled"}>🗑 Delete selected</button><button class="btn small ghost" data-selx="1">Done</button>`:`<button class="btn small" data-selon="1">☑ Select sessions to cancel or delete</button>`}</div>
      <div>${ups.map(x=>S.selOn?`<div class="selrow"><input type="checkbox" data-sesssel="${esc(x.id)}" ${S.sel?.has(x.id)?"checked":""} aria-label="Select ${esc(fmtLong(x.date))}">${adminSession(x)}</div>`:adminSession(x)).join("")}</div>`:`<div class="empty">No upcoming sessions. Add one below.</div>`}
    <details id="addSess"><summary><b>Add sessions</b></summary>
      <form id="sessForm" class="grid2" style="margin-top:10px">
        <label class="f">First date<input id="s-date" type="date" required></label>
        <label class="f">Start<input id="s-start" type="time" value="18:30" required></label>
        <label class="f">End<input id="s-end" type="time" value="21:30" required></label>
        <label class="f">Courts available<select id="s-courts">${[1,2,3,4].map(n=>`<option value="${n}" ${n===4?"selected":""}>${n} court${n>1?"s":""}</option>`).join("")}</select></label>
        <label class="f">Players per court<input id="s-cap" type="number" min="4" max="20" value="${PER_COURT}"></label>
        <label class="f">Minutes per game<select id="s-mins">${[10,12,15,20].map(m=>`<option ${m===GAME_MINS?"selected":""}>${m}</option>`).join("")}</select></label>
        <label class="f">Repeat weekly for<select id="s-weeks"><option value="1">Just this date</option><option value="4">4 weeks</option><option value="8">8 weeks</option><option value="12">12 weeks</option></select></label>
        <label class="f">Title (optional)<input id="s-title" placeholder="Thursday"></label>
        <label class="f">Note for players (optional)<input id="s-note" placeholder="Bring indoor shoes"></label>
        <label class="f">Venue<input id="s-venue" placeholder="Swanlea School" value="${esc(c.venue)}"></label>
        <label class="f">Venue address<input id="s-address" placeholder="Street, postcode" value="${esc(c.address)}"></label>
        <label class="f">Session fee (optional)<input id="s-price" placeholder="Leave empty for the usual ${esc(c.price||"fee")}"></label>
        <label class="f" style="grid-column:1/-1">Extra rules for these sessions (optional, added to the club rules)<textarea id="s-rules" rows="2" placeholder="e.g. Coaching starts at 13:00 sharp"></textarea></label>
        <label class="row" style="gap:6px;align-self:end"><input type="checkbox" style="width:auto" id="s-alllv"> All levels on every court (coaching, mixed sessions)</label>
        <p class="muted" style="grid-column:1/-1;font-size:.85rem;margin:0">With fewer than 4 courts, only the first courts run (Court 1 D-, Court 2 D+, …) unless you tick "All levels". You can change each court's levels and places later under Edit session &amp; courts.</p>
        <div class="row" style="grid-column:1/-1"><button class="btn primary">Add sessions</button><button type="button" class="btn" data-trainplay="1">🏸 Fill in: Train &amp; Play with Coach (Saturdays)</button></div>
      </form></details>
  </section>`;
  const players = `<section class="panel"><h2>Players</h2>
    ${S.players.length?`<div class="tbl"><table><thead><tr><th></th><th>Player</th><th>Contact</th><th>Plays as</th><th>Level</th><th>Checked</th></tr></thead><tbody>
    ${S.players.slice().sort((a,b)=>String(a.name).localeCompare(b.name)).map(p=>(S.pedit===p.id?`<tr><td colspan="6"><div class="grid2">
        <label class="f">Name<input id="pe-name" value="${esc(p.name)}"></label>
        <label class="f">Email<input id="pe-email" type="email" value="${esc(p.email||"")}"></label>
        <label class="f">Mobile<input id="pe-phone" value="${esc(p.phone||"")}"></label>
        <div class="row" style="align-self:end"><button class="btn small primary" data-psave="${esc(p.id)}">Save</button><button class="btn small" data-pedit="">Close</button><button class="btn small ghost danger" data-pdel="${esc(p.id)}">Delete player</button></div>
      </div></td></tr>`:"")+`<tr><td>${avatar(p.id,p.name,"sm")}</td><td>${esc(p.name)}<br><button class="btn small ghost" data-pedit="${esc(p.id)}">Edit</button></td><td class="sel">${esc(p.email||"–")}${p.phone?`<br><span class="muted">${esc(p.phone)}</span>`:""}</td>
      <td><select data-pgender="${esc(p.id)}" aria-label="Plays as, for ${esc(p.name)}">${GENDERS.map(([k,l])=>`<option value="${k}" ${k===(p.gender||"")?"selected":""}>${l}</option>`).join("")}</select></td>
      <td><select data-setlv="${esc(p.id)}" aria-label="Level for ${esc(p.name)}">${LEVELS.map(l=>`<option value="${l.code}" ${l.code===p.level?"selected":""}>${l.code}</option>`).join("")}</select></td>
      <td><input type="checkbox" data-verify="${esc(p.id)}" ${p.verified?"checked":""} aria-label="Level checked"></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Players appear here when they register.</div>`}
  </section>`;
  const club = `<section class="panel"><h2>Club details</h2><p class="muted">Players see these on the Venue &amp; contact tab and when they pay. Each session can also have its own venue.</p>
    <form id="cfgForm" class="grid2">
      ${f("venue","Default venue name","Swanlea School")}${f("address","Default venue address")}
      ${f("price","Session fee","£6")}${f("payLink","Online payment link (optional)","https://monzo.me/…")}
      ${f("accountName","Account name")}${f("bankName","Bank")}${f("sortCode","Sort code","00-00-00")}${f("accountNumber","Account number")}
      ${f("orgName","Organiser name")}${f("orgPhone","Organiser phone")}${f("orgEmail","Organiser email")}${f("whatsapp","WhatsApp number (if different)")}
      <label class="f" style="grid-column:1/-1">Payment &amp; cancellation policy<textarea id="c-policy" rows="2">${esc(c.policy)}</textarea></label>
      <label class="f" style="grid-column:1/-1">📜 Session rules (players see them when booking, and they go out with every reminder email)<textarea id="c-rules" rows="6">${esc(c.rules||DEFAULT_RULES)}</textarea></label>
      <div class="row" style="grid-column:1/-1"><button class="btn primary">Save club details</button></div>
    </form>
  </section>`;
  const mailOn=!!S.mail?.url;
  if(S.mailerTxt==null && !S.mailerLoading){ S.mailerLoading=true; fetch("/tourney/mailer.gs?v="+Date.now()).then(r=>r.ok?r.text():Promise.reject()).then(t=>{ S.mailerTxt=t; render(); const ta=$("[data-bmscript]"); if(ta) ta.value=t }).catch(()=>{ S.mailerLoading=false }) }
  const scriptBox = `<li><b>Copy the script:</b> <button class="btn small primary" data-bmcopy="1">📋 Copy the script</button> <span class="muted">or click in the box, press ⌘A then ⌘C</span>
        <textarea data-bmscript="1" readonly rows="6" style="width:100%;margin-top:6px;font:12px/1.4 ui-monospace,Menlo,monospace">${esc(S.mailerTxt||"Loading the script…")}</textarea></li>`;
  const mail = `<section class="panel"><h2>📧 Emails to players</h2>
    <p>${mailOn?`<b>On ✓</b> Session reminders with the rules, and cancellation notices, go straight to players' inboxes from your Gmail.`:`<b>Off.</b> Reminder and cancellation emails open in your mail app with everyone in BCC, and you press Send.`}</p>
    ${mailOn?`<div class="row"><button class="btn small" data-bmtest="1">Send me a test email</button></div>`:""}
    <details id="bmSetup" ${mailOn?"":"open"}><summary><b>${mailOn?"Update the Google script":"Set it up (once, free)"}</b></summary><ol class="mailsteps" style="line-height:1.7">
      ${mailOn?`${scriptBox}<li>In <a href="https://script.google.com/home" target="_blank" rel="noopener">script.google.com</a> open your Dropshot Folks project, click in the code, press ⌘A then ⌘V, and 💾 Save.</li>
      <li>Click <b>Deploy → Manage deployments</b>, click ✏️, set <b>Version</b> to <b>New version</b> and click <b>Deploy</b>. The web address stays the same.</li>`:`
      <li>Sign in to Google as the club's account, then open <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → New project</a>.</li>
      ${scriptBox}<li>Delete what's in the editor, paste the script, then press 💾 Save.</li>
      <li>Click <b>Deploy → New deployment</b>, choose <b>Web app</b>, set <b>Execute as: Me</b> and <b>Who has access: Anyone</b>, then <b>Deploy</b> and <b>Authorise access</b>.</li>
      <li>Copy the <b>Web app URL</b> and paste it here:
        <div class="row"><input id="bm-url" placeholder="https://script.google.com/macros/s/…/exec" style="flex:1;min-width:220px"><button class="btn small primary" data-bmsave="1">Save &amp; send test email</button></div></li>`}
    </ol></details></section>`;
  return {requests, sessions, players, club:pinPanel()+club+mail};
}
const notOrg = `<section class="panel"><div class="empty">Only the organiser can see this.</div></section>`;
// Sessions running all four courts whose setup doesn't match the standard one-level-per-court layout
/* ----- organiser: find bursts of fake sign-ups (e.g. an automated test run) and remove them with their bookings ----- */
// a "burst" is a day when 15+ brand-new players appeared and made 4+ bookings each on average; the organiser reviews the list before anything is removed
function spamBursts(){
  const first={}, see=(id,at)=>{ if(id && at && (!first[id] || at<first[id])) first[id]=at };
  S.players.forEach(p=>see(p.id,p.createdAt)); S.bookings.forEach(b=>see(b.hostId||b.playerId, b.createdAt));
  const byDay={}; Object.entries(first).forEach(([id,at])=>{ (byDay[String(at).slice(0,10)] ||= []).push(id) });
  // real sign-up days (lots of new players, a booking or two each) are left alone: robots book everything
  return Object.entries(byDay).filter(([,ids])=>ids.length>=15 && S.bookings.filter(b=>ids.includes(b.hostId||b.playerId)).length >= ids.length*4).map(([day,ids])=>{
    const set=new Set(ids), bk=S.bookings.filter(b=>set.has(b.hostId||b.playerId));
    const people=ids.map(id=>({id, name:S.players.find(p=>p.id===id)?.name || S.bookings.find(b=>(b.hostId||b.playerId)===id)?.name || id, email:S.players.find(p=>p.id===id)?.email||"", n:bk.filter(b=>(b.hostId||b.playerId)===id).length}));
    return {day, people:people.sort((a,b)=>b.n-a.n), bookings:bk.length} }).sort((a,b)=>a.day.localeCompare(b.day));
}
function spamPanel(){
  const bs=spamBursts(); if(!bs.length) return "";
  return bs.map(g=>{ const off=S.spamKeep?.[g.day]||new Set();
    return `<section class="panel" style="border:2px solid var(--bad,#b3261e)"><h2>🧹 ${g.people.length} new players appeared on ${esc(fmtDate(g.day))}, making ${g.bookings} bookings</h2>
    <p>That many sign-ups in one day usually means an automated test or a robot, not real people. Check the list: untick anyone you know is real, then remove the rest with all their bookings.</p>
    <details id="spam-${esc(g.day)}"><summary><b>See the ${g.people.length} players</b></summary><div class="tbl" style="max-height:340px;overflow:auto"><table><tbody>
      ${g.people.map(x=>`<tr><td><input type="checkbox" style="width:auto" data-spamkeep="${esc(g.day)}|${esc(x.id)}" ${off.has(x.id)?"":"checked"}></td><td>${esc(x.name)}</td><td class="muted">${esc(x.email)}</td><td>${x.n} booking${x.n===1?"":"s"}</td></tr>`).join("")}</tbody></table></div></details>
    <div class="row"><button class="btn danger primary" data-spamrm="${esc(g.day)}">Remove ${g.people.length-off.size} players and their bookings</button></div></section>` }).join("");
}
async function spamRemove(day){
  const g=spamBursts().find(x=>x.day===day); if(!g) return; const keep=S.spamKeep?.[day]||new Set();
  const ids=new Set(g.people.map(x=>x.id).filter(id=>!keep.has(id))), bks=S.bookings.filter(b=>ids.has(b.hostId||b.playerId));
  if(!ids.size || !confirm(`Remove ${ids.size} players and ${bks.length} bookings? This can't be undone.`)) return;
  const refs=[...bks.map(b=>["bookings",b.id]), ...[...ids].flatMap(id=>[["players",id],["photos",id],["partners",id]])];
  let done=0;
  try{
    if(Store.mode==="db"){ for(let i=0;i<refs.length;i+=400){ const batch=Store.db.batch(); refs.slice(i,i+400).forEach(([c,id])=>batch.delete(Store.db.collection(c).doc(id))); await batch.commit(); done=Math.min(refs.length,i+400); toast(`Removing… ${done} of ${refs.length}`) } }
    else { const by={}; refs.forEach(([c,id])=>(by[c] ||= []).push(id));
      Object.entries(by).forEach(([c,ids])=>{ const o=ls.get("dsf:"+c,{}); ids.forEach(id=>delete o[id]); ls.set("dsf:"+c,o); (Store.listeners[c]||[]).forEach(f=>f(Store._local(c))) }); done=refs.length }
    toast(`Removed ${ids.size} players and ${bks.length} bookings ✓`);
  }catch(e){ console.error(e); toast(`Stopped after ${done} of ${refs.length}. Press Remove again to finish.`) }
  render();
}
const orgSessions = () => S.isAdmin ? spamPanel() + orgParts().sessions + pastPanel() : notOrg;
// organiser: past sessions and their payments (newest first)
const gbp = n => "£"+(Math.round(n*100)/100).toFixed(2).replace(/\.00$/,"");
function payOf(s){   // money for one session: each booked place at the session fee, less any points reward
  const fee=feeNum(s), f=Number.isFinite(fee)?fee:0, bk=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status));
  const amt=b=>Math.max(0, f-(pointsState().off[b.id]||0)), sum=st=>bk.filter(b=>b.status===st).reduce((t,b)=>t+amt(b),0);
  return {bk, fee:f, amt, confirmed:sum("confirmed"), checking:sum("paid"), unpaid:sum("awaiting"), nUnpaid:bk.filter(b=>b.status==="awaiting").length, nChecking:bk.filter(b=>b.status==="paid").length};
}
// the rest of a past session: who came (with times), every game and score, the coach's notes
function pastDetail(x){
  const t2=iso=>iso?hhmm(new Date(iso)):"", act=S.bookings.filter(b=>b.sessionId===x.id && ACTIVE.includes(b.status));
  const came=act.filter(b=>b.checkedIn).sort((a,b)=>String(a.inAt||"~").localeCompare(String(b.inAt||"~"))), noShow=act.filter(b=>!b.checkedIn && !b.absent), away=act.filter(b=>b.absent);
  const nm=id=>esc(S.bookings.find(b=>b.sessionId===x.id && b.playerId===id)?.name || S.players.find(pp=>pp.id===id)?.name || "Player"), pair=t=>t.map(nm).join(" &amp; ");
  const courts=[1,2,3,4].map(c=>{ const gs=Object.keys(x.scores?.[c]||{}).map(Number).sort((a,b)=>a-b).map(i=>[i,scoreOf(x,c,i)]).filter(([,g])=>g); if(!gs.length) return "";
    return `<div class="pd-court"><span class="lbl">Court ${c} · ${gs.length} game${gs.length===1?"":"s"}</span>${gs.map(([i,g])=>`<div class="pd-game"><span class="muted">#${i+1}${g.at?` · ${t2(g.at)}`:""}</span><span class="${g.sa>g.sb?"won":""}">${pair(g.a)}</span><b>${g.sa}–${g.sb}</b><span class="${g.sb>g.sa?"won":""}">${pair(g.b)}</span></div>`).join("")}</div>` }).join("");
  return `<div class="pd" style="margin-top:8px">
    <details class="pd-sec pd-box" id="pdc-${esc(x.id)}"><summary><h4>✅ Who came · ${came.length} of ${act.length}</h4></summary>
      ${came.length?`<div class="tbl"><table><thead><tr><th>Player</th><th>Court</th><th>Arrived</th><th>Left</th></tr></thead><tbody>${came.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.court)}</td><td>${t2(b.inAt)}</td><td>${t2(b.outAt)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted" style="margin:0">No check-ins were recorded for this session.</p>`}
      ${noShow.length&&came.length?`<p class="muted" style="font-size:.85rem;margin:4px 0 0">Didn't check in: ${noShow.map(b=>esc(b.name)).join(", ")}</p>`:""}
      ${away.length?`<p class="muted" style="font-size:.85rem;margin:4px 0 0">Marked not coming: ${away.map(b=>esc(b.name)).join(", ")}</p>`:""}</details>
    ${kindOf(x)==="coach" ? `<details class="pd-sec pd-box" id="pdn-${esc(x.id)}"><summary><h4>🩹 Player notes</h4></summary>${coachList(x,false)}</details>`
      : `<details class="pd-sec pd-box" id="pdg-${esc(x.id)}"><summary><h4>🏸 Games &amp; scores · ${Object.values(x.scores||{}).reduce((t,gs)=>t+Object.keys(gs||{}).length,0)} games</h4></summary>${courts || `<p class="muted" style="margin:0">No scores were saved for this session.</p>`}</details>`}
  </div>`;
}
function pastPanel(){
  const now=new Date(), all=S.sessions.filter(x=>sessEnd(x)<now && !x.cancelled).sort((a,b)=>sessStart(b)-sessStart(a));
  if(!all.length) return "";
  const shown=all, tot=all.map(payOf).reduce((t,x)=>({c:t.c+x.confirmed, k:t.k+x.checking, u:t.u+x.unpaid, nu:t.nu+x.nUnpaid, nk:t.nk+x.nChecking}),{c:0,k:0,u:0,nu:0,nk:0});
  return `<section class="panel"><div><h2>🧾 Past sessions</h2><p class="muted">Every past session. Open one to see payments (and confirm them), who came and when, and every game and score.</p></div>
    <p class="muted" style="font-size:.85rem;margin:0">Totals for all ${all.length} past sessions:</p><div class="pay-tot"><div><span class="lbl">Received</span><b>${gbp(tot.c)}</b></div><div><span class="lbl">Payment sent · to check</span><b>${gbp(tot.k)}</b><small>${tot.nk} place${tot.nk===1?"":"s"}</small></div><div class="${tot.u?"owe":""}"><span class="lbl">Not paid</span><b>${gbp(tot.u)}</b><small>${tot.nu} place${tot.nu===1?"":"s"}</small></div></div>
    <div style="display:grid;gap:10px">${shown.map(x=>{ const m=payOf(x), exp=m.confirmed+m.checking+m.unpaid;
      return `<details class="past-sess" id="past-${esc(x.id)}"><summary><span class="ps-date"><b>${esc(fmtDate(x.date))}</b> ${esc(x.title||"Session")}</span>
        <span class="ps-chips"><span class="chip">${m.bk.length} played</span>${m.nUnpaid?`<span class="chip st-awaiting">${m.nUnpaid} not paid</span>`:""}${m.nChecking?`<span class="chip st-paid">${m.nChecking} to check</span>`:""}${!m.nUnpaid&&!m.nChecking&&m.bk.length?`<span class="chip st-confirmed">all paid ✓</span>`:""}<b>${gbp(m.confirmed)}${exp>m.confirmed?` <span class="muted" style="font-weight:500">of ${gbp(exp)}</span>`:""}</b></span></summary>
        <details class="pd-sec pd-box" id="pdp-${esc(x.id)}"><summary><h4>💷 Payments · ${m.nUnpaid||m.nChecking?`${m.nUnpaid?`${m.nUnpaid} not paid`:""}${m.nUnpaid&&m.nChecking?", ":""}${m.nChecking?`${m.nChecking} to check`:""}`:m.bk.length?"all paid ✓":"none"}</h4></summary>${m.bk.length?`<div class="tbl"><table><thead><tr><th>Player</th><th>Reference</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>
        ${m.bk.slice().sort((a,b)=>({awaiting:0,paid:1,confirmed:2}[a.status]-{awaiting:0,paid:1,confirmed:2}[b.status]) || String(a.name).localeCompare(b.name)).map(b=>{ const em=S.players.find(pp=>pp.id===(b.hostId||b.playerId))?.email;
          return `<tr><td>${esc(b.name)}${b.hostId?' <span class="chip st-waitlist">guest</span>':""}${em?`<br><span class="muted" style="font-size:.8rem">${esc(em)}</span>`:""}</td><td class="mono">${esc(b.ref||"")}</td><td>${gbp(m.amt(b))}${pointsState().off[b.id]?` <span class="muted" style="font-size:.8rem">(£${pointsState().off[b.id]} off)</span>`:""}</td>
            <td><select data-status="${esc(b.id)}" aria-label="Status for ${esc(b.name)}">${["awaiting","paid","confirmed","cancelled"].map(k=>`<option value="${k}" ${k===b.status?"selected":""}>${STATUS[k].label}</option>`).join("")}</select></td>
            <td>${b.status!=="confirmed"?`<button class="btn small primary" data-confirm="${esc(b.id)}">Confirm paid</button>`:"✅"}</td></tr>` }).join("")}</tbody></table></div>`:`<div class="empty">No one booked.</div>`}
      </details>
      ${pastDetail(x)}
      </details>` }).join("")}</div>
  </section>`;
}
function junkPlayersPanel(){
  const junk=S.players.filter(p=>window.DSFThrowaway?.(p.email)); if(!junk.length) return "";
  return `<section class="panel" style="border-color:var(--bad)"><h2>🚩 ${junk.length} player${junk.length>1?"s":""} signed up with a throwaway email</h2>
    <p>Temporary inbox addresses are now blocked, but these got in before: ${junk.map(p=>`<b>${esc(p.name)}</b> <span class="muted">${esc(p.email)}</span>`).join(", ")}.</p>
    <div class="row"><button class="btn primary" data-junkrm="1">Remove them and their bookings</button></div></section>`;
}
async function junkRemove(){
  const ids=new Set(S.players.filter(p=>window.DSFThrowaway?.(p.email)).map(p=>p.id)), bks=S.bookings.filter(b=>ids.has(b.hostId||b.playerId));
  if(!ids.size || !confirm(`Remove ${ids.size} player${ids.size>1?"s":""} and ${bks.length} booking${bks.length===1?"":"s"}?`)) return;
  for(const b of bks){ await setBooking(b.id,{status:"cancelled"},"Removed by the organiser (throwaway email).",null); wlPing("freed", b.sessionId) }
  for(const id of ids){ try{ await Store.del("players",id) }catch{} }
  toast(`Removed ${ids.size} ✓`); render();
}
const orgPlayers = () => S.isAdmin ? junkPlayersPanel() + orgParts().requests + orgParts().players : notOrg;
// after a level change, move the player's upcoming bookings to their new court
async function moveToLevelCourt(pid, level){
  let n=0;
  for(const b of S.bookings.filter(b=>b.playerId===pid && b.status!=="cancelled")){
    const s=S.sessions.find(x=>x.id===b.sessionId); if(!s || sessEnd(s)<new Date()) continue;
    const court=courtFor(s,level);
    if(court && court!==b.court){ await setBooking(b.id,{court, level},`Moved to Court ${court} after a level change.`,null); n++ }
    else if(b.level!==level) await setBooking(b.id,{level},null,null);
  }
  return n;
}
// Standard setup: the club's saved standard for this day and time (else one level per court: D- 1, D+ 2, C- 3, C+ 4). Moves booked players onto a court for their level.
async function standardCourts(sid){
  const s0=S.sessions.find(x=>x.id===sid); if(!s0) return;
  const st=stdOf(s0), {id,courts,...b0}=s0, body=st?{...b0, courts:st.courts, capacity:st.capacity}:b0, s1={...body, id};
  if(!await save("sessions",id,body)) return;
  let moved=0; const stuck=[];
  for(const b of S.bookings.filter(b=>b.sessionId===sid && b.status!=="cancelled")){
    if(courtLevels(s1,b.court).includes(b.level)) continue;
    const c=courtsOf(s1).find(n=>courtLevels(s1,n).includes(b.level));
    if(c){ await setBooking(b.id,{court:c},`Moved to Court ${c}: standard courts for this session.`,null); moved++ } else stuck.push(b.name);
  }
  toast(`Standard courts set${moved?`, ${moved} moved`:""}${stuck.length?`. No court for: ${stuck.join(", ")}`:""}`);
}
const orgClub = () => S.isAdmin ? orgParts().club : notOrg;
function orgOverview(){
  if(!S.isAdmin) return notOrg;
  if(!S.loaded) return `<section class="panel"><div class="empty loading">Loading…</div></section>`;
  const ups = upcoming(), s = ups.find(x=>rotInfo(x).on) || ups[0], warn = "";
  const toCheck = S.bookings.filter(b=>b.status==="paid" && ups.some(x=>x.id===b.sessionId));
  const reqs = S.players.filter(p=>p.levelRequest);
  const missing = ["price","accountNumber","orgPhone"].filter(k=>!S.cfg[k]);
  let html = warn;
  if(missing.length) html += `<div class="banner warn"><div class="grow"><b>Finish your club details.</b> Players can't see ${missing.map(k=>({price:"the session fee",accountNumber:"your bank details",orgPhone:"your phone number"})[k]).join(", ")} yet.</div><button class="btn small" data-tab-go="o-club">Add details</button></div>`;
  if(!s) return html + `<section class="panel"><h2>Overview</h2><div class="empty">No upcoming sessions. Add some in Sessions &amp; bookings.</div><div><button class="btn primary" data-tab-go="o-sessions">Add sessions</button></div></section>`;
  const inS = S.bookings.filter(b=>b.sessionId===s.id), r = rotInfo(s), v = venueOf(s);
  const n = st => inS.filter(b=>b.status===st).length;
  const playing = inS.filter(b=>ACTIVE.includes(b.status)).length, capTotal=[1,2,3,4].reduce((t,c)=>t+cap(s,c),0);
  html += `<section class="panel">
    <div class="row" style="justify-content:space-between"><div><h2>${r.on?'<span class="dot pulse"></span>Live now: ':"Next session: "}${fmtLong(s.date)}</h2><p class="muted">${esc(s.start)}–${esc(s.end)}${v.venue?` · ${esc(v.venue)}`:""}${r.live?` · game ${r.idx+1} of ${r.total}`:""}</p></div>
      <div class="row"><button class="btn small" data-msg="${s.id}">Copy reminder message</button><button class="btn small" data-emails="${s.id}">Copy player emails</button><button class="btn small" data-tab-go="live">Live courts</button></div></div>
    <div class="tiles">
      <div class="tile"><span class="lbl">Booked</span><b>${playing}/${capTotal}</b><span class="muted">places</span></div>
      <div class="tile ${n("paid")?"alert":""}"><span class="lbl">Payments to check</span><b>${n("paid")}</b><span>players say they've paid</span></div>
      <div class="tile"><span class="lbl">Not paid yet</span><b>${n("awaiting")}</b><span class="muted">holding a place</span></div>
      <div class="tile"><span class="lbl">Confirmed</span><b>${n("confirmed")}</b><span class="muted">paid and ready</span></div>
      <div class="tile"><span class="lbl">Waiting list</span><b>${n("waitlist")}</b><span class="muted">${n("waitlist")?"offer places if someone cancels":"nobody waiting"}</span></div>
    </div>
    <div style="display:grid;gap:8px">${courtsOf(s).map(c=>{const k=activeIn(s.id,c).length, m=cap(s,c); return `<div class="cbar" style="--cc:${CLR[c]}"><span>Court ${c} · ${esc(courtName(s,c))}</span><span class="meter"><i style="width:${Math.min(100,k/m*100)}%"></i></span><span class="mono">${k}/${m}</span></div>`}).join("")}</div>
    <textarea id="msg-${s.id}" rows="6" hidden readonly></textarea>
  </section>`;
  html += `<section class="panel"><h2>Payments to check</h2>
    ${toCheck.length?`<p class="muted">Check your bank for these references, then confirm.</p><div class="tbl"><table><thead><tr><th>Player</th><th>Session</th><th>Ref</th><th></th></tr></thead><tbody>
      ${toCheck.sort((a,b)=>a.sessionId.localeCompare(b.sessionId)).map(b=>{const ss=S.sessions.find(x=>x.id===b.sessionId); return `<tr><td>${esc(b.name)}${offChip(b)}</td><td>${fmtDate(ss.date)} · Court ${esc(b.court)}</td><td class="mono">${esc(b.ref)}</td><td><button class="btn small primary" data-confirm="${esc(b.id)}">Confirm paid</button></td></tr>`}).join("")}
    </tbody></table></div>`:`<div class="empty">Nothing to check. Payments players mark as sent will appear here.</div>`}
  </section>`;
  if(reqs.length) html += `<div class="banner info"><div class="grow"><b>${reqs.length} level change request${reqs.length>1?"s":""}</b> waiting for you.</div><button class="btn small" data-tab-go="o-players">Review</button></div>`;
  html += `<section class="panel"><h2>Coming up</h2><div class="tbl"><table><thead><tr><th>Session</th><th>Booked</th><th>To check</th><th>Unpaid</th><th>Waiting</th></tr></thead><tbody>
    ${ups.map(x=>{const b=S.bookings.filter(y=>y.sessionId===x.id); const c=st=>b.filter(y=>y.status===st).length;
      return `<tr><td>${fmtDate(x.date)} · ${esc(x.start)}${x.open===false?' <span class="chip st-waitlist">Closed</span>':""}</td><td>${b.filter(y=>ACTIVE.includes(y.status)).length}/${[1,2,3,4].reduce((t,k)=>t+cap(x,k),0)}</td><td>${c("paid")}</td><td>${c("awaiting")}</td><td>${c("waitlist")}</td></tr>`}).join("")}
  </tbody></table></div></section>`;
  return html;
}
// the rotation box on a session card: game length, when games start, and how courts move on
function rotPanel(s){
  const r=rotInfo(s), mins=r.mins, mode=s.rotMode==="clock"?"clock":"score", from=hhmm(r.startT), to=hhmm(r.endT);
  const most=Math.max(0,...courtsOf(s).map(c=>courtRoster(s,c).length));
  const each = most>=4 ? Math.floor(r.total*4/most) : null;
  return `<div class="grid2 sub-body">
    <label class="f">Minutes per game<input id="rt-mins-${s.id}" type="number" min="5" max="60" step="1" value="${mins}"></label>
    <label class="f">First game starts at<input id="rt-start-${s.id}" type="time" min="${esc(s.start)}" max="${esc(s.end)}" value="${esc(from)}"></label>
    <label class="f">Last game ends at<input id="rt-end-${s.id}" type="time" min="${esc(s.start)}" max="${esc(s.end)}" value="${esc(to)}"></label>
    <p class="muted" style="font-size:.85rem;align-self:end;margin:0">Session runs ${esc(s.start)}–${esc(s.end)}. The rotation has to fit inside it.</p>
    <label class="f" style="grid-column:1/-1">Courts move to the next game
      <select id="rt-mode-${s.id}"><option value="score" ${mode==="score"?"selected":""}>When the score is saved</option><option value="clock" ${mode==="clock"?"selected":""}>When the time is up (timer)</option></select></label>
    <div class="row" style="grid-column:1/-1;gap:6px;flex-wrap:wrap">${[10,12,15,20].map(m=>`<button type="button" class="btn small ${m===mins?"primary":""}" data-rtpreset="${esc(s.id)}|${m}">${m} min</button>`).join("")}</div>
    <div class="banner info" style="grid-column:1/-1"><div class="grow"><b>${r.total} game${r.total===1?"":"s"} per court</b>, ${from} to ${to}${from!==s.start?` · warm-up ${esc(s.start)}–${esc(from)}`:""}${each!=null?` · about ${each} games each with ${most} on a court`:""}<br><span class="muted" style="font-size:.85rem">${Array.from({length:Math.min(r.total,12)},(_,i)=>`Game ${i+1} ${hhmm(r.at(i))}`).join(" · ")}${r.total>12?" …":""}</span></div></div>
    <p class="muted" style="grid-column:1/-1;font-size:.85rem">${mode==="clock"?"Timer: every court moves on when the time is up, even if no score was saved. Live courts show a countdown.":"By score: a court moves on as soon as its score is saved, so faster games mean more games. The times above are a guide."}</p>
    ${(()=>{ const m=mixSched(s), on=!!m, mf=m?.from||s.mix?.from||MIX_DEFAULT.from, mt=m?.to||s.mix?.to||MIX_DEFAULT.to;
      return `<div class="bk" style="grid-column:1/-1;gap:8px"><label class="row" style="gap:8px"><input type="checkbox" style="width:auto" id="rt-mix-${s.id}" ${on?"checked":""}> <b>🔀 Mix all courts at the end of the night</b></label>
        <div class="grid2"><label class="f">Mixing starts at<input id="rt-mixfrom-${s.id}" type="time" min="${esc(s.start)}" max="${esc(s.end)}" value="${esc(mf)}"></label>
          <label class="f">Last games start by<input id="rt-mixto-${s.id}" type="time" min="${esc(s.start)}" max="${esc(s.end)}" value="${esc(mt)}"></label></div>
        <p class="muted" style="font-size:.85rem;margin:0">From the start time, each court that finishes a game gets the four fairest players from everyone checked in. Court 1 players mix with Courts 2–3, Court 4 players with Courts 2–3 (Court 1 and Court 4 never in the same game). Teams are balanced by level. No new game starts after the stop time.</p></div>` })()}
    <label class="row" style="grid-column:1/-1;gap:6px"><input type="checkbox" style="width:auto" id="rt-all-${s.id}"> Use this for every upcoming ${esc(slotLabel(s))} session</label>
    <div class="row" style="grid-column:1/-1"><button class="btn small primary" data-rtsave="${esc(s.id)}">Save rotation</button></div>
  </div>`;
}
// the waiting list box on a session card: who's waiting, in order, per court
function waitPanel(s){
  const how = `<p class="muted" style="font-size:.85rem;margin:0">When a court is full, new bookings go on its waiting list. If someone cancels, everyone waiting for that court is emailed and the first to tap <b>Take the place</b> in My bookings gets it. You can also give a place straight away with <b>Offer place</b>.</p>`;
  const courts = courtsOf(s).filter(c=>waitersOn(s,c).length);
  if(!courts.length) return `<div style="display:grid;gap:10px"><div class="banner info"><div class="grow"><b>Nobody is on the waiting list.</b> ${[1,2,3,4].some(c=>cap(s,c)&&activeIn(s.id,c).length>cap(s,c))?"Some courts have more players than places because players were added or places were lowered, so no one was put on the waiting list.":"There's still space, so everyone who booked got a place."}</div></div>${how}</div>`;
  const anyFree = courts.some(c=>freeOn(s,c)>0);
  return `<div style="display:grid;gap:12px">${anyFree?`<div class="banner ok"><div class="grow"><b>A place is free!</b> Email the waiting list so they can take it, or offer it to someone below.</div><button class="btn small primary" data-mailwait="${s.id}">📧 Email the waiting list</button></div>`:""}
    ${courts.map(c=>{ const w=waitersOn(s,c).slice().sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt));
      return `<div class="bk" style="gap:8px"><b>Court ${c} · ${esc(courtName(s,c))} <span class="muted" style="font-weight:400">· ${activeIn(s.id,c).length}/${cap(s,c)} booked · ${freeOn(s,c)>0?`${freeOn(s,c)} free`:"full"}</span></b>
        ${w.map((b,i)=>{ const em=S.players.find(p=>p.id===(b.hostId||b.playerId))?.email;
          return `<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px dashed var(--line);padding-top:8px"><span><span class="chip st-waitlist">#${i+1}</span> <b>${esc(b.name)}</b>${b.hostId?' <span class="muted">(guest)</span>':""}${em?`<br><span class="muted" style="font-size:.82rem">${esc(em)}</span>`:""}<br><span class="muted" style="font-size:.8rem">waiting since ${esc(b.createdAt?new Date(b.createdAt).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"?")}</span></span>
            <span class="row"><button class="btn small primary" data-offer="${esc(b.id)}">Offer place</button><button class="btn small ghost danger" data-acancel="${esc(b.id)}">Remove</button></span></div>` }).join("")}</div>` }).join("")}
    ${how}</div>`;
}
// which tool box is open on a session card (bookings by default; partners while pairing someone)
const sactOf = s => S.pairPick?.sid===s.id ? "pr" : (S.sact?.[s.id] || "bkl");
function adminSession(s){
  const r = rotInfo(s), v = venueOf(s);
  const rows = [1,2,3,4].map(c=>{
    const list = S.bookings.filter(b=>b.sessionId===s.id && b.court===c && b.status!=="cancelled").sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt));
    if(!cap(s,c) && !list.length) return "";
    return `<tr><td colspan="5" style="background:var(--sunk)"><b>Court ${c}</b> · ${esc(courtName(s,c))} ${courtChips(s,c)} · ${activeIn(s.id,c).length}/${cap(s,c)}${cap(s,c)?"":" · not running"}</td></tr>` +
      (list.length?list.map(b=>{ const em=S.players.find(p=>p.id===b.playerId)?.email; return `<tr><td>${esc(b.name)}${offChip(b)}${b.hostId?` <span class="chip st-waitlist">guest ${lvChip(b.level)}</span>`:""}${em?`<br><span class="muted" style="font-size:.82rem">${esc(em)}</span>`:""}<div class="row" style="gap:6px;margin-top:4px"><select class="gsel" data-gender="${esc(b.id)}" aria-label="Plays as, for ${esc(b.name)}">${GENDERS.map(([k,l])=>`<option value="${k}" ${k===(b.gender||"")?"selected":""}>${l}</option>`).join("")}</select>${pairChips(s,b.playerId)}</div></td><td class="mono">${esc(b.ref)}</td><td><select data-status="${esc(b.id)}" aria-label="Status for ${esc(b.name)}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${k===b.status?"selected":""}>${v.label}</option>`).join("")}</select>${b.absent?' <span class="chip st-cancelled">Not here</span>':""}</td>
        <td><select data-court="${esc(b.id)}" aria-label="Court for ${esc(b.name)}">${[1,2,3,4].map(n=>`<option value="${n}" ${n===b.court?"selected":""}>Court ${n}</option>`).join("")}</select></td>
        <td class="row">${b.status==="paid"||b.status==="awaiting"?`<button class="btn small primary" data-confirm="${esc(b.id)}">Confirm paid</button>`:""}
        ${b.status==="waitlist"?`<button class="btn small" data-offer="${esc(b.id)}">Offer place</button>`:""}
        ${ACTIVE.includes(b.status)?`<button class="btn small" data-pairwith="${esc(s.id)}|${esc(b.playerId)}">Pair up</button>`:""}
        ${ACTIVE.includes(b.status)?`<button class="btn small ghost" data-absent="${esc(b.id)}">${b.absent?"Back in rotation":"Not here"}</button>`:""}
        <button class="btn small ghost danger" data-acancel="${esc(b.id)}">Cancel</button></td></tr>` }).join(""):`<tr><td colspan="5" class="muted">No bookings</td></tr>`);
  }).join("");
  // one fold-out card per session: the closed card is a summary, the open card holds everything for that session
  const inS = S.bookings.filter(b=>b.sessionId===s.id), cnt = st => inS.filter(b=>b.status===st).length;
  const booked = inS.filter(b=>ACTIVE.includes(b.status)).length, places = [1,2,3,4].reduce((t,n)=>t+cap(s,n),0);
  const here = inS.filter(b=>ACTIVE.includes(b.status)&&b.checkedIn).length, cancelled = cnt("cancelled");
  const sub = (id, title, body, open=false) => `<details class="sub" id="${id}-${s.id}" ${open?"open":""}><summary>${title}</summary><div class="sub-body">${body}</div></details>`;
  return `<details class="sesscard" id="sess-${s.id}" ${sessRemembered(s.id)?"open":""}>
  <summary class="sess-sum">
    <span class="sess-date"><b>${esc(new Date(s.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short"}))}</b><span class="d">${esc(String(new Date(s.date+"T12:00:00").getDate()))}</span><span>${esc(new Date(s.date+"T12:00:00").toLocaleDateString("en-GB",{month:"short"}))}</span></span>
    <span class="sess-main"><b>${esc(s.title||"Session")}</b><span class="muted">${esc(s.start)}–${esc(s.end)}${v.venue?` · ${esc(v.venue)}`:""}</span>
      <span class="sess-stats"><span class="chip ${booked>=places&&places?"st-confirmed":"st-waitlist"}">${booked}/${places} booked</span>${cnt("paid")?`<span class="chip st-paid">${cnt("paid")} to check</span>`:""}${cnt("awaiting")?`<span class="chip st-awaiting">${cnt("awaiting")} unpaid</span>`:""}${cnt("waitlist")?`<span class="chip st-waitlist">${cnt("waitlist")} waiting</span>`:""}${s.open===false?`<span class="chip st-cancelled">Booking closed</span>`:""}</span></span>
    <span class="chev" aria-hidden="true">›</span>
  </summary>
  <div class="sess-body">
    ${(()=>{ const lp=S.bookings.filter(b=>b.sessionId===s.id && lapsed(b)); return lp.length?`<div class="banner warn"><div class="grow"><b>${lp.length} unpaid for over 24 hours:</b> ${lp.map(b=>esc(b.name)).join(", ")}. Their places no longer count, so others can book.</div><button class="btn small" data-lapsedrm="${s.id}">Release them</button></div>`:"" })()}
    ${(()=>{ const cs=courtsOf(s).filter(c=>freeOn(s,c)>0 && waitersOn(s,c).length); if(!cs.length) return "";
      return `<div class="banner info"><div class="grow"><b>A place is free and people are waiting:</b> ${cs.map(c=>`Court ${c}: ${freeOn(s,c)} free, ${waitersOn(s,c).length} waiting`).join(" · ")}. Waiting players can tap <b>Take the place</b> in My bookings.</div><button class="btn small primary" data-mailwait="${s.id}">📧 Email the waiting list</button></div>` })()}
    ${(()=>{ const want=S.players.filter(p=>(p.remind||[]).includes(slotKey(s)) && p.email && !S.bookings.some(b=>b.sessionId===s.id && b.playerId===p.id && b.status!=="cancelled")).length;
      const tiles=[["bkl","👥","Bookings",`${booked}/${places}${cnt("waitlist")?` · ${cnt("waitlist")} waiting`:""}`],["wl","⏳","Waiting list",cnt("waitlist")?`${cnt("waitlist")} waiting`:"nobody waiting"],["addp","➕","Add a player","registered or walk-in"],["ci","✅","Check-in",`${here} of ${booked} here`],["rc","🛎️","Reception","check-in screen at the door"],
        ["mail","📧","Emails",want?`${want} want a reminder`:s.remindedAt?"reminder sent ✓":"reminder, rules"],["rot","🔄","Rotation",`${Number(s.gameMins)||GAME_MINS} min games · ${s.rotMode==="clock"?"timer":"by score"}`],["pr","🤝","Partners",`${(s.pairs||[]).length} pair${(s.pairs||[]).length===1?"":"s"}`],
        ["es","✏️","Edit session","time, venue, courts, fee"],["hc","🔑","Host code",S.secrets[s.id]?"set":"not set"],["rp","🛎️","Reception PIN",s.rcPinHash?"set":"not set"],["pic","🖼️","Card photo",s.pic?"custom":"automatic"],["mixc","🔀","Mix courts",(()=>{ const m=mixOf(s); return m&&Date.now()>=m.fromT&&Date.now()<=m.toT+3600e3 ? "mixing now: "+m.groups.map(g=>g.join("+")).join(" · ") : m?.live?"starts soon":"start or stop any time" })()],["set","⚙️","Close or cancel",s.open===false?"booking closed":"booking open"]];
      // Train & Play (coaching): only what a coaching session needs, a Coach code, and the players' notes for the coach
      if(kindOf(s)==="coach"){ const keepK=["bkl","wl","addp","mail","es","hc","pic","set"], nNotes=S.bookings.filter(b=>b.sessionId===s.id&&ACTIVE.includes(b.status)&&!b.hostId&&S.coachNotes[b.id]).length;
        for(let i=tiles.length-1;i>=0;i--) if(!keepK.includes(tiles[i][0])) tiles.splice(i,1);
        tiles.forEach(x=>{ if(x[0]==="hc"){ x[2]="Coach code" } });
        tiles.splice(3,0,["cn","🩹","Player notes",nNotes?`${nNotes} from players`:"injuries & notes"]);
        if(!tiles.some(x=>x[0]===sactOf(s))) S.sact={...(S.sact||{}), [s.id]:"bkl"} }
      const cur=sactOf(s);
      return `<div class="acts">${tiles.map(([k,ic,t,sub])=>`<button type="button" class="act ${k===cur?"on":""} ${(k==="mail"&&want)||(k==="wl"&&courtsOf(s).some(c=>freeOn(s,c)>0&&waitersOn(s,c).length))?"ping":""}" data-sact="${esc(s.id)}|${k}" aria-pressed="${k===cur}"><span class="act-ic">${ic}</span><b>${t}</b><span>${esc(sub)}</span></button>`).join("")}</div>
      <div class="act-panel">${{
        bkl:`<div class="tbl"><table><thead><tr><th>Player</th><th>Ref</th><th>Status</th><th>Court</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${cancelled?`<details class="sub" id="canc-${s.id}"><summary><b>Cancelled</b> <span class="muted">(${cancelled})</span></summary><div class="sub-body" style="display:grid;gap:6px">${inS.filter(b=>b.status==="cancelled").map(b=>`<div class="row" style="justify-content:space-between"><span>${esc(b.name)} · Court ${esc(b.court)}</span><span class="row"><button class="btn small" data-restore="${esc(b.id)}">Restore</button><button class="btn small ghost danger" data-bdel="${esc(b.id)}">Delete</button></span></div>`).join("")}</div></details>`:""}`,
        wl:waitPanel(s),
        rot:rotPanel(s),
        pic:picPanel(s),
        mixc:mixPanel(s),
        addp:`      <div class="grid2 sub-body">
        <label class="f">Player<input id="ap-name-${s.id}" list="ap-list-${s.id}" data-apsearch="${esc(s.id)}" placeholder="Search registered players, or type a new name" autocomplete="off"></label>
        <datalist id="ap-list-${s.id}">${S.players.filter(p=>!S.bookings.some(b=>b.sessionId===s.id && b.playerId===p.id && b.status!=="cancelled")).slice().sort((a,b)=>String(a.name).localeCompare(b.name)).map(p=>`<option value="${esc(apLabel(p))}"></option>`).join("")}</datalist>
        <label class="f">Court<select id="ap-court-${s.id}">${courtsOf(s).map(n=>`<option value="${n}">Court ${n} · ${esc(courtName(s,n))}</option>`).join("")}</select></label>
        <label class="f">Plays as (walk-ins)<select id="ap-gender-${s.id}">${GENDERS.map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></label>
        <label class="f">Status<select id="ap-status-${s.id}">${Object.entries(STATUS).filter(([k])=>k!=="cancelled").map(([k,v])=>`<option value="${k}" ${k==="confirmed"?"selected":""}>${v.label}</option>`).join("")}</select></label>
        <div class="row" style="align-self:end"><button class="btn small primary" data-addp="${esc(s.id)}">Add player</button></div>
        <p class="muted" id="ap-hint-${s.id}" style="grid-column:1/-1;font-size:.85rem">Start typing a name or email to find a registered player. Their court is picked from their level, and the booking shows in their My bookings. Anyone not on the list is added as a walk-in.</p>
      </div>`,
        ci:`<div style="display:grid;gap:10px"><div class="row"><button class="btn primary small" data-rcopen="${esc(s.id)}">🛎️ Open reception screen</button><span class="muted" style="font-size:.85rem">Put a tablet or phone at the door: people find their name and check themselves in.</span></div>${checkinList(s)}</div>`,
        mail:`${(()=>{ const k=slotKey(s), want=S.players.filter(p=>(p.remind||[]).includes(k) && p.email && !S.bookings.some(b=>b.sessionId===s.id && b.playerId===p.id && b.status!=="cancelled"));
      if(!want.length) return "";
      const emails=want.map(p=>p.email).join(","), subj=`Book your Dropshot Folks session: ${fmtLong(s.date)}`;
      const body=`Hi! Places are open for ${fmtLong(s.date)}, ${s.start}–${s.end}${venueOf(s).venue?" at "+venueOf(s).venue:""}.\n\nBook here: ${BOOK_URL}\n\nSee you on court!`;
      return `<div class="banner info"><div class="grow"><b>${want.length} player${want.length>1?"s want":" wants"} a reminder</b> for this session and ${want.length>1?"haven't":"hasn't"} booked yet: ${want.map(p=>esc(p.name)).join(", ")}</div>
        <span class="row"><button class="btn small primary" data-remindmail="${esc(s.id)}">📧 Email them</button><button class="btn small" data-copy="${esc(emails)}">Copy emails</button></span></div>` })()}<div class="bk" style="gap:8px"><b>📌 Before you come <span class="muted" style="font-weight:400">(goes at the top of the reminder email)</span></b>
          <textarea id="mn-${s.id}" rows="7">${esc(mailNoteOf(s))}</textarea>
          <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn small" data-mnsave="${esc(s.id)}">Save note</button><button class="btn small ghost" data-mnreset="${esc(s.id)}">Reset to the standard note</button>
            <label class="row" style="gap:6px;font-size:.88rem"><input type="checkbox" style="width:auto" id="mn-all-${s.id}"> Use for every upcoming ${esc(slotLabel(s))} session</label></div>
          <details id="mnprev-${s.id}"><summary>Preview the email</summary><pre style="white-space:pre-wrap;font:inherit;font-size:.88rem;margin:8px 0 0">${(()=>{ const r=bookedPeople(s)[0]; return r?`<span class="muted">Example: what ${esc(r.name)} gets. Everyone sees their own court.</span>\n\n${esc(reminderMail(s,r).text)}`:"No one is booked yet." })()}</pre></details></div>
        <div class="row"><button class="btn small primary" data-mailrem="${s.id}">📧 Email reminder + rules</button>${s.remindedAt?`<span class="chip st-confirmed">Reminder sent ${esc(new Date(s.remindedAt).toLocaleDateString("en-GB",{day:"numeric",month:"short"}))}</span>`:""}<button class="btn small" data-msg="${s.id}">Copy reminder message</button><button class="btn small" data-emails="${s.id}">Copy player emails</button></div>`,
        pr:partnersPanel(s),
        es:`      <div class="grid2 sub-body">
        <label class="f">Date<input id="es-date-${s.id}" type="date" value="${esc(s.date)}"></label>
        <label class="f">Start<input id="es-start-${s.id}" type="time" value="${esc(s.start)}"></label>
        <label class="f">End<input id="es-end-${s.id}" type="time" value="${esc(s.end)}"></label>
        <label class="f">Title<input id="es-title-${s.id}" value="${esc(s.title||"")}"></label>
        <label class="f">Venue<input id="es-venue-${s.id}" value="${esc(s.venue||"")}"></label>
        <label class="f">Venue address<input id="es-address-${s.id}" value="${esc(s.address||"")}"></label>
        <label class="f">Session fee<input id="es-price-${s.id}" value="${esc(s.price||"")}" placeholder="Usual ${esc(S.cfg.price||"fee")}"></label>
        <label class="f">Note for players<input id="es-note-${s.id}" value="${esc(s.note||"")}"></label>
        <label class="f" style="grid-column:1/-1">Extra rules for this session (added to the club rules)<textarea id="es-rules-${s.id}" rows="2">${esc(s.rules||"")}</textarea></label>
        <h3 style="grid-column:1/-1;margin-top:6px">Courts</h3>
        ${[1,2,3,4].map(n=>`<div class="bk" style="gap:6px"><b>Court ${n}</b>
          <label class="f">Name<input id="es-label${n}-${s.id}" value="${esc(courtName(s,n))}"></label>
          <span class="lbl">Levels on this court</span><div class="row">${LEVELS.map(l=>`<label class="row" style="gap:4px;font-size:.85rem"><input type="checkbox" style="width:auto" id="es-lv${n}${l.key}-${s.id}" ${courtLevels(s,n).includes(l.code)?"checked":""}>${lvChip(l.code)}</label>`).join("")}</div>
          <label class="f">Places<input id="es-cap${n}-${s.id}" type="number" min="0" max="30" value="${cap(s,n)}"></label></div>`).join("")}
        <p class="muted" style="grid-column:1/-1;font-size:.85rem">Set places to 0 if a court isn't running. Players go to the first running court that includes their level.</p>
        <label class="row" style="grid-column:1/-1;gap:6px"><input type="checkbox" style="width:auto" id="es-all-${s.id}"> Make this the standard for ${esc(slotLabel(s))}: courts, places and rotation times (copies it to every upcoming one, and new ones start with it)</label>
        <div class="row" style="grid-column:1/-1"><button class="btn small primary" data-savesess="${esc(s.id)}">Save session</button><button class="btn small" data-stdcourts="${esc(s.id)}">Use standard courts</button><span class="muted" style="font-size:.82rem">${stdOf(s)?`Your standard: ${[1,2,3,4].filter(n=>Number(stdOf(s).capacity?.[n])>0).map(n=>`Court ${n} ${courtLevels({courts:stdOf(s).courts},n).join("/")}`).join(" · ")}`:"D- Court 1 · D+ Court 2 · C- Court 3 · C+ Court 4"}, and moves booked players to match.</span></div>
      </div>`,
        rp:`<div style="display:grid;gap:10px"><p class="muted" style="margin:0;font-size:.9rem">A new 4-digit PIN for this session's reception screen: leaving it, Show all names and Undo check-in. Host codes don't work there. Give it only to whoever runs reception.</p>
          <div class="row code-row">${rcPin(s.id)?`<b class="code">${esc(rcPin(s.id))}</b><button class="btn small" data-copy="${esc(rcPin(s.id))}">Copy</button>`:s.rcPinHash?`<span class="chip st-confirmed">Set</span>`:`<span class="chip st-waitlist">Not set yet</span>`}<button class="btn small ${s.rcPinHash?"ghost":"primary"}" data-rpnew="${esc(s.id)}">🎲 ${s.rcPinHash?"New PIN":"Make a PIN"}</button></div>
          <div class="row" style="gap:8px;align-items:end"><label class="f" style="max-width:180px">Or type your own<input id="rp-${esc(s.id)}" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="4 numbers" style="letter-spacing:.3em;font-family:var(--mono)"></label><button class="btn small" data-rpsave="${esc(s.id)}">Save</button></div></div>`,
        cn:coachList(s,true),
        hc:`${kindOf(s)==="coach"?`<p class="muted" style="font-size:.88rem;margin:0 0 6px">Give this to the coach. They open <b>Host view</b> on their phone, type the code, and see each player's name, injuries or conditions, and notes.</p>`:""}<div class="row code-row">${S.secrets[s.id]?`<b class="code">${esc(S.secrets[s.id])}</b><button class="btn small" data-copy="${esc(S.secrets[s.id])}">Copy</button><button class="btn small ghost" data-newcode="${esc(s.id)}">New code</button>`:`<button class="btn small primary" data-newcode="${esc(s.id)}">Create code</button>`}</div><p class="muted" style="font-size:.82rem">Give it to whoever runs the court-side device. A new code locks out devices using the old one.</p>`,
        set:`<div class="row">${v.address?`<span class="muted" style="flex-basis:100%">📍 ${esc(v.address)}</span>`:""}<button class="btn small" data-toggle="${s.id}">${s.open===false?"🔓 Open booking":"🔒 Close booking"}</button>${s.cancelled?`<span class="chip st-cancelled">Cancelled</span>`:`<button class="btn small ghost danger" data-cancsess="${s.id}">Cancel session</button>`}<button class="btn small ghost danger" data-delsess="${s.id}">Delete session</button></div><p class="muted" style="font-size:.85rem">Close booking stops new bookings. Cancel keeps the session but tells everyone booked. Delete removes it.</p>`
      }[cur]}</div>` })()}
    <textarea id="msg-${s.id}" rows="6" hidden readonly></textarea>
  </div></details>`;
}
/* ----- partners and game style (organiser) ----- */
const pairName = (s,id) => S.bookings.find(b=>b.sessionId===s.id && b.playerId===id)?.name || "Player";
const pairRange = p => !p.from && !p.to ? "whole session" : `games ${p.from||1}–${p.to||"end"}`;
function pairChips(s,id){
  return (s.pairs||[]).filter(p=>p.a===id||p.b===id).map(p=>`<span class="chip st-paid" title="Fixed partners, ${esc(pairRange(p))}">🤝 ${esc(pairName(s,p.a===id?p.b:p.a))}${p.from||p.to?` · ${esc(pairRange(p))}`:""}</span>`).join("");
}
function partnersPanel(s){
  const r=rotInfo(s), act=S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).sort((a,b)=>String(a.name).localeCompare(b.name));
  const noG=act.filter(b=>!b.gender), pairs=s.pairs||[], pickA=S.pairPick?.sid===s.id ? S.pairPick.a : "";
  const opts=(sel)=>`<option value="">Choose a player…</option>`+act.map(b=>`<option value="${esc(b.playerId)}" ${b.playerId===sel?"selected":""}>${esc(b.name)} · Court ${esc(b.court)}</option>`).join("");
  const gameOpts=(first)=>`<option value="">${first}</option>`+Array.from({length:r.total},(_,i)=>`<option value="${i+1}">Game ${i+1} · ${hhmm(r.at(i))}</option>`).join("");
  return `
    <div class="pp-block"><h4>Fixed partners</h4>
      <p class="muted" style="font-size:.85rem">Partners play on the same side whenever they're on court, and rest together. Choose the whole session or just some games.</p>
      ${pairs.length?`<div style="display:grid;gap:6px">${pairs.map((p,i)=>{ const ba=act.find(b=>b.playerId===p.a), bb=act.find(b=>b.playerId===p.b);
        const warn = !ba||!bb ? `<span class="chip st-cancelled">One of them isn't booked</span>` : ba.court!==bb.court ? `<span class="chip st-awaiting">Different courts</span><button class="btn small" data-pairmove="${esc(s.id)}|${i}">Move ${esc(bb.name)} to Court ${esc(ba.court)}</button>` : "";
        return `<div class="row pp-row"><b>${esc(pairName(s,p.a))} &amp; ${esc(pairName(s,p.b))}</b><span class="muted">${esc(pairRange(p))}${ba&&bb&&ba.court===bb.court?` · Court ${esc(ba.court)}`:""}</span>${warn}<button class="btn small ghost danger" data-rmpair="${esc(s.id)}|${i}" style="margin-left:auto">Remove</button></div>` }).join("")}</div>`:`<p class="muted">No fixed partners yet.</p>`}
      <div class="grid2" style="margin-top:6px">
        <label class="f">Player<select id="pa-${s.id}">${opts(pickA)}</select></label>
        <label class="f">Partner<select id="pb-${s.id}">${opts("")}</select></label>
        <label class="f">From<select id="pf-${s.id}">${gameOpts("Start of session")}</select></label>
        <label class="f">Until<select id="pt-${s.id}">${gameOpts("End of session")}</select></label>
        <div class="row" style="grid-column:1/-1"><button class="btn small primary" data-addpair="${esc(s.id)}">Make pair</button><span class="muted" style="font-size:.82rem">If they're on different courts, the partner moves to the player's court.</span></div>
      </div>
    </div>
    <div class="pp-block"><h4>Game style per court</h4>
      <p class="muted" style="font-size:.85rem"><b>Fair</b> means every game is mixed v mixed, women v women or men v men, never two men against two women. "First" styles make that type of game whenever there are enough players. Fair play time always comes first.</p>
      <div class="grid2">${courtsOf(s).map(c=>`<label class="f">Court ${c} · ${esc(courtName(s,c))}<select data-style="${esc(s.id)}|${c}">${GAME_STYLES.map(([k,l])=>`<option value="${k}" ${(s.style?.[c]||"any")===k?"selected":""}>${l}</option>`).join("")}</select></label>`).join("")}</div>
      ${noG.length?`<div class="banner warn" style="margin-top:6px"><div class="grow"><b>${noG.length} player${noG.length>1?"s don't":" doesn't"} have men's/women's set.</b> Game styles skip them until you set it.
        <div style="display:grid;gap:6px;margin-top:8px">${noG.map(b=>`<div class="row" style="gap:6px"><span style="min-width:140px">${esc(b.name)}</span><button class="btn small" data-gset="${esc(b.id)}|M">Man</button><button class="btn small" data-gset="${esc(b.id)}|F">Woman</button></div>`).join("")}</div></div></div>`:""}
    </div>`;
}
async function setGender(bookingId, g){
  const b=S.bookings.find(x=>x.id===bookingId); if(!b) return;
  await setBooking(bookingId,{gender:g},null,null);
  // save it on the player's profile and their other upcoming bookings too
  const p=S.players.find(x=>x.id===b.playerId);
  if(p && p.gender!==g){ await savePlayer({...p, gender:g});
    for(const o of S.bookings.filter(x=>x.playerId===p.id && x.id!==bookingId && !x.gender && ACTIVE.includes(x.status))) await setBooking(o.id,{gender:g},null,null) }
  toast(`${b.name}: ${g==="M"?"men's":g==="F"?"women's":"not set"}`);
}
// Players can't store men's/women's themselves (the database rules don't allow it), so while the organiser
// has the page open, copy it from each player's profile onto their upcoming bookings that don't have it yet.
const gSynced = new Set();
setInterval(async ()=>{
  if(!S.isAdmin || !S.loaded || !S.players.length) return;
  const now = new Date();
  for(const b of S.bookings){
    if(b.gender || gSynced.has(b.id) || !ACTIVE.includes(b.status)) continue;
    const s=S.sessions.find(x=>x.id===b.sessionId); if(!s || sessEnd(s)<now) continue;
    const g=S.players.find(p=>p.id===b.playerId)?.gender; if(!g) continue;
    gSynced.add(b.id); await setBooking(b.id,{gender:g},null,null);
  }
}, 15000);
async function saveSessionPatch(sid, patch, msg){ const s=S.sessions.find(x=>x.id===sid); if(!s) return false; const {id,...body}=s; return save("sessions",id,{...body,...patch},msg) }
// display mode (reception screen): only the reception buttons and the name search work
document.addEventListener("click", e=>{
  if(!document.body.classList.contains("reception-on")) return;
  const el=e.target.closest("button,a,input,summary,label"); if(!el) return;
  if(el.id==="rc-q" || Object.keys(el.dataset||{}).some(k=>/^(rc|cd)/.test(k)) || el.closest(".cd-edit")) return;
  if(S.cdScores && document.body.classList.contains("display-on") && (el.closest(".scorein"))) return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
document.addEventListener("click", async e=>{
  const t=e.target.closest("button"); if(!t) return; const ds=t.dataset;
  if(ds.pairwith){ const [sid,a]=ds.pairwith.split("|"); S.pairPick={sid,a}; render();
    const pa=document.getElementById("pa-"+sid); if(pa) pa.value=a;
    const card=document.getElementById("sess-"+sid); if(card) card.open=true;
    const d=document.getElementById("pr-"+sid); if(d){ d.open=true; d.scrollIntoView({behavior:"smooth",block:"start"}); document.getElementById("pb-"+sid)?.focus() } return }
  if(ds.addpair){ const sid=ds.addpair, s=S.sessions.find(x=>x.id===sid), a=$("#pa-"+sid).value, b=$("#pb-"+sid).value;
    const from=Number($("#pf-"+sid).value)||null, to=Number($("#pt-"+sid).value)||null;
    if(!a||!b){ toast("Choose both players"); return } if(a===b){ toast("Choose two different players"); return }
    if(from&&to&&from>to){ toast("'Until' must be after 'From'"); return }
    const clash=(s.pairs||[]).find(p=>[p.a,p.b].some(x=>x===a||x===b) && !((to&&p.from&&to<p.from)||(from&&p.to&&from>p.to)));
    if(clash){ toast(`${pairName(s,clash.a)} & ${pairName(s,clash.b)} are already paired for those games. Remove that pair first.`); return }
    const ba=S.bookings.find(x=>x.sessionId===sid&&x.playerId===a&&ACTIVE.includes(x.status)), bb=S.bookings.find(x=>x.sessionId===sid&&x.playerId===b&&ACTIVE.includes(x.status));
    if(!await saveSessionPatch(sid,{pairs:[...(s.pairs||[]),{a,b,from,to}]},null)) return;
    if(ba&&bb&&ba.court!==bb.court) await setBooking(bb.id,{court:ba.court},`Moved to Court ${ba.court} to partner ${ba.name}.`,null);
    S.pairPick=null; toast(`${pairName(s,a)} & ${pairName(s,b)} paired${ba&&bb&&ba.court!==bb.court?` on Court ${ba.court}`:""}`); return }
  if(ds.rmpair){ const [sid,i]=ds.rmpair.split("|"), s=S.sessions.find(x=>x.id===sid); const pairs=(s.pairs||[]).filter((_,k)=>k!==Number(i));
    arm(t,"Tap again to remove",()=>saveSessionPatch(sid,{pairs},"Pair removed")); return }
  if(ds.pairmove){ const [sid,i]=ds.pairmove.split("|"), s=S.sessions.find(x=>x.id===sid), p=(s.pairs||[])[Number(i)]; if(!p) return;
    const ba=S.bookings.find(x=>x.sessionId===sid&&x.playerId===p.a&&ACTIVE.includes(x.status)), bb=S.bookings.find(x=>x.sessionId===sid&&x.playerId===p.b&&ACTIVE.includes(x.status));
    if(ba&&bb) setBooking(bb.id,{court:ba.court},`Moved to Court ${ba.court} to partner ${ba.name}.`,`${bb.name} moved to Court ${ba.court}`); return }
  if(ds.gset){ const [id,g]=ds.gset.split("|"); setGender(id,g); return }
});
document.addEventListener("change", e=>{
  const t=e.target;
  if(t.dataset?.gender!==undefined && t.classList.contains("gsel")){ setGender(t.dataset.gender, t.value); return }
  if(t.dataset?.style){ const [sid,c]=t.dataset.style.split("|"), s=S.sessions.find(x=>x.id===sid); if(!s) return;
    saveSessionPatch(sid,{style:{...(s.style||{}), [c]:t.value}},`Court ${c}: ${GAME_STYLES.find(x=>x[0]===t.value)?.[1]||t.value}`); return }
  if(t.dataset?.pgender){ const p=S.players.find(x=>x.id===t.dataset.pgender); if(!p) return; const g=t.value;
    savePlayer({...p, gender:g}).then(async ok=>{ if(!ok) return;
      for(const o of S.bookings.filter(x=>x.playerId===p.id && ACTIVE.includes(x.status) && x.gender!==g)) await setBooking(o.id,{gender:g},null,null);
      toast(`${p.name}: ${g==="M"?"men's":g==="F"?"women's":"not set"}`) }); return }
});
// remember which session cards the organiser left open, on this device
function sessRemembered(id){ try{ return (ls.get("dsf:opensess",[])||[]).includes(id) }catch{ return false } }
document.addEventListener("toggle", e=>{
  const d=e.target; if(!d.classList?.contains("sesscard")) return;
  const id=d.id.replace(/^sess-/,""); let list=[]; try{ list=ls.get("dsf:opensess",[])||[] }catch{}
  list = d.open ? [...new Set([...list,id])] : list.filter(x=>x!==id);
  ls.set("dsf:opensess", list.slice(-20));
}, true);
// styles for the session cards (kept here so only app.js needs uploading)
document.head.insertAdjacentHTML("beforeend", `<style>
.sesscard{border:1px solid var(--line);border-radius:var(--r,10px);background:var(--bg);overflow:hidden}
.sesscard+.sesscard{margin-top:10px}
.sesscard[open]{box-shadow:0 2px 10px rgba(0,0,0,.06);border-color:var(--accent)}
.sess-sum{list-style:none;display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding:12px 14px;cursor:pointer}
.sess-sum::-webkit-details-marker{display:none}
.sess-sum:hover{background:var(--surface)}
.sess-sum:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.sess-date{display:grid;justify-items:center;line-height:1.05;min-width:52px;padding:6px 4px;border-radius:8px;background:var(--accent);color:var(--accent-ink)}
.sess-date b{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em}
.sess-date .d{font-family:var(--display);font-size:1.5rem;font-weight:700}
.sess-date span:last-child{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em}
.sess-main{display:grid;gap:3px;min-width:0}
.sess-main>b{font-family:var(--display);font-size:1.1rem}
.sess-stats{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}
.chev{font-size:1.6rem;color:var(--muted);transition:transform .15s;line-height:1}
.sesscard[open] .chev{transform:rotate(90deg)}
.sess-body{display:grid;gap:10px;padding:4px 14px 14px;border-top:1px solid var(--line);background:var(--surface)}
.sess-body>.row:first-child{padding-top:10px}
.sub{border:1px solid var(--line);border-radius:8px;background:var(--bg)}
.sub>summary{padding:10px 12px;cursor:pointer}
.sub[open]>summary{border-bottom:1px solid var(--line)}
.sub-body{padding:12px;display:grid;gap:10px;min-width:0}
.grid2.sub-body{display:grid}
.pp-block{display:grid;gap:8px}
.pp-block+.pp-block{border-top:1px dashed var(--line);padding-top:12px}
.pp-block h4{margin:0;font-family:var(--display);font-size:1rem}
.pp-row{padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);gap:8px}
select.gsel{width:auto;padding:3px 6px;font-size:.8rem}
@media (max-width:520px){.sess-sum{grid-template-columns:auto 1fr}.chev{display:none}}
@media (prefers-reduced-motion:reduce){.chev{transition:none}}
</style>`);
// "Before you come" notes at the top of the reminder email; the organiser can edit them per session
const t12 = hm => { const [h,m]=String(hm||"").split(":").map(Number); if(!Number.isFinite(h)) return hm||""; return `${(h%12)||12}${m?":"+String(m).padStart(2,"0"):""} ${h<12?"am":"pm"}` };
function defaultMailNote(s){
  const ph=S.cfg.orgPhone||"the organiser";
  return [
    `🕡 Doors open at ${t12(s.start)}.`,
    `🚪 Nobody at the door? Please don't try to get in yourself. Call ${ph} (a phone call, not WhatsApp).`,
    `🔥 5-minute warm-up before the first game.`,
    `🔄 The rotation goes in the order people arrive, so tap your name on the reception screen as soon as you get in. Early birds play first!`,
    `🏸 Stick to your own court, please.`,
    `🚿 No showers. You can change in the toilets on the right-hand side of the hallway to the sports hall.`
  ].join("\n");
}
const mailNoteOf = s => s?.mailNote ?? defaultMailNote(s);
function reminderText(s){
  const v=venueOf(s);
  let t=`🏸 Dropshot Folks reminder: ${fmtLong(s.date)}, ${s.start}–${s.end}\n${v.venue?v.venue+"\n":""}${v.address?v.address+"\n"+mapsFor(v)+"\n":""}\n`;
  courtsOf(s).forEach(n=>{const names=S.bookings.filter(b=>b.sessionId===s.id&&b.court===n&&b.status==="confirmed").map(b=>b.name);
    t+=`Court ${n} (${courtName(s,n)}): ${names.length?names.join(", "):"places available"}\n`});
  const unpaid=S.bookings.filter(b=>b.sessionId===s.id&&b.status==="awaiting").map(b=>b.name);
  if(unpaid.length) t+=`\nStill to pay: ${unpaid.join(", ")}\n`;
  return t+`${mailNoteOf(s)?`\n📌 Before you come\n${mailNoteOf(s)}\n`:""}\n📜 Rules\n${rulesOf(s)}\n\nYour game rotation is live on the booking page. See you on court!`;
}


/* ---------- session rules and emails to booked players ---------- */
const DEFAULT_RULES = `1. Arrive 10 minutes early and check in with the host.
2. Wear non-marking indoor shoes and bring your own racket. Shuttles are provided.
3. Pay before the session to keep your place.
4. Can't come? Cancel at least 24 hours before, so someone on the waiting list can play.
5. Rotate fairly, call lines honestly, and respect other players and the venue.`;
const rulesOf = s => [S.cfg.rules || DEFAULT_RULES, s?.rules].filter(Boolean).join("\n");
// everyone with a place (or on the waiting list) for a session, one entry per email: the player and any guests they booked
function bookedPeople(s, statuses=[...ACTIVE,"waitlist"]){
  const by={};
  S.bookings.filter(b=>b.sessionId===s.id && statuses.includes(b.status)).forEach(b=>{
    const p=S.players.find(x=>x.id===(b.hostId||b.playerId)); if(!p?.email) return;
    const k=p.email.toLowerCase(); (by[k] ||= {email:p.email, name:p.name, bookings:[]}).bookings.push(b) });
  return Object.values(by);
}
const noEmail = s => S.bookings.filter(b=>b.sessionId===s.id && [...ACTIVE,"waitlist"].includes(b.status) && !S.players.find(x=>x.id===(b.hostId||b.playerId))?.email);
// sends through the organiser's Google Apps Script (set up once on the Tournaments page); without it, emails open in the mail app
async function mailPost(body){
  if(!S.mail?.url) return {ok:false, error:"no-script"};
  try{ const token=await firebase.auth().currentUser.getIdToken();
    const r=await fetch(S.mail.url,{method:"POST", body:JSON.stringify({...body, token})}); return await r.json() }
  catch(e){ return {ok:false, error:"Couldn't reach the email script"} }
}
const mailBox = (title, inner) => `<div style="margin:0;padding:24px 12px;background:#EADBC8;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto"><tr><td>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 0 16px"><tr><td style="background:#7A1E2C;border:3px solid #3A1016;border-bottom-width:7px;border-radius:20px;padding:18px 20px">
    <div style="display:inline-block;background:#EADBC8;color:#7A1E2C;border:2px solid #3A1016;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;letter-spacing:.12em">DROPSHOT FOLKS</div>
    <div style="font-family:'Bricolage Grotesque','Arial Black',Arial,sans-serif;font-size:26px;line-height:1.1;font-weight:800;color:#FFFFFF;margin:12px 0 0">${esc(title)}</div></td></tr></table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 0 16px"><tr><td style="background:#F6EEE3;border:3px solid #3A1016;border-bottom-width:7px;border-radius:20px;padding:18px 20px;color:#3A1016;font-size:16px;line-height:1.55">${inner.replace(/background:#7A2331;color:#fff/g,"background:#E3A82B;color:#3A1016;border:3px solid #3A1016;border-bottom-width:5px")}</td></tr></table>
  <p style="text-align:center;font-size:15px;color:#3A1016;margin:0 0 4px">See you on court 🏸</p><p style="text-align:center;font-size:13px;color:#5C4B48;margin:0">Dropshot Folks · <i>Play. Meet. Repeat.</i></p></td></tr></table></div>`;
const htmlText = t => esc(t).replace(/\n/g,"<br>");
// the reminder email: bold "sticker" style in the club colours, built with tables and inline styles so it looks right in every mail app
function reminderMail(s, r){
  const v=venueOf(s), fee=feeOf(s), first=r.name.split(" ")[0];
  const d=new Date(s.date+"T12:00:00"), t0=new Date(); t0.setHours(12,0,0,0);
  const dd=Math.round((d-t0)/864e5), rel = dd===0?"tonight":dd===1?"tomorrow":`on ${d.toLocaleDateString("en-GB",{weekday:"long"})}`;
  const when=`${d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})} · ${t12(s.start)}–${t12(s.end)}`;
  const own=r.bookings.find(b=>!b.hostId)||r.bookings[0];
  const stTxt=b=> b.status==="waitlist"?"⏳ On the waiting list":b.status==="awaiting"?`💸 Not paid yet${fee?`: ${fee}`:""} · ref ${b.ref}`:b.status==="paid"?"🧾 Paid, waiting for the organiser to confirm":"✅ You're confirmed";
  const note=String(mailNoteOf(s)||"").split("\n").map(x=>x.trim()).filter(Boolean), rules=String(rulesOf(s)||"").split("\n").map(x=>x.trim()).filter(Boolean);
  // plain-text version
  const text=`Hey ${first} 👋\n\nIt's game night ${rel}! 🏸\n\n📅 ${when}\n📍 ${[v.venue,v.address].filter(Boolean).join(", ")}${v.address||v.venue?`\n${mapsFor(v)}`:""}\n\n${r.bookings.map(b=>`🎟️ ${b.hostId?b.name+": ":""}Court ${b.court} (${courtName(s,b.court)}) · ${stTxt(b)}`).join("\n")}${note.length?`\n\n📌 Before you pull up\n${note.join("\n")}`:""}\n\n📜 House rules\n${rules.join("\n")}\n\nYour games and live courts: ${BOOK_URL}\n\nSee you on court 🏸\nDropshot Folks · Play. Meet. Repeat.`;
  // html version
  const F="font-family:'Bricolage Grotesque','Arial Black',-apple-system,Segoe UI,Roboto,Arial,sans-serif";
  const B="-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
  const card=(bg,inner,extra="")=>`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 0 16px"><tr><td style="background:${bg};border:3px solid #3A1016;border-bottom-width:7px;border-radius:20px;padding:18px 20px;${extra}">${inner}</td></tr></table>`;
  const chip=(t,bg="#FFFFFF")=>`<span style="display:inline-block;background:${bg};border:2px solid #3A1016;border-radius:999px;padding:5px 12px;margin:0 6px 8px 0;font-size:14px;font-weight:700;color:#3A1016">${t}</span>`;
  const ticket=b=>card("#E3A82B",`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle"><div style="font-size:12px;font-weight:800;letter-spacing:.14em;color:#3A1016">${b.hostId?esc(b.name).toUpperCase()+"'S COURT":"YOUR COURT"}</div>
        <div style="${F};font-size:44px;line-height:1;font-weight:800;color:#3A1016;margin:4px 0">Court ${esc(b.court)}</div>
        <div style="font-size:15px;color:#3A1016">${esc(courtName(s,b.court))}</div></td>
      <td style="vertical-align:middle;text-align:right;font-size:46px;line-height:1">🏸</td></tr>
      <tr><td colspan="2" style="padding-top:12px">${chip(esc(stTxt(b)))}</td></tr></table>`);
  const list=(arr)=>arr.map(x=>`<tr><td style="padding:7px 0;border-top:2px dashed #E0CDB4;font-size:15px;line-height:1.45;color:#3A1016">${esc(x)}</td></tr>`).join("");
  const html=`<div style="margin:0;padding:24px 12px;background:#EADBC8;font-family:${B}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto"><tr><td>
    ${card("#7A1E2C",`<div style="display:inline-block;background:#EADBC8;color:#7A1E2C;border:2px solid #3A1016;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;letter-spacing:.12em">DROPSHOT FOLKS</div>
      <div style="${F};font-size:36px;line-height:1.05;font-weight:800;color:#FFFFFF;margin:14px 0 6px">It's game night ${rel}! 🏸</div>
      <div style="font-size:16px;color:#F1E3CF">${esc(s.title||"Dropshot Folks session")}</div>`)}
    <p style="font-size:17px;line-height:1.5;color:#3A1016;margin:0 0 16px;padding:0 4px">Hey ${esc(first)} 👋 you're on the list. Here's everything you need for ${rel}:</p>
    ${r.bookings.map(ticket).join("")}
    ${card("#F6EEE3",`${chip("📅 "+esc(when))}${chip("📍 "+esc(v.venue||"Venue"))}
      ${v.address?`<div style="font-size:15px;color:#3A1016;margin:2px 0 12px">${esc(v.address)}</div>`:""}
      ${v.address||v.venue?`<a href="${esc(mapsFor(v))}" style="display:inline-block;background:#FFFFFF;color:#3A1016;text-decoration:none;font-weight:800;border:2px solid #3A1016;border-radius:999px;padding:8px 16px;font-size:14px">🗺️ Get directions</a>`:""}`)}
    ${note.length?card("#FBF1DC",`<div style="${F};font-size:21px;font-weight:800;color:#3A1016;margin:0 0 6px">📌 Before you pull up</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${list(note)}</table>`):""}
    ${card("#FFFFFF",`<div style="${F};font-size:21px;font-weight:800;color:#3A1016;margin:0 0 6px">📜 House rules</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${list(rules)}</table>`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px"><tr><td align="center">
      <a href="${esc(BOOK_URL)}" style="display:inline-block;background:#E3A82B;color:#3A1016;text-decoration:none;${F};font-weight:800;font-size:18px;border:3px solid #3A1016;border-bottom-width:6px;border-radius:16px;padding:14px 26px">See your games →</a>
    </td></tr></table>
    <p style="text-align:center;font-size:15px;color:#3A1016;margin:0 0 4px">See you on court 🏸</p>
    <p style="text-align:center;font-size:13px;color:#5C4B48;margin:0">Dropshot Folks · <i>Play. Meet. Repeat.</i></p>
  </td></tr></table></div>`;
  const subj = own ? `🏸 Game night ${rel}: Court ${own.court} · ${when}` : `🏸 Game night ${rel} · ${when}`;
  return {to:r.email, subject:subj, text, html};
}
function cancelMail(ss, r, reason){
  const list=ss.map(s=>`• ${s.title?s.title+": ":""}${fmtLong(s.date)}, ${s.start}–${s.end}${venueOf(s).venue?` at ${venueOf(s).venue}`:""}`);
  const one=ss.length===1, paid=r.bookings.some(b=>["paid","confirmed"].includes(b.status));
  const text=`Hi ${r.name.split(" ")[0]},\n\nSorry, ${one?"this session has":"these sessions have"} been cancelled:\n\n${list.join("\n")}\n\n${reason?reason+"\n\n":""}${paid?"You've paid, so we'll refund you. ":""}Reply to this email if you have any questions.\n\nBook another session: ${BOOK_URL}\n\nDropshot Folks`;
  const html=mailBox(one?`Cancelled · ${fmtLong(ss[0].date)}`:"Sessions cancelled", `<p style="margin:0 0 12px">Hi ${esc(r.name.split(" ")[0])}, sorry, ${one?"this session has":"these sessions have"} been <b>cancelled</b>:</p>
    <p style="margin:0 0 12px">${list.map(esc).join("<br>")}</p>${reason?`<p style="margin:0 0 12px">${htmlText(reason)}</p>`:""}
    <p style="margin:0 0 12px">${paid?"You've paid, so we'll refund you. ":""}Reply to this email if you have any questions.</p>
    <p style="text-align:center;margin:18px 0 0"><a href="${esc(BOOK_URL)}" style="display:inline-block;background:#7A2331;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Book another session →</a></p>`);
  return {to:r.email, subject:`Cancelled: ${one?`${ss[0].title||"Dropshot Folks"} · ${fmtLong(ss[0].date)}`:`${ss.length} Dropshot Folks sessions`}`, text, html};
}
// send one email per person; returns how many went. Without the script, opens one email in the mail app with everyone in BCC
async function sendAll(mails, fallbackSubject, fallbackText){
  if(!mails.length) return 0;
  if(!S.mail?.url){ location.href=`mailto:?bcc=${encodeURIComponent(mails.map(m=>m.to).join(","))}&subject=${encodeURIComponent(fallbackSubject)}&body=${encodeURIComponent(fallbackText)}`; return -1 }
  let n=0; for(const m of mails){ toast(`Emailing ${n+1} of ${mails.length}…`); const r=await mailPost(m); if(r.ok) n++; else { toast(`Email to ${m.to} didn't send: ${r.error||"unknown error"}`); await new Promise(x=>setTimeout(x,1500)) } }
  return n;
}
async function emailReminder(s){
  const people=bookedPeople(s); if(!people.length){ toast("No one with an email is booked on this session yet"); return }
  if(!confirm(`Email the reminder and session rules to ${people.length} player${people.length>1?"s":""}?`)) return;
  const mails=people.map(r=>reminderMail(s,r)), n=await sendAll(mails, mails[0].subject.replace(/: Court \d+ ·/," ·"), reminderText(s));
  if(n>0){ const {id,...body}=s; await save("sessions",id,{...body, remindedAt:nowIso()}); toast(`Reminder and rules emailed to ${n} of ${mails.length} ✓`) }
  const miss=noEmail(s); if(miss.length) setTimeout(()=>toast(`No email for: ${miss.map(b=>b.name).join(", ")}. Message them yourself.`),2500);
}
// delete one or more sessions; anyone booked gets a cancellation email first, and their bookings are marked cancelled
async function endSessions(ids, mode){
  const del=mode==='delete', verb=del?'Delete':'Cancel';
  const ss=ids.map(id=>S.sessions.find(x=>x.id===id)).filter(Boolean); if(!ss.length) return;
  const booked=ss.flatMap(s=>S.bookings.filter(b=>b.sessionId===s.id && b.status!=="cancelled"));
  if(!confirm(`${verb} ${ss.length===1?`the ${fmtLong(ss[0].date)} session`:`${ss.length} sessions`}?${booked.length?` ${booked.length} booking${booked.length>1?"s":""} will be cancelled.`:""}`)) return;
  if(booked.length && confirm(`Email everyone booked to say ${ss.length===1?"it's":"they're"} cancelled?`)){
    const reason=(prompt("Anything to add to the email? (optional, e.g. the reason)","")||"").trim();
    const by={}; ss.forEach(s=>bookedPeople(s).forEach(r=>{ const k=r.email.toLowerCase(); (by[k] ||= {...r, bookings:[], ss:[]}); by[k].bookings.push(...r.bookings); if(!by[k].ss.includes(s)) by[k].ss.push(s) }));
    const mails=Object.values(by).map(r=>cancelMail(r.ss, r, reason));
    const n=await sendAll(mails, mails[0]?.subject||"Session cancelled", mails.length?`Hi,\n\nSorry, ${ss.length===1?"this session has":"these sessions have"} been cancelled:\n\n${ss.map(s=>`• ${fmtLong(s.date)}, ${s.start}–${s.end}`).join("\n")}\n\n${reason?reason+"\n\n":""}If you've paid, we'll refund you.\n\nDropshot Folks`:"");
    if(n>0) toast(`Cancellation emailed to ${n} of ${mails.length} ✓`);
    const miss=ss.flatMap(noEmail); if(miss.length) setTimeout(()=>toast(`No email for: ${miss.map(b=>b.name).join(", ")}. Message them yourself.`),2500);
  }
  for(const b of booked) await setBooking(b.id,{status:"cancelled"},"Session cancelled by the organiser.",null);
  let n=0; for(const s of ss){ try{ if(del) await Store.del("sessions",s.id); else { const {id,...body}=s; await Store.set("sessions",id,{...body, cancelled:true, open:false}) } n++ }catch{} }
  S.sel=new Set([...(S.sel||[])].filter(id=>!ids.includes(id))); if(!S.sel.size) S.selOn=false;
  toast(n===ss.length?`${n} session${n>1?"s":""} ${del?"deleted":"cancelled"}`:`${del?"Deleted":"Cancelled"} ${n} of ${ss.length}`); render();
}
const deleteSessions = ids => endSessions(ids,"delete"), cancelSessions = ids => endSessions(ids,"cancel");

/* ---------- waiting list: when a place frees up, everyone waiting for that court is emailed, and the first to tap Take the place gets it ---------- */
const freeOn = (s,c) => s && s.open!==false && !s.cancelled ? cap(s,c) - activeIn(s.id,c).length : 0;
const waitersOn = (s,c) => S.bookings.filter(b=>b.sessionId===s.id && b.court===c && b.status==="waitlist");
// the player's phone tells the Google script: it remembers who's waiting, checks a place is really free, and emails them
const wlPing = (kind, sid) => S.mail?.url && Store.mode==="db" ? mailPost({wl:kind, sid}).catch(()=>{}) : null;
async function takePlace(b){
  const s=S.sessions.find(x=>x.id===b.sessionId); if(!s || freeOn(s,b.court)<=0){ toast("Sorry, that place has just been taken. You're still on the waiting list."); return }
  const {id,...body}=b, log=[...(b.log||[]), {at:nowIso(), text:"A place opened up and was taken from the waiting list. Please pay to confirm."}].slice(-30);
  try{ await Store.set("bookings",id,{...body, status:"cancelled", log}); await Store.set("bookings",id,{...body, status:"awaiting", log}) }
  catch{ toast("Couldn't take the place. Try again."); return }
  burst(); toast("It's yours! Pay to confirm your place."); render();
}
function offerMail(s, r){
  const v=venueOf(s), when=`${fmtLong(s.date)}, ${s.start}–${s.end}`;
  const text=`Hi ${r.name.split(" ")[0]},\n\nGood news: a place has opened up on ${s.title||"the Dropshot Folks session"}, ${when}${v.venue?` at ${v.venue}`:""}.\n\nYou're on the waiting list. The first person to take it gets it: open My bookings and tap "Take the place".\n${BOOK_URL}\n\nDropshot Folks`;
  const html=mailBox(`A place is free · ${fmtLong(s.date)}`, `<p style="margin:0 0 12px">Hi ${esc(r.name.split(" ")[0])}, good news: a place has opened up on <b>${esc(s.title||"the session")}</b>, ${esc(when)}${v.venue?` at ${esc(v.venue)}`:""}.</p>
    <p style="margin:0 0 12px">You're on the waiting list. <b>The first person to take it gets it.</b></p>
    <p style="text-align:center;margin:18px 0 0"><a href="${esc(BOOK_URL)}" style="display:inline-block;background:#7A2331;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Take the place →</a></p>`);
  return {to:r.email, subject:`A place is free: ${s.title||"Dropshot Folks"} · ${fmtLong(s.date)}`, text, html};
}
// organiser: tell everyone waiting on courts that have space
async function emailWaiters(s){
  const courts=courtsOf(s).filter(c=>freeOn(s,c)>0 && waitersOn(s,c).length);
  const people=bookedPeople(s,["waitlist"]).filter(r=>r.bookings.some(b=>courts.includes(b.court)));
  if(!people.length){ toast("No one on the waiting list has an email, or there's no free place"); return }
  if(!confirm(`Email ${people.length} waiting player${people.length>1?"s":""} that a place is free?`)) return;
  const mails=people.map(r=>offerMail(s,r)), n=await sendAll(mails, mails[0].subject, mails[0].text.replace(/^Hi [^,]+,/,"Hi,"));
  if(n>0) toast(`Waiting list emailed (${n}) ✓`);
}

/* ---------- actions ---------- */
function addLog(b,text){ return {...b, log:[...(b.log||[]), {at:nowIso(), text}]} }
// what pressing Book would do: places (to pay for now) and waiting lists (nothing to pay)
function bookPlan(){
  const p=meP(); if(!p) return null;
  const ids=[...S.picks]; if(!ids.length){ toast("Tick at least one session"); return null }
  const rows=[]; let total=0, unknownFee=false;
  for(const sid of ids){ const s=S.sessions.find(x=>x.id===sid); if(!s) continue;
    const taken={}, used=c=>(taken[c] ??= activeIn(s.id,c).length);
    const pickCourt=lvl=>{ const cs=courtsOf(s).filter(c=>courtLevels(s,c).includes(lvl)); return cs.find(c=>used(c)<cap(s,c)) ?? cs[0] ?? null };
    const fee=feeNum(s), who=[];
    const add=(label,lvl,already)=>{ if(already) return; const c=pickCourt(lvl); if(!c) return; const full=used(c)>=cap(s,c); if(!full) taken[c]++;
      who.push({label, court:c, full}); if(!full){ if(Number.isFinite(fee)&&fee>0) total+=fee; else unknownFee=true } };
    add("You", p.level, S.bookings.some(b=>b.id===`${s.id}_${p.id}` && b.status!=="cancelled"));
    S.guests.forEach(g=>add(g.name, g.level, false));
    if(who.length) rows.push({s, who, fee});
  }
  const first=rows[0]?.s;
  return {ids, guests:S.guests.map(g=>({...g})), rows, total:Math.round(total*100)/100, unknownFee, ref:first?payRef(p.name,first):"", coach:rows.some(r=>kindOf(r.s)==="coach")};
}
// "complete your profile" until the player has added a photo (every player page)
function profileBanner(){
  const p=meP(); if(!p || !S.loaded || S.photos[p.id] || S.needPhoto) return "";
  return `<div class="banner warn profile-nag"><div class="row" style="gap:12px;align-items:center;flex-wrap:nowrap">${avatar(p.id,p.name,"lg")}<div class="grow"><b>📸 Complete your profile</b><br><span style="font-size:.9rem">Add a photo so players know who's who on court. Others see it with your first name and last initial (${esc(shortName(p.name))}). You'll need it to book.</span></div></div>
    <label class="btn small primary" for="photoNag">📷 Add photo</label><input id="photoNag" type="file" accept="image/*" hidden></div>`;
}
// one session picked: it opens as a card with who's playing and a Book button (the bottom bar is for 2 or more)
function sessSheet(sid, p){
  const s=S.sessions.find(x=>x.id===sid); if(!s) return "";
  const lv=lvByCode(p.level), ct=courtFor(s,lv?.code), left=ct ? Math.max(0,cap(s,ct)-activeIn(s.id,ct).length) : 0, fee=feeOf(s), people=1+S.guests.length;
  const total=Number.isFinite(feeNum(s))&&feeNum(s)>0 ? "£"+(feeNum(s)*people).toFixed(2).replace(/\.00$/,"") : "";
  return `<div class="sheet-bg" data-sheetclose="${esc(sid)}" aria-hidden="true"></div>
  <section class="sess-sheet" role="dialog" aria-modal="true" aria-label="${esc(s.title||"Session")}">
    <button type="button" class="sheet-x" data-sheetclose="${esc(sid)}" aria-label="Close">✕</button>
    <div class="tix-cover sheet-cover">${picImg(s)}<span class="tix-cover-kind">${kindOf(s)==="games"?"🏸 Games":"🎯 Coaching"}</span>${fee?`<span class="tix-cover-fee">${esc(fee)}</span>`:""}</div>
    <div class="sheet-body">
      <span class="lbl">${esc(fmtLong(s.date))}</span>
      <h2>${esc(s.title||"Session")}</h2>
      <p class="muted" style="margin:0">🕒 ${esc(s.start)}–${esc(s.end)}${venueOf(s).venue?` · 📍 ${esc(venueOf(s).venue)}`:""}</p>
      ${ct?`<p style="margin:0"><b>Your court: Court ${ct} · ${esc(courtName(s,ct))}</b> · ${left>0?`<span class="${left<=2?"hot":""}">${left} spot${left===1?"":"s"} left</span>`:`<span class="chip st-waitlist">full · waiting list</span>`}</p>`:""}
      ${faces(s)}
      ${whoPlaying(s,{open:true, court:ct, any:true})}
      <div class="row sheet-actions"><button type="button" class="btn primary big" data-booksingle="1">${left>0||!ct?`Book a spot${total?` · ${total}`:""}`:"Join the waiting list"}${S.guests.length?` (you + ${S.guests.length})`:""}</button>
        <button type="button" class="btn ghost" data-sheetmore="1">＋ Pick more sessions</button></div>
    </div>
  </section>`;
}
// before booking: everyone adds a photo, so players recognise each other on court and in the lists
function photoStepPanel(p){
  return `<section class="panel paystep"><div><span class="lbl">Step 1 of 2</span><h2>📸 Add your photo to book</h2>
    <p class="muted">Your photo shows next to your name on the court lists, so everyone knows who's who. Others only see your first name and last initial (e.g. ${esc(shortName(p.name))}).</p></div>
    <div class="row" style="gap:14px;align-items:center">${avatar(p.id,p.name,"lg")}<label class="btn primary" for="photoBook">📷 Choose a photo</label><input id="photoBook" type="file" accept="image/*" hidden><button class="btn ghost" data-photoback="1">← Back</button></div>
    <p class="muted" style="font-size:.85rem;margin:0">A clear photo of your face works best. You can change it any time in My bookings.</p></section>`;
}
// coaching sessions: injuries/conditions, notes for the coach, and the injury terms (must be ticked)
const INJURY_TERMS = "I understand that I take part at my own risk and that Dropshot Folks does not accept responsibility for any injury, unless it is caused by Dropshot Folks' negligence.";
function coachForm(s){
  const sid=esc(s.id);
  return `<div class="coach-form"><b>🩹 For your coach</b>
    <label class="f">Any injuries or medical conditions we should know about? <span class="muted">(optional)</span><textarea id="cn-health-${sid}" maxlength="500" rows="2" placeholder="e.g. sore left knee, asthma (inhaler in my bag)"></textarea></label>
    <label class="f">Notes for the coach <span class="muted">(optional)</span><textarea id="cn-notes-${sid}" maxlength="500" rows="2" placeholder="e.g. what you'd like to work on. Bringing friends? Add anything about them here too."></textarea></label>
    <label class="row cn-ok"><input type="checkbox" id="cn-ok-${sid}" style="width:auto;flex:none"> <span>${esc(INJURY_TERMS)} <b>(required)</b></span></label>
    <p class="muted" style="font-size:.8rem;margin:0">Only the organiser and your coach can see this.</p></div>`;
}
// step 2 of booking: pay, then confirm, and only then are the places booked
function payStepPanel(g){
  const c=S.cfg, amt="£"+g.total.toFixed(2).replace(/\.00$/,""), places=g.rows.reduce((n,r)=>n+r.who.filter(w=>!w.full).length,0);
  const all=[c.accountName&&`Name: ${c.accountName}`, c.sortCode&&`Sort code: ${c.sortCode}`, c.accountNumber&&`Account number: ${c.accountNumber}`, `Amount: ${amt}`, `Reference: ${g.ref}`].filter(Boolean).join("\n");
  return `<section class="panel paystep">
    <div><span class="lbl">Step 2 of 2</span><h2>💳 Pay to book your place${places>1?"s":""}</h2>
      <p class="muted">Your place${places>1?"s are":" is"} booked once you've paid and tapped <b>I've paid</b> below.</p></div>
    <div style="display:grid;gap:8px">${g.rows.map(r=>{ const myC=r.who[0]?.court, cs=[...new Set(r.who.map(w=>w.court))];
      return `<div class="bk" style="gap:6px"><b>${esc(fmtLong(r.s.date))} · ${esc(r.s.start)}–${esc(r.s.end)}</b>
      ${r.who.map(w=>`<span>${esc(w.label)}: Court ${w.court}${w.full?` <span class="chip st-waitlist">full · waiting list, nothing to pay</span>`:` · ${Number.isFinite(r.fee)&&r.fee>0?"£"+String(r.fee).replace(/\.00$/,""):esc(feeOf(r.s)||"")}`}</span>`).join("")}
      ${cs.map(c=>{ const taken=activeIn(r.s.id,c).length, left=Math.max(0,cap(r.s,c)-taken);
        return `<span class="muted" style="font-size:.9rem">🎟️ Court ${c} · ${esc(courtName(r.s,c))}: <b>${taken} of ${cap(r.s,c)} spots taken · ${left} left</b></span>` }).join("")}
      ${whoPlaying(r.s,{open:true, court:myC, any:true})}
      ${kindOf(r.s)==="coach"?coachForm(r.s):""}</div>` }).join("")}</div>
    ${g.total>0?`<p style="font-size:1.15rem;margin:0"><b>Total to pay: ${amt}</b></p>`:""}
    <p class="muted" style="margin:0">Pay by bank transfer from your banking app, using this reference so we can match it.</p>
    <dl class="paybox">
      ${c.accountName?`<dt>Name</dt><dd>${esc(c.accountName)}</dd><span></span>`:""}
      ${c.bankName?`<dt>Bank</dt><dd>${esc(c.bankName)}</dd><span></span>`:""}
      ${c.sortCode?`<dt>Sort code</dt><dd class="sel">${esc(c.sortCode)}</dd><button class="btn small ghost" data-copy="${esc(c.sortCode)}">Copy</button>`:""}
      ${c.accountNumber?`<dt>Account</dt><dd class="sel">${esc(c.accountNumber)}</dd><button class="btn small ghost" data-copy="${esc(c.accountNumber)}">Copy</button>`:""}
      <dt>Amount</dt><dd class="sel">${amt}</dd><button class="btn small ghost" data-copy="${amt}">Copy</button>
      <dt>Reference</dt><dd class="sel">${esc(g.ref)}</dd><button class="btn small ghost" data-copy="${esc(g.ref)}">Copy</button>
    </dl>
    ${c.accountNumber?`<div class="row"><button class="btn small" data-copy="${esc(all)}">Copy all payment details</button></div>`:""}
    ${c.payLink?`<div class="row"><a class="btn" href="${esc(c.payLink)}" target="_blank" rel="noopener">Pay online</a></div>`:""}
    ${!c.accountNumber && !c.payLink?`<p class="muted">The organiser hasn't added payment details yet. Check Venue &amp; contact or message them.</p>`:""}
    <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn primary" data-paydone="1">✅ ${g.total>0?`I've paid ${amt} · book`:"Book"} my place${places>1?"s":""}</button><button class="btn ghost" data-payback="1">← Back</button></div>
    <p class="muted" style="font-size:.85rem;margin:0">Only tap this once the transfer has gone. The organiser checks every payment.</p>
  </section>`;
}
async function bookSelected(opt={}){
  const p=meP(); if(!p) return;
  const ids=opt.ids||[...S.picks], guests=opt.guests||S.guests;
  if(!ids.length){ toast("Tick at least one session"); return }
  if(ids.length>8){ toast("You can book up to 8 sessions at a time"); return }
  const recent=ls.get("dsf:booktimes",[]).filter(x=>Date.now()-x<3600e3); if(recent.length>=6){ toast("That's a lot of booking from one device. Please try again later or message the organiser."); return }
  ls.set("dsf:booktimes",[...recent, Date.now()]);
  const lv=lvByCode(p.level), lines=[]; let ok=true;
  for(const sid of ids){
    const s=S.sessions.find(x=>x.id===sid); if(!s) continue;
    const taken={}; const used=c=>(taken[c] ??= activeIn(s.id,c).length);
    const place=async(id, body, court, label)=>{
      const full = used(court) >= cap(s,court);
      let b={...body, sessionId:s.id, court, status: full?"waitlist":"awaiting", ref:payRef(p.name,s), createdAt:nowIso(), log:[]};
      b=addLog(b, full?`Court ${court} is full. On the waiting list.`:`Place held on Court ${court}. Please pay to confirm.`);
      if(!await save("bookings",id,b)) { ok=false; lines.push(`${fmtDate(s.date)}: couldn't book ${esc(label)}`); return }
      if(!full && opt.paid) await save("bookings",id,addLog({...b,status:"paid"},"Paid when booking. The organiser will check the payment."));
      if(!full) taken[court]++; else wlPing("join", s.id);
      lines.push(`${fmtDate(s.date)} · ${esc(label)}: Court ${court} — ${full?"full, added to the waiting list (nothing to pay unless a place opens)":opt.paid?"booked ✓ payment sent":"place held, pay to confirm"}`);
      if(full) ok=false;
    };
    const myId=`${s.id}_${p.id}`;
    const pickCourt=lvl=>{ const cs=courtsOf(s).filter(c=>courtLevels(s,c).includes(lvl)); return cs.find(c=>used(c)<cap(s,c)) ?? cs[0] ?? null };
    const myCourt=pickCourt(p.level);
    if(!myCourt){ ok=false; lines.push(BEGINNER.includes(p.level) && beginnersBarred(s) ? `${fmtDate(s.date)}: Thursday sessions aren't for beginners (E- and E). Coaching is a great way to start.` : `${fmtDate(s.date)}: this session isn't running a court for ${esc(p.level)} players`); continue }
    if(!S.bookings.find(b=>b.id===myId && b.status!=="cancelled")){ await place(myId, {playerId:p.id, name:p.name, level:p.level}, myCourt, "You");
      const cf=opt.coach?.[s.id];
      if(cf && kindOf(s)==="coach" && S.bookings.find(b=>b.id===myId)){ try{ await Store.set("coachnotes", myId, {sessionId:s.id, uid:p.id, name:p.name, health:cf.health, notes:cf.notes, waiver:true, at:nowIso()}) }catch(e){ console.error(e); lines.push(`${fmtDate(s.date)}: your notes for the coach didn't save. Please tell the organiser.`) } } }
    const freeSlots=Array.from({length:MAX_GUESTS},(_,i)=>i+1).filter(i=>!S.bookings.some(b=>b.id===`${s.id}_${p.id}_g${i}` && b.status!=="cancelled"));
    for(const g of guests){
      const k=freeSlots.shift(); if(!k){ ok=false; lines.push(`${fmtDate(s.date)} · ${esc(g.name)}: at most ${MAX_GUESTS} friends per session`); continue }
      const gid=`${s.id}_${p.id}_g${k}`, gCourt=pickCourt(g.level);
      if(!gCourt){ ok=false; lines.push(`${fmtDate(s.date)} · ${esc(g.name)}: no court for ${esc(g.level)} players this session`); continue }
      await place(gid, {playerId:`guest-${p.id}-${k}`, hostId:p.id, name:`${g.name} (guest of ${p.name.split(" ")[0]})`, level:g.level, ...(g.ans?{quiz:packQuiz(g.ans)}:{})}, gCourt, g.name);
    }
  }
  if(opt.ids && !opt.fromBook){ toast(lines.join(" · ").replace(/<[^>]+>/g,"")||"Done"); if(ok){ burst(); sfx("match") } render(); return }
  S.guests=[]; S.gq={}; S.picks.clear(); S.multi=false; savePicks();
  S.result={ok, title: ok?(opt.paid?"You're booked in 🎉 The organiser will confirm once your payment arrives.":"You're booked in. Pay to confirm your places."):"Booking done, with some notes:", lines};
  if(ok){ burst(); sfx("match") }
  render(); window.scrollTo({top:0,behavior:"smooth"});
}
async function setBooking(id,patch,text,msg="Updated"){
  const b=S.bookings.find(x=>x.id===id); if(!b) return;
  const {id:_,...body}=b; const next={...body,...patch}; return save("bookings",id,text?addLog(next,text):next,msg);
}
async function savePlayer(p){ const {id,...body}=p; return save("players",id,body) }
// organiser's "Add a player": find a registered player from what was typed or picked
const apLabel = p => `${p.name}${p.email?` · ${p.email}`:""}`;
function apFind(typed){
  const t=String(typed).trim().toLowerCase(); if(!t) return null;
  const byLabel=S.players.find(p=>apLabel(p).toLowerCase()===t); if(byLabel) return byLabel;
  const byEmail=S.players.find(p=>String(p.email||"").toLowerCase()===t); if(byEmail) return byEmail;
  const byName=S.players.filter(p=>String(p.name||"").trim().toLowerCase()===t);
  return byName.length===1 ? byName[0] : null;
}
document.addEventListener("input", e=>{
  const pa=e.target.dataset?.picadj; if(pa){ const s=S.sessions.find(x=>x.id===pa); if(!s) return; const base=S.picDraft?.[pa]||s.pic||{src:"lib:"+(cardPic(s).match(/cards\/([\w-]+)\.jpg/)||[])[1], x:50,y:50,z:1};
    const d={...base, [e.target.dataset.k]:Number(e.target.value)}; S.picDraft={...(S.picDraft||{}), [pa]:d};
    const im=document.getElementById("picprev-"+pa), p=picOf(s,d); if(im){ im.style.objectPosition=`${p.x}% ${p.y}%`; im.style.transformOrigin=`${p.x}% ${p.y}%`; im.style.setProperty("--z",p.z) }
    const sv=document.querySelector(`[data-picsave="${pa}"]`); if(sv) sv.disabled=false; return }
  if(e.target.id==="rc-q"){ render(); clearTimeout(S.rcErrT);
    S.rcErrT=setTimeout(()=>{ const q=String($("#rc-q")?.value||"").trim().toLowerCase(); if(q.length>=2 && document.querySelector(".rc-err") && S.rcErrQ!==q){ S.rcErrQ=q; sfx("error",true); try{ navigator.vibrate?.(200) }catch{} } },700);
    return }
  const sid=e.target.dataset?.apsearch; if(!sid) return;
  const s=S.sessions.find(x=>x.id===sid), p=apFind(e.target.value), hint=$("#ap-hint-"+sid); if(!s||!hint) return;
  if(!p){ hint.textContent = e.target.value.trim() ? "Not a registered player. They'll be added as a walk-in on the court you choose." : "Start typing a name or email to find a registered player."; return }
  const ct=courtFor(s,p.level), lv=lvByCode(p.level);
  if(ct){ const sel=$("#ap-court-"+sid); if(sel) sel.value=String(ct) }
  const ex=S.bookings.find(b=>b.sessionId===sid && b.playerId===p.id && b.status!=="cancelled");
  hint.textContent = ex ? `${p.name} is already booked on Court ${ex.court}.` : `${p.name} · ${lv?lv.code+" "+lv.name:"no level set"}${ct?` · Court ${ct} selected for their level`:" · no court for their level in this session, pick one"}.`;
});
async function savePhoto(id,img){ return save("photos",id,{img, updatedAt:nowIso()}) }
async function downloadIcs(b){
  const s=S.sessions.find(x=>x.id===b.sessionId); if(!s) return;
  const d=x=>x.replace(/[-:]/g,""), st=`${d(s.date)}T${d(s.start)}00`, en=`${d(s.date)}T${d(s.end)}00`;
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Dropshot Folks//Booking//EN","BEGIN:VEVENT",`UID:${esc(b.id)}@dropshotfolks`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,"").slice(0,15)}Z`,
    `DTSTART;TZID=Europe/London:${st}`,`DTEND;TZID=Europe/London:${en}`,`SUMMARY:Dropshot Folks – Court ${esc(b.court)}`,`LOCATION:${[venueOf(s).venue,venueOf(s).address].filter(Boolean).join(", ").replace(/,/g,"\\,")}`,
    "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:Dropshot Folks tomorrow","END:VALARM","BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY","DESCRIPTION:Dropshot Folks in 2 hours","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  try{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"})); a.download=`dropshotfolks-${s.date}.ics`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000) }
  catch{ toast("Use Add to Google Calendar instead") }
}
function gcalUrl(b,s){
  const d=x=>x.replace(/[-:]/g,"");
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(`Dropshot Folks – Court ${esc(b.court)}`)+
    `&dates=${d(s.date)}T${d(s.start)}00/${d(s.date)}T${d(s.end)}00&ctz=Europe/London&location=`+encodeURIComponent([venueOf(s).venue,venueOf(s).address].filter(Boolean).join(", "));
}
// organiser: tick sessions to delete several at once
document.addEventListener("change", e=>{ const k=e.target.dataset?.spamkeep; if(k){ const [day,id]=k.split("|"); S.spamKeep ||= {}; const set=(S.spamKeep[day] ||= new Set()); e.target.checked?set.delete(id):set.add(id); render(); return }
  const id=e.target.dataset?.sesssel; if(!id) return; S.sel ||= new Set(); e.target.checked?S.sel.add(id):S.sel.delete(id); render() });
function arm(t,label,fn){ if(t.dataset.armed){ fn(); return } t.dataset.armed="1"; const old=t.textContent; t.textContent=label; setTimeout(()=>{ if(t.isConnected){ delete t.dataset.armed; t.textContent=old } },4000) }

document.addEventListener("click", async e=>{
  const t=e.target.closest("button,a"); if(!t) return;
  const ds=t.dataset;
  if(ds.view){ S.view=ds.view; S.tab=TABS[S.view][0][0]; ls.set("dsf:view",S.view); ls.set("dsf:tab",S.tab); render(); window.scrollTo({top:0}); return }
  if(t.closest("#tabs")){ S.tab=ds.tab; S.result=null; ls.set("dsf:tab",S.tab); render(); return }
  if(ds.tabGo){ S.tab=ds.tabGo; ls.set("dsf:tab",S.tab); render(); window.scrollTo({top:0}); return }
  if(ds.go){ e.preventDefault(); S.tab=ds.go; render(); window.scrollTo({top:0}); return }
  if(ds.golive){ e.preventDefault(); S.liveSess=ds.golive; S.tab="live"; render(); window.scrollTo({top:0}); return }
  if(ds.live){ S.liveSess=ds.live; render(); return }
  if(ds.cnsave && S.isAdmin){ const b=S.bookings.find(x=>x.id===ds.cnsave); if(!b) return; const k=b.id.replace(/\W/g,"");
    const old=S.coachNotes[b.id], d={sessionId:b.sessionId, uid:b.playerId, name:b.name, health:String($(`#cno-h-${k}`)?.value||"").trim().slice(0,500), notes:String($(`#cno-n-${k}`)?.value||"").trim().slice(0,500), waiver:!!$(`#cno-w-${k}`)?.checked, at:nowIso(), by: old && old.by!=="organiser" ? old.by||"player" : "organiser"};
    try{ await Store.set("coachnotes", b.id, d); S.coachNotes[b.id]={id:b.id,...d}; const box=$(`#cne-${k}`); if(box) box.open=false; toast(`Notes saved for ${shortName(b.name)} ✓`); render() }catch(e){ console.error(e); toast("Couldn't save the notes. Have the new database rules been published?") } return }
  if(ds.sheetclose){ S.picks.delete(ds.sheetclose); savePicks(); S.multi=false; render(); return }
  if(ds.sheetmore){ S.multi=true; render(); return }
  if(t.id==="bookSel" || ds.booksingle){ if(!S.photos[S.me] && (Store.mode==="db" || PRACTICE)){ S.needPhoto=true; render(); window.scrollTo({top:0,behavior:"smooth"}); return }   // a photo first, so people know who's who on court
    const plan=bookPlan(); if(!plan) return;
    if(plan.total>0 || plan.coach){ S.payStep=plan; render(); window.scrollTo({top:0,behavior:"smooth"}); return }   // pay first (and coaching details), then book
    t.disabled=true; await bookSelected(); t.disabled=false; return }
  if(ds.paydone){ const g=S.payStep, coach={};
    for(const r of g.rows.filter(r=>kindOf(r.s)==="coach")){ const sid=r.s.id, ok=$(`#cn-ok-${sid}`)?.checked;
      if(!ok){ toast("Please tick to agree to the injury terms before booking"); $(`#cn-ok-${sid}`)?.closest(".coach-form")?.scrollIntoView({behavior:"smooth",block:"center"}); return }
      coach[sid]={health:String($(`#cn-health-${sid}`)?.value||"").trim().slice(0,500), notes:String($(`#cn-notes-${sid}`)?.value||"").trim().slice(0,500)} }
    t.disabled=true; S.payStep=null; await bookSelected({paid:g.total>0, ids:g.ids, guests:g.guests, fromBook:true, coach}); t.disabled=false; return }
  if(ds.payback){ S.payStep=null; render(); return }
  if(ds.photoback){ S.needPhoto=false; render(); return }
  if(t.id==="addGuest"){
    if(S.guests.length>=MAX_GUESTS){ toast(`You can bring up to ${MAX_GUESTS} friends`); return }
    const g=readGuest("g"); if(!g) return;
    S.guests.push(g); $("#g-name").value=""; $("#g-level").value=""; render(); toast(`${g.name} added (${S.guests.length} of ${MAX_GUESTS}). Tick your sessions and press Book.`); return }
  if(ds.addguest){ const bid=ds.addguest, b=S.bookings.find(x=>x.id===bid); if(!b) return;
    const pre="mg-"+bid.replace(/\W/g,""), g=readGuest(pre); if(!g) return;
    $(`#${pre}-name`).value=""; $(`#${pre}-level`).value="";
    t.disabled=true; await bookSelected({ids:[b.sessionId], guests:[g]}); t.disabled=false; return }
  if(ds.rmguest!=null){ S.guests.splice(Number(ds.rmguest),1); render(); return }
  if(ds.copy!=null){ copyText(ds.copy); return }
  if(ds.paid){
    const b=S.bookings.find(x=>x.id===ds.paid);
    await setBooking(ds.paid,{status:"paid"},"You marked this as paid. Waiting for the organiser to check.","Thanks, the organiser will check");
    for(const g of S.bookings.filter(x=>x.hostId===b.playerId && x.sessionId===b.sessionId && x.status==="awaiting")) await setBooking(g.id,{status:"paid"},"Paid by host.",null);
    return }
  if(ds.cancel){ arm(t,"Tap again to cancel",async()=>{ const b=S.bookings.find(x=>x.id===ds.cancel), was=b?.status;
    await setBooking(ds.cancel,{status:"cancelled"},"Cancelled by player.","Booking cancelled");
    if(b && ACTIVE.includes(was)) wlPing("freed", b.sessionId) }); return }
  if(ds.ics){ downloadIcs(S.bookings.find(b=>b.id===ds.ics)); return }
  if(t.id==="signOut"){ if(Store.mode==="db"){ await firebase.auth().signOut(); location.reload() } else { S.me=null; ls.set("dsf:me",null); render() } return }
  if(ds.codeback){ S.code=null; render(); return }
  if(ds.coderesend){ const r=await DSFLogin.start(S.code.email, location.origin+location.pathname); toast(r.ok?"New code sent":r.error||"Couldn't send"); return }
  if(ds.vdone){ const u=firebase.auth().currentUser; if(!u) return; try{ await u.reload(); await u.getIdToken(true) }catch{}
    if(firebase.auth().currentUser?.emailVerified){ S.verified=true; toast("Email confirmed ✓"); render() } else toast("Not confirmed yet. Open the link in the email first."); return }
  if(ds.vsend){ try{ await firebase.auth().currentUser?.sendEmailVerification({url:location.origin+location.pathname}); toast(`Link sent to ${S.email}`) }catch(e){ toast(e?.code==="auth/too-many-requests"?"Please wait a few minutes before asking again.":"Couldn't send the link. Try again.") } return }
  if(t.id==="pwShow"){ const i=$("#pw-pass"); if(i){ i.type=i.type==="password"?"text":"password"; t.textContent=i.type==="password"?"Show":"Hide" } return }
  if(t.id==="pwIn"||t.id==="pwNew"||t.id==="pwReset"){
    const email=($("#pw-email")?.value||"").trim(), pass=$("#pw-pass")?.value||"", A=firebase.auth();
    if(!validEmail(email)){ toast("Enter your email address"); $("#pw-email")?.focus(); return }
    const why=c=>({"auth/email-already-in-use":"This email already has an account. Press Sign in, or Forgot password?","auth/invalid-credential":"Wrong email or password. New here? Press Create account.","auth/wrong-password":"Wrong password. Try again, or press Forgot password?","auth/user-not-found":"No account with that email yet. Press Create account.","auth/weak-password":"Choose a password with at least 6 characters","auth/too-many-requests":"Too many tries. Wait a minute, or press Forgot password?","auth/operation-not-allowed":"Password sign-in isn't switched on yet. Use Continue with Google for now.","auth/invalid-email":"Enter a valid email address"})[c]||"Couldn't sign in. Check your connection and try again.";
    try{
      if(t.id==="pwReset"){ await A.sendPasswordResetEmail(email); toast(`We've emailed ${email} a link to set a new password. Check spam if you can't see it.`); return }
      if(pass.length<6){ toast("Choose a password with at least 6 characters"); $("#pw-pass")?.focus(); return }
      if(t.id==="pwNew"){ const c=await A.createUserWithEmailAndPassword(email,pass); await c.user?.sendEmailVerification({url:location.origin+location.pathname}).catch(()=>c.user?.sendEmailVerification().catch(()=>{})); toast("Account created ✓ We've emailed you a link to confirm your email (one time only)") }
      else await A.signInWithEmailAndPassword(email,pass);
    }catch(err){ toast(t.id==="pwReset"&&err?.code==="auth/user-not-found"?"No account with that email. Press Create account.":why(err?.code)) }
    return }
  if(t.id==="googleIn"){ try{ await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()) }catch(err){ if(err?.code!=="auth/popup-closed-by-user") toast("Couldn't sign in with Google. Try the email link instead.") } return }
  if(t.id==="partnerAdd"){ const id=$("#partnerPick").value; if(!id){ toast("Choose a player first"); return }
    await setPartners([...partnerIds(S.me), id]); return }
  if(ds.partner){ await setPartners([...partnerIds(S.me), ds.partner]); return }
  if(ds.unpartner){ await setPartners(partnerIds(S.me).filter(x=>x!==ds.unpartner)); return }
  if(t.id==="reqBtn" || t.id==="quizReq"){
    const lv = t.id==="reqBtn" ? $("#reqLevel").value : ds.lv;
    if(await savePlayer({...meP(), levelRequest:lv})) toast("Request sent to the organiser"); return }
  // organiser
  if(ds.pastcsv && S.isAdmin){
    const now=new Date(), list=S.sessions.filter(x=>sessEnd(x)<now).sort((a,b)=>sessStart(a)-sessStart(b)), t2=iso=>iso?hhmm(new Date(iso)):"";
    const rows=[["Date","Day","Session","Start","End","Venue","Session status","Player","Email","Friend of","Level","Court","Booking status","Amount","Points reward off","Payment reference","Booked at","Checked in","Arrived","Left","Games played","Games won"]];
    for(const x of list){ const m=payOf(x), v=venueOf(x), games=[]; Object.entries(x.scores||{}).forEach(([c,gs])=>Object.keys(gs||{}).forEach(i=>{ const sc=scoreOf(x,Number(c),Number(i)); if(sc) games.push(sc) }));
      const bk=S.bookings.filter(b=>b.sessionId===x.id).sort((a,b)=>(a.court||0)-(b.court||0) || String(a.name).localeCompare(b.name));
      if(!bk.length) rows.push([x.date, new Date(x.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short"}), x.title||"Session", x.start, x.end, v.venue||"", x.cancelled?"Cancelled":"Ran"]);
      for(const b of bk){ const host=b.hostId?S.bookings.find(y=>y.sessionId===x.id&&y.playerId===b.hostId):null, em=S.players.find(pp=>pp.id===(b.hostId||b.playerId))?.email||"";
        const mine=games.filter(g=>[...g.a,...g.b].includes(b.playerId)), won=mine.filter(g=>(g.sa>g.sb?g.a:g.b).includes(b.playerId)).length;
        rows.push([x.date, new Date(x.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short"}), x.title||"Session", x.start, x.end, v.venue||"", x.cancelled?"Cancelled":"Ran",
          String(b.name||"").replace(/\s*\(guest of[^)]*\)/i,""), em, host?host.name:"", b.level||"", b.court||"", STATUS[b.status]?.label||b.status,
          ACTIVE.includes(b.status)?m.amt(b):"", pointsState().off[b.id]||"", b.ref||"", b.createdAt?new Date(b.createdAt).toLocaleString("en-GB"):"",
          b.checkedIn?"Yes":"", t2(b.inAt), t2(b.outAt), mine.length||"", mine.length?won:""]) } }
    const cell=v=>{ v=String(v??""); return /[",\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v };
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\n")],{type:"text/csv"}));
    a.download=`dropshot-folks-past-sessions-${new Date().toISOString().slice(0,10)}.csv`; document.body.appendChild(a); a.click(); a.remove(); toast(`Downloaded ${rows.length-1} rows from ${list.length} sessions`); return }
  if(ds.pastall){ S.pastAll=!S.pastAll; render(); return }
  if(ds.confirm){ setBooking(ds.confirm,{status:"confirmed"},"Payment received. Your place is confirmed — see you on court!","Confirmed"); return }
  if(ds.rtpreset){ const [sid,m]=ds.rtpreset.split("|"); const el=$(`#rt-mins-${sid}`); if(el){ el.value=m; el.closest(".act-panel")?.querySelectorAll("[data-rtpreset]").forEach(b=>b.classList.toggle("primary", b===t)) } return }
  if(ds.rtsave){ const sid=ds.rtsave, s=S.sessions.find(x=>x.id===sid); if(!s) return;
    const mins=Math.round(Number($(`#rt-mins-${sid}`).value)), st=$(`#rt-start-${sid}`).value, en=$(`#rt-end-${sid}`).value, mode=$(`#rt-mode-${sid}`).value==="clock"?"clock":"score";
    if(!(mins>=5 && mins<=60)){ toast("Pick between 5 and 60 minutes per game"); return }
    if(st && (st<s.start || st>=s.end)){ toast(`The first game has to start between ${s.start} and ${s.end}`); return }
    if(en && (en>s.end || en<=(st||s.start))){ toast(`The last game has to end after the first game starts, and by ${s.end}`); return }
    const mixOn=!!$(`#rt-mix-${sid}`)?.checked, mf=$(`#rt-mixfrom-${sid}`)?.value||MIX_DEFAULT.from, mt=$(`#rt-mixto-${sid}`)?.value||MIX_DEFAULT.to;
    if(mixOn && !(mf<mt && mf>=s.start && mt<=s.end)){ toast(`Mixing has to start before it stops, between ${s.start} and ${s.end}`); return }
    const rot={gameMins:mins, rotStart:st && st!==s.start ? st : "", rotEnd:en && en!==s.end ? en : "", rotMode:mode, mix:{on:mixOn, from:mf, to:mt}};
    const {id,...body}=s; if(!await save("sessions",id,{...body,...rot},"Rotation saved")) return;
    if($(`#rt-all-${sid}`)?.checked){ const same=upcoming().filter(x=>x.id!==sid && slotKey(x)===slotKey(s));
      for(const x of same){ const {id:xid,...xb}=x; await save("sessions",xid,{...xb, gameMins:mins, rotMode:mode, mix:{on:mixOn, from:mf, to:mt}, rotStart: st && st!==s.start && st>=x.start && st<x.end ? st : "", rotEnd: en && en!==s.end && en>x.start && en<=x.end ? en : ""}) }
      toast(`Rotation copied to ${same.length} more session${same.length===1?"":"s"}`) }
    return }
  if(ds.offer){ setBooking(ds.offer,{status:"awaiting"},"A place opened up. Please pay to confirm."); return }
  if(ds.absent){ const b=S.bookings.find(x=>x.id===ds.absent); setBooking(ds.absent,{absent:!b.absent},null, b.absent?"Back in the rotation":"Taken out of the rotation"); return }
  if(ds.acancel){ arm(t,"Confirm cancel",async()=>{ const b=S.bookings.find(x=>x.id===ds.acancel), was=b?.status;
    await setBooking(ds.acancel,{status:"cancelled"},"The organiser cancelled this booking.");
    if(b && ACTIVE.includes(was)) wlPing("freed", b.sessionId) }); return }
  if(ds.approve){ const p=S.players.find(x=>x.id===ds.approve), lv=p.levelRequest;
    if(await savePlayer({...p, level:lv, levelRequest:null, verified:true})){ const n=await moveToLevelCourt(p.id, lv); toast(n?`Level updated. ${n} upcoming booking${n>1?"s":""} moved to their new court.`:"Level updated") } return }
  if(ds.decline){ const p=S.players.find(x=>x.id===ds.decline); await savePlayer({...p, levelRequest:null}); toast("Request declined"); return }
  if(ds.msg){ const s=S.sessions.find(x=>x.id===ds.msg); copyText(reminderText(s), $("#msg-"+s.id)); return }
  if(ds.emails){ const s=S.sessions.find(x=>x.id===ds.emails);
    const list=[...new Set(S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).map(b=>S.players.find(p=>p.id===(b.hostId||b.playerId))?.email).filter(Boolean))];
    if(!list.length){ toast("No player emails for this session yet"); return }
    copyText(list.join(", "), $("#msg-"+s.id)); return }
  if(ds.toggle){ const s=S.sessions.find(x=>x.id===ds.toggle); const {id,...body}=s; save("sessions",id,{...body,open:s.open===false},"Updated"); return }
  if(ds.remics){ const sl=slots().find(x=>x.k===ds.remics); if(sl) remindIcs(sl); return }
  if(ds.pedit!=null){ S.pedit=ds.pedit||null; render(); return }
  if(ds.psave){ const p=S.players.find(x=>x.id===ds.psave); const name=$("#pe-name").value.trim(), email=$("#pe-email").value.trim(), phone=$("#pe-phone").value.trim();
    if(!name){ toast("Add a name"); return } if(email && !validEmail(email)){ toast("Enter a valid email address"); return }
    if(await savePlayer({...p, name, email, phone})){ S.pedit=null; toast("Player updated"); render() } return }
  if(ds.pdel){ arm(t,"Tap again to delete",()=>Store.del("players",ds.pdel).then(()=>{ S.pedit=null; toast("Player deleted. Their bookings stay until you cancel them.") }).catch(()=>toast("Couldn't delete"))); return }
  if(ds.restore){ setBooking(ds.restore,{status:"awaiting"},"Booking restored by the organiser.","Booking restored"); return }
  if(ds.bdel){ arm(t,"Tap again to delete",()=>Store.del("bookings",ds.bdel).then(()=>toast("Booking deleted")).catch(()=>toast("Couldn't delete"))); return }
  if(ds.addp){ const sid=ds.addp, s=S.sessions.find(x=>x.id===sid); const typed=$("#ap-name-"+sid).value.trim(), court=Number($("#ap-court-"+sid).value), status=$("#ap-status-"+sid).value;
    if(!typed){ toast("Pick a registered player or type a name"); return }
    const p=apFind(typed);
    if(p){
      // a registered player: book them under their own record so it shows in their My bookings
      const id=`${sid}_${p.id}`, ex=S.bookings.find(b=>b.id===id);
      if(ex && ex.status!=="cancelled"){ toast(`${p.name} is already booked on Court ${ex.court}`); return }
      const b={sessionId:sid, playerId:p.id, name:p.name, level:p.level, gender:p.gender||"", court, status, ref:payRef(p.name,s), createdAt:nowIso(), addedBy:"organiser", log:[]};
      if(await save("bookings",id, addLog(b,`Booked onto Court ${court} by the organiser.`), `${p.name} added to Court ${court}`)) $("#ap-name-"+sid).value="";
      return }
    const name=typed, ts=Date.now().toString(36), b={sessionId:sid, playerId:`walkin-${ts}`, name, gender:($("#ap-gender-"+sid)?.value||""), level:courtLevels(s,court)[0], court, status, ref:payRef(name,s), createdAt:nowIso(), addedBy:"organiser", log:[]};
    if(await save("bookings",`${sid}_w${ts}`, addLog(b,`Added to Court ${court} by the organiser.`), `${name} added to Court ${court} as a walk-in`)) $("#ap-name-"+sid).value="";
    return }
  if(ds.trainplay && S.isAdmin){ const d=new Date(); d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));
    const set=(id,x)=>{ const el=$("#"+id); if(el) el.value=x };
    set("s-date",`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`);
    Object.entries(TRAIN_PLAY).forEach(([k,x])=>set("s-"+k,x)); set("s-weeks","12"); const al=$("#s-alllv"); if(al) al.checked=true;
    toast("Filled in. Check the first date, then press Add sessions."); return }
  if(ds.savesess){ const sid=ds.savesess, s=S.sessions.find(x=>x.id===sid), v=k=>$(`#es-${k}-${sid}`).value.trim();
    if(!v("date")||!v("start")||!v("end")){ toast("Add a date, start and end time"); return }
    const capacity={}, courts={};
    for(const n of [1,2,3,4]){
      const x=Number($(`#es-cap${n}-${sid}`).value); capacity[n]=Number.isFinite(x)&&x>=0?x:0;
      const levels=LEVELS.filter(l=>$(`#es-lv${n}${l.key}-${sid}`).checked).map(l=>l.code);
      if(capacity[n]>0 && !levels.length){ toast(`Pick at least one level for Court ${n}, or set its places to 0`); return }
      courts[n]={label:$(`#es-label${n}-${sid}`).value.trim() || lvByCourt(n).name, levels:levels.length?levels:[lvByCourt(n).code]};
    }
    const {id,...body}=s;
    if(!await save("sessions",id,{...body, date:v("date"), start:v("start"), end:v("end"), title:v("title"), venue:v("venue"), address:v("address"), note:v("note"), price:v("price"), rules:v("rules").slice(0,2000), capacity, courts},"Session updated")) return;
    if($(`#es-all-${sid}`)?.checked){
      const same=upcoming().filter(x=>x.id!==sid && slotKey(x)===slotKey(s));
      const rot={gameMins:Number(s.gameMins)||GAME_MINS, rotStart:s.rotStart||"", rotEnd:s.rotEnd||"", rotMode:s.rotMode||"score"};
      for(const x of same){ const {id:xid,...xb}=x; await save("sessions",xid,{...xb, capacity, courts, ...(x.start===s.start&&x.end===s.end?rot:{})}) }
      // and it becomes the club standard for this day and time: new sessions start with it (courts, places and rotation times)
      await save("config","main",{...S.cfg, std:{...(S.cfg.std||{}), [slotKey(s)]:{courts, capacity, ...rot}}});
      toast(`Saved as your standard ${slotLabel(s)} setup, and copied to ${same.length} more session${same.length===1?"":"s"}`);
    }
    return }
  if(ds.qnext||ds.qback||ds.qredo){ const k=ds.qnext||ds.qback||ds.qredo, ans=k==="rq"?S.reg.ans:k==="gq"?S.gq:S.quiz;
    let i=S.qpos[k]; if(i==null){ i=QUIZ.findIndex((_,j)=>ans[j]==null); if(i<0) i=QUIZ.length }
    S.qfb[k]=null;
    if(ds.qnext && QUIZ[i]?.multi){ ans[i] ??= 0; S.qfb[k]={i, self:true, v:qval(QUIZ[i],ans[i])}; sfx("power") }
    if(ds.qredo){ if(k==="rq") S.reg.ans={}; else if(k==="gq") S.gq={}; else S.quiz={}; S.qpos[k]=0 }
    else S.qpos[k] = ds.qnext ? Math.min(QUIZ.length,i+1) : Math.max(0,i-1);
    render(); sfx("hit"); quizCall(k, ds.qredo ? {} : ans); return }
  if(ds.qfx){ S.fx=!S.fx; ls.set("dsf:fx",S.fx); if(!S.fx) try{ speechSynthesis.cancel() }catch{}; render();
    if(S.fx){ const k=t.closest("#quiz")?"q":t.closest("#regForm")?"rq":"gq"; quizCall(k, k==="rq"?S.reg.ans:k==="gq"?S.gq:S.quiz) } return }
  if(ds.alertok){ $("#alert").hidden=true; return }
  if(ds.kopen){ const code=($("#k-code")?.value||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"");
    if(code.length<4){ toast("Enter the session code"); return }
    if(Store.mode==="db" && !S.uid){ ls.set("dsf:kcode",code);
      try{ await firebase.auth().signInAnonymously() }   // the page reloads signed in, then the code is checked
      catch(e){ ls.set("dsf:kcode",null); toast(e?.code==="auth/operation-not-allowed"?"Host view isn't switched on yet. Ask the organiser.":"Couldn't open host view. Check your connection.") }
      return }
    tryUnlock(code); return }
  if(ds.kexit){ const sid=S.kiosk; S.kiosk=null; S.unlock=null; ls.set("dsf:kiosk",null);
    if(Store.mode==="db" && S.uid){ try{ await Store.db.collection("unlocks").doc(S.uid).delete() }catch{}
      if(firebase.auth().currentUser?.isAnonymous){ await firebase.auth().signOut(); return } }
    render(); toast("Host view closed"); return }
  if(ds.newcode){ const sid=ds.newcode, code=newCode();
    if(Store.mode==="db"){ try{ await Store.db.collection("secrets").doc(sid).set({code}); toast(`Code ${code} ready`) }catch{ toast("Couldn't save the code") } }
    else { S.secrets[sid]=code; render() }
    return }
  if(ds.rcopen){ const rs=S.sessions.find(x=>x.id===ds.rcopen);
    if(!rs?.rcPinHash){
      if(S.isAdmin){ const v=prompt(`Set a 4-digit Reception PIN for this session.\nYou'll need it to leave the reception screen. Leave it empty for a random one.`); if(v==null) return;
        const pin=String(v).trim()||newRcPin(rs.id); if(!/^\d{4}$/.test(pin)){ toast("The Reception PIN must be exactly 4 numbers"); return }
        if(clubPin() && pin===String(clubPin())){ toast("Use a different PIN from your display PIN"); return }
        if(String(S.secrets?.[rs.id]||"")===pin){ toast("That's the same as the host code. Pick a different PIN"); return }
        if(!await setRcPin(rs.id,pin)) return; toast(`Reception PIN for this session: ${pin}`) }
      else if(!choosePin("The reception screen")) return; }
    S.reception=ds.rcopen; ls.set("dsf:reception",ds.rcopen); S.rcPick=null; S.rcDone=null; render(); window.scrollTo({top:0});
    document.documentElement.requestFullscreen?.().catch(()=>{}); return }
  if(ds.rcexit){ const pin=prompt("Enter the PIN to leave display mode"); if(pin==null) return;
    if(!await rcPinOk(pin,S.reception)){ toast(RC_HELP); return }
    S.reception=null; ls.set("dsf:reception",null); ls.set("dsf:rcpin",null); document.fullscreenElement && document.exitFullscreen?.().catch(()=>{}); render(); return }
  if(ds.rcpick){ S.rcPick=ds.rcpick; render(); window.scrollTo({top:0}); return }
  if(ds.rcok){ S.rcPick=null; S.rcDone=null; render(); window.scrollTo({top:0}); return }
  if(ds.cdopen){ if(!choosePin("The court display")) return;
    const scores=confirm("Let people enter game scores on this screen?\n\nOK = yes, scores can be entered here\nCancel = view only");
    S.cdisplay=ds.cdopen; ls.set("dsf:cdisplay",ds.cdopen); S.cdScores=scores; ls.set("dsf:cdscores",scores);
    S.cdTab=courtsOf(S.sessions.find(x=>x.id===ds.cdopen))[0]||1; ls.set("dsf:cdtab",S.cdTab); render(); window.scrollTo({top:0});
    document.documentElement.requestFullscreen?.().catch(()=>{}); return }
  if(ds.cdexit){ const pin=prompt("Enter the PIN to leave display mode"); if(pin==null) return;
    if(!await anyPinOk(pin,S.cdisplay)){ toast(PIN_HELP); return }
    S.cdisplay=null; ls.set("dsf:cdisplay",null); ls.set("dsf:rcpin",null); document.fullscreenElement && document.exitFullscreen?.().catch(()=>{}); render(); return }
  if(ds.cdtab){ const v=ds.cdtab==="all"?"all":Number(ds.cdtab), s=S.sessions.find(x=>x.id===S.cdisplay), tabs=s?[...courtsOf(s),"all"]:[]; const dir=tabs.indexOf(v)>=tabs.indexOf(S.cdTab)?1:-1;
    S.cdTab=v; ls.set("dsf:cdtab",v); render(); const st=$("#cdStage"); if(st){ st.classList.add(dir>0?"slide-l":"slide-r") } return }
  if(ds.cdauto){ S.cdAuto=!S.cdAuto; ls.set("dsf:cdauto",S.cdAuto); render(); toast(S.cdAuto?"Courts change every 12 seconds":"Auto-cycle off"); return }
  if(ds.pinsave && S.isAdmin){ const v=String($("#c-pin")?.value||"").trim(); if(!/^\d{4}$/.test(v)){ toast("The PIN must be 4 numbers"); return }
    try{ await setClubPin(v); S.secrets[CLUB_PIN_ID]=v; await syncLock(); $("#c-pin").value=""; toast("PIN saved ✓ It unlocks every screen"); render() }catch(e){ console.error(e); toast("Couldn't save the PIN") } return }
  if((ds.rpnew || ds.rpsave) && S.isAdmin){ const sid=ds.rpnew||ds.rpsave;
    const pin = ds.rpnew ? newRcPin(sid) : String($(`#rp-${sid}`)?.value||"").trim();
    if(!/^\d{4}$/.test(pin)){ toast("The Reception PIN must be exactly 4 numbers"); return }
    if(clubPin() && pin===String(clubPin())){ toast("Use a different PIN from your display PIN"); return }
    if(String(S.secrets?.[sid]||"")===pin){ toast("That's the same as the host code. Pick a different PIN"); return }
    try{ if(await setRcPin(sid,pin)){ toast(`Reception PIN ${pin} set ✓`); render() } }catch(e){ console.error(e); toast("Couldn't save the PIN") } return }
  if(ds.pinshow){ S.pinShown=!S.pinShown; render(); return }
  if(ds.pinclear && S.isAdmin){ arm(t,"Tap again to remove",async()=>{ try{ await setClubPin(null); delete S.secrets[CLUB_PIN_ID]; await syncLock(); toast("PIN removed"); render() }catch{ toast("Couldn't remove the PIN") } }); return }
  if(ds.rcall){ if(ds.rcall==="0"){ S.rcAll=null; render(); return }
    const pin=prompt("Receptionist: enter the PIN to show everyone's names"); if(pin==null) return; if(!await rcPinOk(pin,S.reception)){ toast(RC_HELP); return }
    S.rcAll=Date.now()+3*60e3; render(); toast("Names shown for 3 minutes"); clearTimeout(S.rcAllT); S.rcAllT=setTimeout(()=>{ S.rcAll=null; render() },3*60e3+500); return }
  if(ds.practiceallin && PRACTICE){ const now=Date.now(); let k=0; for(const b of S.bookings.filter(x=>x.sessionId==="practice"&&!x.checkedIn&&ACTIVE.includes(x.status))){ const {id,...v}=b; await Store.set("bookings",id,{...v,checkedIn:true,inAt:new Date(now-(60-k++)*20e3).toISOString()}) } toast("Everyone's checked in"); return }
  if(ds.practicemix && PRACTICE){ const ps=S.sessions.find(x=>x.id==="practice"); if(!ps) return; const pad=n=>String(n).padStart(2,"0"), hm=t=>`${pad(t.getHours())}:${pad(t.getMinutes())}`, now=new Date();
    const to=new Date(Math.min(now.getTime()+48*60e3, sessEnd(ps).getTime()-60e3)); const {id,...v}=ps; await Store.set("sessions",id,{...v, mix:{on:true, from:hm(now), to:hm(to)}}); toast(`Mixing from now until ${hm(to)}`); return }
  if(ds.practicereset && PRACTICE){ arm(t,"Tap again to start again",()=>{ seedPractice(true); location.reload() }); return }
  if(ds.cdadmin){ const pin=prompt("Organiser or host: enter the PIN or host code"); if(pin==null) return; if(!await anyPinOk(pin,S.cdisplay)){ toast(PIN_HELP); return }
    S.cdAdminUntil=Date.now()+CD_ADMIN_MS; render(); clearTimeout(S.cdAdminT); S.cdAdminT=setTimeout(()=>{ S.cdAdminUntil=0; render() }, CD_ADMIN_MS+500); return }
  if(ds.cdlock){ S.cdAdminUntil=0; clearTimeout(S.cdAdminT); render(); return }
  if(ds.cdedit || ds.cddel){ const [sid,cs,gs]=(ds.cdedit||ds.cddel).split("|"), c=Number(cs), gi=Number(gs), s=S.sessions.find(x=>x.id===sid); if(!s) return;
    const x=scoreOf(s,c,gi); if(!x) return;
    if(!cdUnlocked()){ const pin=prompt(`Organiser or host: enter the PIN or host code to ${ds.cdedit?"edit":"delete"} Game ${gi+1}'s score`); if(pin==null) return;
      if(!await anyPinOk(pin,sid)){ toast(PIN_HELP); return } }
    const {id,...body}=s, scores={...(s.scores||{})}, cs2={...(scores[c]||{})};
    if(ds.cddel){ if(!confirm(`Delete Game ${gi+1}'s score (${x.sa}–${x.sb})?`)) return; delete cs2[gi]; scores[c]=cs2; save("sessions",id,{...body,scores},`Game ${gi+1} score deleted`); return }
    const v=prompt(`New score for Game ${gi+1} (e.g. 21-15)`, `${x.sa}-${x.sb}`); if(v==null) return;
    const m=String(v).match(/(\d{1,2})\D+(\d{1,2})/); const sa=m?Number(m[1]):NaN, sb=m?Number(m[2]):NaN;
    if(!m || sa>30 || sb>30 || sa===sb){ toast("Type two different scores from 0 to 30, like 21-15"); return }
    cs2[gi]={...x, sa, sb, at:x.at||nowIso()}; scores[c]=cs2; save("sessions",id,{...body,scores},`Game ${gi+1} score changed to ${sa}–${sb}`); return }
  if(ds.rcundo){ const b=S.bookings.find(x=>x.id===ds.rcundo); if(!b) return; const want=ls.get("dsf:rcpin",null);
    { const pin=prompt(`Organiser only: enter the PIN to undo ${b.name}'s check-in`); if(pin==null) return; if(!await rcPinOk(pin,b.sessionId)){ toast(RC_HELP); return } }
    if(!await setBooking(b.id,{checkedIn:false, absent:false, inAt:"", outAt:""},"Check-in undone by the organiser.",null)) return;
    S.rcPick=null; S.rcDone=null; render(); toast(`${b.name}'s check-in undone`); return }
  if(ds.rcgo){ const [id,v]=ds.rcgo.split("|"), b=S.bookings.find(x=>x.id===id); if(!b) return; const now=nowIso(), at=hhmm(new Date());
    const patch = v==="in" ? {checkedIn:true, absent:false, inAt:now, outAt:""} : {absent:true, outAt:now};
    t.disabled=true;
    if(!await setBooking(id, patch, v==="in"?`Checked in at ${at} (reception).`:`Checked out at ${at} (reception).`, null)){ t.disabled=false; return }
    S.rcPick=null; S.rcAll=null; S.rcDone={id, out:v!=="in", until:Date.now()+9000}; const q=document.getElementById("rc-q"); if(q) q.value="";
    render(); if(v==="in") sfx("match",true);
    clearTimeout(S.rcTimer); S.rcTimer=setTimeout(()=>{ if(S.rcDone?.id===id){ S.rcDone=null; render() } },9000); return }
  if(ds.checkin){ const b=S.bookings.find(x=>x.id===ds.checkin); if(!b) return; const s=S.sessions.find(x=>x.id===b.sessionId);
    if(!canRun(s)){ toast("Open host view to check people in"); return }
    // arrival and leaving times are recorded automatically
    const v=ds.v, now=nowIso(), at=hhmm(new Date());
    const go=()=>{ const patch = v==="in" ? {checkedIn:true, absent:false, inAt:now, outAt:""}
      : v==="leave" ? {absent:true, outAt:now}
      : v==="back" ? {absent:false, outAt:""}
      : v==="out" ? {checkedIn:false, absent:true, inAt:"", outAt:""}
      : {checkedIn:false, absent:false, inAt:"", outAt:""};
      setBooking(b.id, patch, v==="in"?`Checked in at ${at}.`:v==="leave"?`Left at ${at}.`:v==="back"?`Back at ${at}.`:v==="out"?"Marked not here.":"Check-in cleared.",
        v==="in"?`${b.name} in at ${at}`:v==="leave"?`${b.name} left at ${at}`:v==="back"?`${b.name} is back`:v==="out"?`${b.name} marked not here`:"Check-in cleared") };
    if(v==="reset" && b.checkedIn) arm(t,"Tap again to reset", go); else go();
    return }
  if(ds.cireset && S.isAdmin){ const sid=ds.cireset; arm(t,"Tap again to reset everyone",async()=>{
      const bs=S.bookings.filter(b=>b.sessionId===sid && (b.checkedIn||b.inAt||b.outAt||b.absent));
      for(const b of bs) await setBooking(b.id,{checkedIn:false, absent:false, inAt:"", outAt:""},"Check-in reset by the organiser.",null);
      toast(`Check-ins reset (${bs.length})`) }); return }
  if(ds.cicsv){ const s=S.sessions.find(x=>x.id===ds.cicsv); if(!s) return;
    const t2=iso=>iso?hhmm(new Date(iso)):"", mins=b=>b.inAt&&b.outAt?Math.round((new Date(b.outAt)-new Date(b.inAt))/60000):"";
    const rows=[["Name","Court","In","Out","Minutes"], ...S.bookings.filter(b=>b.sessionId===s.id && ACTIVE.includes(b.status)).sort((a,b)=>String(a.inAt||"~").localeCompare(String(b.inAt||"~"))).map(b=>[b.name,b.court,t2(b.inAt),t2(b.outAt),mins(b)])];
    const cell=x=>{ const v=String(x??""); return /[",\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v };
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\n")],{type:"text/csv"})); a.download=`checkin-${s.date}.csv`; document.body.appendChild(a); a.click(); a.remove(); return }
  if(ds.stdcourts){ const sid=ds.stdcourts; arm(t,"Tap again to reset courts",()=>standardCourts(sid)); return }
  if(ds.score){ const s=S.sessions.find(x=>x.id===ds.score), gi=Number(ds.gi), box=t.closest(".scorein"); if(!s||!box) return;
    const [ia,ib]=box.querySelectorAll("input"), sa=Number(ia.value), sb=Number(ib.value);
    if(ia.value===""||ib.value===""||!Number.isInteger(sa)||!Number.isInteger(sb)||sa<0||sb<0||sa>30||sb>30){ toast("Enter both scores (0–30)"); return }
    if(sa===sb){ toast("Scores can't be level"); return }
    const c=Number(ds.c); if(![1,2,3,4].includes(c)) return;
    const g=courtPlan(s,c).games[gi], prev=scoreOf(s,c,gi); if(!g && !prev) return;
    const teams = prev ? [prev.a,prev.b] : g.teams;
    const {id,...body}=s, scores=prev ? (()=>{ const x={...(s.scores||{})}; x[c]={...(x[c]||{}), [gi]:{...prev, sa, sb}}; return x })() : scoresWith(s,c,gi,{a:teams[0], b:teams[1], sa, sb, at:nowIso()});
    save("sessions",id,{...body, scores},`Court ${c} game ${gi+1}: ${sa}–${sb} saved`).then(ok=>{ if(ok && document.body.classList.contains("display-on")) cdCelebrate(c,gi,sa,sb) }); return }
  if(ds.unscore){ const s=S.sessions.find(x=>x.id===ds.unscore), gi=String(ds.gi); if(!s) return;
    arm(t,"Tap again to clear",()=>{ const {id,...body}=s, scores={...(s.scores||{})}, c=Number(ds.c), cs={...(scores[c]||{})}; delete cs[gi]; scores[c]=cs;
      save("sessions",id,{...body, scores},`Game ${Number(gi)+1} score cleared`) }); return }
  if((ds.resave||ds.rereset||ds.reall) && document.body.classList.contains("display-on")){ const sid=ds.sid||ds.reall; if(!cdUnlocked() && (!S.rotPinOk || Date.now()-S.rotPinOk>120000)){ const pin=prompt("Organiser or host: enter the PIN or host code to change players"); if(pin==null) return; if(!await anyPinOk(pin,sid)){ toast(PIN_HELP); return } S.rotPinOk=Date.now() } }
  if(ds.resave){ const s=S.sessions.find(x=>x.id===ds.sid), k=ds.resave, gi=Number(ds.gi), c=ds.c;
    const ids=[0,1,2,3].map(i=>$(`#re-${k}-${gi}-${i}`).value);
    if(new Set(ids).size!==4){ toast("Pick four different players"); return }
    const {id,...body}=s, rot={...(s.rot||{})}; rot[c]={...(rot[c]||{}), [gi]:ids};
    save("sessions",id,{...body, rot},`Game ${gi+1} updated`); return }
  if(ds.rereset){ const s=S.sessions.find(x=>x.id===ds.sid), gi=String(ds.gi), c=ds.c;
    const {id,...body}=s, rot={...(s.rot||{})}, court={...(rot[c]||{})}; delete court[gi]; rot[c]=court;
    save("sessions",id,{...body, rot},`Game ${Number(gi)+1} back to automatic`); return }
  if(ds.reall){ const s=S.sessions.find(x=>x.id===ds.reall), c=ds.c; const {id,...body}=s, rot={...(s.rot||{})}; rot[c]={};
    arm(t,"Tap again to reset",()=>save("sessions",id,{...body, rot},"Rotation back to automatic")); return }
  if(ds.delsess){ await deleteSessions([ds.delsess]); return }
  if(ds.ftype){ S.ftype=ds.ftype; ls.set("dsf:ftype",S.ftype); render(); return }
  if(ds.gostep!=null){ S.step=ds.gostep||null; ls.set("dsf:step",S.step); render(); scrollTo({top:0,behavior:"smooth"}); return }
  if(ds.regquick!=null){ S.reg.quick=ds.regquick==="1"; render(); return }
  if(ds.bmtest){ const r=await mailPost({test:true}); toast(r.ok?"Test email sent ✓ Check your inbox":`Didn't send: ${r.error}`); return }
  if(ds.bmcopy){ const ta=$("[data-bmscript]"); if(!S.mailerTxt||!ta){ toast("The script is still loading. Try again in a second."); return }
    ta.value=S.mailerTxt; ta.focus(); ta.select(); let done=false; try{ done=document.execCommand("copy") }catch{}   // copies straight away, inside the tap (Safari blocks it later)
    if(!done) navigator.clipboard?.writeText(S.mailerTxt).then(()=>toast("Script copied ✓ Paste it into script.google.com"),()=>toast("Press ⌘C to copy the selected script"));
    else toast("Script copied ✓ Paste it into script.google.com"); return }
  if(ds.bmsave){ const url=($("#bm-url")?.value||"").trim(); if(!/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(url)){ toast("Paste the Web app URL: it starts https://script.google.com/macros/s/ and ends /exec"); return }
    const {id:_m,...prev}=S.mail||{}; if(!await save("config","mail",{...prev, url, updatedAt:nowIso()})) return;
    S.mail={...prev, url}; render(); toast("Saved ✓ Sending a test email…"); const r=await mailPost({test:true}); toast(r.ok?"Test email sent ✓ Check your inbox":`Test email didn't send: ${r.error}`); return }
  if(ds.remindmail){ const s=S.sessions.find(x=>x.id===ds.remindmail); if(!s) return;
    const want=S.players.filter(p=>(p.remind||[]).includes(slotKey(s)) && p.email && !S.bookings.some(b=>b.sessionId===s.id && b.playerId===p.id && b.status!=="cancelled"));
    if(!want.length || !confirm(`Email ${want.length} player${want.length>1?"s":""} that places are open?`)) return;
    const v=venueOf(s), when=`${fmtLong(s.date)}, ${s.start}–${s.end}`;
    const mails=want.map(p=>({to:p.email, subject:`Book your Dropshot Folks session: ${fmtLong(s.date)}`,
      text:`Hi ${String(p.name||"").split(" ")[0]}!\n\nPlaces are open for ${s.title?s.title+", ":""}${when}${v.venue?" at "+v.venue:""}.\n\nBook here: ${BOOK_URL}\n\nSee you on court!\nDropshot Folks`,
      html:mailBox(`Places are open · ${fmtLong(s.date)}`, `<p style="margin:0 0 12px">Hi ${esc(String(p.name||"").split(" ")[0])}! Places are open for <b>${esc(s.title||"the session")}</b>, ${esc(when)}${v.venue?` at ${esc(v.venue)}`:""}.</p>
        <p style="text-align:center;margin:18px 0 0"><a href="${esc(BOOK_URL)}" style="display:inline-block;background:#7A2331;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Book your place →</a></p>`)}));
    const n=await sendAll(mails, mails[0].subject, mails[0].text.replace(/^Hi [^!]+!/,"Hi!")); if(n>0) toast(`Emailed ${n} of ${mails.length} ✓`); return }
  if(ds.mnsave || ds.mailrem){ const sid=ds.mnsave||ds.mailrem, s=S.sessions.find(x=>x.id===sid), el=$(`#mn-${sid}`); if(!s) return;
    // save the note (and copy it to the same day and time if asked) before sending
    if(el){ const note=el.value.trim().slice(0,3000);
      if(note!==mailNoteOf(s).trim()){ const {id,...body}=s; if(!await save("sessions",id,{...body, mailNote:note}, ds.mnsave?"Note saved":null)) return; s.mailNote=note }
      else if(ds.mnsave) toast("Note saved");
      if($(`#mn-all-${sid}`)?.checked){ const same=upcoming().filter(x=>x.id!==sid && slotKey(x)===slotKey(s));
        for(const x of same){ const {id:xid,...xb}=x; await save("sessions",xid,{...xb, mailNote:note}) }
        toast(`Note copied to ${same.length} more session${same.length===1?"":"s"}`) } }
    if(ds.mailrem) await emailReminder(S.sessions.find(x=>x.id===sid)||s);
    return }
  if(ds.mnreset){ const el=$(`#mn-${ds.mnreset}`), s=S.sessions.find(x=>x.id===ds.mnreset); if(el&&s) el.value=defaultMailNote(s); toast("Standard note put back. Tap Save note to keep it."); return }
  if(ds.selon){ S.selOn=true; S.sel=new Set(); render(); return }
  if(ds.selx){ S.selOn=false; S.sel=new Set(); render(); return }
  if(ds.selall){ const all=upcoming().map(x=>x.id); S.sel=new Set(S.sel?.size===all.length?[]:all); render(); return }
  if(ds.junkrm && S.isAdmin){ await junkRemove(); return }
  if(ds.lapsedrm && S.isAdmin){ const s=S.sessions.find(x=>x.id===ds.lapsedrm), ls2=S.bookings.filter(b=>b.sessionId===ds.lapsedrm && lapsed(b));
    if(!ls2.length || !confirm(`Release ${ls2.length} unpaid place${ls2.length>1?"s":""}? They'll be cancelled and the waiting list told.`)) return;
    for(const b of ls2) await setBooking(b.id,{status:"cancelled"},"Not paid within 24 hours, so the place was released.",null);
    if(s) wlPing("freed", s.id); toast(`Released ${ls2.length} place${ls2.length>1?"s":""} ✓`); return }
  if(ds.spamrm && S.isAdmin){ await spamRemove(ds.spamrm); return }
  if(ds.sact && ds.sact.endsWith("|rc")){ const b2=document.createElement("button"); b2.dataset.rcopen=ds.sact.split("|")[0]; document.body.appendChild(b2); b2.click(); b2.remove(); return }
  if(ds.mixpreset){ const i=ds.mixpreset.indexOf("|"), sid=ds.mixpreset.slice(0,i), gs=JSON.parse(ds.mixpreset.slice(i+1)); const s=S.sessions.find(x=>x.id===sid); if(!s) return;
    courtsOf(s).forEach(c=>{ const el=$(`#mxg-${sid}-${c}`), k=gs.findIndex(g=>g.includes(c)); if(el) el.value = k<0 ? "" : String.fromCharCode(65+k) }); return }
  if((ds.mixstart || ds.mixstop) && (S.isAdmin || canRun(S.sessions.find(x=>x.id===(ds.mixstart||ds.mixstop))))){ const sid=ds.mixstart||ds.mixstop, s=S.sessions.find(x=>x.id===sid); if(!s) return;
    let mixNow;
    if(ds.mixstart){ const by={}; courtsOf(s).forEach(c=>{ const v=$(`#mxg-${sid}-${c}`)?.value; if(v) (by[v] ||= []).push(c) });
      const groups=mixGroups(s, Object.values(by)); if(!groups.length){ toast("Put at least 2 courts in the same group"); return }
      mixNow={fromAt:nowIso(), groups:groups.map(g=>g.join("+"))} }
    else { const m=mixOf(s); mixNow={fromAt: s.mixNow?.fromAt || new Date(m?.fromT||Date.now()).toISOString(), groups:(m?.groups || mixGroups(s,null)).map(g=>g.join("+")), toAt:nowIso()} }
    const rot=lockCurrent(s), {id,...body}=s;
    if(await save("sessions",id,{...body, rot, mixNow}, ds.mixstart?`🔀 Mixing ${mixNow.groups.map(g=>"Courts "+g).join(" & ")} from the next game`:"Mixing stopped. Back to normal courts after the games on now")) render(); return }
  if(ds.picpick){ const [sid,n]=ds.picpick.split("|"); const s=S.sessions.find(x=>x.id===sid); if(!s) return;
    const old=S.picDraft?.[sid]||s.pic||{}; S.picDraft={...(S.picDraft||{}), [sid]:{src:"lib:"+n, x:old.src?.startsWith("lib:")||old.src?.startsWith("data:")?clampN(old.x,0,100,50):50, y:40, z:1}}; render(); return }
  if(ds.picundo){ delete (S.picDraft||{})[ds.picundo]; render(); return }
  if(ds.picsave && S.isAdmin){ const sid=ds.picsave, s=S.sessions.find(x=>x.id===sid), d=S.picDraft?.[sid]; if(!s||!d) return;
    const pic={src:d.src, x:clampN(d.x,0,100,50), y:clampN(d.y,0,100,40), z:clampN(d.z,1,3,1)}, all=$(`#pic-all-${sid}`)?.checked;
    const {id,...body}=s; if(!await save("sessions",id,{...body,pic},"Card photo saved ✓")) return; delete S.picDraft[sid];
    if(all){ const same=upcoming().filter(x=>x.id!==sid && slotKey(x)===slotKey(s)); for(const x of same){ const {id:xid,...xb}=x; await save("sessions",xid,{...xb,pic}) } toast(`Photo used for ${same.length+1} sessions`) }
    render(); return }
  if(ds.picreset && S.isAdmin){ const s=S.sessions.find(x=>x.id===ds.picreset); if(!s) return; arm(t,"Tap again to go back to automatic",async()=>{ const {id,pic:_p,...body}=s; delete (S.picDraft||{})[id]; await save("sessions",id,body,"Back to the automatic photo") }); return }
  if(ds.sact){ const [sid,k]=ds.sact.split("|"); S.sact={...(S.sact||{}), [sid]:k}; if(k!=="pr") S.pairPick=null; render(); return }
  if(ds.cancsess){ await cancelSessions([ds.cancsess]); return }
  if(ds.selcanc){ if(S.sel?.size) await cancelSessions([...S.sel]); return }
  if(ds.mailwait){ const s=S.sessions.find(x=>x.id===ds.mailwait); if(s) await emailWaiters(s); return }
  if(ds.takeplace){ const b=S.bookings.find(x=>x.id===ds.takeplace); if(b) await takePlace(b); return }
  if(ds.seldel){ if(S.sel?.size) await deleteSessions([...S.sel]); return }
});
document.addEventListener("change", async e=>{
  if(e.target.dataset?.picup && S.isAdmin){ const sid=e.target.dataset.picup, f=e.target.files?.[0]; if(!f) return;
    try{ const src=await toCover(f); S.picDraft={...(S.picDraft||{}), [sid]:{src, x:50, y:50, z:1}}; render(); toast("Photo added. Adjust it, then press Save photo") }catch{ toast("That file isn't a photo we can use. Try a JPG or PNG.") } return }
  const t=e.target;
  const m=/^(rq|gq|q)(\d+)$/.exec(t.name||"");
  if(m && QUIZ[Number(m[2])]?.multi){ const target = m[1]==="rq"?S.reg.ans : m[1]==="gq"?S.gq : S.quiz, qi=Number(m[2]);
    target[qi]=(Number(target[qi])||0) ^ (1<<Number(t.value)); S.qpos[m[1]]=qi; render(); sfx("hit"); return }
  if(m){ const target = m[1]==="rq"?S.reg.ans : m[1]==="gq"?S.gq : S.quiz, qi=Number(m[2]), x=QUIZ[qi]; target[qi]=Number(t.value);
    // swipe on to the next card; quick-quiz answers show why on the next card
    const ok = target[qi]===x.correct;
    S.qfb[m[1]] = x.correct!=null ? {i:qi, ok} : {i:qi, self:true, v:target[qi]}; S.qpos[m[1]]=qi+1; render();
    sfx("hit"); setTimeout(()=>sfx(x.correct==null?"power":ok?"win":"lose"),120); quizCall(m[1], target); return }
  if(t.id==="r-photo" || t.id==="photoChange" || t.id==="photoBook" || t.id==="photoNag"){
    const file=t.files?.[0]; if(!file) return;
    try{ const img=await toThumb(file);
      if(t.id==="r-photo"){ S.reg.photo=img; render() }
      else if(t.id==="photoBook"){ if(!await savePhoto(S.me,img)) return; S.photos[S.me]=img; S.needPhoto=false; toast("Photo added ✓");   // carry on to payment
        const plan=bookPlan(); if(!plan){ render(); return } if(plan.total>0 || plan.coach){ S.payStep=plan; render(); window.scrollTo({top:0,behavior:"smooth"}) } else await bookSelected() }
      else if(await savePhoto(S.me,img)){ S.photos[S.me]=img; toast(t.id==="photoNag"?"Profile complete ✓ Thanks!":"Photo updated"); render() }
    }catch{ toast("That file isn't a photo we can use. Try a JPG or PNG.") }
    return }
  if(t.dataset.setlv){ const p=S.players.find(x=>x.id===t.dataset.setlv), lv=t.value;
    if(await savePlayer({...p, level:lv, verified:true})){ const n=await moveToLevelCourt(p.id, lv); toast(n?`Level updated. ${n} upcoming booking${n>1?"s":""} moved to their new court.`:"Level updated") } return }
  if(t.dataset.verify){ const p=S.players.find(x=>x.id===t.dataset.verify); savePlayer({...p, verified:t.checked}); return }
  if(t.dataset.pick){ if(t.checked) S.picks.add(t.dataset.pick); else S.picks.delete(t.dataset.pick); savePicks(); render(); return }
  if(t.dataset.remind){ const p=meP(); if(!p) return; const k=t.dataset.remind, cur=p.remind||[];
    const next=t.checked?[...new Set([...cur,k])]:cur.filter(x=>x!==k);
    if(await savePlayer({...p, remind:next})) toast(t.checked?"Reminder on. Add it to your calendar below.":"Reminder off"); return }
  if(t.dataset.status){ const st=t.value; setBooking(t.dataset.status,{status:st},`Status set to ${STATUS[st]?.label||st} by the organiser.`,"Status updated"); return }
  if(t.dataset.regame){ S.rotEdit[t.dataset.regame]=Number(t.value); render(); return }
  if(t.dataset.court){ const n=Number(t.value), b=S.bookings.find(x=>x.id===t.dataset.court);
    // moving someone mid-session: lock the game on now on both courts first, so only the later games change
    const s=b && S.sessions.find(x=>x.id===b.sessionId);
    if(s && S.isAdmin && rotInfo(s).on && b.court!==n){
      // the games on now on both courts stay exactly as they are (the moved player finishes theirs);
      // the moved player joins the new court's rotation from the first game that starts after their game ends
      const rot={...(s.rot||{})}; let locked=0, joinAfter=null;
      for(const c of [b.court,n]){ const {games,r}=courtPlan(s,c); if(!games.length) continue; const {cur}=courtNow(s,c,games,r), g=games[cur];
        if(!g || scoreOf(s,c,cur)) continue;
        if(c===b.court && g.teams.flat().includes(b.playerId)) joinAfter={c, gi:cur};
        if(g.edited || g.mix) continue;
        rot[c]={...(rot[c]||{}), [cur]:g.teams.flat()}; locked++ }
      if(locked){ const {id,...body}=s; await save("sessions",id,{...body, rot}); s.rot=rot }
      await setBooking(t.dataset.court,{court:n, joinAfter},`Moved to Court ${n} by the organiser.${joinAfter?` Finishing their game on Court ${joinAfter.c} first.`:""}`,
        joinAfter?`Moved to Court ${n}. ${shortName(b.name)} finishes this game on Court ${joinAfter.c}, then joins Court ${n}`:`Moved to Court ${n}`); return
    }
    setBooking(t.dataset.court,{court:n, joinAfter:null},`Moved to Court ${n} by the organiser.`,`Moved to Court ${n}`); return }
  if(t.dataset.gamemins){ const s=S.sessions.find(x=>x.id===t.dataset.gamemins); const {id,...body}=s; save("sessions",id,{...body,gameMins:Number(t.value)},"Game length updated"); return }
});
document.addEventListener("submit", async e=>{
  e.preventDefault();
  if(e.target.id==="emailIn"){
    const email=$("#in-email").value.trim().toLowerCase();
    if(!validEmail(email)){ toast("Enter a valid email address"); return }
    const btn=e.target.querySelector("button[type=submit]"); if(btn) btn.disabled=true;
    const r=await DSFLogin.start(email, location.origin+location.pathname); if(btn) btn.disabled=false;
    if(r.ok){ S.codeErr=null; S.code={email}; render(); setTimeout(()=>$("#in-code")?.focus(),50) } else { S.codeErr=r.error||"Couldn't send the code"; toast(S.codeErr); render() }
    return }
  if(e.target.id==="codeIn"){
    const code=($("#in-code")?.value||"").replace(/\D/g,""); if(code.length!==6){ toast("Type the 6-digit code from the email"); return }
    const btn=e.target.querySelector("button[type=submit]"); if(btn) btn.disabled=true;
    const r=await DSFLogin.verify(S.code.email, code); if(btn) btn.disabled=false;
    if(r.ok){ toast("Signed in ✓") } else toast(r.error||"That didn't work. Try again.");   // signing in reloads the page
    return }
  if(e.target.id==="regForm"){
    const quick=S.reg.quick, email=$("#r-email").value.trim(), name=$("#r-name").value.trim(), phone=$("#r-phone").value.trim(), level=quick?(["E","E-","D-"].find(l=>pickedSessions().every(x=>courtsOf(x).some(c=>courtLevels(x,c).includes(l))))||"E"):levelFrom(S.reg.ans);
    if(!validEmail(email)){ toast("Enter a valid email address"); return }
    if(window.DSFThrowaway?.(email)){ toast("Please use your normal email address. Temporary inboxes can't be used."); return }
    if($("#r-website")?.value){ toast("Welcome!"); return }   // only robots fill the hidden field
    const regs=ls.get("dsf:regs",[]).filter(x=>Date.now()-x<86400e3); if(regs.length>=3){ toast("Too many new sign-ups from this device today. Message the organiser if you need help."); return }
    const id = Store.mode==="db" ? S.uid : emailKey(email);
    if(!id){ toast("Sign in to register"); return }
    const ex=S.players.find(p=>p.id===id);
    if(ex && Store.mode!=="db"){ S.me=id; ls.set("dsf:me",id); toast(`Welcome back, ${ex.name}`); render(); return }
    if(!name){ toast("Add your full name"); return }
    if(!level){ toast("Answer all five level questions"); return }
    ls.set("dsf:regs",[...regs, Date.now()]);
    if(await savePlayer({id,email,name,phone,level,...(quick?{}:{quiz:packQuiz(S.reg.ans)}),verified:false,levelRequest:null,createdAt:nowIso()})){
      if(S.reg.photo) await savePhoto(id,S.reg.photo);
      S.me=id; if(Store.mode!=="db") ls.set("dsf:me",id); S.reg={ans:{},photo:null}; S.step=null; ls.set("dsf:step",null); burst(); setTimeout(()=>document.querySelector(".bookbar")?.scrollIntoView({behavior:"smooth",block:"center"}),300); toast(S.picks.size?`Welcome, ${name.split(" ")[0]}! Your sessions are ticked: press Book.`:quick?`Welcome, ${name.split(" ")[0]}! Tick the Train & Play sessions you want.`:`Welcome! You're ${level} ${lvByCode(level).name}.`); render() }
  }
  if(e.target.id==="sessForm"){
    const date=$("#s-date").value, start=$("#s-start").value, end=$("#s-end").value, c=Number($("#s-cap").value)||PER_COURT, weeks=Number($("#s-weeks").value)||1;
    if(!date||!start||!end){ toast("Add a date, start and end time"); return }
    const base={start,end,gameMins:Number($("#s-mins").value)||GAME_MINS,title:$("#s-title").value.trim(),note:$("#s-note").value.trim(),venue:$("#s-venue").value.trim(),address:$("#s-address").value.trim(),capacity:Object.fromEntries([1,2,3,4].map(n=>[n, n<=(Number($("#s-courts").value)||4)?c:0])),open:true,
      ...($("#s-price").value.trim()?{price:$("#s-price").value.trim()}:{}), ...($("#s-rules").value.trim()?{rules:$("#s-rules").value.trim().slice(0,2000)}:{}), ...($("#s-alllv").checked?{courts:Object.fromEntries([1,2,3,4].map(n=>[n,{label:`Court ${n}`, levels:LEVELS.map(l=>l.code)}]))}:{})};
    for(let w=0; w<weeks; w++){
      const d=new Date(date+"T12:00:00"); d.setDate(d.getDate()+7*w);
      const day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      const st=!$("#s-alllv").checked && stdOf({date:day,start});
      if(!await save("sessions",`s${day}-${start.replace(":","")}`,{...base,date:day,...(st?{courts:st.courts,capacity:st.capacity,...(st.gameMins?{gameMins:st.gameMins,rotStart:st.rotStart||"",rotEnd:st.rotEnd||"",rotMode:st.rotMode||"score"}:{})}:{})})) return;
    }
    toast(weeks>1?`${weeks} sessions added`:"Session added");
  }
  if(e.target.id==="cfgForm"){
    const cfg={...S.cfg}; Object.keys(DEFAULT_CFG).forEach(k=>{const el=$("#c-"+k); if(el) cfg[k]=el.value.trim()});
    save("config","main",cfg,"Club details saved");
  }
});

/* ---------- clock: countdowns tick, courts rotate on their own ---------- */
function tickCountdowns(){
  document.querySelectorAll(".cd[data-at]").forEach(el=>{
    const ms=new Date(el.dataset.at)-Date.now();
    if(ms<=0){ el.textContent="now"; return }
    const d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/3600e3), m=Math.floor(ms%3600e3/60e3), s=Math.floor(ms%60e3/1e3);
    el.textContent = d>0 ? `${d}d ${h}h ${m}m` : h>0 ? `${h}h ${m}m` : `${m}:${String(s).padStart(2,"0")}`;
  });
}
// stay up to date: reload when a newer version is published (not while typing)
const APP_VERSION = (document.currentScript?.src.match(/[?&]v=([\w.-]+)/)||[])[1] || "";
async function checkVersion(){
  try{ const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"}); if(!r.ok) return; const {v}=await r.json();
    if(!v || !APP_VERSION || v===APP_VERSION) return;
    if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"") || S.kiosk) toast("A new version is ready. Reload the page when you can."); else location.reload() }catch{}
}
setTimeout(checkVersion, 4000); setInterval(checkVersion, 120000);
setInterval(()=>{
  tickCountdowns();
  if(S.loaded && liveKey()!==S.liveKey) render();
},1000);

addEventListener("keydown", e=>{ if(e.key==="Escape" && document.querySelector(".sess-sheet")){ const id=document.querySelector(".sess-sheet [data-sheetclose]")?.dataset.sheetclose; if(id){ S.picks.delete(id); savePicks(); render() } } });
// practice mode: another tab of this browser changed something, so refresh this one too
if(PRACTICE) addEventListener("storage", e=>{ const m=/^practice:dsf:(\w+)$/.exec(e.key||""); if(!m || !Store.listeners[m[1]]) return; Store.listeners[m[1]].forEach(f=>f(Store._local(m[1]))) });
// players' notes for the coach: everything for the organiser; one session for the coach (Coach code); your own for players
function listenCoachNotes(){
  const put=d=>{ S.coachNotes=Object.fromEntries(d.map(x=>[x.id,x])); render() };
  if(Store.mode!=="db"){ if(!listenCoachNotes.on){ listenCoachNotes.on=1; Store.listen("coachnotes", put) } return }
  const key = S.isAdmin ? "all" : S.unlock?.sessionId ? "s:"+S.unlock.sessionId : S.uid ? "u:"+S.uid : "";
  if(key===listenCoachNotes.key) return; listenCoachNotes.stop?.(); listenCoachNotes.key=key; if(!key) return;
  const c=Store.db.collection("coachnotes"), q = key==="all" ? c : key.startsWith("s:") ? c.where("sessionId","==",S.unlock.sessionId) : c.where("uid","==",S.uid);
  listenCoachNotes.stop = q.onSnapshot(sn=>put(sn.docs.map(d=>({id:d.id,...d.data()}))), ()=>{});
}
/* ---------- boot ---------- */
render();
setTimeout(()=>{ if(!Store.ready){ S.bootSlow=true; render() } }, 20000);   // only if connecting really failed
(async()=>{
  await Store.init();
  if(Store.mode==="db"){
    const A=firebase.auth();
    if(A.isSignInWithEmailLink(location.href)){
      const em = ls.get("dsf:signin",null) || prompt("Confirm your email to finish signing in");
      try{ await A.signInWithEmailLink(em, location.href); ls.set("dsf:signin",null) }catch{ toast("That sign-in link has expired. Ask for a new one.") }
      history.replaceState(null,"",location.pathname);
    }
    await new Promise(res=>{ let first=true; A.onAuthStateChanged(u=>{
      if(!first){ if((u?.uid||null)!==S.uid) location.reload(); return }
      first=false; S.uid=u?.uid||null; S.me=S.uid; S.email=u?.email||""; S.verified=!!u?.emailVerified;
      S.isAdmin = !!u && u.emailVerified && ADMINS.includes(S.email.toLowerCase()); res() }) });
  } else {
    S.isAdmin = LOCAL || PRACTICE; // preview and practice: the organiser can try everything
    S.me = ls.get("dsf:me", null);
    if(PRACTICE) seedPractice();
  }
  const first={sessions:1,bookings:1,players:1,config:1,photos:1};
  const once=k=>{ if(first[k]){ delete first[k]; if(!Object.keys(first).length){ S.loaded=true;
      // from the homepage: ?pick=<session> ticks that session, ?type=games|coach shows that kind
      { const qp=new URLSearchParams(location.search), pk=qp.get("pick"), ty=qp.get("type");
        if(pk && S.sessions.some(x=>x.id===pk && x.open!==false && !x.cancelled)){ S.picks.add(pk); savePicks(); S.tab="book"; S.ftype="all";
          setTimeout(()=>{ const el=document.getElementById("pick-"+pk)?.closest(".tix"); if(el){ el.scrollIntoView({behavior:"smooth",block:"center"}); el.classList.add("picked-flash") } },500) }
        if(ty==="games"||ty==="coach"){ S.ftype=ty; S.tab="book" }
        if(pk||ty){ qp.delete("pick"); qp.delete("type"); history.replaceState(null,"",location.pathname+(qp.toString()?"?"+qp:"")) } }
      // a session code typed before signing in on this device
      const kc=ls.get("dsf:kcode",null); if(kc && S.uid){ ls.set("dsf:kcode",null); S.tab="court"; tryUnlock(kc) } } } render() };
  Store.listen("sessions", d=>{S.sessions=d; once("sessions")});
  Store.listen("bookings", d=>{S.bookings=d; once("bookings")});
  if(Store.mode==="db" && !S.isAdmin){
    // players can only read their own record
    if(S.uid) Store.db.collection("players").doc(S.uid).onSnapshot(d=>{S.players=d.exists?[{id:d.id,...d.data()}]:[]; once("players")}, ()=>{S.players=[]; once("players")});
    else { S.players=[]; once("players") }
  } else Store.listen("players", d=>{S.players=d; once("players")});
  if(Store.mode==="db" && S.uid) Store.db.collection("unlocks").doc(S.uid).onSnapshot(d=>{ S.unlock=d.exists?d.data():null; listenCoachNotes(); render() }, ()=>{});
  listenCoachNotes();
  if(Store.mode==="db" && S.isAdmin) Store.listen("secrets", d=>{ S.secrets=Object.fromEntries(d.map(x=>[x.id,x.code])); syncLock(); render() });
  Store.listen("partners", d=>{S.partners=Object.fromEntries(d.map(x=>[x.id,x.ids])); render()});
  Store.listen("photos", d=>{S.photos=Object.fromEntries(d.map(x=>[x.id,x.img])); once("photos")});
  Store.listen("config", d=>{const m=d.find(x=>x.id==="main"); S.cfg={...DEFAULT_CFG,...(m||{})}; delete S.cfg.id; S.mail=d.find(x=>x.id==="mail")||null; S.lock=d.find(x=>x.id==="lock")||null; if(S.lock?.hash) ls.set("dsf:lockhash",S.lock.hash); syncLock(); once("config")});
})();
