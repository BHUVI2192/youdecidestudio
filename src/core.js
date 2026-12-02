/* ═════════════════ core: utils, config, API (Supabase or demo) ═════════════════ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const eOut=t=>1-Math.pow(1-t,3);
const eInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const backOut=(t,s=1.15)=>{const c=s+1;return 1+c*Math.pow(t-1,3)+s*Math.pow(t-1,2)};
function bez(x1,y1,x2,y2){return t=>{if(t<=0)return 0;if(t>=1)return 1;let a=0,b=1,m=.5;for(let i=0;i<24;i++){m=(a+b)/2;const x=3*(1-m)*(1-m)*m*x1+3*(1-m)*m*m*x2+m*m*m;if(x<t)a=m;else b=m}m=(a+b)/2;return 3*(1-m)*(1-m)*m*y1+3*(1-m)*m*m*y2+m*m*m}}
const eGlide=bez(.25,.75,.2,1);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE='cubic-bezier(.215,.61,.355,1)';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtNum=n=>n==null||n===''?'':new Intl.NumberFormat('en-IN').format(n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* WAAPI reveal helper: element starts hidden via inline opacity:0, animates to its resting style. */
function reveal(el,kf,o={}){
  const keep=el.style.transform;
  if(RM){el.style.opacity='';return null}
  const a=el.animate(kf,{fill:'both',easing:o.easing||EASE,duration:o.duration||500,delay:o.delay||0});
  a.onfinish=()=>{el.style.opacity='';el.style.transform=o.final??keep;a.cancel();o.done&&o.done()};
  el.style.opacity='';  // animation fill takes over
  return a;
}
const DROP=[{opacity:0,transform:'translateY(.55em) rotate(14deg)'},{opacity:1,transform:'none'}];
const RISE=[{opacity:0,transform:'translateY(.35em)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}];
function splitChars(el,text){ // text -> word spans with char spans (all start hidden)
  el.textContent='';
  text.split(' ').forEach((w,wi,arr)=>{
    const ws=document.createElement('span');ws.className='wd';
    [...w].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.opacity=0;ws.appendChild(s)});
    el.appendChild(ws);if(wi<arr.length-1)el.appendChild(document.createTextNode(' '));
  });
  return $$('.ch',el);
}
function dropChars(chars,stagger=35,delay=0){chars.forEach((c,i)=>reveal(c,DROP,{delay:delay+i*stagger,duration:500}))}

let toastT;function toast(msg,ms=3200){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}

/* ───────── config + invitation routing ───────── */
const CFG=Object.assign({supabaseUrl:'',anonKey:'',functionName:'invite-api'},window.YD_CONFIG||{});
const DEMO=!CFG.supabaseUrl;
const ROUTE=(()=>{
  const q=new URLSearchParams(location.search);
  let m=location.pathname.match(/\/invite\/([^/?#]+)/)||location.hash.match(/#\/?invite\/([^/?#]+)/);
  let slug=m?decodeURIComponent(m[1]).toLowerCase():(q.get('invite')||q.get('demo')||'').toLowerCase();
  if(!slug&&DEMO&&!q.has('join'))slug='rahul';
  return {slug:slug.replace(/[^a-z0-9-]/g,'').slice(0,63),token:q.get('t')||q.get('token')||''};
})();
function setRoute(slug,token){ROUTE.slug=slug;ROUTE.token=token||''}

const API=(()=>{
  const LS='yd:';
  if(DEMO){ // everything stays in this browser – lets the whole flow run without a backend
    const key=()=>'demo:'+ROUTE.slug;const read=()=>JSON.parse(localStorage.getItem(LS+key())||'null');
    const nm=()=>ROUTE.slug.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
    return {
      async requestInvite(name,ig,email){
        await sleep(300);
        const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'creator';
        const d={fullName:name,preferredName:name.split(' ')[0].slice(0,40),email,igUsername:ig,igUrl:'https://instagram.com/'+ig};
        localStorage.setItem(LS+'demo:'+slug,JSON.stringify({data:d,stage:2,ts:Date.now()}));
        return {ok:true,slug,token:'demo',path:'/?demo='+slug,emailSent:false};
      },
      async validate(){await sleep(250);const s=read()||{};return {name:s.data?.fullName||nm(),email:null,status:s.status||'draft',stage:s.stage||2,draft:s.data||{},updatedAt:s.ts||0,reference:s.reference||null,fileUrls:{}}},
      async save(data,stage){const s=read()||{};localStorage.setItem(LS+key(),JSON.stringify({...s,data,stage,ts:Date.now()}));await sleep(220);return {ok:true,updatedAt:Date.now()}},
      async upload(kind,file,onp){for(let i=1;i<=10;i++){await sleep(40);onp&&onp(i/10)}return {path:`${ROUTE.slug}/${kind}-${Date.now()}-${file.name.replace(/[^\w.-]/g,'_')}`,name:file.name,size:file.size,mime:file.type}},
      async submit(data){await sleep(900);const ref='YD-'+new Date().getFullYear()+'-'+Math.random().toString(36).slice(2,8).toUpperCase();const s=read()||{};localStorage.setItem(LS+key(),JSON.stringify({...s,data,stage:10,status:'submitted',reference:ref,ts:Date.now()}));return {ok:true,reference:ref}},
    };
  }
  const url=`${CFG.supabaseUrl.replace(/\/$/,'')}/functions/v1/${CFG.functionName}`;
  const call=async body=>{
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.anonKey,Authorization:'Bearer '+CFG.anonKey},body:JSON.stringify({slug:ROUTE.slug,token:ROUTE.token||undefined,...body}),keepalive:body.action==='save'});
    const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'http_'+r.status);e.code=j.error||r.status;e.body=j;throw e}return j;
  };
  return {
    requestInvite:(name,igUsername,email)=>call({action:'request_invite',name,igUsername,email,siteUrl:location.origin}),
    validate:()=>call({action:'validate'}),
    save:(data,stage)=>call({action:'save',data,stage}),
    submit:data=>call({action:'submit',data}),
    async upload(kind,file,onp){
      const s=await call({action:'sign_upload',kind,mime:file.type,size:file.size});
      await new Promise((res,rej)=>{
        const x=new XMLHttpRequest();x.open('PUT',s.signedUrl);x.setRequestHeader('x-upsert','false');
        x.upload.onprogress=e=>e.lengthComputable&&onp&&onp(e.loaded/e.total);
        x.onload=()=>x.status<300?res():rej(new Error('upload_failed'));x.onerror=()=>rej(new Error('upload_failed'));
        const fd=new FormData();fd.append('cacheControl','3600');fd.append('',file);x.send(fd);
      });
      return {path:s.path,name:file.name,size:file.size,mime:file.type};
    },
  };
})();
