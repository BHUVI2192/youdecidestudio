/* ═════════════════ story: scaling, intro, cards, sky, manifesto, scroll loop ═════════════════ */
const S={W:0,H:0,mob:false,u:1,n:1,hfs:106,ic:66,pfs:48,sfs:60,mfs:72,camw:273,cw:218,storyH:0,manTop:0,manH:0,trackW:0,obTop:0,max:0};
const HL={name:'Creator',text:'Hey, Creator.'};
const el={};
const cards=[];
let introDone=false,T0=0,introT=0;
let sy=0,ty=0,lastWheel=-1e9,smooth=false,lenis=null;
let story,stage,hero,hl,man,track,onboardEl;

/* ───────── scaling system ───────── */
function layout(){
  const W=innerWidth,H=innerHeight;S.W=W;S.H=H;
  S.mob=W<820&&W<H*1.1;
  S.u=Math.min(W/1440,H/800);
  S.n=S.mob?Math.min(1,W/560):clamp(W/1440,.62,1.25);
  S.hfs=S.mob?Math.min(W*.12,H*.09):Math.min(W*.074,H*.135);
  S.pfs=S.mob?Math.min(W*.085,40):Math.min(W*.0335,H*.062);
  S.sfs=S.mob?Math.min(W*.09,44):Math.min(W*.042,H*.078);
  S.mfs=S.mob?Math.min(W*.11,H*.075):Math.min(W*.05,H*.1);
  S.camw=S.mob?Math.min(W*.62,H*.34):Math.min(W*.19,H*.36);
  S.cw=S.mob?Math.min(W*.30,H*.2):Math.min(W/1440,H/780)*218;
  document.body.classList.toggle('mob',S.mob);
  applyVars();
}
function applyVars(){
  const r=document.documentElement.style;
  r.setProperty('--u',S.u+'px');r.setProperty('--n',S.n);
  r.setProperty('--hfs',S.hfs+'px');r.setProperty('--ic',S.hfs*.62+'px');r.setProperty('--pfs',S.pfs+'px');
  r.setProperty('--sfs',S.sfs+'px');r.setProperty('--mfs',S.mfs+'px');r.setProperty('--camw',S.camw+'px');r.setProperty('--cw',S.cw);
}
function measure(){
  S.storyH=story.offsetHeight;S.manTop=man.offsetTop;S.manH=man.offsetHeight;S.obTop=onboardEl.offsetTop;
  S.trackW=track.scrollWidth;S.max=document.documentElement.scrollHeight-S.H;
}

/* ───────── headline: icons → letters ───────── */
let HLD={xs:[],N:0,ic:0,g:0,gli:0,consumed:[],m:[]};
const STEP=.22,LET0=1.9;
function mOf(k){const N=HLD.N;if(k<=2)return 7;if(k>=N)return 0;return Math.min(7,Math.ceil(7*(N-k)/Math.max(1,N-2)))}
function lay(k,m){const lw=HLD.xs[k],iw=m?m*HLD.ic+(m-1)*HLD.g:0,gap=(k>0&&m>0)?HLD.gli:0,total=lw+gap+iw;return {left:S.W/2-total/2,lw,gap}}
function buildHeadline(){
  hl.querySelectorAll('.l,.ic').forEach(e=>e.remove());
  const M=$('#hlM');M.textContent=HL.text;
  let w=M.getBoundingClientRect().width;
  if(w>S.W*.9){S.hfs*=S.W*.9/w;applyVars();w=M.getBoundingClientRect().width}
  const text=HL.text,N=text.length,node=M.firstChild,rng=document.createRange(),base=M.getBoundingClientRect().left;
  const xs=[];for(let c=0;c<N;c++){rng.setStart(node,c);rng.setEnd(node,c+1);xs.push(rng.getBoundingClientRect().left-base)}xs.push(w);
  const ic=S.hfs*.62,g=ic*.2;
  HLD={xs,N,ic,g,gli:g*1.6,consumed:[],m:[]};
  for(let k=0;k<=N;k++)HLD.m[k]=mOf(k);
  for(let i=0;i<7;i++){let c=N-1;for(let k=1;k<=N;k++){if(HLD.m[k]<=6-i){c=k-1;break}}HLD.consumed[i]=c}
  [...text].forEach((ch,c)=>{const s=document.createElement('span');s.className='l';s.textContent=ch;s.setAttribute('aria-hidden','true');hl.appendChild(s);const L=lay(c+1,HLD.m[c+1]);s.style.transition='none';s.style.transform=`translateX(${L.left+xs[c]}px)`;requestAnimationFrame(()=>s.style.transition='')});
  PIX.forEach((rows,i)=>{const d=document.createElement('span');d.className='ic';d.setAttribute('aria-hidden','true');d.innerHTML='<i>'+pixSVG(rows)+'</i>';hl.appendChild(d);const L0=lay(0,7);d.style.transition='none';d.style.transform=`translateX(${L0.left+i*(ic+g)}px)`;requestAnimationFrame(()=>d.style.transition='')});
  hl.setAttribute('aria-label',text);
}
let curK=-1;
function setStep(k){
  if(k===curK)return;curK=k;const {xs,ic,g}=HLD,m=HLD.m[k],L=lay(k,m);
  const ls=$$('.l',hl),ics=$$('.ic',hl);
  ls.forEach((s,c)=>{if(c<k)s.style.transform=`translateX(${L.left+xs[c]}px)`});
  ics.forEach((d,i)=>{
    if(i>=7-m)d.style.transform=`translateX(${L.left+L.lw+L.gap+(i-(7-m))*(ic+g)}px)`;
    else d.style.transform=`translateX(${L.left+xs[HLD.consumed[i]]}px)`;
  });
}
function finalHeadline(){
  const L=lay(HLD.N,0);curK=HLD.N;
  $$('.l',hl).forEach((s,c)=>{s.style.transition='none';s.style.transform=`translateX(${L.left+HLD.xs[c]}px)`;s.style.opacity=1;s.style.clipPath='none'});
  $$('.ic',hl).forEach(d=>{d.style.opacity=0});
}

/* ───────── paper plane flight (Catmull-Rom) ───────── */
const PATH=[[.33,-3,73],[.45,4,71],[.60,13,65],[.70,22,55],[.80,31,44],[.87,32.5,47.5],[.93,26,48],[1.0,21.5,45],[1.07,22.5,51.5],[1.15,27,52]];
let planePts=[];
function buildPath(){
  planePts=PATH.map(p=>({t:p[0],x:p[1]*S.W/100,y:p[2]*S.H/100}));
  const L=lay(0,7);planePts.push({t:1.27,x:L.left+HLD.ic/2,y:S.H*.36+S.hfs/2+S.hfs*.05});
}
function planeAt(t){
  const P=planePts,n=P.length;let j=0;while(j<n-2&&t>=P[j+1].t)j++;
  const p0=P[Math.max(j-1,0)],p1=P[j],p2=P[j+1],p3=P[Math.min(j+2,n-1)],u=clamp((t-p1.t)/(p2.t-p1.t));
  const cr=(a,b,c,d)=>.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
  return {x:cr(p0.x,p1.x,p2.x,p3.x),y:cr(p0.y,p1.y,p2.y,p3.y)};
}
const RISE_AT={5:.53,2:.60,0:.63,1:.70,3:.80,4:.86};

function introFrame(t){
  const n=S.n,nav=$('#nav');
  // nav
  const lg=$('#logo');lg.style.opacity=eOut(clamp((t-.15)/.2));
  $$('#navLinks a').forEach((a,i)=>{const q=eOut(clamp((t-(.2+i*.03))/.22));a.style.opacity=q;a.style.transform=`translateY(${6*(1-q)}px)`});
  const nb=$('#navCta'),q=eOut(clamp((t-.23)/.19));nb.style.opacity=q>0?1:0;nb.style.clipPath=`inset(0 0 0 ${(1-q)*100}% round ${12*n}px)`;
  // plane
  const pl=$('#plane');
  if(t>=.33&&t<1.34){
    const a=planeAt(Math.min(t,1.27)),b=planeAt(Math.min(t+.02,1.27)),c=planeAt(Math.max(t-.02,.33));
    let ang=Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI+18;if(t>1.2){ang=lerp(ang,-5,clamp((t-1.2)/.07))}
    const sc=t>1.27?lerp(1,.6,clamp((t-1.27)/.06)):1,op=t>1.27?1-clamp((t-1.27)/.06):1;
    pl.style.opacity=op;pl.style.transform=`translate(${a.x}px,${a.y}px) rotate(${ang}deg) scale(${sc})`;
  }else pl.style.opacity=0;
  // letters
  const N=HLD.N,k=t<LET0?0:Math.min(N,Math.floor((t-LET0)/STEP)+1);
  setStep(k);
  $$('.l',hl).forEach((s,c)=>{const tc=LET0+c*STEP;if(t<tc){s.style.opacity=0;return}const w=eOut(clamp(((t-tc)/STEP-.32)/(.9-.32)));s.style.opacity=1;s.style.clipPath=w>=1?'none':`inset(-.2em ${(1-w)*100}% -.2em 0)`});
  // icons
  $$('.ic',hl).forEach((d,i)=>{
    const pt=i===0?1.27:1.27+.03+(i-1)*.07,s=backOut(clamp((t-pt)/.32)),o=clamp((t-pt)/.12),inner=d.firstChild;
    const tcn=LET0+HLD.consumed[i]*STEP;
    if(t>=tcn){
      const u=clamp((t-tcn)/STEP);let sx=1,sy2=1,rot=0,op=1;
      const a=clamp(u/.45);sy2=1-.84*a;sx=1+.25*a;rot=-28*a;
      if(u>.45){const b=clamp((u-.45)/.55);rot=-28-62*b;op=1-b}
      d.style.opacity=u>=1?0:1;inner.style.transform=`scale(${sx},${sy2}) rotate(${rot}deg)`;inner.style.opacity=op;inner.style.filter=`brightness(${1-u})`;
    }else{d.style.opacity=o;inner.style.transform=`scale(${s})`;inner.style.opacity=1;inner.style.filter=''}
  });
  // subline / copy
  if(t>5.15&&!introFrame.copy){introFrame.copy=1;revealHeroCopy()}
  if(t>5.7)finishIntro();
}
function revealHeroCopy(){
  const sub=$('#heroSub');const words=$$('.w',sub);
  words.forEach((w,i)=>reveal(w,RISE,{delay:i*110,duration:600}));
  const lede=$('#heroLede');reveal(lede,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{delay:600,duration:600});
  const cta=$('#heroCta');reveal(cta,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{delay:800,duration:600,done:()=>{}});
  cta.classList.add('on');
  const sh=$('#scrollHint');if(sh){reveal(sh,[{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)'}],{delay:950,duration:600,final:'translateX(-50%)'});sh.classList.add('on');sh.style.opacity=''}
  if(RM){lede.style.opacity=cta.style.opacity=''}
  lede.style.opacity='';cta.style.opacity='';
}
function finishIntro(){
  if(introDone)return;introDone=true;
  finalHeadline();
  $('#plane').style.opacity=0;
  $('#logo').style.cssText='';$$('#navLinks a').forEach(a=>a.style.cssText='');$('#navCta').style.cssText='';
  if(!introFrame.copy){introFrame.copy=1;revealHeroCopy()}
}

/* ───────── cards ───────── */
function buildCards(){
  const box=$('#cards');box.innerHTML='';cards.length=0;
  for(let i=0;i<12;i++){
    const d=document.createElement('div');d.className='card';
    d.innerHTML=cardSVG(i)+`<span class="no">${String(i+1).padStart(2,'0')}</span><span class="lb">${esc(CARD_DEFS[i].t)}</span>`;
    box.appendChild(d);cards.push({el:d,x:0,y:0,r:0,s:1,o:0,w:.055+(i%4)*.008,slot:null,ts:[0,0,0,1,0]});
  }
  if($('#chip'))$('#chip').innerHTML=cardSVG(0,'chip');
  $('#camIn').innerHTML=CAM_SVG;
  $('#plane').innerHTML=PLANE_SVG;
}
const stepA=R=>2*Math.asin(Math.min(1,1.05*S.cw/(2*R)));
const HIDDEN=()=>[S.W*.5,S.H*1.4,0,1,0];
function pFan(i){
  if(i>5)return HIDDEN();const W=S.W,H=S.H;
  if(S.mob){const R=W*1.35,th=(i-2.5)*stepA(R),cx=W*.5,cy=H*.86+R;return [cx+R*Math.sin(th),cy-R*Math.cos(th)+S.cw*.2,th*180/Math.PI,1,1]}
  const R=1250*W/1440,th=(i-2.5)*stepA(R),cx=W*.55,cy=H*.9+R;return [cx+R*Math.sin(th)-W*.02,cy-R*Math.cos(th),th*180/Math.PI,1,1];
}
const SC_D=[[.08,.46,-20],[.20,.86,-12],[.80,.84,14],[.38,1.04,-8],[.92,.42,16],[.62,1.04,9]];
const SC_M=[[.06,.60,-20],[.45,.66,12],[.94,.60,16],[.22,.93,-14],[.72,.96,9],[.5,1.3,0]];
function pScat(i){
  if(i>5)return HIDDEN();const a=(S.mob?SC_M:SC_D)[i];let y=a[1];if(S.H<500&&y<.1)y+=.08;return [S.W*a[0],S.H*y,a[2],1,1];
}
function pPile(i){return [S.W*.5+((i%3)-1)*S.cw*.08,S.H*.62+(((i*7)%5)-2)*S.cw*.04,(i%2?-1:1)*(4+i*1.3),1,1]}
let WC={};
function wheelCfg(){const R=S.mob?S.W*1.2:900*S.W/1440;WC={R,cx:S.W*.5,cy:(S.mob?S.H*.76:S.H*.82)+R,st:stepA(R)}}
function pWheel(i,rot){
  const slot=(((i+rot)%12)+12)%12-5.5,a=slot*WC.st,deg=a*180/Math.PI;
  return [WC.cx+WC.R*Math.sin(a),WC.cy-WC.R*Math.cos(a),deg,1,clamp((62-Math.abs(deg))/5),slot];
}
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t),lerp(a[4],b[4],t),b[5]];
function target(i,p){
  if(p<.21){return mix(pFan(i),pScat(i),eInOut(clamp((p-.004)/(.085-.004))))}
  if(p<.31){
    const t=eInOut(clamp((p-.21)/.1)),r=mix(pScat(i),pPile(i),t);
    if(i>5){const late=i>=8;r[4]=clamp((t-(late?.35:0))/(late?.65:.5))}
    return r;
  }
  if(p<.41){return mix(pPile(i),pWheel(i,0),eGlide(clamp((p-.31)/.1)))}
  const rot=-3*eInOut(clamp((p-.41)/.16));return pWheel(i,rot);
}
let cardsSettled=false;
function updateCards(p,dt,t){
  const direct=!introDone&&p<.002;let settled=true;
  cards.forEach((c,i)=>{
    let tg=target(i,p);
    if(direct){
      const t0=RISE_AT[i];
      if(i>5)tg=HIDDEN();
      else{const f=backOut(clamp((t-t0)/.7));const fan=pFan(i);tg=[fan[0],lerp(S.H+S.cw*1.2,fan[1],f),lerp(fan[2]+8,fan[2],f),1,clamp((t-t0)/.12)]}
    }
    c.ts=tg;
    if(tg[5]!==undefined&&p>.31){if(c.slot!==null&&Math.abs(tg[5]-c.slot)>6){c.x=tg[0];c.y=tg[1];c.r=tg[2];c.o=tg[4]}c.slot=tg[5]}else c.slot=null;
    if(direct||c.first===undefined){c.x=tg[0];c.y=tg[1];c.r=tg[2];c.s=tg[3];c.o=tg[4];c.first=1}
    else{const k=1-Math.pow(1-c.w,dt/16.67);c.x+=(tg[0]-c.x)*k;c.y+=(tg[1]-c.y)*k;c.r+=(tg[2]-c.r)*k;c.s+=(tg[3]-c.s)*k;c.o+=(tg[4]-c.o)*k}
    if((c.o>.03||tg[4]>.03)&&(Math.abs(c.x-tg[0])>3||Math.abs(c.y-tg[1])>3||Math.abs(c.r-tg[2])>1))settled=false;
    c.el.style.transform=`translate3d(${c.x}px,${c.y}px,0) rotate(${c.r}deg) scale(${c.s})`;
    c.el.style.opacity=c.o<.01?0:c.o;
  });
  cardsSettled=settled;
}

/* ───────── process words + sky ───────── */
const proc={revealed:false,t0:0};
function updateProc(p,now){
  const pe=$('#proc'),po=clamp((p-.05)/.025);
  pe.style.opacity=po;pe.style.visibility=po>0?'visible':'hidden';
  const words=el.pw,sub=$('#proc .sub'),btn=$('#procBtn');
  if(p<.05){if(proc.revealed){proc.revealed=false;words.forEach(w=>{w.style.opacity=0});sub.style.opacity=0;btn.style.opacity=0}else if(!proc.init){proc.init=1;words.forEach(w=>{w.style.opacity=0})}return}
  if(p>.078&&!proc.revealed){proc.revealed=true;proc.t0=now}
  if(!proc.revealed)return;
  const s=(now-proc.t0)/1000;
  words.forEach((w,i)=>{const q=eOut(clamp((s-i*.11)/.55));w.style.opacity=q;w.style.transform=`translateY(${.35*(1-q)}em)`;w.style.filter=q>=1?'':`blur(${6*(1-q)}px)`});
  const a=eOut(clamp((s-.7)/.5));sub.style.opacity=a;sub.style.transform=`translateY(${8*(1-a)}px)`;
  const b=eOut(clamp((s-.85)/.5));btn.style.opacity=b;btn.style.transform=`translateY(${8*(1-b)}px)`;
}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cloud={cv:null,cx:null,list:[],t:0,on:false,fr:0};
function initClouds(){
  const cv=$('#skyCv');cloud.cv=cv;cv.width=480;cv.height=270;cloud.cx=cv.getContext('2d');
  const r=mulberry(7);cloud.list=[];
  for(let i=0;i<18;i++){const d=r();cloud.list.push({x:r(),y:.05+r()*.85,s:.5+d*1.1,sp:.006+d*.016,puffs:Array.from({length:6},()=>({dx:(r()-.5)*.16,dy:(r()-.5)*.04,r:.04+r()*.05}))})}
  drawClouds(0);
}
function drawClouds(t){
  const {cx,cv}=cloud,w=cv.width,h=cv.height;cx.clearRect(0,0,w,h);
  cloud.list.forEach(c=>{
    const x=((c.x+t*c.sp)%1.4)-.2;
    c.puffs.forEach(p=>{const px=(x+p.dx*c.s)*w,py=(c.y+p.dy*c.s)*h,rr=p.r*c.s*w;const g=cx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(255,248,240,.62)');g.addColorStop(.6,'rgba(255,236,224,.28)');g.addColorStop(1,'rgba(255,236,224,0)');cx.fillStyle=g;cx.fillRect(px-rr,py-rr,rr*2,rr*2)});
  });
}
const skyS={spd:0,revealT0:null,wordsOn:false};
function updateSky(p,dt,now,secs){
  const sky=$('#sky'),W=S.W,H=S.H;
  const wheelDone=p>=.57;
  const allowed=wheelDone&&cardsSettled;
  const tg=allowed?clamp((p-.62)/(.74-.62)):0;
  skyS.spd+=(tg-skyS.spd)*(1-Math.pow(1-.09,dt/16.67));if(Math.abs(tg-skyS.spd)<.0005)skyS.spd=tg;
  const sp=skyS.spd,g=eInOut(sp);
  if(sp<.001){sky.style.visibility='hidden';cloud.on=false;$('#skyCv').classList.remove('on');skyS.wordsOn=false;skyS.revealT0=null;el.sw.forEach(w=>w.style.opacity=0);return updateZoom(p,0,secs)}
  sky.style.visibility='visible';
  const w0=S.mob?.42:.17,h0=S.mob?.16:.20,cy0=.5-(S.mob?.06:.12);
  const wf=lerp(w0,1,g),side=(1-wf)/2*W,top=lerp((cy0-h0/2)*H,0,g),bot=lerp((1-cy0-h0/2)*H,0,g),rad=lerp(14,0,g);
  sky.style.clipPath=`inset(${top}px ${side}px ${bot}px ${side}px round ${rad}px)`;
  const ps=`scale(${lerp(1.18,1,g)})`;$('#skyPlate').style.transform=ps;$('#skyCv').style.transform=ps;
  if(!cloud.on){cloud.on=true;$('#skyCv').classList.add('on')}
  // camera follows the window then settles at 51%
  const cam=$('#cam');cam.style.transform=`translateY(${(lerp(cy0,.51,g)-.51)*H}px) scale(${lerp(.5,1,g)})`;
  // sky words (time-based, once the panel is full)
  if(sp>.97&&skyS.revealT0===null){skyS.revealT0=now}
  if(sp<.05&&skyS.revealT0!==null){skyS.revealT0=null;el.sw.forEach(w=>{w.style.opacity=0})}
  if(skyS.revealT0!==null){
    const s=(now-skyS.revealT0)/1000,T=[0,.12,.24,.45,.57,.69,.81];
    el.sw.forEach((w,i)=>{const q=eOut(clamp((s-T[i])/.6));w.style.opacity=q;w.style.transform=`translateY(${.3*(1-q)}em)`;w.style.filter=q>=1?'':`blur(${6*(1-q)}px)`});
  }
  updateZoom(p,sp,secs);
}
function updateZoom(p,sp,secs){
  const yaw=lerp(-10,10,eInOut(clamp((p-.74)/.14))),bob=Math.sin(secs*1.6)*6*S.n;
  const gate=clamp((sp-.9)/.1),q=Math.pow(clamp((p-.88)/.09),1.6)*gate;
  const cin=$('#camIn');
  cin.style.transformOrigin='50% 52%';
  cin.style.transform=`rotateY(${yaw}deg) translateY(${bob}px) scale(${1+q*q*28})`;
  cin.classList.toggle('z',q>.02);
  $('#black').style.opacity=clamp((q-.45)/.4);
}

/* ───────── manifesto ───────── */
const MI=[];
function wordItem(text,grey){const it=document.createElement('span');it.className='mi';const s=document.createElement('span');if(grey)s.className='g';it.appendChild(s);splitChars(s,text);MI.push({el:it,chars:$$('.ch',it),pops:[],done:false});return it}
function labEl(text,bg,rot,css='',big=false,sm=false){const l=document.createElement('span');l.className='lab pop'+(big?' big':'')+(sm?' sm':'');l.textContent=text;l.style.cssText=`background:${bg};transform:rotate(${rot}deg);opacity:0;${css}`;l.dataset.rot=rot;return l}
function buildManifesto(){
  track.innerHTML='';MI.length=0;
  const word=(t,g)=>track.appendChild(wordItem(t,g));
  word('Great',true);
  word('creators');
  word("don't",true);
  word('chase',true);
  word('trends');
  word('—',true);
  word('they',true);
  word('set');
  word('them.');
  word('We',true);
  word('back',true);
  word('bold');
  word('voices');
  word('and',true);
  word('build',true);
  word('partnerships');
  word('that',true);
  word('last.');
  const sp=document.createElement('span');sp.className='spacer';track.appendChild(sp);
}
function revealItem(it){
  it.done=true;
  it.chars.forEach((c,i)=>reveal(c,DROP,{delay:i*35,duration:500}));
  it.pops.forEach(p=>{const rot=+p.dataset.rot||0;reveal(p,[{opacity:0,transform:`scale(0) rotate(-14deg)`},{opacity:1,transform:`scale(1) rotate(${rot}deg)`}],{delay:120,duration:500,easing:'cubic-bezier(.3,1.35,.5,1)',final:`rotate(${rot}deg)`})});
}
function updateManifesto(){
  const mp=clamp((sy-S.manTop)/Math.max(1,S.manH-S.H)),W=S.W;
  const x0=W*(S.mob?.08:.06),x1=-(S.trackW-W*.9);
  const tx=RM?0:lerp(x0,x1,mp);
  track.style.transform=`translate3d(${tx}px,-50%,0)`;
  const near=S.manTop-sy<S.H*.2;
  if(near||RM)MI.forEach(it=>{if(!it.done&&(RM||tx+it.el.offsetLeft<W*(S.mob?.92:.86)))revealItem(it)});
}

/* ───────── nav state ───────── */
const GO={top:()=>0,journey:()=>S.storyH*0+(S.storyH-S.H)*.20,why:()=>(S.storyH-S.H)*.74,philosophy:()=>S.manTop+S.H*.02};
function jumpY(y,immediate=false){ty=y;lastWheel=performance.now();if(lenis)lenis.scrollTo(y,immediate?{immediate:true}:{duration:1.1});else scrollTo(0,y)}
function updateNav(p){
  const r=onboardEl.getBoundingClientRect().top;
  const dark=(p>.985||r<=S.n*40);
  document.body.classList.toggle('dark-nav',dark);
  let cur='top';if(sy>=S.obTop-S.H*.5)cur='onboard';else if(sy>=S.manTop-S.H*.5)cur='philosophy';else if(p>.55)cur='why';else if(p>.1)cur='journey';
  if(updateNav.cur!==cur){updateNav.cur=cur;$$('#navLinks a').forEach(a=>a.classList.toggle('cur',a.dataset.go===cur))}
}

/* ───────── main loop ───────── */
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(64,now-last||16.7);last=now;
  if(lenis){lenis.raf(now);sy=ty=lenis.scroll}
  else if(smooth){if(now-lastWheel>250)ty=scrollY;sy+=(ty-sy)*(1-Math.pow(1-.06,dt/16.67));if(Math.abs(ty-sy)<.05)sy=ty}else sy=scrollY;
  const secs=now/1000,t=(now-T0)/1000;
  if(!introDone&&!RM)introFrame(t);
  const p=clamp((sy-0)/Math.max(1,S.storyH-S.H));
  if(!RM){
    updateCards(p,dt,t);updateProc(p,now);updateSky(p,dt,now,secs);
    if(cloud.on){cloud.fr++;if(cloud.fr%2===0){cloud.t+=dt/1000*2*.6;drawClouds(cloud.t)}}
    updateManifesto();
  }else updateManifesto();
  // hero fades before it reaches the nav
  const top=S.H*.36-sy,nav=86*S.n,fs=S.hfs;
  const ho=clamp((top-(nav+.55*fs))/(1.35*fs)),co=clamp((top-(nav+.55*fs)-.5*fs)/(.9*fs));
  hl.style.opacity=ho;const hc=$('#heroCopy');hc.style.opacity=co;
  $('#heroCta').classList.toggle('on',co>.5&&introFrame.copy===1);
  const sh=$('#scrollHint');if(sh&&introFrame.copy===1){const sho=clamp(1-sy/(S.H*.16));sh.style.opacity=sho*co;sh.classList.toggle('on',sho*co>.2)}
  hl.style.visibility=ho<=0?'hidden':'visible';
  updateNav(p);
}
