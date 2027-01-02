// shared by every page: the saved progress, the cards, the windows and the header
const A=window.ACHIEVEMENTS, KEY='lads-achievements-v1', $=s=>document.querySelector(s);
const CATS=[...new Set(A.map(a=>a.c))], byId=new Map(A.map(a=>[a.id,a]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// addresses: /, /achievements/ and /legal/. From disk they need index.html at the end
const ROOT=document.documentElement.dataset.root, DISK=location.protocol==='file:';
const at=(p,more='')=>ROOT+p+(DISK?'index.html':p||ROOT?'':'./')+more+carry();
addEventListener('click',e=>{const l=DISK&&e.target.closest?.('a[href*="index.html"]');if(l)l.setAttribute('href',l.getAttribute('href').split('#')[0]+carry())},true);
if(!DISK)document.querySelectorAll('a[href$="index.html"]').forEach(l=>l.setAttribute('href',l.getAttribute('href').replace('index.html','')||'./'));
const fmt=n=>n.toLocaleString('en-US');
// one icon per kind of achievement, same thin line as the star. Colour stays for the love interests
const ICON={
  '':'<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>',
  Progress:'<path d="M5.500 21.500v-19M5.500 4h13l-3 4.500 3 4.500h-13"/>',
  Training:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  'Kitty Cards':'<rect x="4.500" y="2.500" width="15" height="19" rx="2"/><path d="M7.800 12.800V7.500l2.700 1.900h3l2.700-1.900v5.300c0 2.500-1.900 3.900-4.200 3.900s-4.200-1.400-4.200-3.900zM10.500 12.600v.3M13.500 12.600v.3"/>',
  Plushies:'<path d="M5.900 7.800a2.900 2.900 0 1 1 3.700-2.400M18.100 7.800a2.900 2.900 0 1 0-3.700-2.400"/><circle cx="12" cy="13" r="8"/><path d="M9 11.500v.6M15 11.500v.6M10 15.300c.9 1.200 3.100 1.200 4 0"/>',
  'Spare Time':'<path d="M3.500 7h4l1.700-3h5.600l1.700 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.800"/>',
  Home:'<path d="M2.500 11.500L12 3l9.500 8.500M5 9.500V21h14V9.500M9.700 21v-6.500h4.600V21"/>',
  Hidden:'<circle cx="12" cy="12" r="9.500"/><path d="M9.200 9.500a2.900 2.900 0 1 1 4.300 2.500c-1 .6-1.500 1.100-1.500 2.200M12 17v.3"/>',
  New:'<path d="M3.500 5h17v16h-17zM3.500 10h17M8 2.500V7M16 2.500V7M12 12.700v5.600M9.200 15.500h5.600"/>'};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]||''}</svg>`;
const STAR='<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"/>';
// kinds come from the icon name; packs and poses carry theirs before the colon
const KIND={title:'Title',music:'Music',frame:'Avatar frame',accessory:'Accessory',effect:'Photo effect',keepsake:'Keepsake',item:'Item',bubble:'Chat bubble',badge:'Badge'};
const pic=f=>`<img src="${ROOT}icons/${esc(f)}.webp" alt="" width="34" height="34" loading="lazy">`;

// saved state
let S={done:[],f:{},names:{},last:''};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const clean=l=>new Set((Array.isArray(l)?l:[]).filter(i=>byId.has(i)));
let done=clean(S.done);
const F={q:'',st:'all',cat:'',who:'',...S.f,q:''};
const names=S.names&&typeof S.names==='object'?S.names:{};
// the date only moves when the progress itself changes, not with a filter
const stamp=k=>{try{localStorage.setItem(k,Date.now())}catch{}}, mine=()=>JSON.stringify([[...done].sort((a,b)=>a-b),names]);
let before=mine();
const save=()=>{if(mine()!==before){before=mine();stamp('lads-t-progress')}try{localStorage.setItem(KEY,JSON.stringify({done:[...done],f:{...F,q:''},names,last:S.last}))}catch{}};
const nm=a=>a.u&&typeof names[a.id]==='string'?names[a.id]:a.n;

// tiers: unlocking III means I and II were unlocked too
const R=['I','II','III','IV','V','VI','VII','VIII','IX','X'], chains={};
for(const a of A){const m=a.n.match(/^(.*) ([IVX]+)$/);if(m&&R.includes(m[2])){a.k=a.c+m[1].toLowerCase();a.v=R.indexOf(m[2]);(chains[a.k]??=[]).push(a)}}
// what the search compares: no capitals, accents, quotes or other signs
const plain=t=>t.toLowerCase().normalize('NFD').replace(/[\p{M}’'‘`´]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index=a=>a.s=plain([nm(a),a.n,a.alt,a.t,a.zh,a.g,...(a.r||[]).flat()].join(' '));
A.forEach(index);

// dates: everything from the newest month counts as new
const newest=A.reduce((m,a)=>a.added>m?a.added:m,''), fresh=a=>!!a.added&&a.added.slice(0,7)===newest.slice(0,7);
const say=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString('en-US',o), month=d=>say(d,{month:'long',year:'numeric'});

// list
const prize=a=>{
  const slot=(f,q,say)=>`<span class="sl${q?' n':''}" title="${esc(say)}">${pic(f)}${q?`<b>${q}</b>`:''}<span class="sr">${esc(say)}</span></span>`;
  const R=(a.r||[]).map((r,i)=>{const f=(a.i||[])[i]||'box',pack=Array.isArray(r),kind=f.split('-')[0];
    let n=(pack?r[0]:r).replace(/^(Title|BGM|Medal|Effect): | ?\(SFX\)/g,''),k=KIND[kind]||'';
    if(!k&&n.includes(': '))[k,n]=n.split(': ');
    return {f,n,k:kind==='pose'?'Photo pose':k,pack:pack&&r.slice(1)}});
  const P=R.find(x=>x.pack), name=R.map(x=>x.n).join(', '), kind=P?`See ${P.pack.length} items`:R.length>1?R[0].k+'s':R[0]?.k;
  const what=!R.length?'':P?`<button class="what" data-pack aria-expanded="false">${esc(name)}<small>${kind}</small></button>`:`<div class="what">${esc(name)}<small>${esc(kind)}</small></div>`;
  return `<div><div class="rw">${a.d?slot('diamond',a.d+(a.dz?'/'+a.dz:''),a.d+(a.dz?' or '+a.dz:'')+' diamonds'):''}${slot('medal','','Achievement Points')}${R.map(x=>slot(x.f,'',x.n)).join('')}${what}</div>${P?`<ul class="pk" hidden>${P.pack.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`};
const ask=a=>a.u?`<button class="ask" data-name>${names[a.id]?'You named this one. <u>Change it</u>':'Our translation. <u>Know the real name? Tell us</u>'}</button>`:'';
const extra=a=>(a.cn?'<button class="ask" data-rep>It may only work on the Chinese server. <u>Could you get it? Tell us</u></button>':'')+(a.dz?`<button class="ask" data-dia>${a.d} or ${a.dz} diamonds? <u>Tell us which</u></button>`:'')+(a.alt&&a.alt!==nm(a)?`<div class="g">Also shown as ${esc(a.alt)}</div>`:'');
const task=a=>`<p class="t">${esc(a.t)}</p>${a.tip?`<div class="g">${esc(a.tip)}</div>`:''}`;
// the speech bubble to tell us something is wrong: only where its window exists
const FLAG='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.500 3h13v9.500H8.500L5 15.800v-3.300H2.500zM9 5.400v2.800M9 10.200v.05"/></svg>', flag=a=>$('#wRep')?`<button class="flag" data-rep title="Something wrong?" aria-label="Something wrong with ${esc(nm(a))}? Tell us">${FLAG}</button>`:'';
const card=a=>{
  const on=done.has(a.id);
  return `<article class="a${on?' done':''}"${a.w?` data-w="${a.w}"`:''} id="a${a.id}" data-id="${a.id}"><button class="ck" aria-pressed="${on}" aria-label="${esc(nm(a))}, unlocked"><svg viewBox="0 0 24 24">${STAR}<g class="f">${STAR}</g></svg></button><div>
<h3>${esc(nm(a))}</h3>${ask(a)}
${a.h?'<div class="hid"><button class="veil" aria-expanded="false"><i aria-hidden="true">?</i><span>Hidden. How do I get it?</span></button></div>':task(a)}</div>${prize(a)}<div>${extra(a)}${fresh(a)?`<div class="g">New in ${month(newest)}</div>`:''}${flag(a)}</div></article>`};
// marking
let undo=null,timer;
function toast(msg,back,label='Undo'){const t=$('#toast');t.firstElementChild.textContent=msg;t.lastElementChild.hidden=!back;t.lastElementChild.textContent=label;undo=back;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,label==='Undo'?6000:20000)}
$('#toast button').onclick=()=>{undo?.();$('#toast').hidden=true};
const snap=()=>[...done];
// each page says how to draw itself again
let refresh=()=>{}, show=id=>location.href=at('achievements/','?show='+id);
function restore(prev){done=new Set(prev);save();refresh()}
// bubble with the answer of a hidden one: one at a time, closes with Esc, its button or a click elsewhere
let tip=null;
function shut(back){if(!tip)return;const b=tip.previousElementSibling;tip.closest('.grid')?.classList.remove('live');tip.remove();tip=null;b.setAttribute('aria-expanded','false');if(back)b.focus()}
function bubble(b,a){
  const same=tip?.previousElementSibling===b;shut();if(same)return;
  tip=document.createElement('div');tip.className='bub';tip.setAttribute('role','status');b.after(tip);tip.innerHTML=task(a);b.closest('.grid')?.classList.add('live');
  b.setAttribute('aria-expanded','true');tip.scrollIntoView({block:'nearest'})}
document.addEventListener('click',e=>{if(tip&&!e.target.closest('.hid'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});

// backup
// on a phone, the share menu (Files, Drive, a message...); elsewhere, a download. The plain type is so that
// no browser opens it as a page of text, which some phones did
const backup=async()=>{
  const text=JSON.stringify({app:KEY,done:[...done],names}),name='deepspace-achievements-backup';
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare)for(const [end,type] of [['json','application/json'],['txt','text/plain']]){
    const files=[new File([text],name+'.'+end,{type})];
    if(navigator.canShare({files}))try{await navigator.share({files});return toast('Backup ready')}catch(e){if(e.name==='AbortError')return;break}}
  const u=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'})),l=document.createElement('a');l.href=u;l.download=name+'.json';l.hidden=true;document.body.append(l);l.click();l.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);toast('Backup saved in your downloads')};
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>1e6)throw 0;const d=JSON.parse(await f.text());if(d.app!==KEY||!Array.isArray(d.done))throw 0;const prev=snap(),called={...names};done=clean(d.done);for(const[k,v]of Object.entries(d.names||{}))if(byId.get(+k)?.u&&typeof v==='string')names[k]=v.slice(0,80);A.forEach(index);save();refresh();toast(`Backup loaded, ${done.size} unlocked`,()=>{for(const k in names)delete names[k];Object.assign(names,called);A.forEach(index);restore(prev)})}
  catch{toast('That file is not a backup from this page')}};
if($('#wipe'))$('#wipe').onclick=()=>{$('#wMove').close();if(!done.size)return toast('There is nothing to clear yet');const prev=snap();done=new Set();save();refresh();toast('Progress cleared',()=>restore(prev))};

// light, dark or whatever the device uses. On a phone only the current one shows, and a tap moves to the next
const themed=()=>document.querySelectorAll('#theme button').forEach(b=>b.setAttribute('aria-checked',b.dataset.t===(document.documentElement.dataset.theme||'')));
themed();
$('#theme').onclick=e=>{let b=e.target.closest('button');if(!b)return;
  if(matchMedia('(max-width:560px)').matches){b=b.nextElementSibling||b.parentNode.firstElementChild;toast(b.title)}
  const t=b.dataset.t;if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
  try{t?localStorage.setItem('lads-theme',t):localStorage.removeItem('lads-theme')}catch{}
  stamp('lads-t-theme');
  themed();if(getComputedStyle(b).display!=='none')b.focus({preventScroll:true})};

// arrow to go back up, as soon as the header is out of sight
const up=$('#up'),peek=()=>up.classList.toggle('on',scrollY>240);
addEventListener('scroll',peek,{passive:true});peek();
up.onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});$('.logo').parentNode.focus({preventScroll:true})};

// windows
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
// how many arrived since the last visit: a number on wide screens, a dot on a phone
const told=n=>{const t=n?`What’s new (${n})`:'What’s new';$('#news span').textContent=$('#news').title=t;$('#news').setAttribute('aria-label',t);$('#news').classList.toggle('some',!!n)};
told(S.last?A.filter(a=>a.added>S.last).length:0);
if(!S.last){S.last=newest;save()}
$('#news').onclick=()=>{
  const G=new Map();for(const a of A.filter(a=>a.added).sort((x,y)=>y.added.localeCompare(x.added)))G.has(a.added)?G.get(a.added).push(a):G.set(a.added,[a]);
  $('#nl').innerHTML=[...G].map(([d,l])=>`<h3>${say(d,{month:'long',day:'numeric',year:'numeric'})}<span>${l.length}</span></h3><ul class="nl">${l.map(a=>`<li><button data-id="${a.id}"${a.w?` data-w="${a.w}"`:''}${done.has(a.id)?' class="on"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg><span>${esc(nm(a))}<small>${esc(a.c)}, ${esc(a.g)}${a.h?', hidden':''}</small></span></button></li>`).join('')}</ul>`).join('');
  S.last=newest;save();told(0);$('#wNews').showModal();$('#wNews').scrollTop=0};
$('#nl').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.id;$('#wNews').close();show(i)}};

// link that carries the progress: one bit per id
const pack=()=>{const b=new Uint8Array(Math.ceil((Math.max(...byId.keys())+1)/8));done.forEach(i=>b[i>>3]|=1<<(i&7));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
function unpack(t){if(t.length>1000)throw 0;const b=atob(t.replace(/-/g,'+').replace(/_/g,'/')),l=[];for(let i=0;i<b.length*8;i++)if(b.charCodeAt(i>>3)>>(i&7)&1)l.push(i);return clean(l)}
function arrive(){
  const h=location.hash;if(!h.startsWith('#p='))return;
  history.replaceState(null,'',location.pathname);
  try{const l=unpack(h.slice(3)),prev=snap(),n=done.size;if(!l.size)throw 0;l.forEach(i=>done.add(i));save();refresh();
    const k=done.size-n;k?toast(`${k} achievements added from your link`,()=>restore(prev)):toast('You already had everything in that link')}
  catch{toast('That link has no progress in it')}}
addEventListener('hashchange',arrive);
// coming back with the browser's arrow: show what was ticked on the other page
const sync=()=>{paint();themed();try{const d=JSON.parse(localStorage.getItem(KEY));done=clean(d.done);for(const k in names)delete names[k];Object.assign(names,d.names);before=mine();A.forEach(index);refresh()}catch{}};
addEventListener('pageshow',e=>{if(e.persisted)sync()});
// same site open in another tab
addEventListener('storage',e=>{if(e.key===KEY||e.key==='lads-theme')sync()});
const copyLink=async()=>{if(!done.size)return toast('Tick something first');const u=new URL(at('achievements/'),location.href).href.split('#')[0]+'#p='+pack();try{await navigator.clipboard.writeText(u);toast('Link copied. Open it on the other device')}catch{prompt('Copy your link',u)}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-link],[data-save],[data-load]');if(!t)return;
  t.closest('dialog')?.close();
  if('link' in t.dataset)copyLink();else if('load' in t.dataset)$('#file').click();else backup()});
if(!document.querySelector('[src*="js/home.js"],[src*="js/list.js"]'))arrive();

// works without a connection, and as an app. It looks for a new version when opening, when coming back and every
// hour. Once it is ready the page reloads: at once if nothing would be lost, and if not, with a tap or on coming back
// It compares its own version with the one kept on the device, so it does not matter when the new one arrived
const VER=document.querySelector('script[src*="common.js?v="]')?.src.split('v=')[1]||'';
if('serviceWorker' in navigator&&!DISK){
  const sw=navigator.serviceWorker;let next='',told='',left=0;
  const free=()=>!document.querySelector('dialog[open]')&&!$('#q')?.value,go=()=>location.reload();
  // by itself only once for each version, so that it can never go round in circles
  const auto=()=>{try{if(sessionStorage.getItem('lads-new')===next)return false;sessionStorage.setItem('lads-new',next)}catch{return false}go();return true};
  const compare=back=>{if(!sw.controller||!VER)return;const c=new MessageChannel();
    c.port1.onmessage=e=>{if(typeof e.data!=='string'||!e.data||e.data.startsWith(VER))return;next=e.data;
      if(free()&&(back||scrollY<80)&&auto())return;
      if(told!==next){told=next;toast('There is a new version',go,'Update')}};
    sw.controller.postMessage('version',[c.port2])};
  sw.addEventListener('controllerchange',()=>compare());compare();
  sw.register(ROOT+'sw.js',{scope:ROOT||'./',updateViaCache:'none'}).then(r=>{
    const look=()=>r.update().catch(()=>{});
    look();setInterval(look,36e5);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)return left=Date.now();
      // a short absence can be the file picker or the share menu
      compare(Date.now()-left>2e4);look()})}).catch(()=>{})}
// which version this is, at the bottom of the page
if(VER){const p=document.createElement('p');p.className='ver';p.textContent='Version '+VER;$('footer .w')?.append(p)}

// counts the visit with GoatCounter: the page without anything after ? or #, where the visitor came from and the
// width of the screen. Nothing of the list is sent. Only on the published site, and not if the browser asks not to be tracked
if(location.hostname==='azucarete.github.io'&&window.top===window.self&&!navigator.webdriver&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){
  let from='';try{from=matchMedia('(display-mode:standalone)').matches||navigator.standalone?'app':document.referrer?new URL(document.referrer).origin:''}catch{}
  try{navigator.sendBeacon('https://lads-atlas.goatcounter.com/count?'+new URLSearchParams({p:location.pathname.replace('/lads-achievements',''),r:from,s:screen.width,rnd:Math.random().toString(36).slice(2,8)}))}catch{}}
