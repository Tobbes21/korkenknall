
/* ---------- Zustand ---------- */
const $=s=>document.querySelector(s), app=$('#bild'), sheet=$('#blatt'), night=$('#nacht');
const KEY='korkenknall1';
const TONES={harmlos:['Harmlos','Lustig, für jede Runde','#1fe0c4'],frech:['Frech','Peinliche Fragen und Sticheleien','#ff8a1f'],ab18:['Ab 18','Flirten und Anzügliches, nur für Erwachsene','#ff5c93']};
const SIPS={0:[0,1,2,3],1:[0,2,3,5]};           // Normal / Crashout
const EVERY={mini:5,water:12,shot:[40,25]};      // Abstände in Karten
const fresh=()=>({screen:'home',P:[],tone:'harmlos',crash:0,set:{countdown:1,score:1,sound:1,shots:1},deck:{},shotDeck:[],bag:[],cur:null,queue:[],rules:[],since:{mini:0,water:0,shot:0},n:0,live:0,hist:[],party:0});
let S=fresh();
const rnd=n=>Math.floor(Math.random()*n);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=id=>S.P.find(p=>p.id===id);
const nm=id=>esc(P(id)?.name??'Jemand');
const amount=l=>SIPS[S.crash][l];
const sips=n=>n+(n===1?' Schluck':' Schlucke');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function load(d){
  if(!d){try{d=JSON.parse(localStorage.getItem(KEY))}catch{}}
  if(d&&Array.isArray(d.P)){const f=fresh();S={...f,...d,set:{...f.set,...d.set}}}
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
function drawCard(){
  const all=DECK[S.tone], keys=S.rules.map(r=>r.k);
  const ok=i=>{const c=all[i];return c&&c.min<=S.P.length&&!(c.r&&(S.rules.length>1||keys.includes(c.k)||S.lastRule))};
  let d=S.deck[S.tone]||(S.deck[S.tone]=mix(all.keys()));
  let at=d.findIndex(ok);
  if(at<0){d=S.deck[S.tone]=mix(all.keys());at=d.findIndex(ok)}
  const i=d.splice(at,1)[0],c=all[i];
  S.lastRule=!!c.r;
  return {k:'card',i,tone:S.tone,who:pickPlayers(/\{B\}/.test(c.t+(c.e||''))?2:/\{A\}/.test(c.t)?1:0),drank:[]};
}
const cardOf=x=>x.k==='shot'?SHOT[x.i]:DECK[x.tone][x.i];

/* ---------- Ablauf ---------- */
function startGame(){Object.assign(S,{screen:'game',live:1,cur:null,queue:[],rules:[],hist:[],n:0,since:{mini:0,water:0,shot:0},bag:[],lastRule:false});
  S.P.forEach(p=>Object.assign(p,{sips:0,shots:0,wins:0,turns:0}));next(true)}
function snap(){const {hist,set,party,...r}=S;S.hist=[...hist,JSON.stringify(r)].slice(-15)}
function next(skip){
  stop();if(S.cur)snap();
  const c=S.cur;
  if(c&&(c.k==='card'||c.k==='shot')&&!skip){
    S.rules.forEach(r=>r.left--);
    S.rules.filter(r=>r.left<1).forEach(r=>S.queue.push({k:'end',text:r.e,who:r.who}));
    S.rules=S.rules.filter(r=>r.left>0);
    const d=cardOf(c);
    if(d.r)S.rules.push({t:d.t,k:d.k,e:d.e,left:d.r,who:c.who});
    S.since.mini++;S.since.water++;S.since.shot++;S.n++;
  }
  if(S.queue.length)S.cur=S.queue.shift();
  else if(S.since.water>=EVERY.water){S.since.water=0;S.cur={k:'water'}}
  else if(S.since.mini>=EVERY.mini){S.since.mini=0;S.cur=newMini()}
  else if(S.set.shots&&S.since.shot>=EVERY.shot[S.crash]){
    S.since.shot=0;if(!S.shotDeck.length)S.shotDeck=mix(SHOT.keys());
    const i=S.shotDeck.pop();S.cur={k:'shot',i,who:pickPlayers(/\{B\}/.test(SHOT[i].t)?2:1),drank:[]};
  }else S.cur=drawCard();
  draw(true);
}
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
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch{}}
  if(!lock&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{lock=l;l.onrelease=()=>lock=null}).catch(()=>{});
}
let lock=null;
function tone(f,d=.12,type='sine',v=.25,at=0,to){
  if(!S.set.sound||!ac||ac.state!=='running')return;
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);
}
function noise(d=.8,v=.6,cut=900,at=0){
  if(!S.set.sound||!ac||ac.state!=='running')return;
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
const HERO=`<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<defs><linearGradient id="g1" x2="0" y2="1"><stop stop-color="#02120d"/><stop offset="1" stop-color="#0d4a39"/></linearGradient>
<linearGradient id="g2"><stop stop-color="#2f9a6d"/><stop offset=".45" stop-color="#157050"/><stop offset="1" stop-color="#083d2c"/></linearGradient>
<linearGradient id="g3"><stop stop-color="#ffe89a"/><stop offset=".5" stop-color="#f6c945"/><stop offset="1" stop-color="#b98412"/></linearGradient></defs>
<path fill="url(#g1)" d="M0 0h400v440H0z"/>
${burst(72,120,62,'#1fe0c4')}${burst(338,92,70,'#ff5c93',16)}${burst(356,268,38,'#ff8a1f',12)}${burst(34,276,30,'#f6c945',10)}
<path fill="#031a14" d="M0 440v-70h26v-26h30v26h22v-52h34v40h30v-62l13-22 13 22v62h64v-34h36v34h20v-70h40v52h28v-24h44v124z"/>
<g transform="rotate(14 200 300)">
<path fill="#fff6dc" d="M186 116c-30-26-22-60-46-82 34 6 40 22 50 34 0-26-6-42 8-66 12 26 8 40 12 62 10-18 22-32 46-34-20 24-16 58-42 86z"/>
<path fill="url(#g2)" d="M182 150h36v52c0 34 40 46 40 96v172H142V298c0-50 40-62 40-96z"/>
<path fill="url(#g3)" d="M178 122h44v78c0 10 6 20 12 28h-68c6-8 12-18 12-28z"/><path fill="#ffe89a" d="M174 114h52v16h-52z"/>
<path fill="#a8e8c8" opacity=".5" d="M154 300c0-24 10-36 20-50-6 22-8 36-8 60v120h-12z"/>
<path fill="#fff6dc" d="M142 318h116v84H142z"/><path fill="#f6c945" d="M142 326h116v5H142zm0 63h116v5H142z"/>
<g transform="translate(200 360) scale(.5)" fill="#05261d">${[...Array(12)].map((_,i)=>`<path transform="rotate(${i*30})" d="M-3-12L0-${i%2?48:34} 3-12z"/>`).join('')}</g></g>
<g transform="translate(266 34) rotate(38)"><path fill="#d9a25f" d="M-15-2h30l4 34h-38z"/><path fill="#b67c3c" d="M4-2h11l4 34H6z"/><path fill="#ecc083" d="M-20-20c0-12 40-12 40 0v18h-40z"/></g>
<g fill="#ffe89a"><circle cx="150" cy="64" r="5"/><circle cx="292" cy="150" r="4"/><circle cx="120" cy="190" r="4"/><circle cx="226" cy="22" r="4"/><circle cx="312" cy="196" r="6"/><circle cx="94" cy="228" r="3"/></g></svg>`;
const BOMBE='<svg class="bombe" viewBox="0 0 200 200" aria-hidden="true"><path d="M138 62c14-26 34-18 40-38" fill="none" stroke="#6b4a1c" stroke-width="9" stroke-linecap="round"/><path fill="#fff" d="M178 2l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z"/><circle cx="94" cy="118" r="76" fill="#12100c"/><path fill="#3a332a" d="M44 100c4-24 20-38 42-42-16 14-24 26-26 46-2 10-18 8-16-4z"/><path fill="#12100c" d="M116 44l34 22-14 20-34-22z"/></svg>';
const SUIT=['<svg viewBox="0 0 100 100"><path d="M50 92C10 60 4 44 6 30 10 6 40 4 50 28 60 4 90 6 94 30c2 14-4 30-44 62z"/></svg>','<svg viewBox="0 0 100 100"><path d="M50 4l36 46-36 46-36-46z"/></svg>','<svg viewBox="0 0 100 100"><path d="M50 4c36 34 44 40 40 58-3 16-24 18-34 6 0 12 4 20 10 26H34c6-6 10-14 10-26-10 12-31 10-34-6C6 44 14 38 50 4z"/></svg>'];

/* ---------- Bildschirme ---------- */
function draw(anim){
  save();
  document.documentElement.style.setProperty('--ton',S.cur?.k==='water'?'#62c9ff':S.cur?.k==='shot'?'#f6c945':S.cur?.k==='end'?'#fff6dc':TONES[S.tone][2]);
  document.body.classList.toggle('spielt',S.screen==='game');
  if(S.screen==='home')home();else if(S.screen==='tone')toneView();else if(S.screen==='crash')crashView();else if(S.screen==='end')endView();else game(anim);
}
function home(){
  app.innerHTML=`<section class="seite start"><div class="bild" style="flex-basis:${S.P.length>3?190:300}px">${HERO}</div><h1>Korkenknall</h1>
  <p>${S.P.length<2?'Wer spielt mit? Tragt 2 bis 8 Namen ein.':'Tippt auf einen Namen, um ihn zu entfernen.'}</p>
  ${nameForm()}
  ${S.live?'<button class="gross" data-a="resume">Spiel fortsetzen</button><button class="leise" data-a="toTone">Neues Spiel</button>':`<button class="gross" data-a="toTone" ${S.P.length<2?'disabled':''}>Los geht’s</button>`}
  <div class="zeile"><button class="leise" data-a="minis" ${S.P.length<2?'disabled':''}>Minispiele</button><button class="leise" data-a="settings">Einstellungen</button></div></section>`;
}
const nameForm=()=>`<form id="nf"><input id="name" maxlength="12" placeholder="Name" aria-label="Name" autocomplete="off" autocorrect="off" autocapitalize="words" enterkeyhint="done" ${S.P.length>7?'disabled':''}><button ${S.P.length>7?'disabled':''}>Dazu</button></form>
  <p id="nerr" role="status" style="color:var(--gold);font-weight:700"></p><div class="namen">${S.P.map(p=>`<button data-a="del" data-id="${p.id}" aria-label="${esc(p.name)} entfernen">${esc(p.name)}<span>×</span></button>`).join('')}</div>`;
function toneView(){
  app.innerHTML=`<section class="seite wahl"><header><button class="leise" style="margin-left:-12px" data-a="home">Zurück</button><h1>Welcher Ton?</h1></header>
  ${Object.entries(TONES).map(([k,t])=>`<button class="feld" style="background:${t[2]}" data-a="tone" data-v="${k}"><b>${t[0]}</b>${t[1]}</button>`).join('')}</section>`;
}
function crashView(){
  app.innerHTML=`<section class="seite wahl"><header><button class="leise" style="margin-left:-12px" data-a="toTone">Zurück</button><h1>Wie viel trinkt ihr?</h1><p style="margin-top:8px">Die Aufgaben sind gleich. Alles geht auch alkoholfrei, und jede Karte lässt sich überspringen. Für den Ton: Stummschalter aus, Lautstärke hoch.</p></header>
  <button class="feld" style="background:${TONES[S.tone][2]}" data-a="crash" data-v="0"><b>Normal</b>1 bis 3 Schlucke pro Aufgabe, Shots sehr selten</button>
  <button class="feld" style="background:#f6c945" data-a="crash" data-v="1"><b>Crashout</b>2 bis 5 Schlucke pro Aufgabe, Shots etwas öfter</button></section>`;
}
const chips=(on,label)=>S.set.score?`<div class="wer"><p>${label}</p><div>${S.P.map(p=>`<button data-a="drank" data-id="${p.id}" aria-pressed="${on.includes(p.id)}" class="${on.includes(p.id)?'an':''}">${esc(p.name)}</button>`).join('')}</div></div>`:'';
const top_=()=>`<div class="kopf"><span>${TONES[S.tone][0]}, ${S.crash?'Crashout':'Normal'}</span><button data-a="menu">Menü</button></div><div id="uhr"></div>
  <div class="regeln">${S.rules.map((r,i)=>`<button data-a="rule" data-i="${i}"><span>${fill(r.t,r.who).replace(/<\/?u>/g,'')}</span><em>noch ${r.left}</em></button>`).join('')}</div>`;
const foot=(l='Weiter',skip=true)=>`<div class="unten"><button data-a="back" ${S.hist.length?'':'disabled'}>Zurück</button>${skip?'<button data-a="skip">Überspringen</button>':''}<button class="weiter" data-a="next">${l}</button></div>`;
function game(anim){
  const c=S.cur;let b;
  if(c.k==='mini')return miniIntro();
  if(c.k==='water')b=`<div class="karte" data-a="next">${ART.water}<h2>Wasserrunde</h2><p class="text">Alle trinken ein Glas Wasser. Danach geht es weiter.</p></div>${foot('Ausgetrunken',false)}`;
  else if(c.k==='end')b=`<div class="karte" data-a="next">${ART.Regel}<h2>Regel vorbei</h2><p class="text">${fill(c.text,c.who)}</p></div>${foot('Weiter',false)}`;
  else{
    const d=cardOf(c),shot=c.k==='shot';
    b=`<div class="karte" data-a="next">${ART[shot?'Aufgabe':d.art]}${shot?'<h2>Shot-Karte</h2>':`<p class="art">${d.art}</p>`}
    <p class="text ${d.t.length>125?'lang':''}">${fill(d.t,c.who)}</p>${d.r?`<p class="klein">Gilt ${d.r} Karten lang. Die App sagt euch, wann Schluss ist.</p>`:''}
    ${d.time?`<button class="uhr" data-a="timer" data-s="${d.time}">${d.time} Sekunden starten</button>`:''}</div>
    ${shot?chips(c.drank,'Wer trinkt den Shot?'):d.lv?chips(c.drank,`Wer trinkt ${sips(amount(d.lv))}?`):''}${foot()}`;
  }
  app.innerHTML=`<section class="seite spiel ${anim?'neu':''}">${top_()}${b}</section>`;clock();fit();
  if(anim)c.k==='end'?snd.end():c.k==='shot'?snd.cork():snd.card();
}
function cardTimer(btn,s){
  stop();busy=true;const end=performance.now()+s*1000;let last=s;btn.textContent=s;
  each(100,()=>{const l=Math.max(0,Math.ceil((end-performance.now())/1000));if(l!==last){last=l;btn.textContent=l||'Zeit um';l?snd.tick():snd.boom()}if(!l)stop()});
}
function endView(){
  const by=f=>[...S.P].sort((a,b)=>b[f]-a[f]),left=new Set(S.P.map(p=>p.id)),title={};
  const give=(p,t)=>{if(p&&left.has(p.id)){title[p.id]=t;left.delete(p.id)}};
  const s=by('sips'),w=by('wins');
  if(s[0]?.sips)give(s[0],'Fass ohne Boden');
  give(w.find(p=>p.wins&&left.has(p.id)),'Gewinnt sogar im Halbschlaf');
  give(by('shots').find(p=>p.shots&&left.has(p.id)),'Shot-Magnet');
  give(s.filter(p=>left.has(p.id)).pop(),'Fährt morgen Brötchen holen');
  const rest=['Solide Leistung','Heimlich mitgetrunken?','Ausdauer mit Stil','Bester Nebencharakter','Immer dabei, nie schuld'];
  S.P.forEach((p,i)=>give(p,rest[i%5]));
  app.innerHTML=`<section class="seite"><h1 style="font-size:52px;color:var(--gold);margin:8px 0">Endstand</h1><p>${S.n} Karten gespielt.</p>
  ${S.set.score?`<ul class="liste end" style="margin:14px 0">${s.map(p=>`<li><span>${esc(p.name)}<small>${title[p.id]}</small></span><span style="text-align:right;font-size:16px">${sips(p.sips)}<br>${p.shots?p.shots+(p.shots>1?' Shots, ':' Shot, '):''}${p.wins} ${p.wins===1?'Sieg':'Siege'}</span></li>`).join('')}</ul>`:''}
  <div class="fuell"></div><button class="gross" data-a="toTone">Neue Runde</button><button class="leise" data-a="home">Zum Start</button></section>`;
}
/* Blätter über dem Spiel */
const showSheet=h=>{stop();sheet.innerHTML=`<section class="blatt">${h}</section>`};
const closeSheet=()=>{sheet.innerHTML='';draw()};
const sw=(k,t,s)=>`<button class="schalter" role="switch" aria-checked="${!!S.set[k]}" data-a="toggle" data-k="${k}"><span>${t}<small>${s}</small></span><i></i></button>`;
function settings(){showSheet(`<h1>Einstellungen</h1><div>${sw('countdown','Mitternachts-Countdown','Ab 23:50 Uhr an Silvester, um 0 Uhr Feuerwerk')}${sw('score','Punktestand','Schlucke, Shots und Siege mit Titeln am Ende')}${sw('sound','Sounds','Ticken, Knall und Jubel')}${sw('shots','Shot-Karten','Selten, immer gegen eine Aufgabe tauschbar')}</div>
  <button class="sek" data-a="testSound">Ton testen</button><button class="sek" data-a="testNight">Countdown testen</button>
  <p style="font-size:15px">Geht der Bildschirm von selbst aus? iPhone-Einstellungen, Anzeige &amp; Helligkeit, Automatische Sperre auf „Nie“.</p><div class="fuell"></div><button class="gross" data-a="close">Fertig</button>`)}
function menu(){showSheet(`<h1>Menü</h1><h2>Wer spielt mit?</h2>${nameForm()}
  <h2>Intensität</h2><div class="kachel">${['Normal','Crashout'].map((t,i)=>`<button data-a="setCrash" data-v="${i}" aria-pressed="${S.crash===i}" style="${S.crash===i?'background:var(--gold);color:var(--ink)':''}">${t}</button>`).join('')}</div>
  <h2>Ton</h2><div class="kachel" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(TONES).map(([k,t])=>`<button data-a="setTone" data-v="${k}" aria-pressed="${S.tone===k}" style="${S.tone===k?`background:${t[2]};color:var(--ink)`:''}">${t[0]}</button>`).join('')}</div>
  <button class="sek" data-a="settings">Einstellungen</button><button class="sek" data-a="finish">Spiel beenden und Endstand zeigen</button><div class="fuell"></div><button class="gross" data-a="close">Weiterspielen</button>`)}
function minis(){showSheet(`<h1>Minispiele</h1><p>Sucht euch eins aus und spielt es direkt.</p><div class="kachel">${Object.entries(MINI).map(([k,m])=>`<button data-a="one" data-v="${k}" ${S.P.length<(m.min||2)?'disabled':''}>${m.name}${S.P.length<(m.min||2)?'<br><small>ab 4 Leuten</small>':''}</button>`).join('')}</div><div class="fuell"></div><button class="gross" data-a="close">Zurück</button>`)}

/* ---------- Minispiele ---------- */
const MINI={
  bombe:{name:'Zeitbombe',n:1,how:w=>`${w[0]} fängt an. Nennt etwas Passendes zur Kategorie und gebt das Handy schnell weiter. Bei wem es knallt, trinkt <u>${sips(amount(3))}</u>.`,run:bombe},
  duell:{name:'Reaktionsduell',n:2,how:w=>`${w[0]} gegen ${w[1]}. Legt das Handy zwischen euch, jede Person sitzt an einer kurzen Seite. Sobald eure Hälfte aufleuchtet, tippt ihr drauf. Zu früh zählt als verloren. Wer verliert, trinkt <u>${sips(amount(2))}</u>.`,run:duell},
  rad:{name:'Glücksrad',n:1,how:w=>`${w[0]} dreht. Mal entscheidet das Rad, wen es trifft, mal, was passiert.`,run:rad},
  karte:{name:'Höher oder tiefer',n:1,how:w=>`${w[0]} rät, ob die nächste Karte höher oder tiefer ist. Mit jedem Treffer steigt der Einsatz. Aussteigen heißt verteilen, falsch raten heißt trinken.`,run:hoeher},
  stopp:{name:'Stopp bei 10',n:4,how:w=>`${w.join(', ')} ${w.length>1?'sind':'ist'} dran. Stoppt die Uhr bei genau 10 Sekunden. Ab Sekunde 3 seht ihr nichts mehr. Wer am weitesten danebenliegt, trinkt <u>${sips(amount(3))}</u>.`,run:stopp},
  tipp:{name:'Tipp-Sprint',n:4,how:w=>`${w.join(', ')} sind dran. Wer tippt in 5 Sekunden am häufigsten? Mit den wenigsten Treffern trinkt man <u>${sips(amount(2))}</u>.`,run:tipp},
  luegner:{name:'Lügner',n:8,min:4,how:()=>`Alle sehen geheim ein Wort, eine Person bekommt ein anderes und weiß es nicht. Beschreibt euer Wort reihum in einem Satz, dann stimmt ihr ab.`,run:luegner},
  stirn:{name:'Stirnraten',n:1,how:w=>`${w[0]} hält das Handy quer an die Stirn. Die anderen erklären die Begriffe und tippen auf den Bildschirm. Ab 5 Treffern in 45 Sekunden verteilt ${w[0]} <u>${sips(amount(3))}</u>, sonst trinkt ${w[0]} sie.`,run:stirn}
};
function newMini(g){
  if(!g){const can=k=>S.P.length>=(MINI[k].min||2);S.bag=S.bag.filter(can);if(!S.bag.length)S.bag=mix(Object.keys(MINI).filter(can));g=S.bag.pop()}
  return {k:'mini',g,who:g==='luegner'?mix(S.P).map(p=>p.id):pickPlayers(Math.min(MINI[g].n,S.P.length))};
}
function frame(h,cls=''){app.innerHTML=`<section class="seite spiel ${cls}">${h}</section>`;fit()}
/* Kartentext so groß wie möglich, aber immer vollständig sichtbar */
function fit(){const k=$('.karte'),t=k?.querySelector('.text');if(!t)return;
  const high=()=>{const c=[...k.children].filter(x=>x.tagName!=='svg');return c.reduce((a,x)=>a+x.offsetHeight+10,-2)>k.clientHeight||t.scrollWidth>t.clientWidth+1};
  for(let f=parseFloat(getComputedStyle(t).fontSize);f>16&&high();f--)t.style.fontSize=f-1+'px'}
document.fonts?.ready.then(fit);addEventListener('resize',fit);
function miniIntro(){
  stop();const c=S.cur;if(c.done)return result(...c.res);
  if(c.who.some(id=>!P(id))||c.who.length<Math.min(MINI[c.g].n,2)||S.P.length<(MINI[c.g].min||2))S.cur=newMini(S.P.length<(MINI[c.g].min||2)?null:c.g);
  const x=S.cur,m=MINI[x.g];
  frame(`${top_()}<div class="karte">${ART.stern}<p class="art">Minispiel</p><h2>${m.name}</h2><p class="text lang">${m.how(x.who.map(nm))}</p></div><div class="unten"><button data-a="back" ${S.hist.length?'':'disabled'}>Zurück</button><button data-a="skip">Überspringen</button><button class="weiter" data-a="play">Start</button></div>`,'neu');clock();
}
/* Ergebnis: verlierer trinken n, gewinner bekommen einen Sieg. Zählt automatisch. */
function result(head,text,{lose=[],n=0,win=[]}={}){
  stop();const c=S.cur;
  if(!c.done){c.done=1;c.res=[head,text];lose.forEach(id=>drink(id,n));win.forEach(id=>drink(id,1,'wins'));save()}
  frame(`${top_()}<div class="karte">${ART.stern}<h2>${head}</h2><p class="text">${text}</p></div><div class="unten"><button data-a="again">Nochmal</button><button class="weiter" data-a="${c.solo?'soloEnd':'next'}">Weiter</button></div>`,'neu');clock();
}
const u=t=>`<u>${t}</u>`;
const area=(h,bg)=>{app.innerHTML=`<section class="seite spiel"><button class="flaeche" style="background:${bg||'var(--ton)'}">${h}</button></section>`;return $('.flaeche')};
/* Handy weitergeben, dann f() */
function pass(id,why,f,l='Bereit'){frame(`<div class="mitte"><p class="klein" style="font-weight:800">Handy an</p><h2 style="font-size:clamp(44px,14vw,62px)">${nm(id)}</h2><p style="font-weight:700">${why}</p></div><button class="gross" id="ok" style="background:var(--ink);color:var(--gold)">${l}</button>`);
  const t=performance.now();$('#ok').onclick=()=>{if(performance.now()-t>350)f()}}

function bombe(){
  const list=BOMB[S.tone],cat=list[rnd(list.length)],total=14000+rnd(22000),t0=performance.now();busy=true;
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
  const halves=document.querySelectorAll('.haelfte');
  after(1800+rnd(4200),()=>{go=performance.now();$('#arena').classList.add('los');halves.forEach(h=>h.firstChild.textContent='Jetzt!');snd.go()});
  halves.forEach(h=>h.addEventListener('pointerdown',e=>{e.preventDefault();if(over)return;over=true;
    const me=+h.dataset.w,early=!go,w=S.cur.who[early?1-me:me],l=S.cur.who[early?me:1-me],ms=Math.round(performance.now()-go);
    early?snd.bad():snd.yay();
    after(350,()=>result(early?'Zu früh!':`${nm(w)} gewinnt`,`${early?'':`Reaktion: ${ms} Millisekunden. `}${u(nm(l))} trinkt ${u(sips(amount(2)))}.`,{lose:[l],n:amount(2),win:[w]}))}));
}
function rad(){
  const a=S.cur.who[0],names=Math.random()<.5;
  const F=names?S.P.map(p=>[p.name,[p.id],amount(3),`${u(nm(p.id))} trinkt ${u(sips(amount(3)))}.`])
   :[['Trinken',[a],amount(2),`${u(nm(a))} trinkt ${u(sips(amount(2)))}.`],['Verteilen',[],0,`${u(nm(a))} verteilt ${u(sips(amount(3)))}.`],['Alle',S.P.map(p=>p.id),amount(1),`Alle trinken ${u(sips(amount(1)))}.`],['Glück',[],0,`Nichts passiert. ${u(nm(a))} darf sich freuen.`],['Doppelt',[a],amount(2)*2,`${u(nm(a))} trinkt ${u(sips(amount(2)*2))}.`],['Andere',S.P.filter(p=>p.id!==a).map(p=>p.id),amount(2),`Alle außer ${u(nm(a))} trinken ${u(sips(amount(2)))}.`],['Wasser',[],0,`${u(nm(a))} trinkt ein Glas Wasser.`],['Tauschen',[],0,`${u(nm(a))} tauscht den Platz mit einer Person nach Wahl.`]];
  const n=F.length,s=360/n,cols=['#05261d','#fff6dc','#f6c945','#d3122f'],xy=d=>{const r=(d-90)*Math.PI/180;return`${(100*Math.cos(r)).toFixed(2)} ${(100*Math.sin(r)).toFixed(2)}`};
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
  const show=msg=>{frame(`${top_()}<div class="mitte"><p style="font-weight:800;font-size:19px">${msg}</p>${face(cur)}<p style="font-weight:800;font-size:19px">Einsatz: ${sips(pot)}</p></div><div class="zwei"><button data-d="1">Höher</button><button data-d="-1">Tiefer</button></div>${streak?`<button class="leise" id="raus">Aussteigen und ${sips(pot)} verteilen</button>`:'<div class="leise"></div>'}`);
    document.querySelectorAll('.zwei button').forEach(b=>b.onclick=()=>guess(+b.dataset.d));if(streak)$('#raus').onclick=win};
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
          if(l<=0){open=false;snd.boom();el.lastChild.textContent='Stopp!';el.style.background='var(--gold)';rows.push([ids[i],n,n+' Tipps']);after(1500,()=>turn(i+1))}else el.lastChild.textContent=Math.ceil(l)+' Sekunden'})}});
    })};turn(0);
}
function luegner(){
  const ids=S.cur.who.filter(P),liar=ids[rnd(ids.length)],[w,x]=mix(PAIRS[rnd(PAIRS.length)]),first=ids[rnd(ids.length)];
  const turn=i=>{if(i>=ids.length)return talk();
    pass(ids[i],'Schau dir dein Wort allein an.',()=>{frame(`<div class="mitte"><p style="font-weight:800">Dein Wort</p><h2 style="font-size:clamp(38px,12vw,56px);overflow-wrap:anywhere">${ids[i]===liar?x:w}</h2><p style="font-weight:700">Merken, nicht verraten.</p></div><button class="gross" id="ok" style="background:var(--ink);color:var(--gold)">Verdecken</button>`);$('#ok').onclick=()=>turn(i+1)},'Wort zeigen')};
  const talk=()=>{frame(`${top_()}<div class="karte"><h2>Wer lügt?</h2><p class="text lang">${u(nm(first))} fängt an. Beschreibt euer Wort reihum in einem Satz, zwei Runden lang. Zeigt dann auf 3 auf die verdächtige Person und tippt sie hier an.</p></div><div class="pick" style="margin-bottom:12px">${ids.map(id=>`<button data-id="${id}">${nm(id)}</button>`).join('')}</div>`);
    document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{const hit=+b.dataset.id===liar,o=ids.filter(i=>i!==liar),t=`${u(nm(liar))} hatte „${x}“, alle anderen „${w}“. `;hit?snd.yay():snd.bad();
      result(hit?'Erwischt!':'Falsch geraten',t+(hit?`${nm(liar)} trinkt ${u(sips(amount(3)))}.`:`Alle außer ${nm(liar)} trinken ${u(sips(amount(2)))}.`),hit?{lose:[liar],n:amount(3)}:{lose:o,n:amount(2),win:[liar]})})};
  turn(0);
}
function stirn(){
  const a=S.cur.who[0],words=mix(S.tone==='harmlos'?TERMS.harmlos:[...TERMS[S.tone],...mix(TERMS.harmlos).slice(0,20)]);let n=0,i=0;
  pass(a,'Handy an die Stirn, Bildschirm zu den anderen. Drei Sekunden nach dem Start geht es los.',()=>{busy=true;let c=3;
    frame('<div class="mitte"><span class="riesig" id="c">3</span></div>');snd.tick();
    const off=each(1000,()=>{if(--c){$('#c').textContent=c;snd.tick()}else{off();snd.go();run()}});
    const run=()=>{const end=performance.now()+45000;let last=45,lastTap=0;
      frame(`<div class="mitte" style="gap:20px"><p id="z" style="font-weight:800;font-size:22px">45</p><h2 id="w" style="font-size:clamp(42px,14vw,68px);overflow-wrap:anywhere;hyphens:auto"></h2></div><div class="zwei" style="height:34%"><button id="nein" style="height:100%;background:rgba(18,16,12,.16);color:var(--ink)">Weiter</button><button id="ja" style="height:100%">Richtig</button></div>`,'stirnf');
      const word=()=>$('#w').textContent=words[i++%words.length],tap=ok=>{const t=performance.now();if(t-lastTap<300)return;lastTap=t;if(ok){n++;snd.go()}else snd.tick();word()};
      $('#ja').onclick=()=>tap(1);$('#nein').onclick=()=>tap(0);word();
      each(100,()=>{const l=Math.ceil((end-performance.now())/1000);if(l!==last&&l>=0){last=l;$('#z').textContent=l;if(l<6)snd.tick()}
        if(l<=0){const ok=n>4;ok?snd.yay():snd.boom();result(n+(n===1?' Treffer':' Treffer'),ok?`${u(nm(a))} verteilt ${u(sips(amount(3)))}.`:`${u(nm(a))} trinkt ${u(sips(amount(3)))}.`,ok?{win:[a]}:{lose:[a],n:amount(3)})}})};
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
    night.className='da';night.innerHTML='<p style="font-size:21px;font-weight:800">Gläser füllen, gleich ist es so weit</p><div class="zahl"></div><button class="leise" data-a="nightOff">Ausblenden</button>'}
  if(l>0){const z=night.querySelector('.zahl');if(z&&z.textContent!==String(l)){z.textContent=l;if(l<=10)snd.go();else snd.tick()}}
  else if(nightOn==='zahl'){nightOn='party';if(!test){S.party=y;save()}snd.boom();snd.yay();
    night.innerHTML=`<canvas></canvas><h1>Frohes neues Jahr ${y}!</h1><p style="font-size:20px;font-weight:700;margin-top:14px">Alle stoßen an und schauen sich dabei in die Augen.</p><button class="gross" data-a="nightOff">Weiterspielen</button>`;fireworks()}
}
const miniOrCard=()=>{S.screen==='game'&&draw()};
function nightOff(){hidden=test?0:target();test=0;nightOn='';cancelAnimationFrame(raf);night.className='';night.innerHTML=''}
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
  tone(d){S.tone=d.v;S.screen='crash';draw()},crash(d){S.crash=+d.v;snd.cork();startGame()},
  next(){const t=performance.now();if(t-lastNext<400)return;lastNext=t;next()},skip(){const t=performance.now();if(t-lastNext<400)return;lastNext=t;next(true)},back,
  menu,settings,minis,close(){closeSheet()},toggle(d){S.set[d.k]=S.set[d.k]?0:1;save();settings()},
  setCrash(d){S.crash=+d.v;save();menu()},setTone(d){S.tone=d.v;save();menu()},
  finish(){sheet.innerHTML='';S.screen='end';S.live=0;S.rules=[];draw();snd.yay()},
  rule(d){const r=S.rules[d.i];showSheet(`<h1>Aktive Regel</h1><p style="font-size:24px;font-weight:800;line-height:1.25">${fill(r.t,r.who).replace(/<\/?u>/g,'')}</p><p>Noch ${r.left} ${r.left===1?'Karte':'Karten'}. Danach sagt euch die App Bescheid.</p><div class="fuell"></div><button class="sek" data-a="ruleOff" data-i="${d.i}">Regel vorzeitig beenden</button><button class="gross" data-a="close">Weiterspielen</button>`)},
  ruleOff(d){S.rules.splice(d.i,1);closeSheet()},
  drank(d){const c=S.cur,id=+d.id,on=c.drank.includes(id),shot=c.k==='shot',n=shot?1:amount(cardOf(c).lv);
    drink(id,on?-n:n,shot?'shots':'sips');c.drank=on?c.drank.filter(x=>x!==id):[...c.drank,id];save();
    const b=document.querySelector(`.wer [data-id="${id}"]`);b.classList.toggle('an',!on);b.setAttribute('aria-pressed',!on);snd.tick()},
  timer(d,b){busy?0:cardTimer(b,+d.s)},
  play(){stop();MINI[S.cur.g].run()},again(){const c=S.cur;S.cur={...newMini(c.g),solo:c.solo,keep:c.keep};draw()},
  one(d){const keep=S.live?S.keep??JSON.stringify(S.cur):null;S.keep=keep;S.cur={...newMini(d.v),solo:1};S.P.forEach(p=>{p.sips??=0;p.shots??=0;p.wins??=0});S.hist=S.live?S.hist:[];sheet.innerHTML='';S.screen='game';draw()},
  soloEnd(){soloEnd()},
  del(d){const id=+d.id;if(S.live&&S.P.length<3){$('#nerr').textContent='Mindestens zwei Leute müssen mitspielen.';return}
    S.P=S.P.filter(p=>p.id!==id);S.rules=S.rules.filter(r=>!r.who.includes(id));S.queue=S.queue.filter(q=>!q.who?.includes(id));S.hist=[];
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
for(const t of['gesturestart','dblclick','contextmenu'])document.addEventListener(t,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(busy&&S.screen==='game'&&!sheet.innerHTML)draw(),stop()}else midnight()});
function boot(d){load(d);if(S.screen==='game'&&!S.cur)S.screen='home';draw();setInterval(midnight,100)}
window.claude?.hot?.snapshot?.(()=>S);
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>boot(d?.P?d:null));else boot();
</script>
</body>
</html>
