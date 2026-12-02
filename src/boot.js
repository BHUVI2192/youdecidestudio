/* ═════════════════ boot ═════════════════ */
function gate(code){
  const m={expired:['This invitation has expired.','Invitations are open for a limited time. Reply to the message that brought you here and we will send a fresh one.'],revoked:['This invitation is no longer active.','If you think this is a mistake, reply to the message that brought you here and we will sort it out.']}[code];
  if(m){$('#gateH').textContent=m[0];$('#gateP').textContent=m[1]}
  $('#gate').classList.add('on');$('#pre').classList.add('off');
}
async function enterOnboarding(){
  const c=$('#curtain'),nearby=scrollY>=S.obTop-S.H*.35;
  if(RM||nearby){if(lenis)lenis.scrollTo(S.obTop,RM?{immediate:true}:{duration:.8});else scrollTo({top:S.obTop,behavior:RM?'auto':'smooth'});ty=S.obTop;lastWheel=performance.now();if(nearby&&F.play){F.play();F.play=null}return}
  const e1=c.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)'}],{duration:650,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});
  await e1.finished;
  sy=ty=S.obTop;lastWheel=performance.now();if(lenis)lenis.scrollTo(S.obTop,{immediate:true});else scrollTo(0,S.obTop);
  await sleep(120);
  if(F.play){F.play();F.play=null}
  const e2=c.animate([{clipPath:'inset(0 0 0% 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:750,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});
  await e2.finished;e1.cancel();e2.cancel();
}
function go(key){if(key==='onboard')return enterOnboarding();jumpY(GO[key]())}

function setHeroCopy(res,mode){
  const subT=mode==='done'?"You're already on our radar.":mode==='resume'?'Welcome back. Your draft is waiting.':'Your next chapter could start here.';
  const sub=$('#heroSub');sub.innerHTML=subT.split(' ').map(w=>`<span class="w">${esc(w)}</span>`).join(' ');
  const lede=$('#heroLede');
  if(mode==='done')lede.textContent="Thank you for sharing your story. Your profile is with our team.";
  else if(mode==='resume')lede.textContent="Everything you've told us so far is saved. Pick up right where you left off.";
  const lab=mode==='done'?'View confirmation':mode==='resume'?'Continue where I left off':"Let's get started";
  $('#heroCta span').textContent=lab;if(mode!=='new')$('#navCta span').textContent=mode==='done'?'View confirmation':'Continue profile';
}

function hidePre(){
  const p=$('#pre'),v=$('#preVid');
  if(!p||p.classList.contains('off'))return Promise.resolve();
  if(RM||!v){p.classList.add('off');return Promise.resolve()}
  return new Promise(res=>{
    let done=false;
    const fin=()=>{if(done)return;done=true;p.classList.add('off');res()};
    v.addEventListener('ended',fin,{once:true});
    v.addEventListener('error',fin,{once:true});
    const pl=v.play();if(pl&&pl.catch)pl.catch(fin);
    setTimeout(fin,3350);
  });
}

function openJoin(){
  const j=$('#join'),f=$('#joinForm'),nm=$('#j_name'),em=$('#j_email'),ig=$('#j_ig'),pv=$('#j_prev'),lnk=$('#j_lnk'),err=$('#j_err'),btn=$('#j_btn');
  hidePre().then(()=>{j.classList.add('on');setTimeout(()=>nm.focus(),150)});
  const syncIg=()=>{const u=normIg(ig.value).toLowerCase();const ok=u&&/^[a-z0-9._]{1,30}$/.test(u);pv.hidden=!ok;if(ok){lnk.href='https://instagram.com/'+u;lnk.textContent='instagram.com/'+u+' ↗'}return u};
  ig.addEventListener('input',()=>{syncIg();err.textContent=''});
  nm.addEventListener('input',()=>{err.textContent=''});
  em.addEventListener('input',()=>{err.textContent=''});
  f.onsubmit=async e=>{
    e.preventDefault();err.textContent='';
    const name=nm.value.trim(),email=em.value.trim().toLowerCase(),u=syncIg();
    if(name.length<2){err.textContent='Please enter your full name.';nm.focus();return}
    if(!RE.email.test(email)){err.textContent='Please enter a valid email address.';em.focus();return}
    if(!u||!/^[a-z0-9._]{1,30}$/.test(u)){err.textContent='Please enter a valid Instagram username or link.';ig.focus();return}
    btn.disabled=true;$('span',btn).textContent='Creating & emailing link…';
    try{
      const r=await API.requestInvite(name,u,email);
      setRoute(r.slug,r.token);
      try{history.replaceState(null,'',r.path)}catch{}
      j.classList.remove('on');
      boot();
      if(r.emailSent)setTimeout(()=>toast('Sent your personal link to '+email+' — check spam if not in inbox.',5500),1200);
    }catch(ex){
      btn.disabled=false;$('span',btn).textContent='Get my invitation';
      err.textContent=ex.code==='rate_limited'?'Too many attempts. Please wait a moment and try again.':'Could not create your link. Please check your details and try again.';
    }
  };
  setTimeout(()=>nm.focus(),150);
}

async function boot(){
  try{history.scrollRestoration='manual'}catch{}
  story=$('#story');stage=$('#stage');hero=$('#hero');hl=$('#hl');man=$('#manifesto');track=$('#mTrack');onboardEl=$('#onboard');
  el.pw=$$('#procH .w');el.sw=$$('#skyTL .w, #skyBR .w');
  document.body.classList.toggle('rm',RM);
  if(DEMO)$('#demoTag').hidden=false;
  if(!ROUTE.slug)return openJoin();
  let res;
  try{[res]=await Promise.all([API.validate(),Promise.race([document.fonts.ready,sleep(1600)])])}
  catch(e){return gate(e.code)}

  // ─── identity + draft recovery ───
  const name=String(res.name||'Creator').trim().slice(0,24);HL.name=name;HL.text=`Hey, ${name}.`;
  document.title=`${name}, you're invited · YouDecide Studio`;
  let local=null;try{local=JSON.parse(localStorage.getItem(lkey())||'null')}catch{}
  const srvTs=res.updatedAt?(typeof res.updatedAt==='number'?res.updatedAt:Date.parse(res.updatedAt)):0;
  let data={...(res.draft||{})},st=res.stage||2;
  if(res.status!=='submitted'&&local&&local.ts>srvTs){data={...local.data};st=local.stage||st}
  const hadWork=Object.keys(data).length>0;
  if(!data.fullName)data.fullName=res.name;if(!data.email&&res.email)data.email=res.email;
  if(!data.preferredName&&res.name)data.preferredName=String(res.name).split(' ')[0];
  const preKeys=new Set(['fullName','preferredName','email','igUsername','igUrl']);
  const extraWork=Object.keys(data).some(k=>!preKeys.has(k));
  F.data=data;F.fileUrls=res.fileUrls||{};F.stage=Math.min(9,Math.max(2,st));F.qIdx=(local&&local.stage===F.stage&&typeof local.qIdx==='number')?local.qIdx:0;F.max=F.stage;F.resumed=F.stage>2||extraWork;
  if(res.status==='submitted'){F.submitted=true;F.reference=res.reference;F.stage=10;F.max=10;document.body.classList.add('submitted')}
  F.ready=!!(F.submitted||F.resumed||(local&&local.ready));

  // ─── build ───
  layout();wheelCfg();buildCards();initClouds();
  setHeroCopy(res,F.submitted?'done':F.resumed?'resume':'new');
  buildHeadline();buildPath();buildManifesto();buildRail();renderStage(F.stage,{armed:true,qIdx:F.qIdx});measure();
  smooth=matchMedia('(pointer:fine)').matches&&!RM;
  if(!RM&&typeof Lenis==='function'){
    lenis=new Lenis({lerp:0.085,smoothWheel:true,wheelMultiplier:0.95});
    lenis.on('scroll',e=>{sy=ty=e.scroll});
  }
  scrollTo(0,0);sy=ty=0;
  if(!RM){
    $('#logo').style.opacity=0;$$('#navLinks a').forEach(a=>a.style.opacity=0);$('#navCta').style.opacity=0;
    $$('#heroSub .w').forEach(w=>w.style.opacity=0);$('#heroLede').style.opacity=0;$('#heroCta').style.opacity=0;
    const sh=$('#scrollHint');if(sh)sh.style.opacity=0;
  }
  el.pw.forEach(w=>w.style.opacity=0);
  await hidePre();
  T0=performance.now()+180;
  if(RM){finishIntro()}
  requestAnimationFrame(frame);
  if(F.resumed&&!F.submitted)setTimeout(()=>toast('Welcome back. We picked up where you left off.',4200),RM?400:6200);

  // ─── events ───
  addEventListener('wheel',e=>{
    if(lenis||!smooth||e.ctrlKey||e.defaultPrevented)return;
    if(e.target.closest&&e.target.closest('textarea,select,[data-scroll]'))return;
    e.preventDefault();
    const d=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?S.H:1);
    ty=clamp(ty+d*.75,0,S.max);lastWheel=performance.now();scrollTo(0,ty);
  },{passive:false});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{
    layout();wheelCfg();if(!introDone)finishIntro();buildHeadline();finalHeadline();buildPath();measure();lenis&&lenis.resize();
  },120)});
  document.fonts&&document.fonts.ready.then(()=>{if(introDone){buildHeadline();finalHeadline()}measure()});
  addEventListener('load',measure);
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();
    const k=a.dataset.go;
    if(k==='onboard'&&F.submitted){enterOnboarding();return}
    go(k);
  });
  const sh=$('#scrollHint');if(sh)sh.onclick=()=>jumpY(GO.journey());
  new IntersectionObserver(es=>{es.forEach(x=>{if(x.isIntersecting&&F.play){const p=F.play;F.play=null;p()}})},{threshold:.2}).observe($('#stageWrap'));
  if(location.hash==='#onboard'){sy=ty=S.obTop;if(lenis)lenis.scrollTo(S.obTop,{immediate:true});else scrollTo(0,S.obTop)}
}
boot();
