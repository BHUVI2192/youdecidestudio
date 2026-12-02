/* ═════════════════ onboarding: stages 02 → 10 ═════════════════ */
const CATS=['Lifestyle','Fashion','Beauty','Travel','Food','Technology','Education','Fitness','Gaming','Entertainment','Comedy','Photography','Business','Finance','Art and Design','Music','Parenting','Automotive','Other'];
const LANGS=['English','Hindi','Tamil','Telugu','Kannada','Malayalam','Marathi','Bengali','Gujarati','Punjabi','Odia','Urdu','Assamese','Other'];
const AGES=['13–17','18–24','25–34','35–44','45–54','55+'];
const FORMATS=['Instagram Reels','Instagram Stories','Static Posts','Carousel Posts','YouTube Videos','YouTube Shorts','UGC Content','Product Reviews','Event Appearances','Brand Ambassadorships','Other'];
const INDUSTRIES=['FMCG','D2C & E-commerce','Fashion & Retail','Beauty & Personal Care','Fintech & Banking','Technology & Apps','Gaming & Esports','Travel & Hospitality','Food & Beverage','Health & Wellness','Education & EdTech','Entertainment & Media','Automotive','Real Estate','Startups'];
const CAMPAIGNS=['Product seeding','Paid promotions','Affiliate & performance','Long-term ambassadorships','Launches & events','Giveaways','UGC for brand ads','Brand films & series'];
const GOALS=['Grow my audience','Land brand partnerships','Become a full-time creator','Launch my own product or brand','Reach international audiences','Diversify across platforms','Earn more from my content','Build a stronger community'];
const COUNTRIES=['India','United Arab Emirates','United States','United Kingdom','Canada','Australia','Singapore','Nepal','Bangladesh','Sri Lanka','Germany','France','Saudi Arabia','Qatar','Malaysia'];
const STATES=['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal'];
const YN=['Yes','No'];

const STAGES={
 2:{short:'About you',title:'First, the person behind the content.',lede:"Let's start simple. A few basics so we know who we're talking to.",fields:[
  {id:'fullName',type:'text',label:"What's your full name?",req:1,ac:'name',max:80},
  {id:'preferredName',type:'text',label:'And what should we call you?',hint:'Preferred name',ac:'nickname',max:40},
  {id:'email',type:'email',label:'Where can we reach you by email?',req:1,ac:'email'},
  {id:'mobile',type:'tel',label:'Your mobile number',hint:'WhatsApp-enabled is best.',req:1,ac:'tel',ph:'+91 98765 43210'},
  {row:3,fields:[{id:'city',type:'text',label:'City',req:1,ac:'address-level2'},{id:'state',type:'text',label:'State',list:STATES,ac:'address-level1'},{id:'country',type:'text',label:'Country',req:1,list:COUNTRIES,ac:'country-name'}]},
  {id:'language',type:'select',label:'Which language do you feel most at home in?',opts:LANGS,req:1,hint:'Preferred language for our conversations.'},
  {row:2,fields:[{id:'dob',type:'date',label:'Date of birth',opt:1,hint:'Optional'},{id:'pronouns',type:'select',label:'Pronouns',opt:1,hint:'Optional',opts:['She / Her','He / Him','They / Them','Prefer not to say']}]},
 ]},
 3:{short:'Your identity',title:'Show us your creative world.',lede:'Point us to where your work lives, and tell us what it is about.',fields:[
  {id:'igUsername',type:'ig',label:"What's your Instagram link or username?",hint:'Paste your profile URL or just type your @username — we will build the link for you.',req:1,ph:'yourhandle or instagram.com/yourhandle'},
  {row:2,fields:[{id:'igFollowers',type:'num',label:'Instagram followers',req:1,ph:'e.g. 48,500 or 48.5k'},{id:'ytSubscribers',type:'num',label:'YouTube subscribers',opt:1,hint:'Optional',ph:'e.g. 12k'}]},
  {id:'ytUrl',type:'url',label:'YouTube channel',opt:1,hint:'Optional',ph:'https://youtube.com/@channel'},
  {id:'otherSocials',type:'tags',label:'Anywhere else we should look?',hint:'Other social profiles. Press Enter after each.',max:8,ph:'Add a link or @handle'},
  {id:'primaryCategory',type:'pills',label:'What is your primary content category?',opts:CATS,req:1},
  {id:'secondaryCategories',type:'chips',label:'Anything else you create in?',hint:'Pick up to five.',opts:CATS,max:5,excl:'primaryCategory'},
  {id:'contentLanguages',type:'chips',label:'Which languages do you create content in?',opts:LANGS,req:1},
  {id:'bio',type:'area',label:'In your own words — who are you as a creator?',hint:'A short creator biography. Two or three lines is perfect.',req:1,min:20,max:700,ph:'I make slow-travel stories about …'},
  {id:'photo',type:'file',label:'A profile photograph',hint:'JPG, PNG or WebP · up to 5 MB',kind:'photo',accept:'image/jpeg,image/png,image/webp',maxMB:5,opt:1},
 ]},
 4:{short:'Your audience',title:'Tell us about your community.',lede:'Rough numbers are completely fine. Your insights screen will have the truth.',fields:[
  {id:'ageGroups',type:'chips',label:'Which age groups follow you most?',opts:AGES,req:1},
  {id:'_gender',type:'group',label:'Audience gender split',hint:'Optional. Percentages, from your insights.',opt:1,fields:[{id:'genderF',label:'Women %'},{id:'genderM',label:'Men %'},{id:'genderO',label:'Other %'}]},
  {id:'audienceLocations',type:'tags',label:'Where in the world is your audience?',req:1,max:10,ph:'e.g. India, UAE, USA',hint:'Press Enter after each.'},
  {id:'topCities',type:'tags',label:'Their top cities',opt:1,max:10,ph:'e.g. Mumbai, Delhi, Bengaluru',hint:'Optional'},
  {id:'audienceLanguage',type:'select',label:'Their primary language',opts:LANGS,req:1},
  {row:2,fields:[{id:'avgReelViews',type:'num',label:'Average Reel views',req:1,ph:'e.g. 25k'},{id:'avgStoryViews',type:'num',label:'Average Story views',opt:1,hint:'Optional',ph:'e.g. 4,000'}]},
  {row:2,fields:[{id:'monthlyReach',type:'num',label:'Average monthly reach',opt:1,hint:'Optional',ph:'e.g. 350k'},{id:'engagementRate',type:'num',label:'Engagement rate %',opt:1,hint:'Optional',ph:'e.g. 4.2',dec:1}]},
  {id:'analyticsShot',type:'file',label:'A screenshot of your audience analytics',hint:'Optional · JPG, PNG, WebP or PDF · up to 8 MB',kind:'analytics',accept:'image/jpeg,image/png,image/webp,application/pdf',maxMB:8,opt:1},
 ]},
 5:{short:'Collaborations',title:'What kind of collaborations excite you?',lede:"This is the fun part. Tell us what you'd love to make, and with whom.",fields:[
  {id:'brandCategories',type:'chips',label:'Which brand categories do you like working with?',opts:CATS,req:1},
  {id:'industries',type:'chips',label:'And which industries?',opts:INDUSTRIES,opt:1},
  {id:'formats',type:'chips',label:'What formats do you enjoy creating?',opts:FORMATS,req:1},
  {id:'campaignTypes',type:'chips',label:'What kinds of campaigns interest you?',opts:CAMPAIGNS,opt:1},
  {id:'dreamBrands',type:'tags',label:'Brands you would love to work with',max:15,ph:'Type a brand, press Enter',opt:1,hint:'Optional'},
  {id:'pastCollabs',type:'tags',label:'Brands you have already collaborated with',max:25,ph:'Type a brand, press Enter',opt:1,hint:'Optional'},
  {id:'avoidBrands',type:'tags',label:'Anyone you would prefer not to work with?',max:15,ph:'Type a brand, press Enter',opt:1,hint:'Optional. Kept private.'},
 ]},
 6:{short:'Expectations',title:"Let's talk about opportunities.",lede:'Honest expectations make for better matches. Nothing here is binding.',fields:[
  {id:'compType',type:'pills',label:'What kind of collaborations are you open to?',opts:['Paid','Barter','Both'],req:1},
  {id:'pricingModel',type:'select',label:'How do you usually like to price your work?',opts:['Per deliverable','Per campaign','Monthly retainer','Performance-based','Still figuring it out'],opt:1},
  {id:'discussLater',type:'toggle',label:"I'd rather discuss pricing later",hint:'Totally fine. We will skip the rate questions.'},
  {id:'_rates',type:'group',label:'Your usual rates (₹)',hint:'Optional. A ballpark is enough.',opt:1,showIf:d=>!d.discussLater,fields:[{id:'rateReel',label:'Per Reel'},{id:'rateStory',label:'Per Story'},{id:'ratePost',label:'Per Post'},{id:'rateYt',label:'Per YouTube video'}],cols:2},
  {id:'minBudget',type:'num',label:'Minimum campaign budget you would consider (₹)',opt:1,hint:'Optional',ph:'e.g. 25,000',showIf:d=>!d.discussLater},
  {id:'travel',type:'pills',label:'Are you willing to travel for shoots?',opts:['Anywhere','Within my country','Within my city / region','Not right now'],req:1},
  {id:'eventAvail',type:'pills',label:'Are you available for brand events?',opts:['Yes, happy to attend','Sometimes','Rarely'],req:1},
  {id:'expectations',type:'area',label:'Anything else you expect from collaborations?',opt:1,hint:'Optional',max:1200,ph:'Creative freedom, timelines, usage rights …'},
 ]},
 7:{short:'Professional',title:"Let's make things easier.",lede:'A few practical details, so we never have to ask twice.',fields:[
  {id:'hasManager',type:'pills',label:'Do you currently work with a talent manager?',opts:YN,req:1,map:true},
  {id:'managerDetails',type:'text',label:"Who's your manager?",hint:'Name and contact.',showIf:d=>d.hasManager==='yes',max:120},
  {id:'hasAgency',type:'pills',label:'Are you associated with an agency?',opts:YN,req:1,map:true},
  {id:'agencyName',type:'text',label:'Which agency?',showIf:d=>d.hasAgency==='yes',max:120},
  {id:'hasMediaKit',type:'pills',label:'Do you have a media kit?',opts:YN,req:1,map:true},
  {id:'mediaKit',type:'file',label:'Upload your media kit',hint:'PDF · up to 15 MB',kind:'mediakit',accept:'application/pdf',maxMB:15,opt:1,showIf:d=>d.hasMediaKit==='yes'},
  {id:'portfolioUrl',type:'url',label:'Portfolio or website',opt:1,hint:'Optional',ph:'https://'},
  {id:'businessEmail',type:'email',label:'A business email, if different',opt:1,hint:'Optional'},
  {id:'commMethod',type:'pills',label:'How would you like us to reach you?',opts:['Email','WhatsApp','Instagram DM','Phone call'],req:1},
 ]},
 8:{short:'Creative vision',title:'Where do you see yourself going?',lede:'Dream a little. This is how we understand what to build with you.',fields:[
  {id:'goals',type:'chips',label:'What are your creator goals?',opts:GOALS,req:1},
  {id:'visionBrands',type:'tags',label:'Brands you see yourself growing with over the next two years',opt:1,max:15,ph:'Type a brand, press Enter',hint:'Optional'},
  {id:'expectFromUs',type:'area',label:'What do you expect from a management partner?',req:1,max:1200,min:10,ph:'Honest advice, steady deal flow, someone who negotiates …'},
  {id:'unique',type:'area',label:'What makes your content uniquely yours?',req:1,max:1200,min:10,ph:'My voice, my format, my community …'},
  {id:'additionalInfo',type:'area',label:'Anything else you want us to know?',opt:1,hint:'Optional',max:1500},
 ]},
};
const STAGE_NAMES={1:'Hello',2:'About you',3:'Your identity',4:'Your audience',5:'Collaborations',6:'Expectations',7:'Professional',8:'Creative vision',9:'Review',10:'Confirmed'};

const F={stage:2,qIdx:0,max:2,data:{},submitted:false,reference:null,returnToReview:false,previews:{},fileUrls:{},timer:null,busy:false,lastSaved:0,name:'',resumed:false,ready:false,play:null,entered:false};
const lkey=()=>'yd:draft:'+ROUTE.slug;
const RE={email:/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/,tel:/^\+?[0-9 ()-]{7,18}$/};
const flatItem=item=>item.row?item.fields:item.type==='group'?item.fields.map(x=>({...x,type:'num',group:item})):[item];
const flat=n=>STAGES[n].fields.flatMap(flatItem);
const isEmpty=v=>v===undefined||v===null||v===''||(Array.isArray(v)&&!v.length);
const visible=f=>!(f.showIf&&!f.showIf(F.data))&&!(f.group&&f.group.showIf&&!f.group.showIf(F.data));
const stageSteps=n=>STAGES[n].fields.filter(item=>item.row?item.fields.some(visible):visible(item));

function parseNum(s){s=String(s).trim().toLowerCase().replace(/[,₹\s]/g,'');const m=s.match(/^(\d+(?:\.\d+)?)(k|m|l|cr)?$/);if(!m)return NaN;return Math.round(parseFloat(m[1])*({k:1e3,m:1e6,l:1e5,cr:1e7}[m[2]]||1)*100)/100}
function normUrl(s){s=s.trim();if(!s)return '';if(!/^https?:\/\//i.test(s))s='https://'+s;try{const u=new URL(s);return u.hostname.includes('.')?u.toString().replace(/\/$/,''):''}catch{return ''}}
function normIg(s){return s.trim().replace(/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am)\//i,'').replace(/^@/,'').replace(/[/?#].*$/,'')}
const YNMAP={Yes:'yes',No:'no'};
const YNBACK={yes:'Yes',no:'No'};

function validateField(f){
  if(!visible(f))return '';const v=F.data[f.id];
  if(f.req&&isEmpty(v))return f.type==='chips'||f.type==='pills'?'Please choose at least one.':'This one is needed.';
  if(isEmpty(v))return '';
  if(f.type==='email'&&!RE.email.test(v))return 'That email does not look right.';
  if(f.type==='tel'&&!RE.tel.test(v))return 'Please enter a valid number, with country code if outside India.';
  if(f.type==='url'&&!normUrl(v))return 'Please enter a valid link.';
  if(f.type==='ig'&&!/^[a-z0-9._]{1,30}$/i.test(v))return 'Enter a valid Instagram link or username (letters, numbers, dots, underscores).';
  if(f.type==='num'&&(!Number.isFinite(v)||v<0))return 'Please enter a number.';
  if(f.group&&f.group.id==='_gender'){const s=(F.data.genderF||0)+(F.data.genderM||0)+(F.data.genderO||0);if(s>100)return 'Percentages should add up to 100 or less.'}
  if(f.type==='num'&&f.id==='engagementRate'&&v>100)return 'That should be a percentage.';
  if(f.min&&String(v).trim().length<f.min)return `A little more, please (at least ${f.min} characters).`;
  return '';
}
function showErr(f,msg){const q=$(`.q[data-f="${f.id}"]`);if(!q)return;const e=$('.err',q);if(e)e.textContent=msg;q.classList.toggle('bad',!!msg);if(msg){q.style.animation='none';void q.offsetWidth;q.style.animation=''}}
function validateStep(item,show=true){
  let first=null;
  flatItem(item).forEach(f=>{const m=validateField(f);if(show)showErr(f.group||f,m);if(m&&!first)first=f});
  return first;
}
function validateStage(n,show=true){
  let first=null;
  flat(n).forEach(f=>{const m=validateField(f);if(show)showErr(f.group||f,m);if(m&&!first)first=f});
  if(n===9&&F.data.consent!=='yes'){first=first||{id:'consent'};if(show)showErr({id:'consent'},'Please confirm to continue.')}
  return first;
}

/* ───────── autosave + draft recovery ───────── */
function cleanData(){const o={};Object.entries(F.data).forEach(([k,v])=>{if(isEmpty(v)||v===false)return;o[k]=(v&&v.path)?{path:v.path,name:v.name,size:v.size,mime:v.mime}:v});return o}
function touch(){
  try{localStorage.setItem(lkey(),JSON.stringify({data:cleanData(),stage:F.stage,qIdx:F.qIdx,ready:F.ready,ts:Date.now()}))}catch{}
  clearTimeout(F.timer);setSave('dirty');F.timer=setTimeout(saveNow,900);
}
async function saveNow(){
  clearTimeout(F.timer);if(F.submitted||F.busy)return;F.busy=true;setSave('busy');
  try{await API.save(cleanData(),F.stage);F.lastSaved=Date.now();setSave('ok')}catch(e){setSave('err')}
  F.busy=false;
}
function setSave(s){const e=$('.save');if(!e)return;e.classList.toggle('busy',s==='busy'||s==='dirty');
  e.querySelector('span').textContent=s==='busy'?'Saving…':s==='dirty'?'Unsaved changes':s==='err'?'Offline. Saved on this device':F.lastSaved?'Draft saved':'Draft saves automatically'}
addEventListener('pagehide',()=>{if(!F.submitted&&F.timer){try{API.save(cleanData(),F.stage)}catch{}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!F.submitted)saveNow()});

/* ───────── field renderers ───────── */
function mk(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function labelFor(f,tag='label'){const l=mk(tag,f.type==='chips'||f.type==='pills'||f.type==='tags'||f.type==='group'||f.type==='file'?'ql':'',esc(f.label)+(f.req?'<span class="req" aria-hidden="true">*</span>':''));if(tag==='label')l.htmlFor='f_'+f.id;if(tag!=='label')l.id='l_'+f.id;return l}
function onChange(f){applyConditions();showErr(f.group?{id:f.id}:f,'');touch();if(F.stage===9)return}
function applyConditions(){$$('.q[data-cond]').forEach(q=>{const f=q._f;const show=visible(f);q.classList.toggle('hide',!show)})}

function renderField(f){
  const q=mk('div','q');q.dataset.f=f.id;q._f=f;if(f.showIf){q.dataset.cond=1}
  const err=mk('span','err');err.setAttribute('role','alert');
  const v=F.data[f.id];
  switch(f.type){
   case 'text':case 'email':case 'tel':case 'url':case 'select':case 'date':case 'ig':case 'num':{
     q.append(labelFor(f));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const w=mk('div','inp'+(f.type==='ig'?' pfx':''));let i;
     if(f.type==='select'){i=mk('select');i.innerHTML='<option value="">Choose…</option>'+f.opts.map(o=>`<option>${esc(o)}</option>`).join('');i.value=v||''}
     else{i=mk('input');i.type=f.type==='num'||f.type==='ig'?'text':f.type;if(f.type==='num')i.inputMode='decimal';if(f.type==='tel')i.inputMode='tel';if(f.type==='email')i.inputMode='email';if(f.type==='url')i.inputMode='url';
       i.value=f.type==='num'?(v==null?'':fmtNum(v)):(v||'');i.placeholder=f.ph||'';i.autocomplete=f.ac||'off';if(f.max)i.maxLength=f.max;if(f.type==='date'){i.max=new Date().toISOString().slice(0,10)}
       if(f.list){i.setAttribute('list','dl_'+f.id);w.append(Object.assign(mk('datalist'),{id:'dl_'+f.id,innerHTML:f.list.map(o=>`<option value="${esc(o)}">`).join('')}))}}
     i.id='f_'+f.id;i.setAttribute('aria-describedby','e_'+f.id);i.setAttribute('aria-invalid','false');
     if(f.type==='ig')w.append(mk('span','pre-t','@'));
     let paintIg=null;
     const upd=()=>{let val=i.value;
       if(f.type==='num'){const n=parseNum(val);val=val.trim()===''?undefined:n}
       else if(f.type==='ig'){val=normIg(val)||undefined;maybeIgUrl(val)}
       else if(f.type==='select'||f.type==='date')val=val||undefined;else val=val.trim()||undefined;
       if(f.type==='email'&&val)val=val.toLowerCase();F.data[f.id]=val;paintIg&&paintIg();onChange(f)};
     i.addEventListener('input',upd);i.addEventListener('change',upd);
     i.addEventListener('blur',()=>{
       if(f.type==='num'){const n=parseNum(i.value);if(i.value.trim()!==''&&Number.isFinite(n))i.value=fmtNum(n)}
       if(f.type==='url'&&i.value.trim()){const u=normUrl(i.value);if(u){i.value=u;F.data[f.id]=u}}
       if(f.type==='ig'&&i.value){const u=normIg(i.value);i.value=u;F.data[f.id]=u||undefined;maybeIgUrl(u);paintIg&&paintIg()}
       if(f.type==='email'||f.type==='tel')i.value=i.value.trim();
       showErr(f,validateField(f));touch()});
     w.append(i);q.append(w);
     if(f.type==='ig'){
       const pv=mk('div','ig-prev');pv.hidden=true;
       const lnk=mk('a',null,'');lnk.target='_blank';lnk.rel='noopener noreferrer';
       const cp=mk('button','ig-cp','Copy link');cp.type='button';
       cp.onclick=async()=>{const u=F.data.igUrl;if(!u)return;try{await navigator.clipboard.writeText(u);cp.textContent='Copied';setTimeout(()=>cp.textContent='Copy link',1800)}catch{cp.textContent='Select link'}};
       pv.append(mk('span',null,'Profile link: '),lnk,cp);
       paintIg=()=>{const u=F.data.igUsername;const ok=u&&/^[a-z0-9._]{1,30}$/i.test(u);pv.hidden=!ok;if(ok){lnk.href='https://instagram.com/'+u;lnk.textContent='instagram.com/'+u+' ↗'}};
       paintIg();q.append(pv);
       const help=mk('details','ig-help','<summary>How to copy your Instagram link</summary><p>Open Instagram → go to your <b>Profile</b> → tap <b>Share profile</b> → tap <b>Copy link</b>, then paste it above. Or simply type your <b>@username</b>.</p>');
       q.append(help);
     }
     break}
   case 'area':{
     q.append(labelFor(f));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const w=mk('div','inp ta');const t=mk('textarea');t.id='f_'+f.id;t.value=v||'';t.placeholder=f.ph||'';t.maxLength=f.max||1000;t.rows=4;
     const c=mk('span','cnt',`${(v||'').length}/${f.max}`);
     t.addEventListener('input',()=>{F.data[f.id]=t.value.trim()||undefined;c.textContent=`${t.value.length}/${f.max}`;onChange(f)});
     t.addEventListener('blur',()=>showErr(f,validateField(f)));w.append(t,c);q.append(w);break}
   case 'pills':case 'chips':{
     const multi=f.type==='chips';q.append(labelFor(f,'div'));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const box=mk('div','pills');box.setAttribute('role',multi?'group':'radiogroup');box.setAttribute('aria-labelledby','l_'+f.id);
     const cur=()=>f.map?YNBACK[F.data[f.id]]:F.data[f.id];
     const paint=()=>{const c=cur(),ex=f.excl?F.data[f.excl]:null;
       $$('.pill',box).forEach(b=>{const o=b.dataset.v,on=multi?(c||[]).includes(o):c===o;b.setAttribute('aria-pressed',on);b.disabled=multi&&((f.max&&!on&&(c||[]).length>=f.max)||(ex&&o===ex))})};
     f.opts.forEach(o=>{const b=mk('button','pill',esc(o));b.type='button';b.dataset.v=o;b.setAttribute('aria-pressed','false');
       b.addEventListener('click',()=>{
         if(multi){const a=[...(F.data[f.id]||[])];const i=a.indexOf(o);i>=0?a.splice(i,1):a.push(o);F.data[f.id]=a.length?a:undefined}
         else F.data[f.id]=f.map?YNMAP[o]:(F.data[f.id]===o?undefined:o);
         if(f.id==='primaryCategory'&&F.data.secondaryCategories)F.data.secondaryCategories=F.data.secondaryCategories.filter(x=>x!==o);
         paint();$$('.pills',q.closest('form')).forEach(()=>{});repaintAll();onChange(f)});box.append(b)});
     q._paint=paint;paint();q.append(box);break}
   case 'tags':{
     q.append(labelFor(f,'div'));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const box=mk('div','tags');const i=mk('input');i.placeholder=f.ph||'';i.id='f_'+f.id;i.setAttribute('aria-label',f.label);i.maxLength=60;
     const draw=()=>{$$('.tag',box).forEach(t=>t.remove());(F.data[f.id]||[]).forEach((t,idx)=>{const e=mk('span','tag',esc(t));const x=mk('button',null,'×');x.type='button';x.setAttribute('aria-label','Remove '+t);x.onclick=()=>{const a=F.data[f.id].filter((_,j)=>j!==idx);F.data[f.id]=a.length?a:undefined;draw();onChange(f)};e.append(x);box.insertBefore(e,i)})};
     const add=()=>{const raw=i.value.split(',').map(s=>s.trim()).filter(Boolean);if(!raw.length)return;const a=[...(F.data[f.id]||[])];raw.forEach(r=>{if(!a.some(x=>x.toLowerCase()===r.toLowerCase())&&a.length<f.max)a.push(r)});F.data[f.id]=a;i.value='';draw();onChange(f)};
     i.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();add()}else if(e.key==='Backspace'&&!i.value&&(F.data[f.id]||[]).length){const a=F.data[f.id].slice(0,-1);F.data[f.id]=a.length?a:undefined;draw();onChange(f)}});
     i.addEventListener('blur',add);box.addEventListener('click',()=>i.focus());box.append(i);draw();q.append(box);break}
   case 'toggle':{
     const l=mk('label','tog');const i=mk('input');i.type='checkbox';i.id='f_'+f.id;i.checked=!!v;const s=mk('span','sw2');l.append(i,s,mk('span',null,esc(f.label)));
     i.addEventListener('change',()=>{F.data[f.id]=i.checked||undefined;onChange(f)});q.append(l);if(f.hint)q.append(mk('span','hint','').appendChild(document.createTextNode(f.hint))&&mk('span','hint',esc(f.hint)));break}
   case 'group':{
     q.append(labelFor(f,'div'));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const g=mk('div',(f.cols===2?'row2':'row3 keep'));
     f.fields.forEach(sf=>{const w=mk('div','inp');const i=mk('input');i.inputMode='decimal';i.placeholder=sf.label;i.setAttribute('aria-label',sf.label);i.id='f_'+sf.id;i.value=F.data[sf.id]==null?'':fmtNum(F.data[sf.id]);
       const o={...sf,type:'num',group:f};
       i.addEventListener('input',()=>{const n=parseNum(i.value);F.data[sf.id]=i.value.trim()===''?undefined:n;onChange(o)});
       i.addEventListener('blur',()=>{const n=parseNum(i.value);if(i.value.trim()!==''&&Number.isFinite(n))i.value=fmtNum(n);showErr(f,flat(F.stage).filter(x=>x.group===f||x.group&&x.group.id===f.id).map(validateField).find(Boolean)||'')});
       w.append(i);g.append(w)});q.append(g);break}
   case 'file':{
     q.append(labelFor(f,'div'));if(f.hint)q.append(mk('span','hint',esc(f.hint)));
     const d=mk('div','drop');const th=mk('div','th','FILE');const tx=mk('div','tx','<span>Drop a file or <u>browse</u></span><small>&nbsp;</small>');
     const rm=mk('button','rm','Remove');rm.type='button';const bar=mk('div','bar','<i></i>');
     const inp=mk('input');inp.type='file';inp.accept=f.accept;inp.id='f_'+f.id;inp.setAttribute('aria-label',f.label);
     d.append(th,tx,rm,bar,inp);
     const paint=()=>{const fv=F.data[f.id];d.classList.toggle('has',!!fv);
       if(fv){const u=F.previews[f.id]||F.fileUrls[f.id];const img=/^image\//.test(fv.mime||'');th.style.backgroundImage=img&&u?`url("${u}")`:'';th.textContent=img&&u?'':(fv.mime==='application/pdf'?'PDF':'FILE');$('span',tx).textContent=fv.name;$('small',tx).textContent=(fv.size/1048576).toFixed(1)+' MB · uploaded'}
       else{th.style.backgroundImage='';th.textContent='FILE';$('span',tx).innerHTML='Drop a file or <u>browse</u>';$('small',tx).innerHTML='&nbsp;'}};
     const doUp=async file=>{
       if(!file)return;const okType=f.accept.split(',').includes(file.type);
       if(!okType){showErr(f,'That file type is not supported.');return}
       if(file.size>f.maxMB*1048576){showErr(f,`Please keep it under ${f.maxMB} MB.`);return}
       showErr(f,'');d.classList.add('up');
       try{const r=await API.upload(f.kind,file,x=>{$('.bar i',d).style.width=x*100+'%'});F.data[f.id]=r;F.previews[f.id]=URL.createObjectURL(file);paint();touch();saveNow()}
       catch(e){showErr(f,'Upload failed. Please try again.')}
       d.classList.remove('up');$('.bar i',d).style.width='0';inp.value=''};
     inp.addEventListener('change',()=>doUp(inp.files[0]));
     ['dragenter','dragover'].forEach(ev=>d.addEventListener(ev,e=>{e.preventDefault();d.classList.add('over')}));
     ['dragleave','drop'].forEach(ev=>d.addEventListener(ev,e=>{e.preventDefault();d.classList.remove('over')}));
     d.addEventListener('drop',e=>doUp(e.dataTransfer.files[0]));
     rm.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();F.data[f.id]=undefined;delete F.previews[f.id];paint();touch()});
     paint();q.append(d);break}
  }
  q.append(err);err.id='e_'+f.id;return q;
}
function repaintAll(){$$('.q',$('.sc')).forEach(q=>q._paint&&q._paint())}
function maybeIgUrl(u=F.data.igUsername){F.data.igUrl=u?'https://instagram.com/'+u:undefined}

/* ───────── stage frame ───────── */
function buildRail(){
  const mount=$('#obMount');mount.innerHTML='';
  mount.classList.toggle('is-ready',!F.ready);
  const rail=mk('aside','rail');rail.setAttribute('aria-label','Progress');rail.innerHTML=`<div class="rt">${esc(HL.name)}'s profile</div><ol></ol>`;
  const ol=$('ol',rail);ol.append(mk('span','fill'));
  for(let n=1;n<=10;n++){const li=mk('li');li.dataset.n=n;const b=mk('button',null,`<span class="nb">${String(n).padStart(2,'0')}</span><span>${STAGE_NAMES[n]}</span>`);b.type='button';b.onclick=()=>{if(n===1){jumpY(0)}else if(n<=F.max&&!F.submitted&&n<10)goStage(n,1,0)};li.append(b);ol.append(li)}
  const mr=mk('div','mrail','<div class="seg"></div><small></small>');for(let n=2;n<=10;n++)$('.seg',mr).append(mk('i'));
  const wrap=mk('div','stagewrap');wrap.id='stageWrap';
  if(!F.ready){
    const rdy=mk('div','ob-ready');
    rdy.innerHTML=`<div class="eyebrow"><span>Before we begin</span><i></i><span>${esc(HL.name)}'s profile</span></div>
      <h2 class="ob-h">It will take about 10 mins to fill this. <em>Are you ready?</em></h2>
      <p class="lede">Take your time — one question at a time, and your draft saves automatically as you go.</p>
      <div class="acts">
        <button type="button" class="back" id="readyBack">← Back to story</button>
        <button type="button" class="btn" id="readyGo"><span>Yes, I'm ready</span><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></button>
      </div>`;
    $('#readyBack',rdy).onclick=()=>jumpY(S.storyH-S.H);
    $('#readyGo',rdy).onclick=()=>{
      F.ready=true;touch();
      const go=()=>{rdy.remove();mount.classList.remove('is-ready');renderStage(F.stage,{armed:false,qIdx:F.qIdx});
        setTimeout(()=>{const inp=$('#stageWrap input:not([type=checkbox]):not([type=file]),#stageWrap textarea,#stageWrap select');inp&&inp.focus({preventScroll:true})},RM?20:420)};
      if(RM)go();
      else rdy.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateY(-14px)',filter:'blur(6px)'}],{duration:280,easing:'ease-in',fill:'forwards'}).finished.then(go).catch(go);
    };
    mount.append(rdy);
  }
  mount.append(rail,mr,wrap);
}
function paintRail(){
  const n=F.stage;$$('.rail li').forEach(li=>{const k=+li.dataset.n;li.classList.toggle('done',k<n||F.submitted);li.classList.toggle('cur',k===n&&!F.submitted);const b=$('button',li);b.disabled=F.submitted||k>F.max||k===10;b.setAttribute('aria-current',k===n?'step':'false')});
  const fill=$('.rail .fill'),ol=$('.rail ol');if(fill){const lis=$$('.rail li');const y=lis[Math.min(n,10)-1].offsetTop+12-12;fill.style.height=Math.max(0,y)+'px'}
  $$('.mrail .seg i').forEach((s,i)=>{const k=i+2;s.className=k<n||F.submitted?'d':k===n?'c':''});
  const sm=$('.mrail small');if(sm)sm.textContent=`Stage ${String(n).padStart(2,'0')} / 10 · ${STAGE_NAMES[n]}`;
}
function title(n){return n===9?`Looking good, ${HL.name}.`:n===10?"You're officially on our radar.":STAGES[n].title}
function paintQProg(sc,idx,total){
  const p=$('.q-prog',sc);if(!p)return;
  $('span',p).textContent=`Question ${idx+1} of ${total}`;
  $('i',p).style.width=((idx+1)/total*100)+'%';
}
function mountQuestion(sc,n,idx,{animate=true,dir=1,focus=false}={}){
  const slot=$('.q-slot',sc),steps=stageSteps(n);
  idx=clamp(idx,0,steps.length-1);F.qIdx=idx;
  paintQProg(sc,idx,steps.length);
  const step=steps[idx],lastQ=idx===steps.length-1,lastStage=n===8;
  const buildQ=()=>{
    slot.innerHTML='';
    const form=mk('form','fields q-card');form.noValidate=true;slot.append(form);
    if(step.row){const r=mk('div',step.row===3?'row3':'row2');step.fields.forEach(sf=>r.append(renderField(sf)));form.append(r)}
    else form.append(renderField(step));
    const acts=mk('div','acts');
    const back=mk('button','back','← Back');back.type='button';back.onclick=prev;
    const nxLabel=lastQ?(F.returnToReview?'Back to review':lastStage?'Review my profile':'Continue'):'Next';
    const nx=mk('button','btn',`<span>${nxLabel}</span><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`);nx.type='submit';
    acts.append(back,nx,mk('span','save','<i></i><span>Draft saves automatically</span>'));
    form.append(acts);
    form.addEventListener('submit',e=>{e.preventDefault();next()});
    applyConditions();setSave(F.lastSaved?'ok':'idle');
    if(animate&&!RM){
      reveal(form,[{opacity:0,transform:`translateY(${16*dir}px)`,filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:360});
    }
    if(focus){
      const inp=$('input:not([type=checkbox]):not([type=file]),textarea,select',form);
      if(inp)setTimeout(()=>inp.focus({preventScroll:true}),RM?20:140);
    }
  };
  const old=$('.q-card',slot);
  if(animate&&old&&!RM){
    old.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:`translateY(${-12*dir}px)`,filter:'blur(4px)'}],{duration:200,easing:'ease-in',fill:'forwards'}).finished.then(buildQ).catch(buildQ);
  }else buildQ();
}
function renderStage(n,{armed=false,dir=1,qIdx=null}={}){
  const wrap=$('#stageWrap');F.stage=n;F.max=Math.max(F.max,n);paintRail();
  const old=$('.sc',wrap);
  const build=()=>{
    wrap.innerHTML='';const sc=mk('div','sc');wrap.append(sc);
    sc.append(mk('div','eyebrow',`<span>Stage ${String(n).padStart(2,'0')} of 10</span><i></i><span>${STAGE_NAMES[n]}</span>`));
    const h=mk('h2','ob-h');h.setAttribute('aria-label',title(n));sc.append(h);const chars=splitChars(h,title(n));chars.forEach(c=>c.setAttribute('aria-hidden','true'));
    const items=[];
    if(n===9)buildReview(sc,items);else if(n===10)buildSuccess(sc,items);
    else{
      const st=STAGES[n],steps=stageSteps(n);
      const startIdx=qIdx===-1?steps.length-1:clamp(qIdx??0,0,steps.length-1);
      const lede=mk('p','lede',esc(st.lede));lede.style.opacity=0;sc.append(lede);items.push(lede);
      const prog=mk('div','q-prog','<span></span><div class="q-bar"><i></i></div>');prog.style.opacity=0;sc.append(prog);items.push(prog);
      const slot=mk('div','q-slot');slot.style.opacity=0;sc.append(slot);items.push(slot);
      mountQuestion(sc,n,startIdx,{animate:false,dir,focus:false});
    }
    const play=()=>{dropChars(chars,35,0);items.forEach((it,i)=>reveal(it,[{opacity:0,transform:'translateY(18px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{delay:380+i*70,duration:650}));if(RM)chars.forEach(c=>c.style.opacity='');setSave(F.lastSaved?'ok':'idle')};
    if(armed&&!RM){F.play=play}else{F.play=null;play()}
    if(RM){chars.forEach(c=>c.style.opacity='');items.forEach(i=>i.style.opacity='')}
  };
  if(old&&!RM){old.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:`translateY(${-14*dir}px)`,filter:'blur(6px)'}],{duration:320,easing:'ease-in',fill:'forwards'}).finished.then(()=>{build()}).catch(build)}
  else build();
}
function scrollToStage(){const top=$('#onboard').getBoundingClientRect().top+scrollY;if(scrollY>top+40||scrollY<top-S.H*.6)jumpY(top+0)}
function goStage(n,dir=1,qIdx=0){F.stage=n;F.qIdx=qIdx;renderStage(n,{dir,qIdx});scrollToStage();touch()}
function prev(){
  const n=F.stage;
  if(F.qIdx>0){mountQuestion($('.sc'),n,F.qIdx-1,{animate:true,dir:-1,focus:true});touch();return}
  if(n>2){goStage(n-1,-1,-1);return}
  jumpY(S.storyH-S.H);
}
function next(){
  const n=F.stage,steps=stageSteps(n),step=steps[F.qIdx];
  const bad=validateStep(step);
  if(bad){const q=$(`.q[data-f="${bad.id}"]`);const i=q&&$('input,textarea,select,button',q);i&&setTimeout(()=>i.focus({preventScroll:true}),120);return}
  if(n===2)F.data.preferredName=F.data.preferredName||undefined;
  if(n===3)maybeIgUrl();
  saveNow();
  const nextSteps=stageSteps(n);
  if(F.qIdx+1<nextSteps.length){
    mountQuestion($('.sc'),n,F.qIdx+1,{animate:true,dir:1,focus:true});
    touch();
    return;
  }
  if(F.returnToReview&&n<9){F.returnToReview=false;goStage(9);return}
  goStage(n+1,1,0);
}

/* ───────── review (stage 09) ───────── */
function fmtVal(f,v){
  if(isEmpty(v))return '';
  if(f.type==='chips'||f.type==='tags')return v.map(x=>`<span class="tag">${esc(x)}</span>`).join('');
  if(f.type==='num')return esc(fmtNum(v))+(f.id==='engagementRate'?'%':/^rate|minBudget/.test(f.id)?'':'');
  if(f.type==='file')return esc(v.name||'Uploaded file');
  if(f.map)return YNBACK[v]||esc(v);
  if(f.type==='toggle')return 'Yes';
  if(f.type==='ig')return `<a href="https://instagram.com/${esc(v)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;text-underline-offset:3px">instagram.com/${esc(v)}</a>`;
  if(f.type==='url')return `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;text-underline-offset:3px">${esc(v.replace(/^https?:\/\//,''))}</a>`;
  return esc(v).replace(/\n/g,'<br>');
}
function buildReview(sc,items){
  const d=F.data,disp=d.preferredName||d.fullName||HL.name;
  const lede=mk('p','lede',"Here's everything you've shared. Edit anything that isn't quite right, then send it our way.");lede.style.opacity=0;sc.append(lede);items.push(lede);
  const top=mk('div','rv-top');const ph=mk('div','rv-ph');const pu=F.previews.photo||F.fileUrls.photo;
  if(pu)ph.style.backgroundImage=`url("${pu}")`;else ph.textContent=(disp||'?').charAt(0).toUpperCase();
  const meta=mk('div',null,`<h3>${esc(d.fullName||disp)}</h3><p>${[d.igUsername&&'@'+esc(d.igUsername),esc(d.primaryCategory),[d.city,d.country].filter(Boolean).map(esc).join(', ')].filter(Boolean).join(' · ')}</p>`);
  top.append(ph,meta);top.style.opacity=0;sc.append(top);items.push(top);
  const stats=mk('div','rv-stats');[['igFollowers','Instagram'],['ytSubscribers','YouTube'],['avgReelViews','Avg. Reel views'],['monthlyReach','Monthly reach']].forEach(([k,l])=>{if(d[k]!=null){const x=mk('div',null,`<b data-to="${d[k]}">0</b><span>${l}</span>`);stats.append(x)}});
  stats.style.opacity=0;sc.append(stats);items.push(stats);
  for(let n=2;n<=8;n++){
    const rows=flat(n).filter(f=>visible(f)&&!isEmpty(d[f.id])).map(f=>{const lab=f.group?f.label:f.label.replace(/\?$/,'');return `<dt>${esc(f.group?f.group.label.replace(/ \(₹\)/,'')+' · '+lab:lab)}</dt><dd>${fmtVal(f,d[f.id])}</dd>`}).join('');
    const sec=mk('section','rv-sec',`<header><h4><small>${String(n).padStart(2,'0')}</small>${esc(STAGE_NAMES[n])}</h4><button type="button" class="ed" data-n="${n}">Edit</button></header><dl>${rows||'<dt>Nothing added yet</dt><dd></dd>'}</dl>`);
    $('.ed',sec).onclick=()=>{F.returnToReview=true;goStage(n,-1)};sec.style.opacity=0;sc.append(sec);items.push(sec);
  }
  const cq=mk('div','q');cq.dataset.f='consent';
  cq.innerHTML=`<label class="consent"><input type="checkbox" id="f_consent" ${d.consent==='yes'?'checked':''}><span>I agree to YouDecide Studio storing and using the details above to consider me for brand collaborations and to contact me about them. I understand that being on the network does not guarantee any collaboration or earnings.</span></label><span class="err" id="e_consent" role="alert"></span>`;
  $('input',cq).addEventListener('change',e=>{F.data.consent=e.target.checked?'yes':undefined;showErr({id:'consent'},'');touch()});
  cq.style.opacity=0;sc.append(cq);items.push(cq);
  const acts=mk('div','acts');acts.style.opacity=0;const back=mk('button','back','← Back');back.type='button';back.onclick=()=>goStage(8,-1,-1);
  const sub=mk('button','btn','<span>Submit my profile</span><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>');sub.type='button';sub.onclick=submit;
  acts.append(back,sub,mk('span','save','<i></i><span>Draft saves automatically</span>'));sc.append(acts);items.push(acts);
  setTimeout(()=>$$('.rv-stats b',sc).forEach(b=>{const to=+b.dataset.to,t0=performance.now();const tick=n=>{const q=eOut(clamp((n-t0)/1100));b.textContent=fmtNum(Math.round(to*q));if(q<1)requestAnimationFrame(tick)};RM?b.textContent=fmtNum(to):requestAnimationFrame(tick)}),700);
}
async function submit(){
  for(let n=2;n<=8;n++){const bad=validateStage(n,false);if(bad){F.returnToReview=true;toast('A few details are still missing.');const steps=stageSteps(n),qi=Math.max(0,steps.findIndex(s=>flatItem(s).some(x=>x.id===bad.id)));goStage(n,-1,qi);setTimeout(()=>validateStep(steps[qi]),700);return}}
  if(F.data.consent!=='yes'){showErr({id:'consent'},'Please confirm to submit.');$('.q[data-f="consent"]').scrollIntoView({block:'center',behavior:'smooth'});return}
  const btn=$('.acts .btn');btn.disabled=true;$('span',btn).textContent='Sending…';
  try{
    const r=await API.submit(cleanData());F.submitted=true;F.reference=r.reference;try{localStorage.removeItem(lkey())}catch{}
    document.body.classList.add('submitted');renderStage(10);scrollToStage();
  }catch(e){
    btn.disabled=false;$('span',btn).textContent='Submit my profile';
    if(e.code==='incomplete'&&e.body?.missing?.length){F.returnToReview=true;toast('A few details are still missing.');goStage(e.body.missing[0].stage,-1)}
    else if(e.code==='expired'||e.code==='revoked')toast('This invitation is no longer active.');
    else toast('Something went wrong. Your draft is safe. Please try again.');
  }
}

/* ───────── success (stage 10) ───────── */
const YD_BACK_LOGO=`<svg viewBox="0 0 120 120" aria-label="YouDecide Studio"><path d="M18 16h19l15 38 15-38h19L61 78c-4 10-12 16-24 16H27V78h8c5 0 8-2 10-7l2-5L18 16z" fill="#fff"/><circle cx="91" cy="60" r="16" fill="#fff"/></svg>`;
const YD_MINI_LOGO=`<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M18 16h19l15 38 15-38h19L61 78c-4 10-12 16-24 16H27V78h8c5 0 8-2 10-7l2-5L18 16z" fill="#FFD166"/><circle cx="91" cy="60" r="16" fill="#FFD166"/></svg>`;
function buildSuccess(sc,items){
  const d=F.data,disp=d.preferredName||HL.name,full=d.fullName||disp,memId=F.reference||'YD-2026-MEMBER';
  const pu=F.previews.photo||F.fileUrls.photo;
  const grid=mk('div','ok-grid');grid.style.opacity=0;
  const wrap=mk('div','lanyard-wrap');
  wrap.innerHTML=`<div class="lanyard-strap"></div><div class="lanyard-tag"></div>
    <div class="id-card" role="button" tabindex="0" aria-label="Creator ID pass. Click to flip.">
      <div class="id-face id-front">
        <div class="id-head">
          <div class="id-head-l"><span class="id-mini">${YD_MINI_LOGO}</span><span class="id-brand">YouDecide<br><small>Creator Network</small></span></div>
          <span class="id-badge">2026 Pass</span>
        </div>
        <div class="id-mid">
          <div class="id-photo">${pu?'':esc((full||'?').charAt(0).toUpperCase())}</div>
          <div class="id-side">
            <span>VERIFIED</span>
            <b>${esc(d.primaryCategory||'CREATOR')}</b>
            ${d.igFollowers?`<small>${esc(fmtNum(d.igFollowers))} followers</small>`:'<small>INVITED</small>'}
          </div>
        </div>
        <div class="id-info">
          <h3>${esc(full)}</h3>
          <p>${d.igUsername?'@'+esc(d.igUsername):'Creator Network'}</p>
        </div>
        <div class="id-foot">
          <div><small>Member ID</small><b>${esc(memId)}</b></div>
          <div class="id-bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </div>
      <div class="id-face id-back">
        <div class="id-stripe"></div>
        <div class="id-back-logo">${YD_BACK_LOGO}</div>
        <div class="id-back-meta">Official Creator Network<b>${esc(memId)}</b></div>
      </div>
    </div>
    <div class="id-actions"><button type="button" class="id-flip">Flip card ↻</button><button type="button" class="id-copy">Copy Member ID</button></div>`;
  if(pu)$('.id-photo',wrap).style.backgroundImage=`url("${pu}")`;
  const card=$('.id-card',wrap);
  const flip=()=>card.classList.toggle('flipped');
  card.onclick=flip;
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}};
  $('.id-flip',wrap).onclick=flip;
  $('.id-copy',wrap).onclick=async function(){try{await navigator.clipboard.writeText(memId);this.textContent='Copied ✓';setTimeout(()=>this.textContent='Copy Member ID',1800)}catch{this.textContent='Select & copy'}};
  if(!RM){
    card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      const base=card.classList.contains('flipped')?180:0;
      card.style.transform=`rotateY(${base+x*18}deg) rotateX(${-y*14}deg)`;
    });
    card.addEventListener('pointerleave',()=>{card.style.transform=''});
  }
  const right=mk('div','ok-info');
  const p1=mk('p','lede',`Thank you, ${esc(disp)}. Your creator pass is ready — click the card to flip it.`);
  const cm=d.commMethod||'email';
  const nx=mk('div','next',`<div><b>01</b><span>Our team reads every profile personally, usually within a week or two.</span></div><div><b>02</b><span>We'll reach out on <u>${esc(cm)}</u>${d.email?` (${esc(d.businessEmail||d.email)})`:''} if we see a good fit or have questions.</span></div><div><b>03</b><span>Save your Member ID (<b>${esc(memId)}</b>) or reply to our original message any time.</span></div>`);
  const fine=mk('p','fine',"Joining the network doesn't guarantee brand collaborations or earnings. Opportunities are considered case by case, depending on fit.");
  right.append(p1,nx,fine);
  grid.append(wrap,right);
  sc.append(grid);items.push(grid);
}
