/* ---------- Siegerehrung ----------
   ehrung(host,{leute,bus,tone,noise,fertig}) spielt die Animation in host ab.
   leute: [{name,sips}] sortiert, meiste Schlücke zuerst. Alles hängt nur von der Zeit t ab (Sekunden). */
function ehrung(host,{leute,bus=true,tone=()=>{},noise=()=>{},fertig=()=>{}}){
  const N=leute.length,K=bus?Math.min(3,N-1):Math.min(3,N),LAST=N-1,esc_=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const COL=['#ff7f9f','#ffb04d','#4fc7b4','#7fa8ff','#b88cff','#ffd23f','#74cf80','#ff7566'],INK='#17392f';
  const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p,io=p=>p<.5?2*p*p:1-(2-2*p)**2/2,out=p=>1-(1-p)**3,
    back=p=>{const c=1.9;return 1+(c+1)*(p-1)**3+c*(p-1)**2},seg=(t,a,d,e=io)=>e(cl((t-a)/d));
  const schluck=n=>n+(n===1?' Schluck':' Schlücke');
  /* Zeitplan */
  const T={rein:.3};let c0=3.2;const jump=[];
  for(let k=K-1;k>=0;k--){const d=k?.9:1.7;jump[k]=c0+d;c0+=d+(k?1.7:2.9)}
  T.such=c0;T.fund=c0+3.6;T.geh=T.fund+2.3;T.halt=T.geh+3.3;T.tuer=T.halt+.5;T.hopp=T.tuer+.5;T.zu=T.hopp+.8;T.los=T.zu+.6;T.ende=bus?T.los+1.2:c0-1;
  const marks=[...jump.map(x=>x-.9).reverse(),...(bus?[T.such,T.fund,T.geh,T.halt,T.los+1.3]:[T.ende])];
  /* Aufstellung */
  const order=leute.map((_,i)=>i).sort((a,b)=>((a*7+3)%11)-((b*7+3)%11)),slot=[],gap=Math.min(62,350/N),tief=[];order.forEach((i,k)=>{slot[i]=638+(k-(N-1)/2)*gap;tief[i]=N>4&&k%2?21:0});
  const G=326,POD=[[290,98],[186,66],[394,46]],BX=844+50,STOP=BX+440;    // Podest: x, Höhe; Bus hält bei BX
  const HAT=['<path fill="#fff" d="M-13-78L2-112 15-76z"/><path fill="#ff7f9f" d="M-9-87l16-8 4 9-15 8z"/><circle cx="2" cy="-113" r="5" fill="#ffd23f"/>',
    '<path fill="#e4577f" d="M0-82l-17-11v20zM0-82l17-11v20z"/><circle cx="0" cy="-82" r="5" fill="#b83260"/>',
    '<g fill="none" stroke="#17392f" stroke-width="3"><circle cx="-8" cy="-60" r="9.5"/><circle cx="10" cy="-60" r="9.5"/></g>',
    '<path fill="#e4577f" d="M-21-68c0-28 42-28 42 0z"/><path fill="#fff" d="M-23-72h46v8h-46z"/><circle cy="-91" r="6" fill="#fff"/>',
    '<path fill="#17392f" d="M-14-104h28v28h-28z"/><path fill="#17392f" d="M-24-79h48v6h-48z"/><path fill="#ffd23f" d="M-14-86h28v6h-28z"/>',
    '<g fill="none" stroke="#17392f" stroke-width="3"><path d="M-7-78l-7-18M7-78l7-18"/></g><path fill="#ff7f9f" d="M-14-107l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1zM14-107l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/>',
    '<path fill="none" stroke="#17392f" stroke-width="5" d="M-21-58c-3-32 45-32 42 0"/><rect x="-27" y="-66" width="10" height="20" rx="5" fill="#ffd23f"/><rect x="17" y="-66" width="10" height="20" rx="5" fill="#ffd23f"/>',
    '<path fill="#fff" d="M-20-72c4-22 36-22 40 0l14 5-2 4H-20z"/><path fill="#4fc7b4" d="M-20-72h40v6h-40z"/>'];
  const MUND={froh:'M-7-49Q1-39 9-49',lach:'M-8-50H10Q9-35 1-35-7-35-8-50z',oh:'M-3-46a4 5 0 1 0 8 0 4 5 0 1 0-8 0z',traurig:'M-6-41Q1-50 8-41'};
  const fig=(i,cls)=>`<g class="${cls}"><ellipse class="sch" cy="2" rx="22" ry="5" fill="#17392f" opacity=".18"/><g class="alles"><g stroke="${INK}" stroke-width="7" stroke-linecap="round"><path class="bl" d="M-8-22V-3"/><path class="br" d="M9-22V-3"/><path class="al" d="M-19-46l-9 18"/></g>
    <path fill="${COL[i%8]}" d="M-21-58c0-28 42-28 42 0v19c0 26-42 26-42 0z"/><path fill="#17392f" opacity=".13" d="M7-78c18 4 14 16 14 39 0 14-12 20-22 19 14-10 14-40 8-58z"/><path fill="#fff" opacity=".35" d="M-15-58c0-9 4-13 9-15-3 6-4 14-4 22z"/>
    <g class="ges"><circle cx="-8" cy="-60" r="6.5" fill="#fff"/><circle cx="10" cy="-60" r="6.5" fill="#fff"/><g class="pup" fill="${INK}"><circle cx="-7" cy="-59" r="3.3"/><circle cx="11" cy="-59" r="3.3"/></g><path class="mu" d="${MUND.froh}" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>
    ${HAT[i%8]}<path class="ar" d="M19-46l9 18" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g></g>`;
  const tile=(w,h,b)=>[0,1,2].map(k=>`<g transform="translate(${k*w})">${b}</g>`).join('');
  const haus='M0 0V-88h46v-34h40v50h28v-78h44v44h36v-60h38v84h44v-52h32v-44h42v70h40v-34h46v-52h40v80h36v-46h44v70h36v-54h42v40h46v-70h38v54h44v-28h44V0z';
  const fenster=[...Array(26)].map((_,i)=>`<rect x="${(i*61+17)%820}" y="${-24-(i*37)%50}" width="6" height="9" rx="1"/>`).join('');
  const strahl=(x,y,r,c,n=12)=>`<g class="fw" data-p="${x%7}" transform="translate(${x} ${y})" stroke="${c}" stroke-width="4" stroke-linecap="round">${[...Array(n)].map((_,i)=>`<path transform="rotate(${i*360/n})" d="M0-${r*.35}V-${i%2?r:r*.7}"/>`).join('')}</g>`;
  const rad=x=>`<g transform="translate(${x} -20)"><circle r="23" fill="${INK}"/><g class="rad"><circle r="12" fill="#fff6e6"/><path d="M-10 0H10M0-10V10" stroke="${INK}" stroke-width="3"/></g></g>`;
  const fen=[22,76,130,184];
  const busSvg=`<g class="bus"><ellipse cx="170" cy="4" rx="176" ry="8" fill="${INK}" opacity=".2"/><g class="kar">
    <path fill="#ffc93c" d="M0-138c0-14 8-22 22-22h276c26 0 40 24 42 52v78c0 8-4 12-12 12H12C4-18 0-22 0-30z"/><path fill="#f08a4b" d="M0-62h340v18H0z"/><path fill="#fff" opacity=".45" d="M16-154h268v5H16z"/><path fill="${INK}" opacity=".1" d="M0-44h340v14c0 8-4 12-12 12H12C4-18 0-22 0-30z"/>
    <defs><clipPath id="ekf"><rect x="${fen[2]}" y="-126" width="46" height="50" rx="7"/></clipPath><clipPath id="ekt"><path d="M238-140h48V-20h-48z"/></clipPath></defs>
    ${fen.map(x=>`<rect x="${x}" y="-126" width="46" height="50" rx="7" fill="#c9ecf7"/>`).join('')}<g clip-path="url(#ekf)"><g class="gast" transform="translate(${fen[2]+22} -50) scale(.9)">${bus?fig(LAST,'f'):''}</g></g>${fen.map(x=>`<path fill="#fff" opacity=".5" d="M${x+8}-126h12l-14 34h-6v-20z"/>`).join('')}
    <path fill="#c9ecf7" d="M298-138c18 2 28 20 30 46v16h-30z"/><g transform="translate(312 -72) scale(.5)"><circle cy="-30" r="22" fill="#ffd9b8"/><path fill="${INK}" d="M-24-38c0-26 48-26 48 0l12 6h-60z"/><circle cx="8" cy="-28" r="3" fill="${INK}"/><path d="M4-17q8 4 12-2" stroke="${INK}" stroke-width="3" fill="none"/></g>
    <rect x="236" y="-142" width="52" height="124" rx="5" fill="${INK}"/><path fill="#2f5c4e" d="M238-34h48v14h-48z"/><g clip-path="url(#ekt)"><g class="drin">${bus?fig(LAST,'f'):''}</g></g>
    <g class="tl"><rect x="238" y="-140" width="24" height="120" rx="3" fill="#ffe08a"/><rect x="242" y="-134" width="16" height="78" rx="3" fill="#c9ecf7"/></g><g class="tr"><rect x="262" y="-140" width="24" height="120" rx="3" fill="#ffe08a"/><rect x="266" y="-134" width="16" height="78" rx="3" fill="#c9ecf7"/></g>
    <rect x="70" y="-153" width="128" height="20" rx="5" fill="${INK}"/><text x="134" y="-138" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd23f">6 Endstation</text><circle cx="332" cy="-50" r="8" fill="#fff6c2"/><rect x="-3" y="-60" width="8" height="16" rx="3" fill="#d3122f"/></g>
    ${rad(66)}${rad(210)}<g class="rauch" fill="#fff">${[0,1,2].map(()=>'<circle r="9"/>').join('')}</g></g>`;
  const konf=[...Array(70)].map((_,i)=>({x:(i*127)%844,v:70+(i*53)%90,s:(i*37)%100/100,w:(i%5+2)*.9,c:COL[i%8]}));
  host.innerHTML=`<div class="eh"><svg viewBox="0 0 844 390" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="himmel">${strahl(110,60,40,'#fff')}${strahl(735,70,46,'#e4577f')}${strahl(640,140,28,'#2f9e8c')}${strahl(40,170,26,'#f0894a')}</g>
    <g class="h1" fill="#fbb5c5" transform="translate(0 ${G})">${tile(844,0,`<path d="${haus}"/>`)}</g><g class="h2" transform="translate(0 ${G})">${tile(844,0,`<g transform="translate(844) scale(-1 .62)"><path fill="#f59fb6" d="${haus}"/></g><g fill="#ffe9c9">${fenster}</g>`)}</g>
    <path fill="#e9d5f5" d="M-400 ${G-8}h1700v200H-400z"/><path fill="#6b5b86" d="M-400 ${G+22}h1700v200H-400z"/><g class="str" fill="#fff" opacity=".75">${[...Array(16)].map((_,i)=>`<rect x="${i*120-240}" y="${G+42}" width="62" height="6" rx="3"/>`).join('')}</g>
    <g class="welt"><g class="podest">${[2,1,0].filter(k=>k<K).map(k=>{const [x,h]=POD[k];return`<g class="po" data-k="${k}"><path fill="${['#ffd23f','#e8e4f4','#f0a26b'][k]}" d="M${x-50} ${G-h}h100v${h+6}h-100z"/><path fill="#17392f" opacity=".1" d="M${x+30} ${G-h}h20v${h+6}h-20z"/><path fill="#fff" opacity=".6" d="M${x-50} ${G-h}h100v7h-100z"/><text x="${x}" y="${G-h+42}" text-anchor="middle" font-size="32" font-weight="800" fill="${INK}">${k+1}</text></g>`}).join('')}</g>
      <g transform="translate(${STOP+80} ${G})"><path d="M0 4V-128" stroke="${INK}" stroke-width="6"/><circle cy="-140" r="24" fill="#2f9e5c"/><circle cy="-140" r="19" fill="#ffd23f"/><text y="-131" text-anchor="middle" font-size="25" font-weight="800" fill="#2f9e5c">H</text><rect x="-20" y="-108" width="40" height="30" rx="4" fill="#fff"/><path d="M-13-100h26M-13-93h26M-13-86h16" stroke="#b9a9d8" stroke-width="3"/></g>
      <g class="leute">${leute.map((_,i)=>fig(i,'fig')).join('')}</g><g class="krone"><path fill="#ffd23f" stroke="#c98f12" stroke-width="2" stroke-linejoin="round" d="M-18 0l-4-24 12 10L0-30l10 16 12-10-4 24z"/><circle cy="-6" r="3" fill="#e4577f"/></g>
      <g class="schild">${leute.map((p,i)=>`<g><rect rx="9" height="20" fill="#fff"/><text y="14.5" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">${esc_(p.name)}</text></g>`).join('')}</g><path class="trop" fill="#5bb8ff" d="M0 0c6 9 8 12 8 16a8 8 0 0 1-16 0c0-4 2-7 8-16z"/>${busSvg}<g class="vorn"></g></g>
    <path class="iris" fill="#1b0f33" fill-rule="evenodd"/><g class="konf">${konf.map(k=>`<rect width="9" height="5" rx="1.5" fill="${k.c}"/>`).join('')}</g></svg>
    <div class="eht" role="status"><b></b><span></span></div><button class="ehs">Nächste Szene</button><button class="ehb" hidden>${bus?'Ab in den Bus':'Weiter'}</button></div>`;
  const q=s=>host.querySelector(s),qa=s=>[...host.querySelectorAll(s)],figs=qa('.fig'),schild=qa('.schild>g'),kf=qa('.konf rect'),wrap=q('.eh');
  const refs=e=>({e,all:e.querySelector('.alles'),bl:e.querySelector('.bl'),br:e.querySelector('.br'),al:e.querySelector('.al'),ar:e.querySelector('.ar'),mu:e.querySelector('.mu'),pup:e.querySelector('.pup'),sch:e.querySelector('.sch'),m:''}),R=figs.map(refs),gast=bus?refs(q('.gast .f')):0,drin=bus?refs(q('.drin .f')):0;
  schild.forEach(s=>{const w=s.querySelector('text').getComputedTextLength()+16,r=s.querySelector('rect');r.setAttribute('width',w);r.setAttribute('x',-w/2)});
  if(bus)q('.vorn').append(figs[LAST],schild[LAST],q('.trop'));     // läuft vor dem Bus zur Tür
  const at=(e,v)=>e.setAttribute('transform',v),show=(e,o)=>{e.style.opacity=o};
  function pose(r,{x=0,y=0,g=0,s=1,sy=1,rot=0,walk=0,arm=0,arm2=arm,mood='froh',lx=0,ly=0,o=1}){
    at(r.e,`translate(${x.toFixed(1)} ${g.toFixed(1)}) scale(${s})`);show(r.e,o);at(r.all,`translate(0 ${((y-g)/s).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(2-sy).toFixed(3)} ${sy.toFixed(3)})`);r.sch.setAttribute('opacity',(.18*cl(1-(g-y)/90)).toFixed(2));
    at(r.bl,`rotate(${(walk*26).toFixed(1)} -8 -22)`);at(r.br,`rotate(${(-walk*26).toFixed(1)} 9 -22)`);at(r.al,`rotate(${(arm).toFixed(1)} -19 -46)`);at(r.ar,`rotate(${(-arm2).toFixed(1)} 19 -46)`);at(r.pup,`translate(${lx} ${ly})`);
    if(r.m!==mood){r.m=mood;r.mu.setAttribute('d',MUND[mood]);r.mu.setAttribute('fill',mood==='lach'||mood==='oh'?INK:'none')}
  }
  const wer=i=>`${leute[i].name}`,TXT=[[0,'Siegerehrung','Wer hat am meisten getrunken?']];
  for(let k=K-1;k>=0;k--){TXT.push([jump[k]-(k?.9:1.7),`Platz ${k+1}`,k?'geht an …':'Und der erste Platz geht an …']);TXT.push([jump[k]+.35,k?wer(k):`${wer(k)} gewinnt!`,schluck(leute[k].sips)])}
  if(bus)TXT.push([T.such,'Und wer muss Bus fahren?','Gesucht: die wenigsten Schlücke'],[T.fund,`${wer(LAST)}!`,`Nur ${schluck(leute[LAST].sips)}`],[T.halt-.6,'Tut tut!','Einsteigen, bitte'],[T.los+.5,`${wer(LAST)} fährt Bus`,'Gute Fahrt!']);
  /* Töne: [Zeit, Funktion] */
  const SND=[];const roll=(a,d)=>{for(let x=a;x<a+d;x+=.07)SND.push([x,()=>noise(.05,.16+.2*(x-a)/d,1300)])},akk=(a,f,v=.24)=>f.forEach((h,i)=>SND.push([a+i*.09,()=>tone(h,.34,'triangle',v)]));
  jump.forEach((j,k)=>{roll(j-(k?.85:1.6),k?.8:1.5);SND.push([j,()=>tone(260,.3,'sine',.35,0,760)]);akk(j+.45,k?[523,659,784]:[523,659,784,1047,1319])});SND.push([jump[0]+.5,()=>noise(1.1,.35,5000)]);
  if(bus){for(let i=0;i<15;i++)SND.push([T.such+.2+3.2*(i/15)**1.5,()=>tone(420+i*22,.07,'square',.1)]);SND.push([T.fund,()=>{tone(330,.35,'sawtooth',.16);tone(262,.35,'sawtooth',.16,.35);tone(196,.8,'sawtooth',.18,.7,150)}]);
    for(const h of[T.halt-1,T.halt-.6,T.los+.5])SND.push([h,()=>{tone(392,.22,'square',.16);tone(494,.22,'square',.16)}]);SND.push([T.halt,()=>noise(.5,.3,3500)],[T.tuer,()=>noise(.3,.25,5000)],[T.hopp,()=>tone(300,.25,'sine',.3,0,620)],[T.zu,()=>noise(.25,.3,4000)]);for(let i=0;i<8;i++)SND.push([T.los+i*.13,()=>tone(70+i*7,.16,'sawtooth',.14)])}
  SND.sort((a,b)=>a[0]-b[0]);let si=0,txt=-1;
  const ziel=[];if(bus){const m=N<4?leute.map((_,i)=>i):leute.map((_,i)=>i).filter(i=>i>=K);for(let k=0;k<9;k++)ziel.push(m[(k*2+1)%m.length]);ziel[8]=LAST}
  function pos(i,t){ // Ort einer Figur vor dem Einsteigen
    const s0=T.rein+(N-1-order.indexOf(i))*.13,a=seg(t,s0,2.1,x=>x),x0=-60-order.indexOf(i)*8;let x=lerp(x0,slot[i],a),y=G,g=G,walk=a>0&&a<1?Math.sin(t*13+i):0;
    if(i<K){const j=seg(t,jump[i],.62,x=>x);x=lerp(slot[i],POD[i][0],io(j));if(a<1)x=lerp(x0,slot[i],a);const h=G-POD[i][1]*(j>.45?1:0);y=lerp(G,G-POD[i][1],j)-Math.sin(j*Math.PI)*95;g=j>.45?h:G}
    return{x,y,g,walk}}
  function malen(t){
    const fahrt=bus?Math.max(0,t-T.los):0,weg=fahrt<1.6?fahrt*fahrt*110:281.6+(fahrt-1.6)*352,cam=bus?lerp(0,844,seg(t,T.geh+.3,2.6))+Math.max(0,weg-seg(fahrt,0,1.6)*0):0;
    at(q('.welt'),`translate(${(-cam).toFixed(1)})`);at(q('.h1'),`translate(${-((cam*.18)%844).toFixed(1)} ${G})`);at(q('.h2'),`translate(${-((cam*.4)%844).toFixed(1)} ${G})`);at(q('.str'),`translate(${-(cam%120).toFixed(1)})`);
    qa('.fw').forEach((e,i)=>{const p=(t*.5+i*.27)%1;e.style.opacity=(p<.7?1:(1-p)/.3)*.95;at(e,e.getAttribute('transform').split(' scale')[0]+` scale(${(.25+.75*out(cl(p*1.6))).toFixed(2)})`)});
    qa('.po').forEach(e=>{const k=+e.dataset.k,p=seg(t,1.2+(2-k)*.25,.6,back);at(e,`translate(0 ${((1-p)*130).toFixed(1)})`)});
    const pod=q('.podest');pod.setAttribute('style','');
    const suche=bus&&t>=T.such&&t<T.geh,ruf=bus&&t>=T.fund;
    leute.forEach((_,i)=>{const p=pos(i,t),r=R[i],hop=(sp,h,ph=0)=>Math.abs(Math.sin(t*sp+i*1.3+ph))*h;let o={...p,mood:'froh',s:1};
      const sieg=i<K&&t>jump[i]+.62;
      if(p.walk){o.y-=hop(13,4);o.arm=Math.sin(t*13+i)*18}
      else if(i<K&&t>jump[i]&&!sieg){o.arm=150;o.mood='lach';o.rot=Math.sin((t-jump[i])*10)*8}
      else if(sieg){const f=t<jump[i]+2.6||i===0&&t<T.such;o.arm=f?140+Math.sin(t*12+i)*18:30+Math.sin(t*3+i)*8;o.mood=f?'lach':'froh';o.y-=f?hop(8,i?8:15):0;const l=t-jump[i]-.62;if(l<.3)o.sy=1-.22*Math.sin(l/.3*Math.PI)}
      else{const kl=jump.some(j=>t>j+.5&&t<j+1.9);if(kl){o.arm=60+Math.sin(t*22+i)*16;o.arm2=o.arm;o.mood='lach'}o.y-=hop(3,2)}
      if(i===0&&t>jump[0])o.s=lerp(1,1.16,seg(t,jump[0],.5));
      if(suche&&!ruf&&i!==0){o.mood='oh';o.arm=24;o.arm2=24;o.x+=Math.sin(t*38+i*2)*1.1;o.lx=Math.sin(t*5+i)*2.4}
      if(ruf&&i!==LAST){o.mood='lach';const d=leute.length&&i!==LAST;o.arm=t<T.geh+2?20+Math.sin(t*14+i)*8:20;o.arm2=t<T.geh?88:130+Math.sin(t*9+i)*22;o.lx=2;o.y-=hop(9,5)}
      if(bus&&i===LAST&&ruf){o.mood='traurig';o.arm=8;o.arm2=8;o.ly=2;const w=seg(t,T.geh,3,x=>x),z=STOP+0;o.x=lerp(p.x,z,w);o.rot=t<T.geh?Math.sin(t*30)*2:5;if(t<T.fund+.5){o.mood='oh';o.y-=Math.sin(cl((t-T.fund)/.5)*Math.PI)*34;o.arm=o.arm2=120}
        if(w>0&&w<1){o.walk=Math.sin(t*9);o.y-=Math.abs(Math.sin(t*9))*3}const w2=seg(t,T.halt+.1,.8,x=>x);if(w2>0){o.x=lerp(z,BX+262,w2);o.lx=-2.5;o.rot=-4;if(w2<1)o.walk=Math.sin(t*12)}o.o=t<T.hopp?1:0}
      pose(r,o);const sc=schild[i],yy=i<K&&t>jump[i]+.3?G-POD[i][1]+12+38:G+9+tief[i];at(sc,`translate(${o.x.toFixed(1)} ${yy.toFixed(1)})`);show(sc,o.o===0?0:seg(t,2.2,.4)*(i<K&&t>jump[i]&&t<jump[i]+.6?0:1));if(i===0){const kr=q('.krone'),f=seg(t,jump[0]+.7,.55,x=>x*x);at(kr,`translate(${o.x.toFixed(1)} ${(lerp(-60,o.y-86*o.s,f)).toFixed(1)}) rotate(${((1-f)*200).toFixed(0)})`);show(kr,t>jump[0]+.7?1:0)}
    });
    qa('.po text').forEach(e=>e.style.opacity=t>jump[+e.parentNode.dataset.k]+.3&&POD[+e.parentNode.dataset.k][1]<70?0:1);
    /* Tropfen */const tr=q('.trop'),tf=((t*1.1)%1);show(tr,ruf&&t<T.halt?1-tf:0);if(ruf){const w=seg(t,T.geh,3,x=>x);at(tr,`translate(${(lerp(slot[LAST],STOP,w)+27).toFixed(1)} ${(G-88+tf*26).toFixed(1)}) scale(.7)`)}
    /* Lichtkegel */const ir=q('.iris');if(bus&&t>T.such-.1&&t<T.geh+.6){const p=cl((t-T.such-.2)/3.2),u=8*(1-(1-p)**1.7),a=Math.floor(u),b=Math.min(8,a+1),X=k=>{const w=pos(ziel[k],t);return[w.x,w.y-46]},A=X(a),B=X(b),f=io(cl((u-a)*1.6)),x=lerp(A[0],B[0],f),y=lerp(A[1],B[1],f),r=lerp(lerp(620,64,seg(t,T.such-.1,.5)),900,seg(t,T.geh,.6));ir.setAttribute('d',`M-500-400h1900v1300H-500zM${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`);show(ir,.68)}else show(ir,0);
    /* Bus */const bu=q('.bus');if(bus){const an=lerp(-520,0,out(cl((t-(T.halt-1.5))/1.5))),bxx=BX+an+weg;at(bu,`translate(${(bxx).toFixed(1)} ${G+20})`);show(bu,t>T.halt-1.5?1:0);const fa=t>T.los,wk=fa?Math.sin(t*22)*1.6:t>T.halt?Math.sin(t*30)*.5:0;at(q('.kar'),`translate(0 ${wk.toFixed(2)}) rotate(${(fahrt>0&&fahrt<.8?-Math.sin(fahrt/.8*Math.PI)*2:t>T.halt-.3&&t<T.halt+.3?Math.sin((t-T.halt+.3)/.6*Math.PI)*1.6:0).toFixed(2)} 170 0)`);qa('.rad').forEach(e=>at(e,`rotate(${((an+weg)*2.4%360).toFixed(0)})`));
      const auf=seg(t,T.tuer,.4)-seg(t,T.zu,.4);at(q('.tl'),`translate(${238*(1-(1-.84*auf))} 0) scale(${1-.84*auf} 1)`);at(q('.tr'),`translate(${286*(.84*auf)} 0) scale(${1-.84*auf} 1)`);
      const h=cl((t-T.hopp)/.6);pose(drin,{x:262,y:-22-Math.sin(h*Math.PI)*16+(1-h)*20,g:-22,s:.98,mood:'traurig',arm:12,rot:4,o:t>=T.hopp&&t<T.zu+.45?1:0});pose(gast,{y:Math.sin(t*22)*1.5,mood:fahrt>1.4?(Math.sin(t*1.6)>0?'oh':'traurig'):'traurig',lx:Math.sin(t*1.6)*2.4,arm:fahrt>1?150+Math.sin(t*10)*14:10,o:t>T.zu+.4?1:0});
      qa('.rauch circle').forEach((e,i)=>{const p=(t*1.6+i/3)%1;at(e,`translate(${(-12-p*60).toFixed(1)} ${(-18-p*22).toFixed(1)}) scale(${(.4+p).toFixed(2)})`);e.style.opacity=fa?(1-p)*.8:0})}else show(bu,0);
    /* Konfetti */const k0=jump[0]+.5,kt=t-k0;q('.konf').style.display=kt>0&&kt<3.3?'':'none';if(kt>0&&kt<3.3)konf.forEach((k,i)=>{const e=kf[i],y=-30-k.s*160+kt*(k.v+40);at(e,`translate(${(k.x+Math.sin(kt*k.w+i)*22).toFixed(1)} ${y.toFixed(1)}) rotate(${((kt*160*k.w)%360).toFixed(0)})`);e.style.opacity=cl((3.3-kt)/.7)});
    let n=-1;TXT.forEach((x,i)=>{if(t>=x[0])n=i});if(n!==txt){txt=n;const e=q('.eht');e.querySelector('b').textContent=n<0?'':TXT[n][1];e.querySelector('span').textContent=n<0?'':TXT[n][2];e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
    wrap.classList.toggle('dunkel',!!(bus&&t>T.such&&t<T.geh+.2));const e=t>=T.ende;q('.ehb').hidden=!e;q('.ehs').hidden=e;
  }
  let t=0,last=0,raf=0,halt=false;
  const lauf=now=>{if(halt)return;if(!host.isConnected||!host.contains(wrap))return;const d=last?Math.min(.1,(now-last)/1000):0;last=now;t+=d;while(si<SND.length&&SND[si][0]<=t){if(t-SND[si][0]<.25)SND[si][1]();si++}malen(t);raf=requestAnimationFrame(lauf)};
  const zu=x=>{t=x;while(si<SND.length&&SND[si][0]<t-.05)si++;malen(t)};
  wrap.addEventListener('click',e=>{if(e.target.closest('.ehb')){halt=true;cancelAnimationFrame(raf);return fertig()}if(t>1&&t<T.ende){const m=marks.find(m=>m>t+.25);zu(m??T.ende)}});
  malen(0);raf=requestAnimationFrame(lauf);
  return{T,jump,zeig:x=>{halt=true;cancelAnimationFrame(raf);si=0;zu(x)},stop(){halt=true;cancelAnimationFrame(raf)}};
}
