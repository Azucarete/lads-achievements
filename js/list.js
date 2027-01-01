// the page with every achievement
{
const words=()=>F.q.toLowerCase().replace(/[’']/g,'').split(/\s+/).filter(Boolean);
const pass=(a,w,cat=true)=>(!cat||!F.cat||a.c===F.cat)&&(!F.who||a.w===F.who)&&(F.st==='all'||(F.st==='hidden'?a.h:F.st==='names'?a.u&&!names[a.id]:F.st==='done'?done.has(a.id):!done.has(a.id)))&&w.every(x=>a.s.includes(x));
function list(){
  const w=words(), L=A.filter(a=>pass(a,w)), G=new Map();
  for(const a of L){const k=a.c+'|'+a.g;G.has(k)?G.get(k).push(a):G.set(k,[a])}
  $('#list').innerHTML=[...G].map(([k,l])=>{const [c,g]=k.split('|');
    return `<section data-k="${esc(k)}"><header><h2>${icon(c)}${esc(g)}</h2><span></span></header><div class="grid">${l.map(card).join('')}</div></section>`}).join('')
    ||'<div class="none"><h2>Nothing matches</h2><button id="clear">Clear filters</button></div>';
  $('#count').textContent=F.st==='names'?`${fmt(L.length)} names to confirm. Know one from your game? Tell us`:L.length===A.length?`${fmt(A.length)} achievements`:`${fmt(L.length)} of ${fmt(A.length)} achievements`;
  for(const b of $('#st').children)b.setAttribute('aria-pressed',b.dataset.v===F.st);
  for(const b of $('#cats').children)b.setAttribute('aria-pressed',b.dataset.v===F.cat);
  $('#who').value=F.who;
  totals()}
function totals(){
  const n=l=>l.filter(a=>done.has(a.id)).length, H=A.filter(a=>a.h);
  $('#sDone').textContent=`${done.size} of ${A.length}`;
  $('#sHid').textContent=`${n(H)} of ${H.length}`;
  $('#sDia').lastElementChild.textContent=fmt(A.reduce((t,a)=>t+(done.has(a.id)?0:a.d||0),0));
  for(const b of $('#cats').children){const l=A.filter(a=>!b.dataset.v||a.c===b.dataset.v);b.querySelector('small').textContent=`${n(l)} of ${l.length}`;b.querySelector('i').style.setProperty('--p',100*n(l)/l.length+'%')}
  document.querySelectorAll('section[data-k]').forEach(s=>{const l=A.filter(a=>a.c+'|'+a.g===s.dataset.k),d=n(l);const h=s.querySelector('header span');h.textContent=`${d} of ${l.length}`;h.classList.toggle('full',d===l.length)});}
const redraw=id=>{const e=document.getElementById('a'+id);if(e)e.outerHTML=card(byId.get(id))};

// navigation
function go(id){
  const a=byId.get(id);if(!pass(a,words())){Object.assign(F,{q:'',st:'all',cat:'',who:''});$('#q').value='';save();list()}
  const e=document.getElementById('a'+id);e.scrollIntoView({block:'center',behavior:'instant'});requestAnimationFrame(()=>e.scrollIntoView({block:'center',behavior:'instant'}));
  e.classList.add('hit');setTimeout(()=>document.getElementById('a'+id)?.classList.remove('hit'),1800)}

function toggle(id){
  const a=byId.get(id),prev=snap();let ch=[id];
  if(done.has(id)){if(a.k)ch=chains[a.k].filter(b=>b.v>=a.v&&done.has(b.id)).map(b=>b.id);ch.forEach(i=>done.delete(i))}
  else{if(a.k)ch=chains[a.k].filter(b=>b.v<=a.v&&!done.has(b.id)).map(b=>b.id);ch.forEach(i=>done.add(i))}
  save();ch.forEach(redraw);totals();
  const on=done.has(id);
  // no hover hint on the one just clicked until the pointer leaves it
  const me=document.getElementById('a'+id);if(me){me.classList.add('just');me.addEventListener('mouseleave',()=>me.classList.remove('just'),{once:true})}
  // earlier levels light up one after another
  if(on)ch.forEach((i,n)=>{const e=document.getElementById('a'+i);if(e){e.style.setProperty('--d',n*.11+'s');e.classList.add('pop');setTimeout(()=>e.classList.remove('pop'),1000+n*110)}});
  if(ch.length>1)toast(on?`Unlocked ${a.n} and ${ch.length-1} before it`:`Removed ${a.n} and ${ch.length-1} after it`,()=>restore(prev));
  document.querySelector(`#a${id} .ck`)?.focus({preventScroll:true})}
$('#list').addEventListener('click',e=>{
  if(e.target.id==='clear'){Object.assign(F,{q:'',st:'all',cat:'',who:''});$('#q').value='';save();return list()}
  const c=e.target.closest('.a');if(!c)return;const id=+c.dataset.id;
  if(e.target.closest('[data-name]'))askName(id);
  else if(e.target.closest('[data-dia]'))askDia(+e.target.closest('.a').dataset.id);
  else if(e.target.closest('[data-pack]')){const b=e.target.closest('button'),p=b.closest('.rw').nextElementSibling;p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)}
  else if(e.target.closest('.ck,h3'))toggle(id);
  else if(e.target.closest('.veil'))bubble(e.target.closest('.veil'),byId.get(id))});

// filters
const top=()=>{const b=$('.bar');if(b.getBoundingClientRect().top<=0)scrollTo({top:$('main').offsetTop-b.offsetHeight,behavior:'instant'})};
let qt;$('#q').oninput=e=>{clearTimeout(qt);qt=setTimeout(()=>{F.q=e.target.value;list();top()},120)};
$('#st').onclick=e=>{const b=e.target.closest('button');if(b){F.st=b.dataset.v;save();list();top()}};
$('#cats').innerHTML=['',...CATS].map(c=>`<button data-v="${c}">${icon(c)}<span>${c||'Everything'}</span><small></small><i></i></button>`).join('');
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){F.cat=b.dataset.v;save();list();top()}};
$('#who').onchange=e=>{F.who=e.target.value;save();list();top()};

const need=()=>A.filter(a=>a.u&&!names[a.id]).length;
$('#help').textContent=`${need()} names need checking. Help us fix them`;
$('#help').onclick=()=>{Object.assign(F,{q:'',cat:'',who:'',st:'names'});$('#q').value='';save();list();$('.bar').scrollIntoView()};
$('#allHid').onclick=()=>{
  $('#hl').innerHTML=CATS.map(c=>{const l=A.filter(a=>a.h&&a.c===c);return l.length?`<h3><b>${icon(c)}${esc(c)}</b><span>${l.filter(a=>done.has(a.id)).length} of ${l.length}</span></h3><ul class="nl">${l.map(a=>`<li><button data-id="${a.id}"${a.w?` data-w="${a.w}"`:''}${done.has(a.id)?' class="on"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg><span>${esc(nm(a))}<small>${esc(a.t)}${a.tip?' '+esc(a.tip):''}</small></span></button></li>`).join('')}</ul>`:''}).join('');
  $('#wHid').showModal();$('#wHid').scrollTop=0};
$('#hl').onclick=e=>{const b=e.target.closest('button');if(b){$('#wHid').close();go(+b.dataset.id)}};
// names sent by players. To use a form instead of X, change sendTo.
let asking=0;
const message=(a,n)=>`@hallyucinando Love and Deepspace achievement ${a.id} (${a.zh}) is called "${n}" in my game. Your site says "${a.n}".`;
const sendTo=m=>open('https://x.com/intent/post?text='+encodeURIComponent(m),'_blank','noopener');
function askName(id){asking=id;const a=byId.get(id);$('#pName').textContent=`We call it “${a.n}”, our own translation of ${a.zh}.`;$('#iName').value=names[id]||'';$('#wName').showModal();$('#iName').focus()}
function keep(){const n=$('#iName').value.trim().replace(/\s+/g,' ');if(!n){$('#iName').value='';$('#iName').reportValidity();return ''}
  names[asking]=n;save();index(byId.get(asking));redraw(asking);return n}
$('#fName').onsubmit=e=>{e.preventDefault();const n=keep();if(n){sendTo(message(byId.get(asking),n));$('#wName').close()}};
$('#dName').onclick=()=>{const id=asking,old=names[id];if($('#iName').value.trim()){if(keep()){$('#wName').close();toast('Name changed on this device',()=>{old?names[id]=old:delete names[id];save();index(byId.get(id));redraw(id)})}}
  else{delete names[id];save();index(byId.get(id));redraw(id);$('#wName').close()}};
$('#cName').onclick=async()=>{const n=keep();if(!n)return;const m=message(byId.get(asking),n);$('#wName').close();try{await navigator.clipboard.writeText(m);toast('Message copied')}catch{toast('Could not copy it. Use Send it on X instead')}};

// diamonds the wikis disagree on
const diaMsg=()=>{const a=byId.get(asking);return `@hallyucinando Love and Deepspace achievement ${a.id} (${nm(a)}) gives ${new FormData($('#fDia')).get('n')} diamonds in my game.`};
function askDia(id){asking=id;const a=byId.get(id);$('#pDia').textContent=`The wikis do not agree about “${nm(a)}”. If you have it, pick the one you saw.`;
  $('#oDia').innerHTML=[a.d,a.dz].sort((x,y)=>x-y).map(n=>`<label><input type="radio" name="n" value="${n}" required><img src="${ROOT}icons/diamond.webp" alt="">${n}</label>`).join('');$('#wDia').showModal()}
$('#fDia').onsubmit=e=>{e.preventDefault();sendTo(diaMsg());$('#wDia').close()};
$('#cDia').onclick=async()=>{if(!$('#fDia').reportValidity())return;const m=diaMsg();$('#wDia').close();try{await navigator.clipboard.writeText(m);toast('Message copied')}catch{toast('Could not copy it. Use Send it on X instead')}};

// what the start page or a link asked for: ?who=Sylus, ?kind=Home, ?only=hidden or ?show=398
const ask4=new URLSearchParams(location.search);
if([...ask4].length){
  const who=ask4.get('who'),kind=ask4.get('kind'),only=ask4.get('only');
  Object.assign(F,{q:'',cat:CATS.includes(kind)?kind:'',who:A.some(a=>a.w&&a.w===who)?who:'',st:only==='hidden'?only:'all'});save();
  history.replaceState(null,'',location.pathname)}
refresh=list;show=go;
list();arrive();
if(byId.has(+ask4.get('show')))go(+ask4.get('show'));
}
