
/* ---------- Zustand ---------- */
const $=s=>document.querySelector(s), app=$('#bild'), sheet=$('#blatt'), night=$('#nacht');
const KEY='korkenknall1';
const TONES={harmlos:['Harmlos','Lustig, für jede Runde','#1fe0c4'],frech:['Frech','Peinliche Fragen und Sticheleien','#ff8a1f'],ab18:['Ab 18','Flirten und Anzügliches, nur für Erwachsene','#ff5c93']};
const SIPS={0:[0,1,2,3],1:[0,2,3,5]};           // Normal / Crashout
const PASTEL={harmlos:'#ade8de',frech:'#ffd0a3',ab18:'#ffc2d3',water:'#c3e4fa',shot:'#f7e3a3',exposed:'#d8cbfa',mission:'#c5d6ff',bus:'#ffe39a',mini:'#cfeaa6',regel:'#ff9f8e',ehrung:'#ffd9d6',end:'#fff6dc'};
const color=k=>S.set.pastel?PASTEL[k]:TONES[k]?.[2]??{water:'#62c9ff',shot:'#f6c945',exposed:'#a98bff',mission:'#7fa6ff',bus:'#ffc91f',mini:'#a9e03c',regel:'#ff5a47',ehrung:'#ffd9d6',end:'#fff6dc'}[k];
const EVERY={exposed:2,mini:3,shot:[40,25]};               // Abstände in Karten; Wasser einmal zur Halbzeit
const LEN={20:'Kurz',40:'Mittel',60:'Lang'};
const VERSION=3;                                 // erhöhen, wenn Karten oder Spiele sich ändern
const fresh=()=>({screen:'home',P:[],tone:'harmlos',crash:0,set:{countdown:1,score:1,sound:1,shots:1,pastel:1,exposed:1,mission:1,bus:1,klar:1},look:3,v:VERSION,len:40,shotAt:[],bags:{},deck:{},shotDeck:[],bag:[],cur:null,queue:[],rules:[],since:{mini:0,ex:0},n:0,live:0,hist:[],party:0});
let S=fresh();
const rnd=n=>Math.floor(Math.random()*n);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=id=>S.P.find(p=>p.id===id);
const nm=id=>esc(P(id)?.name??'Jemand');
const amount=l=>SIPS[S.crash][l];
const sips=n=>n+(n===1?' Schluck':' Schlücke');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function load(d){
  if(!d){try{d=JSON.parse(localStorage.getItem(KEY))}catch{}}
  if(d&&Array.isArray(d.P)){const f=fresh();S={...f,...d,set:{...f.set,...d.set}};
    if(!(d.look>=2))S.set.pastel=1;                 // neue Standards, einmalig umstellen: Pastell,
    if(d.look!==3){S.look=3;S.set.klar=1}          // einfache Schrift
    if(d.v!==VERSION){Object.assign(S,{v:VERSION,deck:{},bags:{},bag:[],shotDeck:[],shotAt:[],hist:[],rules:[],queue:[],keep:null,since:{mini:0,ex:0},cur:null});
      if(!d.len)S.len=(d.n||0)+40;if(S.P.length<2)S.live=0;S.cur=S.live?drawCard():null}}
}

/* ---------- Karten lesen ---------- */
function parse(line){
  const [t,...tags]=line.trim().split(/ ~/);const c={t,min:2};
  for(const g of tags){
    if(g[0]==='m')c.min=+g.slice(1);
    else if(g[0]==='t')c.time=+g.slice(1);
    else if(g[0]==='r'){const [r,k,e]=g.slice(1).split('|');c.r=+r;c.k=k;c.e=e}
  }
  if(/\{B\}/.test(t)&&!/^\{A\} und \{B\}/.test(t)&&!c.r)c.pair=1;
  c.art=c.r?'Regel':/^Stimmt ab/.test(t)?'Abstimmung':/^\{A\} und \{B\}/.test(t)?'Duell':/^\{A\}/.test(t)?'Aufgabe':'Alle zusammen';
  c.lv=Math.max(0,...[...t.matchAll(/\{([123])\}/g)].map(m=>+m[1]));
  return c;
}
const DECK={};for(const k in CARDS)DECK[k]=CARDS[k].trim().split('\n').map(parse);
const SHOT=SHOTS.trim().split('\n').map(parse);
/* Namen gleichmäßig verteilen: wer am seltensten dran war, kommt zuerst */
function pickPlayers(n){
  const o=mix(S.P).sort((a,b)=>a.turns-b.turns).slice(0,n);
  o.forEach(p=>p.turns++);return o.map(p=>p.id);
}
function fill(t,who){
  return esc(t).replace(/\{([AB123])\}/g,(m,x)=>x>0?`<u>${sips(amount(x))}</u>`:`<u>${nm(who[x==='A'?0:1])}</u>`);
}
/* Zufällig ziehen, ohne Wiederholung, bis alles einmal dran war */
function pull(key,list){let b=S.bags[key]?.filter(i=>i<list.length);S.bags[key]=b;if(!b?.length)b=S.bags[key]=mix(list.keys());return list[b.pop()]??list[0]}
function drawCard(){
  const all=DECK[S.tone], keys=S.rules.map(r=>r.k);
  const ok=i=>{const c=all[i];return c&&c.min<=S.P.length&&!(c.r&&(S.n>=S.len-1||S.rules.length>1||keys.includes(c.k)||S.lastRule))};
  let d=S.deck[S.tone]||(S.deck[S.tone]=mix(all.keys()));
  let at=d.findIndex(ok);
  if(at<0){d=S.deck[S.tone]=mix(all.keys());at=d.findIndex(ok)}
  const i=d.splice(at,1)[0],c=all[i];
  S.lastRule=!!c.r;
  return {k:'card',i,tone:S.tone,who:pickPlayers(/\{B\}/.test(c.t+(c.e||''))?2:/\{A\}/.test(c.t)?1:0),drank:[]};
}
const cardOf=x=>x.k==='shot'?SHOT[x.i]:DECK[x.tone][x.i];

/* ---------- Ablauf ---------- */
function startGame(){Object.assign(S,{screen:'game',live:1,cur:null,queue:S.set.mission?[{k:'mission',i:0}]:[],M:null,bilanz:0,bus:0,ehr:0,fahrer:0,rules:[],hist:[],n:0,since:{mini:0,ex:0},bag:[],lastRule:false,water:0,shotAt:shotPlan()});
  S.P.forEach(p=>Object.assign(p,{sips:0,shots:0,wins:0,turns:0}));next(true)}
/* Shots: im Schnitt einer pro 40 (Normal) oder 25 (Crashout) Karten, zufällig verteilt */
function shotPlan(){const n=Math.floor(S.len/EVERY.shot[S.crash]+Math.random());return mix([...Array(S.len-4).keys()].map(i=>i+3)).slice(0,n)}
function snap(){const {hist,set,party,...r}=S;S.hist=[...hist,JSON.stringify(r)].slice(-15)}
function next(skip){
  stop();if(S.cur)snap();
  const c=S.cur;if(skip&&c?.k==='shot')c.drank.forEach(id=>drink(id,-1,'shots'));
  if(c&&(c.k==='card'||c.k==='shot')&&!skip){
    S.rules.forEach(r=>r.left--);
    S.rules.filter(r=>r.left<1).forEach(r=>S.queue.push({k:'end',text:r.e,who:r.who}));
    S.rules=S.rules.filter(r=>r.left>0);
    const d=cardOf(c);
    if(d.r)S.rules.push({t:d.t,k:d.k,e:d.e,left:d.r,who:c.who});
    S.since.mini++;S.since.ex=(S.since.ex||0)+1;S.n++;
    if(S.n>=S.len){S.rules.forEach(r=>S.queue.push({k:'end',text:r.e,who:r.who}));S.rules=[]}  // letzte Karte: offene Regeln enden
  }
  if(S.queue.length)S.cur=S.queue.shift();
  else if(S.n>=S.len){                              // Schluss: Missionen auflösen, Siegerehrung, Busfahrer, Ende
    if(S.M&&!S.bilanz){S.bilanz=1;S.cur={k:'bilanz'}}
    else if(S.set.score&&!S.ehr){const o=mix(S.P).sort((a,b)=>b.sips-a.sips||b.shots-a.shots).map(p=>p.id);S.ehr=1;S.fahrer=o[o.length-1];S.cur={k:'ehrung',o}}
    else if(S.set.bus&&!S.bus){S.bus=1;S.cur=newMini('bus')}
    else return finish()}
  else if(!S.water&&S.n>=S.len/2){S.water=1;S.cur={k:'water'}}
  else if(S.set.exposed&&S.P.length>2&&S.since.ex>=EVERY.exposed){S.since.ex=0;S.cur=newMini('exposed')}
  else if(S.since.mini>=EVERY.mini){S.since.mini=0;S.cur=newMini()}
  else if(S.set.shots&&S.shotAt.includes(S.n)){
    S.shotAt=S.shotAt.filter(x=>x!==S.n);if(!S.shotDeck.length)S.shotDeck=mix(SHOT.keys());
    const i=S.shotDeck.pop();S.cur={k:'shot',i,who:/\{A\}/.test(SHOT[i].t)?pickPlayers(1):[],drank:S.P.map(p=>p.id)};S.P.forEach(p=>drink(p.id,1,'shots'));
  }else S.cur=drawCard();
  draw(true);
}
function finish(){sheet.innerHTML='';S.screen='end';S.live=0;S.rules=[];draw();snd.yay()}
function back(){
  stop();const h=S.hist.pop();if(!h)return;
  const {hist,set,party}=S;S={...JSON.parse(h),hist,set,party};draw(true);
}
function drink(id,n,f='sips'){const p=P(id);if(p)p[f]=Math.max(0,p[f]+n)}

/* ---------- Ton: alles direkt im Browser erzeugt ---------- */
let ac;
function wake(){
  if(S.set.sound){try{
    if(navigator.audioSession)navigator.audioSession.type='playback';
    if(ac&&stuck){ac.close().catch(()=>{});ac=null}
    stuck=0;ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state!=='running'){const me=ac;ac.resume().catch(()=>{});setTimeout(()=>{if(me===ac&&ac.state!=='running')stuck=1},700)}
  }catch{}}
  if(!lock&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{lock=l;l.onrelease=()=>lock=null}).catch(()=>{});
}
let stuck=0;                                       // Tonausgabe hängt: beim nächsten Tippen neu starten
/* f() sofort spielen oder sobald der Ton bereit ist (nach App-Wechsel, Anruf) */
function ready(f){
  if(!S.set.sound||!ac)return;if(ac.state==='running')return f();
  const t=performance.now();ac.resume().then(()=>{if(ac?.state==='running'&&performance.now()-t<600)f()}).catch(()=>{});
}
let lock=null;
const tone=(...a)=>ready(()=>tone_(...a)),noise=(...a)=>ready(()=>noise_(...a));
function tone_(f,d=.12,type='sine',v=.25,at=0,to){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);
}
function noise_(d=.8,v=.6,cut=900,at=0){
  const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);
  for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=b;f.type='lowpass';f.frequency.value=cut;g.gain.value=v;s.connect(f).connect(g).connect(ac.destination);s.start(ac.currentTime+at);
}
const snd={
  tick:()=>tone(1100,.05,'square',.12), go:()=>tone(880,.25,'square',.3),
  boom(){noise(1.3,1,700);tone(140,.9,'sine',.7,0,35)}, cork(){noise(.12,.6,2500);tone(300,.12,'sine',.5,0,900)},
  yay(){[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.3,i*.09));noise(.9,.18,4500,.2)},
  bad(){tone(300,.5,'sawtooth',.2,0,90)}, card:()=>noise(.07,.18,3000), end(){tone(784,.2,'triangle',.3);tone(523,.4,'triangle',.3,.2)}
};

/* ---------- Timer: stop() beendet alles, was gerade läuft ---------- */
let jobs=[];
const after=(ms,f)=>{const t=setTimeout(f,ms);jobs.push(()=>clearTimeout(t))};
const each=(ms,f)=>{const t=setInterval(f,ms);jobs.push(()=>clearInterval(t));return()=>clearInterval(t)};
let busy=false;                                    // läuft gerade ein Minispiel oder Karten-Timer?
function stop(){jobs.forEach(f=>f());jobs=[];busy=false}

/* ---------- Zeichnungen ---------- */
const GLASS='<path d="M28 4h44c4 42-2 62-18 68v38h20v8H26v-8h20V72C30 66 24 46 28 4z"/>';
const ART={
  Aufgabe:`<svg viewBox="0 0 100 122">${GLASS}</svg>`,
  Duell:`<svg viewBox="0 0 200 140"><g transform="rotate(18 50 60)">${GLASS}</g><g transform="translate(96 0) rotate(-18 50 60)">${GLASS}</g></svg>`,
  Regel:'<svg viewBox="0 0 100 100"><path fill-rule="evenodd" d="M50 2a48 48 0 1 0 0 96 48 48 0 0 0 0-96zm0 12a36 36 0 1 1 0 72 36 36 0 0 1 0-72zm-5 12h10v22l16 12-6 8-20-15z"/></svg>',
  stern:'<svg viewBox="-50 -50 100 100">'+[...Array(12)].map((_,i)=>`<path transform="rotate(${i*30})" d="M-3-14L0-${i%2?48:36} 3-14z"/>`).join('')+'</svg>',
  water:'<svg viewBox="0 0 100 120"><path d="M50 2c22 34 38 52 38 76a38 38 0 0 1-76 0C12 54 28 36 50 2z"/></svg>'};
ART.Abstimmung=ART['Alle zusammen']=ART.stern;
const burst=(x,y,r,c,n=14)=>`<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="5" stroke-linecap="round">${[...Array(n)].map((_,i)=>{const a=i*2*Math.PI/n,q=i%2?r:r*.68;return`<path d="M${(Math.cos(a)*r*.3).toFixed(1)} ${(Math.sin(a)*r*.3).toFixed(1)}L${(Math.cos(a)*q).toFixed(1)} ${(Math.sin(a)*q).toFixed(1)}"/>`}).join('')}</g>`;
const HERO=`<svg viewBox="0 0 390 430" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<defs><linearGradient id="g2"><stop stop-color="#3fae80"/><stop offset=".45" stop-color="#1d7f5c"/><stop offset="1" stop-color="#0c4a37"/></linearGradient>
<linearGradient id="g3"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#f6cf5f"/><stop offset="1" stop-color="#cf9a2a"/></linearGradient></defs>
<circle cx="195" cy="250" r="172" fill="var(--mond)"/><circle cx="195" cy="250" r="126" fill="var(--mond2)"/>
<g class="puls">${burst(62,96,54,'var(--f1)')}${burst(338,190,48,'var(--f2)',12)}</g><g class="puls zwei2">${burst(48,262,38,'var(--f3)',12)}${burst(318,58,34,'var(--f4)',10)}</g>
<path fill="var(--stadt2)" d="M0 430V322h30v-22h34v40h26v-62h30v46h34v-28h30v44h40v-58h34v30h28v-44h36v66h30v-34h38v130z"/>
<path fill="var(--stadt)" d="M0 430v-62h40v-24h30v34h34v-20h44v30h96v-40h32v24h34v-36h36v30h44v64z"/>
<g transform="rotate(12 195 300)">
<path fill="#fff" d="M181 104c-32-22-28-56-52-76 36 4 42 18 54 32-2-26-10-40 4-62 16 22 12 38 16 60 10-18 20-34 46-38-20 26-10 60-38 84z"/>
<path fill="url(#g2)" d="M177 138h36v52c0 34 42 48 42 98v190H135V288c0-50 42-64 42-98z"/>
<path fill="#bff0d8" opacity=".55" d="M147 292c0-24 12-38 22-52-6 22-9 38-9 62v140h-13z"/>
<path fill="url(#g3)" d="M173 110h44v78c0 10 7 21 13 29h-70c6-8 13-19 13-29z"/><path fill="#fff0b8" d="M169 102h52v16h-52z"/>
<path fill="#fff8ea" d="M135 312h120v96H135z"/><path fill="#f6cf5f" d="M135 320h120v5H135zm0 75h120v5H135z"/>
<g transform="translate(195 360) scale(.58)" fill="#0c4a37">${[...Array(12)].map((_,i)=>`<path transform="rotate(${i*30})" d="M-3-12L0-${i%2?48:34} 3-12z"/>`).join('')}</g></g>
<g class="kork"><g transform="translate(262 20) rotate(34)"><path fill="#d9a25f" d="M-14-2h28l4 32h-36z"/><path fill="#b67c3c" d="M4-2h10l4 32H6z"/><path fill="#ecc083" d="M-19-19c0-12 38-12 38 0v17h-38z"/></g></g>
<g fill="#fff"><circle cx="150" cy="40" r="6"/><circle cx="296" cy="120" r="5"/><circle cx="122" cy="82" r="4"/><circle cx="246" cy="84" r="4"/><circle cx="108" cy="176" r="5"/><circle cx="282" cy="156" r="3"/></g>
${[[96,30,'--f2',20],[182,14,'--f4',-30],[352,118,'--f1',50],[20,178,'--f4',10],[130,132,'--f3',70],[300,250,'--f3',-20],[84,214,'--f1',-50],[366,262,'--f4',35]].map(([x,y,c,a])=>`<rect transform="translate(${x} ${y}) rotate(${a})" width="13" height="6" rx="2" fill="var(${c})"/>`).join('')}</svg>`;
const BOMBE='<svg class="bombe" viewBox="0 0 200 200" aria-hidden="true"><path d="M138 62c14-26 34-18 40-38" fill="none" stroke="#6b4a1c" stroke-width="9" stroke-linecap="round"/><path fill="#fff" d="M178 2l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z"/><circle cx="94" cy="118" r="76" fill="#12100c"/><path fill="#3a332a" d="M44 100c4-24 20-38 42-42-16 14-24 26-26 46-2 10-18 8-16-4z"/><path fill="#12100c" d="M116 44l34 22-14 20-34-22z"/></svg>';
const SUIT=['<svg viewBox="0 0 100 100"><path d="M50 92C10 60 4 44 6 30 10 6 40 4 50 28 60 4 90 6 94 30c2 14-4 30-44 62z"/></svg>','<svg viewBox="0 0 100 100"><path d="M50 4l36 46-36 46-36-46z"/></svg>','<svg viewBox="0 0 100 100"><path d="M50 4c36 34 44 40 40 58-3 16-24 18-34 6 0 12 4 20 10 26H34c6-6 10-14 10-26-10 12-31 10-34-6C6 44 14 38 50 4z"/></svg>'];

/* ---------- Bildschirme ---------- */
/* Jede Kartenart hat ihre Farbe, Aufgaben die des Tons */
function kartenFarbe(){const c=S.screen==='game'?S.cur:null;if(!c)return S.tone;
  if(c.k==='mini')return['exposed','bus'].includes(c.g)?c.g:'mini';
  if(c.k==='card'&&cardOf(c).r)return'regel';
  return{water:'water',shot:'shot',end:'end',ehrung:'ehrung',mission:'mission',bilanz:'mission'}[c.k]??S.tone}
/* Randfarbe hinter Kamera und Home-Balken: oben und unten am hochkant gehaltenen Gerät, im Spiel also links und rechts */
function rand(oben,unten=oben){
  if(!oben){const p=S.set.pastel,bg=p?'#fff8ea':'#05261d';
    if(nightOn)oben=unten='#021711';else if(sheet.innerHTML)oben=unten=bg;
    else if(S.screen==='game')oben=unten=color(kartenFarbe());
    else if(S.screen==='home'||S.screen==='end'&&S.ehr){oben=p?'#ffc9d6':'#0d4a39';unten=bg}
    else{oben=bg;unten=S.screen==='end'?bg:color({tone:'ab18',crash:'shot'}[S.screen]??S.tone)}}
  const h=document.documentElement.style;h.backgroundColor=oben;h.backgroundImage=oben===unten?'none':`linear-gradient(${oben} 50%,${unten} 50%)`;
  let m=document.querySelector('meta[name=theme-color]');if(m?.content!==oben){m?.remove();m=document.createElement('meta');m.name='theme-color';m.content=oben;document.head.append(m)}
}
function draw(anim){
  save();
  document.documentElement.style.setProperty('--ton',color(kartenFarbe()));
  rand();
  document.body.classList.toggle('klar',!!S.set.klar);
  document.body.classList.toggle('pastell',!!S.set.pastel);
  document.body.classList.toggle('spielt',S.screen==='game');
  if(S.screen==='home')home();else if(S.screen==='tone')toneView();else if(S.screen==='crash')crashView();else if(S.screen==='len')lenView();else if(S.screen==='end')endView();else game(anim);
}
function home(){
  const no=S.P.length<2?'disabled':'';
  app.innerHTML=`<section class="seite start"><div class="plakat"><h1>Korkenknall</h1>${HERO}</div><div class="tafel">
  <h2>Wer spielt mit?</h2><p>${S.P.length<2?'Tragt 2 bis 8 Namen ein.':'Antippen entfernt einen Namen.'}</p>${nameForm()}
  ${S.live?'<button class="gross" data-a="resume">Spiel fortsetzen</button>':`<button class="gross" data-a="toTone" ${no}>Los geht’s</button>`}
  <div class="knoepfe">${S.live?'<button data-a="toTone">Neues Spiel</button>':''}<button data-a="minis" ${no}>Minispiele</button><button data-a="settings">Einstellungen</button></div></div></section>`;
}
const nameForm=()=>`<form id="nf"><input id="name" maxlength="12" placeholder="Name" aria-label="Name" autocomplete="off" autocorrect="off" autocapitalize="words" enterkeyhint="done" ${S.P.length>7?'disabled':''}><button ${S.P.length>7?'disabled':''} aria-label="Name hinzufügen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></button></form>
  <p id="nerr" role="status" style="color:var(--ti);font-weight:700"></p><div class="namen">${S.P.map((p,i)=>`<button style="background:${color(['harmlos','frech','ab18','water','shot'][i%5])}" data-a="del" data-id="${p.id}" aria-label="${esc(p.name)} entfernen">${esc(p.name)}<span>×</span></button>`).join('')}</div>`;
function toneView(){
  app.innerHTML=`<section class="seite wahl"><header><button class="leise" style="margin-left:-12px" data-a="home">Zurück</button><h1>Welcher Ton?</h1></header>
  ${Object.entries(TONES).map(([k,t])=>`<button class="feld" style="background:${color(k)}" data-a="tone" data-v="${k}"><b>${t[0]}</b>${t[1]}</button>`).join('')}</section>`;
}
function crashView(){
  app.innerHTML=`<section class="seite wahl"><header><button class="leise" style="margin-left:-12px" data-a="toTone">Zurück</button><h1>Wie viel trinkt ihr?</h1><p style="margin-top:8px">Die Aufgaben sind gleich. Alles geht auch alkoholfrei, und jede Karte lässt sich überspringen. Für den Ton: Stummschalter aus, Lautstärke hoch.</p></header>
  <button class="feld" style="background:${color(S.tone)}" data-a="crash" data-v="0"><b>Normal</b>1 bis 3 Schlücke pro Aufgabe, Shots sehr selten</button>
  <button class="feld" style="background:${color('shot')}" data-a="crash" data-v="1"><b>Crashout</b>2 bis 5 Schlücke pro Aufgabe, Shots etwas öfter</button></section>`;
}
function lenView(){
  app.innerHTML=`<section class="seite wahl"><header><button class="leise" style="margin-left:-12px" data-a="toCrash">Zurück</button><h1>Wie lange?</h1><p style="margin-top:8px">Dazu kommen Exposed nach je zwei Karten, ein Minispiel nach je drei Karten und eine Wasserrunde zur Halbzeit.</p></header>
  ${Object.entries(LEN).map(([n,t],i)=>`<button class="feld" style="background:${color(['end','shot',S.tone][i])}" data-a="len" data-v="${n}"><b>${t}</b>${n} Karten</button>`).join('')}</section>`;
}
const chips=(on,label)=>S.set.score?`<div class="wer"><p>${label}</p><div>${S.P.map(p=>`<button data-a="drank" data-id="${p.id}" aria-pressed="${on.includes(p.id)}" class="${on.includes(p.id)?'an':''}">${esc(p.name)}</button>`).join('')}</div></div>`:'';
const top_=()=>`<div class="kopf"><span>${TONES[S.tone][0]}, ${S.crash?'Crashout':'Normal'}${S.live&&!S.cur?.solo?`, Karte ${Math.min(S.n+1,S.len)} von ${S.len}`:''}</span><span>${S.M&&S.live&&!S.cur?.solo&&!['mission','bilanz'].includes(S.cur?.k)&&!S.bilanz?'<button data-a="missionen">Missionen</button>':''}<button data-a="menu">Menü</button></span></div><div id="uhr"></div>
  <div class="regeln">${S.rules.map((r,i)=>`<button data-a="rule" data-i="${i}"><span>${fill(r.t,r.who).replace(/<\/?u>/g,'')}</span><em>noch ${r.left}</em></button>`).join('')}</div>`;
const foot=(l='Weiter',skip=true)=>`<div class="unten"><button data-a="back" ${S.hist.length?'':'disabled'}>Zurück</button>${skip?'<button data-a="skip">Überspringen</button>':''}<button class="weiter" data-a="next">${l}</button></div>`;
function game(anim){
  const c=S.cur;let b;
  if(c.k==='mini')return miniIntro();if(c.k==='mission')return deal();if(c.k==='bilanz')return bilanz();
  if(c.k==='ehrung'){stop();ehrung(app,{leute:c.o.filter(P).map(id=>({name:P(id).name,sips:P(id).sips})),bus:!!S.set.bus,tone,noise,fertig:()=>next()});return}
  if(c.k==='water')b=`<div class="karte" data-a="next">${ART.water}<h2>Wasserrunde</h2><p class="text">Halbzeit! Alle trinken ein Glas Wasser, dann geht es weiter.</p></div>${foot('Ausgetrunken',false)}`;
  else if(c.k==='end')b=`<div class="karte" data-a="next">${ART.Regel}<h2>Regel vorbei</h2><p class="text">${fill(c.text,c.who)}</p></div>${foot('Weiter',false)}`;
  else{
    const d=cardOf(c),shot=c.k==='shot';
    b=`<div class="karte" data-a="next">${ART[shot?'Duell':d.art]}${shot?'<h2>Shotrunde</h2>':`<p class="art">${d.art}</p>`}
    <p class="text ${d.t.length>125?'lang':''}">${fill(d.t,c.who)}</p>${d.r?`<p class="klein">Gilt ${d.r} Karten lang. Die App sagt euch, wann Schluss ist.</p>`:''}
    ${d.time?`<button class="uhr" data-a="timer" data-s="${d.time}">${d.time} Sekunden starten</button>`:''}</div>
    ${shot?chips(c.drank,'Wer tauscht, tippt sich ab:'):d.lv?chips(c.drank,`Wer trinkt ${sips(amount(d.lv))}?`):''}${foot()}`;
  }
  app.innerHTML=`<section class="seite spiel ${anim?'neu':''}">${top_()}${b}</section>`;clock();fit();
  if(anim)c.k==='end'?snd.end():c.k==='shot'?snd.cork():snd.card();
}
function cardTimer(btn,s){
  stop();busy=true;const end=performance.now()+s*1000;let last=s;btn.textContent=s;
  each(100,()=>{const l=Math.max(0,Math.ceil((end-performance.now())/1000));if(l!==last){last=l;btn.textContent=l||'Zeit um';l?snd.tick():snd.boom()}if(!l)stop()});
}
function endView(){
  if(S.ehr){app.innerHTML=`<section class="seite start"><div class="plakat"><h1>Das war’s!</h1>${HERO}</div><div class="tafel"><h2>Noch eine Runde?</h2><p>${S.n} Karten gespielt.</p><button class="gross" style="margin-top:16px" data-a="toTone">Neue Runde</button><div class="knoepfe"><button data-a="home">Zum Start</button></div></div></section>`;return}
  const by=f=>[...S.P].sort((a,b)=>b[f]-a[f]),left=new Set(S.P.map(p=>p.id)),title={};
  const give=(p,t)=>{if(p&&left.has(p.id)){title[p.id]=t;left.delete(p.id)}};
  const s=by('sips'),w=by('wins');
  if(s[0]?.sips)give(s[0],'Fass ohne Boden');
  give(w.find(p=>p.wins&&left.has(p.id)),'Gewinnt sogar im Halbschlaf');
  give(by('shots').find(p=>p.shots&&left.has(p.id)),'Shot-Magnet');
  give(s.filter(p=>left.has(p.id)).pop(),'Fährt morgen Brötchen holen');
  const rest=['Solide Leistung','Heimlich mitgetrunken?','Ausdauer mit Stil','Bester Nebencharakter','Immer dabei, nie schuld'];
  S.P.forEach((p,i)=>give(p,rest[i%5]));
  app.innerHTML=`<section class="seite"><h1 style="font-size:52px;color:var(--ti);margin:8px 0">Endstand</h1><p>${S.n} Karten gespielt.</p>
  ${S.set.score?`<ul class="liste end" style="margin:14px 0">${s.map(p=>`<li><span>${esc(p.name)}<small>${title[p.id]}</small></span><span style="text-align:right;font-size:16px">${sips(p.sips)}<br>${p.shots?p.shots+(p.shots>1?' Shots, ':' Shot, '):''}${p.wins} ${p.wins===1?'Sieg':'Siege'}</span></li>`).join('')}</ul>`:''}
  <div class="fuell"></div><button class="gross" data-a="toTone">Neue Runde</button><button class="leise" data-a="home">Zum Start</button></section>`;
}
/* Blätter über dem Spiel */
const showSheet=h=>{stop();sheet.innerHTML=`<section class="blatt">${h}</section>`;rand()};
const closeSheet=()=>{sheet.innerHTML='';draw()};
const sw=(k,t,s)=>`<button class="schalter" role="switch" aria-checked="${!!S.set[k]}" data-a="toggle" data-k="${k}"><span>${t}<small>${s}</small></span><i></i></button>`;
function settings(){showSheet(`<h1>Einstellungen</h1><div>${sw('countdown','Mitternachts-Countdown','Ab 23:50 Uhr an Silvester, um 0 Uhr Feuerwerk')}${sw('score','Punktestand','Schlücke, Shots und Siege mit Titeln am Ende')}${sw('sound','Sounds','Ticken, Knall und Jubel')}${sw('mission','Geheime Missionen','Jede Person bekommt am Anfang einen Auftrag')}${sw('bus','Busfahrer am Ende','Für die Person mit den wenigsten Schlücken')}${sw('exposed','Exposed','Geheime Abstimmung nach je zwei Karten, ab 3 Leuten')}${sw('pastel','Pastellfarben','Sanfte Farben in der ganzen App')}${sw('klar','Einfache Schrift','Schlicht und besser lesbar')}${sw('shots','Shotrunden','Selten und für alle, gegen eine Aufgabe tauschbar')}</div>
  <button class="sek" data-a="testSound">Ton testen</button><button class="sek" data-a="testNight">Countdown testen</button>
  <p style="font-size:15px">Geht der Bildschirm von selbst aus? iPhone-Einstellungen, Anzeige &amp; Helligkeit, Automatische Sperre auf „Nie“.</p><div class="fuell"></div><button class="gross" data-a="close">Fertig</button>`)}
function menu(){showSheet(`<h1>Menü</h1><h2>Wer spielt mit?</h2>${nameForm()}
  <h2>Intensität</h2><div class="kachel">${['Normal','Crashout'].map((t,i)=>`<button data-a="setCrash" data-v="${i}" aria-pressed="${S.crash===i}" style="${S.crash===i?'background:var(--kn);color:var(--knt)':''}">${t}</button>`).join('')}</div>
  <h2>Ton</h2><div class="kachel" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(TONES).map(([k,t])=>`<button data-a="setTone" data-v="${k}" aria-pressed="${S.tone===k}" style="${S.tone===k?`background:${color(k)};color:var(--ink)`:''}">${t[0]}</button>`).join('')}</div>
  <button class="sek" data-a="settings">Einstellungen</button><button class="sek" data-a="finish">Spiel beenden und Endstand zeigen</button><div class="fuell"></div><button class="gross" data-a="close">Weiterspielen</button>`)}
function minis(){showSheet(`<h1>Minispiele</h1><p>Sucht euch eins aus und spielt es direkt.</p><div class="kachel">${Object.entries(MINI).map(([k,m])=>`<button data-a="one" data-v="${k}" ${S.P.length<(m.min||2)?'disabled':''}>${m.name}${S.P.length<(m.min||2)?`<br><small>ab ${m.min} Leuten</small>`:''}</button>`).join('')}</div><div class="fuell"></div><button class="gross" data-a="close">Zurück</button>`)}

/* ---------- Minispiele ---------- */
const MINI={
  exposed:{name:'Exposed',n:8,min:3,fix:1},
  bus:{name:'Busfahrer',n:1,fix:1,how:w=>`${w[0]} ${S.cur.solo?'fährt Bus':'hat am wenigsten getrunken und muss Bus fahren'}. Vier verdeckte Karten, vier Fragen. Pro Karte ein Schluck: Liegst du bei der dritten falsch, trinkst du <u>3 Schlücke</u> und fängst mit neuen Karten von vorn an. Alles richtig oder ${TRIPS} Fahrten, dann ist Schluss.`,run:busfahrer},
  bombe:{name:'Zeitbombe',n:1,how:w=>`${w[0]} fängt an. Nennt etwas Passendes zur Kategorie und gebt das Handy schnell weiter. Bei wem es knallt, trinkt <u>${sips(amount(3))}</u>.`,run:bombe},
  duell:{name:'Reaktionsduell',n:2,how:w=>`${w[0]} gegen ${w[1]}. Legt das Handy zwischen euch, jede Person sitzt an einer kurzen Seite. Sobald eure Hälfte aufleuchtet, tippt ihr drauf. Zu früh zählt als verloren. Wer verliert, trinkt <u>${sips(amount(2))}</u>.`,run:duell},
  rad:{name:'Glücksrad',n:1,how:w=>`${w[0]} dreht. Mal entscheidet das Rad, wen es trifft, mal, was passiert.`,run:rad},
  karte:{name:'Höher oder tiefer',n:1,how:w=>`${w[0]} rät, ob die nächste Karte höher oder tiefer ist. Mit jedem Treffer steigt der Einsatz. Aussteigen heißt verteilen, falsch raten heißt trinken.`,run:hoeher},
  stopp:{name:'Stopp bei 10',n:4,how:w=>`${w.join(', ')} ${w.length>1?'sind':'ist'} dran. Stoppt die Uhr bei genau 10 Sekunden. Ab Sekunde 3 seht ihr nichts mehr. Wer am weitesten danebenliegt, trinkt <u>${sips(amount(3))}</u>.`,run:stopp},
  tipp:{name:'Tipp-Sprint',n:4,how:w=>`${w.join(', ')} sind dran. Wer tippt in 5 Sekunden am häufigsten? Mit den wenigsten Treffern trinkt man <u>${sips(amount(2))}</u>.`,run:tipp},
  impostor:{name:'Impostor',n:8,min:3,how:()=>`Alle sehen geheim dasselbe Wort, nur der Impostor nicht. Er bekommt einen kleinen Tipp und muss bluffen. Reihum sagt jede Person ein Wort dazu, dann stimmt ihr ab.`,run:impostor},
  tabu:{name:'Tabu',n:1,ok:'Wort zeigen',how:w=>`${w[0]} erklärt. Nimm das Handy so, dass nur du es siehst. Erkläre das Wort, ohne die verbotenen Wörter zu sagen. Achtung: Sobald du auf „Wort zeigen“ tippst, laufen die 20 Sekunden. Wird es erraten, verteilst du <u>${sips(amount(3))}</u>. Sonst trinkst du sie.`,run:tabu},
  pferde:{name:'Pferderennen',n:8,how:()=>`Alle setzen nacheinander Schlücke auf ein Pferd. Wer auf das Siegerpferd gesetzt hat, verteilt den Einsatz. Alle anderen trinken ihren Einsatz selbst.`,run:pferde},
  korken:{name:'Korken-Roulette',n:8,how:()=>`Eine der Flaschen steht unter Druck. Tippt reihum eine an und gebt das Handy weiter. Bei wem der Korken knallt, trinkt <u>${sips(amount(3))}</u>.`,run:korken},
  schaetz:{name:'Schätzfrage',n:8,how:()=>`Alle geben nacheinander ihren Tipp ein, ohne ihn zu verraten. Wer am weitesten danebenliegt, trinkt <u>${sips(amount(3))}</u>.`,run:schaetz},
  kette:{name:'Merkkette',n:1,how:w=>`${w[0]} schaut genau hin: Die Felder leuchten nacheinander auf, dann tippst du sie in derselben Reihenfolge nach. Die Kette wird immer länger. Bei einem Fehler trinkst du <u>${sips(amount(2))}</u>. Schaffst du 8 Felder, verteilst du <u>${sips(amount(3))}</u>.`,run:kette},
  stirn:{name:'Stirnraten',n:1,how:w=>`${w[0]} hält das Handy quer an die Stirn. Die anderen erklären die Begriffe und tippen auf den Bildschirm. Bei 5 Treffern in 45 Sekunden ist sofort Schluss und es verteilt ${w[0]} <u>${sips(amount(3))}</u>, sonst trinkt ${w[0]} sie.`,run:stirn}
};
function newMini(g){
  if(!g){const can=k=>!MINI[k].fix&&S.P.length>=(MINI[k].min||2);S.bag=S.bag.filter(k=>MINI[k]&&can(k));if(!S.bag.length)S.bag=mix(Object.keys(MINI).filter(can));g=S.bag.pop()}
  return {k:'mini',g,who:g==='bus'&&S.n>=S.len&&S.live?[P(S.fahrer)?S.fahrer:lowest()]:MINI[g].n===8?mix(S.P).map(p=>p.id):pickPlayers(Math.min(MINI[g].n,S.P.length))};
}
function frame(h,cls=''){app.innerHTML=`<section class="seite spiel ${cls}">${h}</section>`;fit()}
/* Kartentext so groß wie möglich, aber immer vollständig sichtbar */
function fit(){const k=$('.karte'),t=k?.querySelector('.text');if(!t)return;
  const high=()=>{const c=[...k.children].filter(x=>x.tagName!=='svg');return c.reduce((a,x)=>a+x.offsetHeight+10,-2)>k.clientHeight||t.scrollWidth>t.clientWidth+1};
  for(let f=parseFloat(getComputedStyle(t).fontSize);f>16&&high();f--)t.style.fontSize=f-1+'px'}
document.fonts?.ready.then(fit);addEventListener('resize',fit);
function miniIntro(){
  stop();const c=S.cur;if(c.g==='exposed'&&(c.done||S.P.length>2))return exposed();if(c.done)return result(...c.res);
  const solo=c.solo;if(c.who.some(id=>!P(id))||(MINI[c.g].n===8?c.who.length!==S.P.length:c.who.length<Math.min(MINI[c.g].n,2))||S.P.length<(MINI[c.g].min||2))S.cur=newMini(S.P.length<(MINI[c.g].min||2)?null:c.g);
  if(solo)S.cur.solo=1;
  const x=S.cur,m=MINI[x.g];
  frame(`${top_()}<div class="karte">${ART.stern}<p class="art">Minispiel</p><h2>${m.name}</h2><p class="text lang">${m.how(x.who.map(nm))}</p></div><div class="unten"><button data-a="back" ${S.hist.length?'':'disabled'}>Zurück</button><button data-a="skip">Überspringen</button><button class="weiter" data-a="play">${m.ok||'Start'}</button></div>`,'neu');clock();
}
/* Ergebnis: verlierer trinken n, gewinner bekommen einen Sieg. Zählt automatisch. */
function result(head,text,{lose=[],n=0,win=[],pay=[]}={}){
  stop();const c=S.cur;
  if(!c.done){c.done=1;c.res=[head,text];rand();lose.forEach(id=>drink(id,n));pay.forEach(([id,x])=>drink(id,x));win.forEach(id=>drink(id,1,'wins'));save()}
  frame(`${top_()}<div class="karte">${ART.stern}<h2>${head}</h2><p class="text">${text}</p></div><div class="unten">${c.g==='bus'&&!c.solo?'':'<button data-a="again">Nochmal</button>'}<button class="weiter" data-a="${c.solo?'soloEnd':'next'}">Weiter</button></div>`,'neu');clock();
}
const u=t=>`<u>${t}</u>`;
const area=(h,bg)=>{app.innerHTML=`<section class="seite spiel"><button class="flaeche" style="background:${bg||'var(--ton)'}">${h}</button></section>`;return $('.flaeche')};
/* Handy weitergeben, dann f() */
function pass(id,why,f,l='Bereit'){frame(`<div class="mitte"><p class="klein" style="font-weight:800">Handy an</p><h2 style="font-size:clamp(44px,14vw,62px)">${nm(id)}</h2><p style="font-weight:700">${why}</p></div><button class="gross" id="ok" style="background:var(--ink);color:var(--gold)">${l}</button>`);
  const t=performance.now();$('#ok').onclick=()=>{if(performance.now()-t>350)f()}}

function bombe(){
  const pot=Math.random()<.5?'normal':S.tone,cat=pull('bombe-'+pot,BOMB[pot]),total=14000+rnd(22000),t0=performance.now();busy=true;
  frame(`<div class="mitte tickt">${BOMBE}<p style="font-weight:800">Nennt</p><h2 style="font-size:clamp(34px,10.5vw,48px)">${cat}</h2></div>`);
  let tock=0;
  each(60,()=>{const t=performance.now()-t0;
    if(t>=total){stop();snd.boom();app.innerHTML='<section class="seite" style="background:#fff"></section>';
      after(220,()=>{frame(`<div class="mitte"><h2 style="font-size:88px">Bumm!</h2><p class="text" style="font-weight:800;font-size:22px">Wer hatte das Handy?</p></div><div class="pick" style="margin-bottom:12px">${S.P.map(p=>`<button data-id="${p.id}">${esc(p.name)}</button>`).join('')}</div>`);
        document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>result('Bumm!',`${u(nm(+b.dataset.id))} trinkt ${u(sips(amount(3)))}.`,{lose:[+b.dataset.id],n:amount(3)}))});return}
    if(t>tock){snd.tick();tock=t+Math.max(130,900*(1-t/total))}});
}
function duell(){
  const [a,b]=S.cur.who;busy=true;let go=0,over=false;
  app.innerHTML=`<section class="seite spiel" id="arena"><button class="haelfte oben" data-w="1"><span>${nm(b)}<br>Warten …</span></button><button class="haelfte unterh" data-w="0"><span>${nm(a)}<br>Warten …</span></button></section>`;
  const halves=document.querySelectorAll('.haelfte');rand('#0c3b2e','#05261d');
  after(1800+rnd(4200),()=>{go=performance.now();$('#arena').classList.add('los');rand('#ffffff',S.set.pastel?'#f7e3a3':'#f6c945');halves.forEach(h=>h.firstChild.textContent='Jetzt!');snd.go()});
  halves.forEach(h=>h.addEventListener('pointerdown',e=>{e.preventDefault();if(over)return;over=true;
    const me=+h.dataset.w,early=!go,w=S.cur.who[early?1-me:me],l=S.cur.who[early?me:1-me],ms=Math.round(performance.now()-go);
    early?snd.bad():snd.yay();
    after(350,()=>result(early?'Zu früh!':`${nm(w)} gewinnt`,`${early?'':`Reaktion: ${ms} Millisekunden. `}${u(nm(l))} trinkt ${u(sips(amount(2)))}.`,{lose:[l],n:amount(2),win:[w]}))}));
}
function rad(){
  const a=S.cur.who[0],names=Math.random()<.5;
  const F=names?S.P.map(p=>[p.name,[p.id],amount(3),`${u(nm(p.id))} trinkt ${u(sips(amount(3)))}.`])
   :[['Trinken',[a],amount(2),`${u(nm(a))} trinkt ${u(sips(amount(2)))}.`],['Verteilen',[],0,`${u(nm(a))} verteilt ${u(sips(amount(3)))}.`],['Alle',S.P.map(p=>p.id),amount(1),`Alle trinken ${u(sips(amount(1)))}.`],['Glück',[],0,`Nichts passiert. ${u(nm(a))} darf sich freuen.`],['Doppelt',[a],amount(2)*2,`${u(nm(a))} trinkt ${u(sips(amount(2)*2))}.`],['Andere',S.P.filter(p=>p.id!==a).map(p=>p.id),amount(2),`Alle außer ${u(nm(a))} trinken ${u(sips(amount(2)))}.`],['Wasser',[],0,`${u(nm(a))} trinkt ein Glas Wasser.`],['Tauschen',[],0,`${u(nm(a))} tauscht den Platz mit einer Person nach Wahl.`]];
  const n=F.length,s=360/n,cols=S.set.pastel?['#3f6b5e','#fff6dc','#f7e3a3','#d9727f']:['#05261d','#fff6dc','#f6c945','#d3122f'],xy=d=>{const r=(d-90)*Math.PI/180;return`${(100*Math.cos(r)).toFixed(2)} ${(100*Math.sin(r)).toFixed(2)}`};
  frame(`${top_()}<div class="mitte"><h2 style="font-size:34px">${names?'Wen trifft es?':'Was passiert?'}</h2><div class="rad"><svg viewBox="-104 -104 208 208"><circle r="104" fill="#12100c"/>${F.map((f,i)=>{const ci=n%4===1&&i===n-1?1:i%4,big=n===2?'0 1 1':'0 0 1';return`<path fill="${cols[ci]}" d="M0 0L${xy(i*s)}A100 100 ${s>180?'0 1 1':'0 0 1'} ${xy((i+1)*s)}z"/><text transform="rotate(${i*s+s/2-90}) translate(92 0)" text-anchor="end" dominant-baseline="central" font-family="Figtree,sans-serif" font-weight="800" font-size="13" fill="${ci===1||ci===2?'#12100c':'#fff6dc'}">${esc(f[0])}</text>`}).join('')}<circle r="12" fill="#12100c"/></svg></div></div><button class="gross" id="dreh" style="background:var(--ink);color:var(--gold)">Drehen</button>`);
  $('#dreh').onclick=e=>{if(busy)return;busy=true;e.target.disabled=true;const i=rnd(n),off=(Math.random()-.5)*s*.7;
    $('.rad svg').style.transform=`rotate(${360*6-(i*s+s/2)+off}deg)`;
    for(let k=0,t=0;k<30;k++){t+=35+k*k*.28;after(t,snd.tick)}
    after(4500,()=>{snd.yay();result(names?'Getroffen':F[i][0],F[i][3],{lose:F[i][1],n:F[i][2]})})};
}
function hoeher(){
  const a=S.cur.who[0],max=S.crash?6:4,L=['2','3','4','5','6','7','8','9','10','B','D','K','A'];let pot=amount(1),streak=0;
  const deck=mix([...Array(39).keys()]);let cur=deck.pop();
  const face=c=>`<div class="spielkarte ${c%3<2?'rot':''}">${L[Math.floor(c/3)]}${SUIT[c%3]}</div>`;
  const show=msg=>{frame(`${top_()}<div class="mitte"><p style="font-weight:800;font-size:19px">${msg}</p>${face(cur)}<p style="font-weight:800;font-size:19px">Einsatz: ${sips(pot)}</p></div><div class="zwei"><button data-d="1">Höher</button><button data-d="-1">Tiefer</button></div><button class="raus" id="raus" ${streak?'':'disabled'}>Aussteigen<small>${streak?`und ${sips(pot)} verteilen`:'erst nach einem Treffer'}</small></button>`);
    document.querySelectorAll('.zwei button').forEach(b=>b.onclick=()=>guess(+b.dataset.d));$('#raus').onclick=win};
  const win=()=>{snd.yay();result('Stark!',`${u(nm(a))} verteilt ${u(sips(pot))}.`,{win:[a]})};
  const guess=d=>{const nx=deck.pop(),q=Math.floor(nx/3)-Math.floor(cur/3);cur=nx;
    if(!q)return show('Gleich hoch, zählt nicht. Nochmal!');
    if(q*d>0){streak++;if(pot>=max){win();return}pot++;snd.go();show('Richtig! Weiter oder aussteigen?')}
    else{snd.bad();busy=true;frame(`${top_()}<div class="mitte"><h2 style="font-size:52px">Daneben</h2>${face(cur)}</div>`);after(1300,()=>result('Daneben',`${u(nm(a))} trinkt ${u(sips(pot))}.`,{lose:[a],n:pot}))}};
  show(`${nm(a)}, höher oder tiefer?`);
}
function ranking(rows,best,worst,n,h){ // rows: [id, Zahl, Text], sortiert von gut nach schlecht
  const lose=rows.filter(r=>r[1]===rows[rows.length-1][1]).map(r=>r[0]),tie=lose.length===rows.length,w=rows.filter(r=>r[1]===rows[0][1]).map(r=>r[0]);
  snd.yay();result(h,`<span class="liste" style="display:block">${rows.map(r=>`<span style="display:flex;justify-content:space-between"><span>${nm(r[0])}</span><span>${r[2]}</span></span>`).join('')}</span><br>${tie?'Gleichstand! Alle trinken':lose.map(x=>u(nm(x))).join(' und ')+(lose.length>1?' trinken':' trinkt')} ${u(sips(n))}.`,{lose,n,win:tie?[]:w});
}
function stopp(){
  const ids=S.cur.who,rows=[];
  const turn=i=>{if(i>=ids.length)return ranking(rows.sort((a,b)=>a[1]-b[1]),0,0,amount(3),'Zeit genommen');
    pass(ids[i],'Tippe, wenn du glaubst, dass 10 Sekunden um sind.',()=>{
      busy=true;const t0=performance.now(),el=area('<span class="riesig">0,0</span><span style="font-weight:800;font-size:20px">Tippen zum Stoppen</span>'),z=el.firstChild;
      const off=each(50,()=>{const t=(performance.now()-t0)/1000;z.textContent=t<3?t.toFixed(1).replace('.',','):'?'});
      el.addEventListener('pointerdown',e=>{e.preventDefault();const t=(performance.now()-t0)/1000;if(t<1||busy==='x')return;busy='x';off();
        const f=t.toFixed(2);z.textContent=f.replace('.',',');z.style.fontSize='88px';el.lastChild.textContent=Math.abs(t-10)<.3?'Wahnsinn!':t<10?'Zu früh':'Zu spät';snd.go();
        rows.push([ids[i],Math.round(Math.abs(t-10)*100),f.replace('.',',')+' s']);after(1700,()=>turn(i+1))});
    },'Uhr starten')};turn(0);
}
function tipp(){
  const ids=S.cur.who,rows=[];
  const turn=i=>{if(i>=ids.length)return ranking(rows.sort((a,b)=>b[1]-a[1]),0,0,amount(2),'Ausgetippt');
    pass(ids[i],'Tippe 5 Sekunden lang, so schnell du kannst. Die Zeit läuft ab dem ersten Tipp.',()=>{
      let n=0,open=true;busy=true;const el=area('<span class="riesig">0</span><span style="font-weight:800;font-size:20px">Los!</span>');
      el.addEventListener('pointerdown',e=>{e.preventDefault();if(!open)return;n++;el.firstChild.textContent=n;
        if(n===1){const end=performance.now()+5000;each(100,()=>{const l=(end-performance.now())/1000;if(!open)return;
          if(l<=0){open=false;snd.boom();el.lastChild.textContent='Stopp!';rows.push([ids[i],n,n+' Tipps']);after(1500,()=>turn(i+1))}else el.lastChild.textContent=Math.ceil(l)+' Sekunden'})}});
    })};turn(0);
}
function impostor(){
  const ids=S.cur.who.filter(P),imp=ids[rnd(ids.length)],[w,tip]=pull('impostor',SECRET).split('|'),first=ids[rnd(ids.length)];
  const turn=i=>{if(i>=ids.length)return talk();const me=ids[i]===imp;
    pass(ids[i],'Schau dir den nächsten Bildschirm allein an.',()=>{frame(`<div class="mitte"><p style="font-weight:800">${me?'Du bist der':'Das Wort'}</p><h2 style="overflow-wrap:anywhere">${me?'Impostor':w}</h2><p style="font-weight:700">${me?`Dein Tipp: ${tip}. Lass dir nichts anmerken.`:'Merken, nicht verraten.'}</p></div><button class="gross" id="ok" style="background:var(--ink);color:var(--gold)">Verdecken</button>`);$('#ok').onclick=()=>turn(i+1)},'Aufdecken')};
  const all=ids.filter(i=>i!==imp),known=`${u(nm(imp))} war der Impostor, das Wort war „${w}“. `;
  const lost=h=>{snd.bad();result(h,`${known}Alle außer ${nm(imp)} trinken ${u(sips(amount(2)))}.`,{lose:all,n:amount(2),win:[imp]})};
  const talk=()=>{frame(`${top_()}<div class="karte"><h2>Wer ist es?</h2><p class="text lang">${u(nm(first))} fängt an. Sagt reihum ein Wort dazu, zwei Runden lang. Zeigt dann auf 3 auf die verdächtige Person und tippt sie hier an.</p></div><div class="pick">${ids.map(id=>`<button data-id="${id}">${nm(id)}</button>`).join('')}</div>`);
    document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>+b.dataset.id===imp?caught():lost('Falsch geraten'))};
  const caught=()=>{snd.yay();frame(`${top_()}<div class="karte"><h2>Erwischt!</h2><p class="text lang">${u(nm(imp))} hat noch eine Chance: Sag laut, welches Wort die anderen hatten. War das richtig?</p></div><div class="zwei"><button id="ja">Richtig</button><button id="nein">Falsch</button></div>`);
    $('#ja').onclick=()=>lost('Doch gerettet');$('#nein').onclick=()=>{snd.yay();result('Überführt!',`${known}${nm(imp)} trinkt ${u(sips(amount(3)))}.`,{lose:[imp],n:amount(3),win:all})}};
  turn(0);
}
function tabu(){
  const a=S.cur.who[0],pot=Math.random()<.5?'harmlos':S.tone,[w,no]=pull('tabu-'+pot,TABU[pot]).split('|');busy=true;
  frame(`<div class="mitte"><p id="z" style="font-weight:800;font-size:24px">20</p><h2 style="overflow-wrap:anywhere">${w}</h2><p style="font-weight:800">Verboten</p><p class="tabu">${no.split(',').map(x=>`<span>${x}</span>`).join('')}</p></div><div class="zwei"><button id="ja">Erraten</button><button id="nein">Verbotenes Wort</button></div>`,'tabuf');
  const end=performance.now()+20000;let last=20;
  const lose=h=>{result(h,`Das Wort war „${w}“. ${u(nm(a))} trinkt ${u(sips(amount(3)))}.`,{lose:[a],n:amount(3)})};
  $('#ja').onclick=()=>{snd.yay();result('Erraten!',`${u(nm(a))} verteilt ${u(sips(amount(3)))}.`,{win:[a]})};
  $('#nein').onclick=()=>{snd.bad();lose('Verboten!')};
  each(100,()=>{const l=Math.max(0,Math.ceil((end-performance.now())/1000));if(l!==last){last=l;$('#z').textContent=l;if(l<6&&l)snd.tick()}if(!l){snd.boom();lose('Zeit um')}});
}
const HORSE=c=>`<svg viewBox="0 0 120 80"><g fill="${c}"><path d="M20 34c14-9 40-8 56-4 6-10 12-20 22-25l3-5 4 6c7 5 12 13 14 20l-6 5c-6-3-11-4-15-3-3 9-6 19-14 24l14 11-7 15-6-3 3-9-20-11c-10 2-20 2-28 0L26 66l3 12h-8l-5-15 11-14c-5-4-8-9-7-15z"/><path d="M22 32C12 28 5 34 1 46c6-6 12-6 19-4z"/></g></svg>`;
const HORSES=[['Blitz','#12100c'],['Konfetti','#b3122b'],['Prosecco','#fff6dc'],['Schnecke','#155c46']];
function pferde(){
  const ids=S.cur.who.filter(P),bets=[];let lv=1;
  const on=k=>bets.filter(b=>b[1]===k).map(b=>`<span>${nm(b[0])} <em>${b[2]}</em></span>`).join(' ');
  const bet=i=>{if(i>=ids.length)return race();const show=()=>{
    frame(`<div class="mitte"><p style="font-weight:800">Es setzt</p><h2>${nm(ids[i])}</h2><div class="stufen">${[1,2,3].map(l=>`<button data-l="${l}" aria-pressed="${l===lv}" class="${l===lv?'an':''}">${sips(amount(l))}</button>`).join('')}</div></div><div class="pick pferdwahl">${HORSES.map((h,k)=>`<button data-h="${k}">${HORSE(h[1])}${h[0]}<small>${on(k)}</small></button>`).join('')}</div>`);
    document.querySelectorAll('.stufen button').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;show()});
    const t=performance.now();document.querySelectorAll('.pferdwahl button').forEach(b=>b.onclick=()=>{if(performance.now()-t<250)return;bets.push([ids[i],+b.dataset.h,amount(lv)]);snd.tick();lv=1;bet(i+1)})};show()};
  const race=()=>{busy=true;frame(`<div class="bahnen">${HORSES.map((h,k)=>`<div><b>${h[0]}</b><small>${on(k)}</small><i>${HORSE(h[1])}</i></div>`).join('')}</div>`,'rennen');
    const els=[...document.querySelectorAll('.bahnen i')],x=[0,0,0,0],v=[1,1,1,1];let steps=0,won=-1;
    after(900,()=>{snd.go();each(60,()=>{if(won>=0)return;if(steps++%8===0)for(let k=0;k<4;k++)v[k]=.35+Math.random()*1.25;if(steps%5===0)snd.tick();
      x.forEach((_,k)=>{x[k]+=v[k];els[k].style.left=`calc((100% - 78px) * ${Math.min(1,x[k]/100)})`});
      const m=Math.max(...x);if(m>=100){won=x.indexOf(m);snd.yay();after(1300,done)}})});
    const done=()=>{const W=bets.filter(b=>b[1]===won),L=bets.filter(b=>b[1]!==won),l=b=>`${u(nm(b[0]))} ${b[2]}`;
      result(`${HORSES[won][0]} gewinnt`,`${W.length?`Schlücke verteilen: ${W.map(l).join(', ')}.`:'Niemand lag richtig.'}${L.length?`<br>Schlücke trinken: ${L.map(l).join(', ')}.`:' Niemand trinkt.'}`,{pay:L.map(b=>[b[0],b[2]]),win:W.map(b=>b[0])})}};
  bet(0);
}
const BOTTLE='<svg viewBox="0 0 60 150"><path class="k" fill="#d9a25f" d="M21 4c0-5 18-5 18 0v14H21z"/><path fill="#f6c945" d="M22 16h16v30H22z"/><path fill="#0c5a41" d="M22 46h16c0 16 14 20 14 40v60H8V86c0-20 14-24 14-40z"/><path fill="#fff6dc" d="M8 96h44v30H8z"/></svg>';
function korken(){
  const ids=S.cur.who.filter(P),n=Math.min(10,Math.max(6,ids.length+2)),bad=rnd(n);let t=0,off=false,last=0;busy=true;
  frame(`${top_()}<div class="mitte ganz"><h2 id="dran" style="font-size:34px!important"></h2><div class="regal">${[...Array(n)].map((_,i)=>`<button data-i="${i}" aria-label="Flasche ${i+1}">${BOTTLE}</button>`).join('')}</div></div>`);
  const who=()=>ids[t%ids.length],say=()=>$('#dran').textContent=`${P(who()).name}, such dir eine Flasche aus`;say();
  document.querySelectorAll('.regal button').forEach(b=>b.onclick=()=>{const now=performance.now();if(off||now-last<350)return;last=now;b.disabled=true;
    if(+b.dataset.i===bad){off=true;const x=who();b.className='knall';snd.cork();snd.boom();$('#dran').textContent='Peng!';after(1200,()=>result('Peng!',`${u(nm(x))} trinkt ${u(sips(amount(3)))}.`,{lose:[x],n:amount(3)}))}
    else{b.className='leer';snd.tick();t++;say()}});
}
/* Exposed: Frage, geheime Stimmen reihum, Auflösung. Der Stand steckt in S.cur und übersteht Unterbrechungen. */
function exposed(){
  const c=S.cur;c.q??=pull('ex-'+S.tone,EXPOSED[S.tone]);
  if(!c.done&&(c.who.length!==S.P.length||c.who.some(id=>!P(id)))){c.who=mix(S.P).map(p=>p.id);c.v=null}
  save();const act2=(a,l,cls='')=>`<button class="${cls}" data-a="${a}">${l}</button>`;
  const page=(l,r,cls='')=>{app.innerHTML=`<section class="seite spiel exp ${cls}">${top_()}<div class="exl">${l}</div><div class="exr">${r}</div></section>`;clock()};
  if(!c.v){page(`<b class="stempel">Exposed</b><h2 class="${c.q.length>58?'lang':''}">${c.q}</h2><p>Stimmt geheim ab. Wer die meisten Stimmen bekommt, trinkt ${u(sips(amount(3)))}.</p>`,`<div class="auge">${EYE}</div><div class="unten">${act2('skip','Überspringen')}<button class="weiter" id="ab">Abstimmen</button></div>`,'neu');
    $('#ab').onclick=()=>{c.v=[];exposed()};return}
  if(!c.done&&c.v.length<c.who.length){const me=c.who[c.v.length],t0=performance.now();
    page(`<p class="fr">${c.q}</p><h2>${nm(me)}</h2><p>Du bist dran. Tippe geheim auf einen Namen und gib das Handy weiter.</p><div class="punkte" aria-label="${c.v.length} von ${c.who.length} Stimmen">${c.who.map((_,i)=>`<i class="${i<c.v.length?'an':''}"></i>`).join('')}</div>`,`<div class="wahlen">${S.P.map(p=>`<button data-id="${p.id}">${p.id===me?'Ich selbst':esc(p.name)}</button>`).join('')}</div>`,'neu');
    document.querySelectorAll('.wahlen button').forEach(b=>b.onclick=()=>{if(performance.now()-t0<450)return;c.v.push([me,+b.dataset.id]);snd.tick();exposed()});return}
  const cnt=id=>c.v.filter(v=>v[1]===id).length,rows=c.who.map(id=>[id,cnt(id)]).sort((a,b)=>b[1]-a[1]),max=rows[0][1],top=rows.filter(x=>x[1]===max).map(x=>x[0]),n=amount(3);
  if(!c.done){page(`<b class="stempel">Exposed</b><h2>Alle Stimmen sind da</h2><p>Legt das Handy in die Mitte. Wen hat es erwischt?</p>`,`<div class="auge">${EYE}</div><div class="unten"><button class="weiter" id="auf">Auflösen</button></div>`,'neu');
    $('#auf').onclick=()=>{busy=true;page('<h2 class="trommel">Und es ist …</h2>',`<div class="auge">${EYE}</div>`);for(let i=0;i<14;i++)after(i*105,()=>tone(150+i*9,.08,'triangle',.3));
      after(1600,()=>{c.done=1;top.forEach(id=>drink(id,n));snd.boom();snd.yay();stop();exposed()})};return}
  const names=top.map(nm).join(top.length===2?' und ':', ');
  page(`<b class="stempel">Exposed</b><h2 class="${names.length>14?'viele':'solo'}">${names}</h2><p class="fr">${c.q}</p><p>${top.length>1?'Gleichstand! Ihr trinkt jeweils':'Du trinkst'} ${u(sips(c.open?n*2:n))}.</p>${c.open?`<p class="wer2">${top.map(id=>`${top.length>1?`Für ${nm(id)}`:'Dafür gestimmt'}: ${c.v.filter(v=>v[1]===id).map(v=>v[0]===id?`${nm(id)} selbst`:nm(v[0])).join(', ')}`).join('<br>')}</p>`:''}`,
    `<ul class="stimmen">${rows.map(([id,k])=>`<li class="${k===max?'vorn':''}"><span>${nm(id)}</span><i><b style="width:${k/max*100}%"></b></i><em>${k}</em></li>`).join('')}</ul><div class="unten">${c.open?'':'<button id="wer">Doppelt trinken und sehen, wer es war</button>'}<button class="weiter" data-a="${c.solo?'soloEnd':'next'}">Weiter</button></div>`,'neu erg');
  if(!c.open)$('#wer').onclick=()=>{c.open=1;top.forEach(id=>drink(id,n));snd.bad();exposed()};
}
const EYE='<svg viewBox="0 0 200 130" aria-hidden="true"><path fill="#12100c" d="M4 72C34 26 66 10 100 10s66 16 96 62c-30 40-62 54-96 54S34 112 4 72z"/><path fill="#fff" d="M22 72c24-34 50-46 78-46s54 12 78 46c-24 28-50 40-78 40S46 100 22 72z"/><circle cx="100" cy="69" r="35" fill="#e4577f"/><circle cx="100" cy="69" r="18" fill="#12100c"/><circle cx="112" cy="57" r="8" fill="#fff"/></svg>';
/* Geheime Missionen: S.M[id]={t,who:[id,Ziel],st} mit st 0 offen, 1 geschafft, 2 erwischt */
const STAND=['offen','geschafft','erwischt'];
const other=id=>mix(S.P.filter(p=>p.id!==id))[0].id;
function missionFor(id){S.M??={};return S.M[id]??={t:pull('mis-'+S.tone,MISSION[S.tone]),who:[id,other(id)],st:0}}
const mText=m=>fill(m.t,m.who);
const big=(id,l)=>`<button class="gross" id="${id}" style="background:var(--ink);color:var(--gold)">${l}</button>`;
function deal(){
  const c=S.cur;if(c.i>=S.P.length)return next();const id=S.P[c.i].id,m=missionFor(id);save();
  frame(`<div class="mitte"><p style="font-weight:800">Geheime Mission für</p><h2 style="font-size:56px!important">${nm(id)}</h2><p style="font-weight:700">${c.i?'Schau dir deinen Auftrag allein an.':'Jede Person bekommt einen Auftrag, den niemand sonst sehen darf. Nimm das Handy und schau allein hin.'}</p></div>${big('ok','Auftrag zeigen')}<button class="leise" data-a="ohneMission">${c.i?'':'Ohne Missionen'}</button>`);
  const t=performance.now();$('#ok').onclick=()=>{if(performance.now()-t<350)return;
    frame(`<div class="mitte auftrag"><p style="font-weight:800">Dein Auftrag</p><h2>${mText(m)}</h2><p style="font-weight:700">Geschafft: Du verteilst ${sips(amount(3))}. Erwischt: Du trinkst ${sips(amount(3))}. Melden könnt ihr es jederzeit oben unter „Missionen“.</p></div>${big('ok','Verdecken')}`);
    $('#ok').onclick=()=>{c.i++;deal()}};
}
const mSheet=h=>showSheet(`<h1 class="regelblatt">Geheime Missionen</h1>${h}`);
function missionen(){mSheet(`<p>Tippe auf deinen Namen, um deinen Auftrag anzusehen oder zu melden. Wer jemanden zu Unrecht verdächtigt, trinkt ${sips(amount(1))}.</p><div class="kachel mk">${S.P.filter(p=>S.M[p.id]).map(p=>`<button data-a="mission" data-id="${p.id}" ${S.M[p.id].st?'disabled':''}>${esc(p.name)}<br><small>${STAND[S.M[p.id].st]}</small></button>`).join('')}</div><div class="fuell"></div><button class="gross" data-a="close">Weiterspielen</button>`)}
function mission1(id,open){const m=S.M[id];mSheet(`<h2>${nm(id)}</h2>${open?`<p class="mt">${mText(m)}</p>`:`<button class="sek" data-a="mission" data-id="${id}" data-o="1">Auftrag ansehen (nur ${nm(id)})</button>`}
  <div class="kachel"><button data-a="mStand" data-id="${id}" data-v="1">Geschafft<br><small>${sips(amount(3))} verteilen</small></button><button data-a="mStand" data-id="${id}" data-v="2">Erwischt<br><small>${sips(amount(3))} trinken</small></button></div><div class="fuell"></div><button class="gross" data-a="missionen">Zurück</button>`)}
function setStand(id,v){const m=S.M[id];if(!m||m.st)return;m.st=v;v===1?drink(id,1,'wins'):drink(id,amount(3));S.hist=[];save();}
function bilanz(){
  const c=S.cur;frame(`${top_()}<div class="bil"><h2>Missionen aufgelöst</h2><p>Offene Aufträge kosten ${sips(amount(2))}. Doch geschafft? Dann antippen.</p><ul>${S.P.filter(p=>S.M[p.id]).map(p=>{const m=S.M[p.id];return`<li><button data-id="${p.id}" class="s${m.st}" ${m.st?'disabled':''}><b>${esc(p.name)} <em>${m.st?STAND[m.st]:`trinkt ${amount(2)}`}</em></b><span>${mText(m).replace(/<\/?u>/g,'')}</span></button></li>`}).join('')}</ul></div><div class="unten"><button class="weiter" id="ok">Weiter</button></div>`,'bilf');clock();
  document.querySelectorAll('.bil button').forEach(b=>b.onclick=()=>{setStand(+b.dataset.id,1);snd.yay();bilanz()});
  $('#ok').onclick=()=>{if(c.zahl)return;c.zahl=1;S.P.forEach(p=>{const m=S.M[p.id];if(m&&!m.st)drink(p.id,amount(2))});next()};
}
/* Busfahrer: vier verdeckte Karten. Karte = Farbe*13+Wert, Farben: Herz, Karo, Kreuz, Pik */
const TRIPS=6;
const lowest=()=>mix(S.P).sort((a,b)=>(a.sips||0)-(b.sips||0)||(a.shots||0)-(b.shots||0))[0].id;
const SUITS=[SUIT[0],SUIT[1],'<svg viewBox="0 0 100 100"><circle cx="50" cy="26" r="21"/><circle cx="26" cy="56" r="21"/><circle cx="74" cy="56" r="21"/><path d="M42 40h16v24c0 14 4 22 12 30H30c8-8 12-16 12-30z"/></svg>',SUIT[2]];
const FACES=['2','3','4','5','6','7','8','9','10','B','D','K','A'];
const STEPS=[['Rot oder schwarz?',['Rot','Schwarz'],k=>+(k[0]>25)],
  ['Höher oder niedriger als die erste Karte?',['Höher','Niedriger'],k=>{const d=k[1]%13-k[0]%13;return d>0?0:d<0?1:-1}],
  ['Dazwischen oder außerhalb?',['Dazwischen','Außerhalb'],k=>{const [a,b]=[k[0]%13,k[1]%13].sort((x,y)=>x-y),v=k[2]%13;return v===a||v===b?-1:v>a&&v<b?0:1}],
  ['Welches Symbol?',['Herz','Karo','Kreuz','Pik'],k=>Math.floor(k[3]/13)]];
function busfahrer(){
  const c=S.cur,a=c.who[0],fresh=()=>({k:mix([...Array(52).keys()]).slice(0,4),i:0,no:0});
  c.b??={...fresh(),t:1,sum:0};const b=c.b,n=b.i+1;save();               // Fehler bei Karte 3 = 3 Schlücke
  const card=(x,i)=>{const up=i<b.i||b.no&&i===b.i,s=Math.floor(x/13);return up?`<div class="spielkarte ${s<2?'rot':''} ${i===(b.no?b.i:b.i-1)?'neuk':''} ${b.no&&i===b.i?'falsch':''}">${FACES[x%13]}${SUITS[s]}</div>`:`<div class="spielkarte zu ${i===b.i?'dran':''}">${ART.stern}</div>`};
  const [q,o,f]=STEPS[Math.min(b.i,3)],same=b.no===2;
  frame(`${top_()}<div class="busk"><p><b>${nm(a)}</b>, Fahrt ${b.t} von ${TRIPS}</p><h2>${b.no?(same?'Gleich zählt als falsch. ':'Falsch! ')+`Trink ${sips(n)}`:q}</h2><div class="kreihe">${b.k.map(card).join('')}</div></div>
   <div class="bopt">${b.no?`<button id="neu">${b.t>=TRIPS?'Endstation':'Neue Fahrt'}</button>`:o.map((l,i)=>`<button data-i="${i}" class="${/Rot|Herz|Karo/.test(l)?'r':''}">${b.i===3?SUITS[i]:''}${l}</button>`).join('')}</div>`,'busf');clock();
  const t=performance.now();
  document.querySelectorAll('.bopt [data-i]').forEach(x=>x.onclick=()=>{if(performance.now()-t<250)return;const ok=f(b.k);
    if(ok===+x.dataset.i){b.i++;if(b.i===4){busfahrer();document.querySelector('.bopt').innerHTML='';snd.yay();busy=true;return after(1500,()=>result('Ausgestiegen!',`${u(nm(a))} hat in Fahrt ${b.t} alles richtig. Das Busfahren ist vorbei.${b.sum?` Getrunken: ${sips(b.sum)}.`:''}`,{win:[a]}))}snd.go()}
    else{b.no=ok<0?2:1;b.sum+=n;drink(a,n);snd.bad()}busfahrer()});
  if(b.no)$('#neu').onclick=()=>{if(performance.now()-t<250)return;if(b.t>=TRIPS)return result('Endstation',`${u(nm(a))} hat nach ${TRIPS} Fahrten ${u(sips(b.sum))} getrunken und darf endlich aussteigen.`);Object.assign(b,fresh(),{t:b.t+1});busfahrer()};
}
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function schaetz(){
  const ids=S.cur.who.filter(P),[q,sol,unit]=pull('schaetz',GUESS).split('|'),year=!unit,fmt=n=>year?String(n):num(n),rows=[];
  const turn=i=>{if(i>=ids.length)return done();let v='';
    frame(`<div class="mitte frage"><p style="font-weight:800">${nm(ids[i])} schätzt</p><h2>${q}</h2><p class="wert leer" id="v">Dein Tipp</p></div><div class="tasten">${[1,2,3,4,5,6,7,8,9,'Weg',0,'OK'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div>`);
    const show=()=>{$('#v').textContent=v?`${fmt(+v)} ${unit}`:'Dein Tipp';$('#v').classList.toggle('leer',!v)};
    document.querySelectorAll('.tasten button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
      if(k==='OK'){if(!v)return;rows.push([ids[i],Math.abs(v-sol),fmt(+v)]);snd.tick();return turn(i+1)}
      if(k==='Weg')v=v.slice(0,-1);else if(v.length<7)v=String(+(v+k));show()})};
  const done=()=>ranking(rows.sort((a,b)=>a[1]-b[1]),0,0,amount(3),`${year?'':'Es sind '}${fmt(sol)} ${unit}`.trim());
  turn(0);
}
function kette(){
  const a=S.cur.who[0],seq=[rnd(4),rnd(4)],f=[330,440,554,740];let at=0,open=false;busy=true;
  frame(`<div class="mitte frage"><p style="font-weight:800">${nm(a)}</p><h2 id="m">Zuschauen</h2><p class="wert" id="l"></p></div><div class="felder">${[0,1,2,3].map(i=>`<button data-i="${i}" aria-label="Feld ${i+1}"></button>`).join('')}</div>`,'kettef');
  const el=[...document.querySelectorAll('.felder button')],lit=i=>{el[i].classList.add('an');tone(f[i],.3,'triangle',.35);after(280,()=>el[i].classList.remove('an'))};
  const play=()=>{open=false;at=0;seq.push(rnd(4));$('#m').textContent='Zuschauen';$('#l').textContent=`${seq.length} Felder`;
    seq.forEach((x,i)=>after(700+i*480,()=>lit(x)));after(700+seq.length*480,()=>{open=true;$('#m').textContent='Nachtippen'})};
  el.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();if(!open)return;lit(i);
    if(seq[at]!==i){open=false;snd.bad();$('#m').textContent='Falsch!';return after(1100,()=>result('Falsch getippt',`${u(nm(a))} hat ${seq.length-1<3?'keine Kette':`${seq.length-1} Felder`} geschafft und trinkt ${u(sips(amount(2)))}.`,{lose:[a],n:amount(2)}))}
    if(++at===seq.length){open=false;if(seq.length>7){snd.yay();return after(500,()=>result('Superhirn!',`8 Felder geschafft! ${u(nm(a))} verteilt ${u(sips(amount(3)))}.`,{win:[a]}))}$('#m').textContent='Richtig!';after(700,play)}}));
  play();
}
function stirn(){
  const a=S.cur.who[0],words=mix(S.tone==='harmlos'?TERMS.harmlos:[...TERMS[S.tone],...mix(TERMS.harmlos).slice(0,20)]);let n=0,i=0;
  pass(a,'Handy an die Stirn, Bildschirm zu den anderen. Drei Sekunden nach dem Start geht es los.',()=>{busy=true;let c=3;
    frame('<div class="mitte"><span class="riesig" id="c">3</span></div>');snd.tick();
    const off=each(1000,()=>{if(--c){$('#c').textContent=c;snd.tick()}else{off();snd.go();run()}});
    const run=()=>{const end=performance.now()+45000;let last=45,lastTap=0;
      frame(`<div class="mitte" style="gap:20px"><p id="z" style="font-weight:800;font-size:22px">45</p><h2 id="w" style="font-size:clamp(42px,14vw,68px);overflow-wrap:anywhere;hyphens:auto"></h2></div><div class="zwei" style="height:34%"><button id="nein" style="height:100%;background:rgba(18,16,12,.16);color:var(--ink)">Weiter</button><button id="ja" style="height:100%">Richtig</button></div>`,'stirnf');
      const word=()=>$('#w').textContent=words[i++%words.length],tap=ok=>{const t=performance.now();if(t-lastTap<300)return;lastTap=t;if(ok&&++n>4){const l=Math.max(0,Math.ceil((end-t)/1000));snd.yay();return result('Geschafft!',`5 Treffer, ${l} ${l===1?'Sekunde':'Sekunden'} übrig. ${u(nm(a))} verteilt ${u(sips(amount(3)))}.`,{win:[a]})}ok?snd.go():snd.tick();word()};
      $('#ja').onclick=()=>tap(1);$('#nein').onclick=()=>tap(0);word();
      each(100,()=>{const l=Math.ceil((end-performance.now())/1000);if(l!==last&&l>=0){last=l;$('#z').textContent=l;if(l<6)snd.tick()}
        if(l<=0){snd.boom();result('Zeit um',`${n} Treffer, 5 waren nötig. ${u(nm(a))} trinkt ${u(sips(amount(3)))}.`,{lose:[a],n:amount(3)})}})};
  },'Start');
}

/* ---------- Mitternacht ---------- */
let test=0,nightOn='',raf=0,hidden=0;
const target=()=>{if(test)return test;const d=new Date();return d.getMonth()===11&&d.getDate()===31?+new Date(d.getFullYear()+1,0,1):d.getMonth()===0&&d.getDate()===1&&d.getHours()===0&&d.getMinutes()<5?+new Date(d.getFullYear(),0,1):0};
function clock(){const e=$('#uhr'),t=target(),l=t?Math.ceil((t-Date.now())/1000):0;if(!e)return;
  const h=S.set.countdown&&!test&&l>0&&l<=600?`Noch ${Math.floor(l/60)}:${String(l%60).padStart(2,'0')} bis Mitternacht`:'';
  if(e.textContent!==h){e.textContent=h;e.className=h?'anstoss':''}}
function midnight(){
  clock();const t=target();if(!t||(!S.set.countdown&&!test))return;
  const l=Math.ceil((t-Date.now())/1000);if(l>0&&hidden===t)return;
  const y=test?new Date().getFullYear()+(new Date().getMonth()===11?1:0):new Date(t).getFullYear();
  if(l>60||(!test&&S.party===y)&&l<=0)return;
  if(!nightOn){nightOn='zahl';if(busy&&S.screen==='game'){stop();miniOrCard()}
    night.className='da';rand();night.innerHTML='<p style="font-size:21px;font-weight:800">Gläser füllen, gleich ist es so weit</p><div class="zahl"></div><button class="leise" data-a="nightOff">Ausblenden</button>'}
  if(l>0){const z=night.querySelector('.zahl');if(z&&z.textContent!==String(l)){z.textContent=l;if(l<=10)snd.go();else snd.tick()}}
  else if(nightOn==='zahl'){nightOn='party';if(!test){S.party=y;save()}snd.boom();snd.yay();
    night.innerHTML=`<canvas></canvas><h1>Frohes neues Jahr ${y}!</h1><p style="font-size:20px;font-weight:700;margin-top:14px">Alle stoßen an und schauen sich dabei in die Augen.</p><button class="gross" data-a="nightOff">Weiterspielen</button>`;fireworks()}
}
const miniOrCard=()=>{S.screen==='game'&&draw()};
function nightOff(){hidden=test?0:target();test=0;nightOn='';cancelAnimationFrame(raf);night.className='';night.innerHTML='';rand()}
function fireworks(){
  const c=night.querySelector('canvas'),r=Math.min(devicePixelRatio||1,2),W=c.width=c.clientWidth*r,H=c.height=c.clientHeight*r,g=c.getContext('2d'),col=['#f6c945','#1fe0c4','#ff5c93','#ff8a1f','#fff6dc'];
  let ps=[],nextAt=0,last=performance.now(),booms=0;
  const f=now=>{const d=Math.min(40,now-last)/16;last=now;
    if(now>nextAt){nextAt=now+350+rnd(550);const x=W*(.12+Math.random()*.76),y=H*(.08+Math.random()*.5),k=col[rnd(5)],sp=(2.4+Math.random()*2.4)*r;
      for(let i=0;i<46;i++){const a=i/46*6.283,q=sp*(i%2?1:.62);ps.push({x,y,a:Math.cos(a)*q,b:Math.sin(a)*q,l:1,k})}
      if(booms++<25)noise(.6,.3,600)}
    g.clearRect(0,0,W,H);g.lineCap='round';g.lineWidth=2.6*r;
    ps=ps.filter(p=>p.l>0);for(const p of ps){p.x+=p.a*d;p.y+=p.b*d;p.a*=.975;p.b=p.b*.975+.035*r*d;p.l-=.013*d;g.globalAlpha=Math.max(0,p.l);g.strokeStyle=p.k;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.a*5,p.y-p.b*5);g.stroke()}
    raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
}

/* ---------- Bedienung ---------- */
function refreshNames(){sheet.innerHTML?menu():draw()}
let lastNext=0;
const act={
  home(){S.screen='home';draw()},toTone(){S.screen='tone';draw()},resume(){S.screen='game';draw()},
  tone(d){S.tone=d.v;S.screen='crash';draw()},crash(d){S.crash=+d.v;S.screen='len';draw()},toCrash(){S.screen='crash';draw()},len(d){S.len=+d.v;snd.cork();startGame()},
  next(){const t=performance.now();if(t-lastNext<400)return;lastNext=t;next()},skip(){const t=performance.now();if(t-lastNext<400)return;lastNext=t;next(true)},back,
  menu,settings,minis,close(){closeSheet()},toggle(d){S.set[d.k]=S.set[d.k]?0:1;draw();settings()},
  missionen,mission(d){mission1(+d.id,d.o)},mStand(d){const id=+d.id,v=+d.v;setStand(id,v);v===1?snd.yay():snd.bad();mSheet(`<h2>${nm(id)}: ${STAND[v]}!</h2><p class="mt">${mText(S.M[id])}</p><p>${nm(id)} ${v===1?'verteilt':'trinkt'} ${sips(amount(3))}.</p><div class="fuell"></div><button class="gross" data-a="close">Weiterspielen</button>`)},ohneMission(){S.M=null;next(true)},
  setCrash(d){S.crash=+d.v;save();menu()},setTone(d){S.tone=d.v;save();menu()},
  finish(){stop();finish()},
  rule(d){const r=S.rules[d.i];showSheet(`<h1 class="regelblatt">Aktive Regel</h1><p style="font-size:24px;font-weight:800;line-height:1.25">${fill(r.t,r.who).replace(/<\/?u>/g,'')}</p><p>Noch ${r.left} ${r.left===1?'Karte':'Karten'}. Danach sagt euch die App Bescheid.</p><div class="fuell"></div><button class="sek" data-a="ruleOff" data-i="${d.i}">Regel vorzeitig beenden</button><button class="gross" data-a="close">Weiterspielen</button>`)},
  ruleOff(d){S.rules.splice(d.i,1);closeSheet()},
  drank(d){const c=S.cur,id=+d.id,on=c.drank.includes(id),shot=c.k==='shot',n=shot?1:amount(cardOf(c).lv);
    drink(id,on?-n:n,shot?'shots':'sips');c.drank=on?c.drank.filter(x=>x!==id):[...c.drank,id];save();
    const b=document.querySelector(`.wer [data-id="${id}"]`);b.classList.toggle('an',!on);b.setAttribute('aria-pressed',!on);snd.tick()},
  timer(d,b){busy?0:cardTimer(b,+d.s)},
  play(){stop();MINI[S.cur.g].run()},again(){const c=S.cur;S.cur={...newMini(c.g),solo:c.solo,keep:c.keep};draw()},
  one(d){const keep=S.live?S.keep??JSON.stringify(S.cur):null;S.keep=keep;S.cur={...newMini(d.v),solo:1};S.P.forEach(p=>{p.sips??=0;p.shots??=0;p.wins??=0});S.hist=S.live?S.hist:[];sheet.innerHTML='';S.screen='game';draw()},
  soloEnd(){soloEnd()},
  del(d){const id=+d.id;if(S.live&&S.P.length<3){$('#nerr').textContent='Mindestens zwei Leute müssen mitspielen.';return}
    S.P=S.P.filter(p=>p.id!==id);S.rules=S.rules.filter(r=>!r.who.includes(id));if(S.M){delete S.M[id];for(const m of Object.values(S.M))if(m.who[1]===id)m.who[1]=other(m.who[0])}S.queue=S.queue.filter(q=>!q.who?.includes(id));S.hist=[];
    if(S.live&&S.cur?.k==='card'&&S.cur.who.includes(id))S.cur=drawCard();
    if(S.live&&S.cur?.k==='shot'&&S.cur.who.includes(id))S.cur=drawCard();
    save();refreshNames()},
  testSound(){wake();snd.yay()},testNight(){test=Date.now()+10000;midnight()},nightOff
};
function soloEnd(){stop();S.cur=S.keep?JSON.parse(S.keep):null;S.keep=null;S.screen='home';draw();minis()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');wake();if(!b||b.disabled)return;
  if((b.dataset.a==='skip'||b.dataset.a==='back')&&S.cur?.solo)return soloEnd();
  act[b.dataset.a](b.dataset,b)});
document.addEventListener('submit',e=>{e.preventDefault();const i=$('#name'),v=i.value.trim();if(!v)return;
  if(S.P.some(p=>p.name.toLowerCase()===v.toLowerCase())){$('#nerr').textContent='Den Namen gibt es schon.';return}
  const min=S.P.length?Math.min(...S.P.map(p=>p.turns||0)):0;
  S.P.push({id:1+Math.max(0,...S.P.map(p=>p.id)),name:v,sips:0,shots:0,wins:0,turns:min});S.hist=[];save();refreshNames();$('#name').focus()});
/* Nach der Tastatur bleibt die Seite auf dem iPhone manchmal verschoben */
addEventListener('focusout',()=>setTimeout(()=>{if(document.activeElement?.tagName!=='INPUT')scrollTo(0,0)},60));
for(const t of['gesturestart','dblclick','contextmenu'])document.addEventListener(t,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(busy&&S.screen==='game'&&!sheet.innerHTML)draw(),stop()}else{midnight();if(ac&&S.set.sound&&ac.state!=='running')ac.resume().catch(()=>{})}});
function boot(d){load(d);if(S.screen==='game'&&!S.cur)S.screen='home';draw();setInterval(midnight,100)}
window.claude?.hot?.snapshot?.(()=>S);
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>boot(d?.P?d:null));else boot();
</script>
</body>
</html>
