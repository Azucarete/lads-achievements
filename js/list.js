// the page with every achievement
{
const words=()=>plain(F.q).split(' ').filter(Boolean);
const pass=(a,w,cat=true)=>(!cat||!F.cat||a.c===F.cat)&&(!F.who||a.w===F.who)&&(F.st==='all'||(F.st==='hidden'?a.h:F.st==='names'?a.u&&!names[a.id]:F.st==='done'?done.has(a.id):!done.has(a.id)))&&w.every(x=>a.s.includes(x));
const tally=n=>$('#count').innerHTML=F.st==='names'?`${fmt(n)} names to confirm. Know one from your game? Tell us`:n===A.length?`${fmt(n)} achievements`:`${fmt(n)} of ${fmt(A.length)}<span class="wide"> achievements</span>`;
// The cards go in blocks of 12 (full rows with one, two or three columns). The browser skips the blocks that are
// off screen, each with its height noted down so that nothing jumps: with 512 cards, phones got stuck without this
const SECT=new Map();for(const a of A){const k=a.c+'|'+a.g;SECT.has(k)?SECT.get(k).push(a):SECT.set(k,[a])}
const got=k=>{const l=SECT.get(k),n=l.filter(a=>done.has(a.id)).length;return `<span${n===l.length?' class="full"':''}>${n} of ${l.length}</span>`};
const BLOCK=12;let rest=[],later;
function measure(gs){gs.forEach(g=>g.classList.remove('cv'));const h=gs.map(g=>g.getBoundingClientRect().height-12);gs.forEach((g,i)=>{g.style.setProperty('--h',h[i]+'px');g.classList.add('cv')})}
function build(n){
  const L=$('#list'),from=L.querySelectorAll('.grid').length;
  for(let c=0;rest.length&&c<n;){const {k,head,l}=rest.shift(),g=`<div class="grid">${l.map(card).join('')}</div>`;c+=l.length;
    if(head)L.insertAdjacentHTML('beforeend',`<section${k?` data-k="${esc(k)}"`:''}><header>${head}${k?got(k):''}</header>${g}</section>`);else L.lastElementChild.insertAdjacentHTML('beforeend',g)}
  if(rest.length)later=setTimeout(build,16,BLOCK);
  measure([...L.querySelectorAll('.grid')].slice(from))}
const flush=()=>{clearTimeout(later);if(rest.length)build(1/0)};
// quick: draws what is seen first and the rest right after. Only when the page is at the start of the list
function list(quick){
  const w=words(), L=A.filter(a=>pass(a,w)), G=new Map();
  // what the search finds but the filters hide
  const more=w.length?A.filter(a=>w.every(x=>a.s.includes(x))).length-L.length:0;
  clearTimeout(later);rest=[];
  const add=(k,head,l)=>{for(let i=0;i<l.length;i+=BLOCK)rest.push({k,head:i?'':head,l:l.slice(i,i+BLOCK)})};
  // by diamonds: one single list, what is still to earn first. It is not shuffled while ticking
  if(F.ord&&L.length)add('','<h2>Most diamonds to earn</h2>',[...L].sort((a,b)=>done.has(a.id)-done.has(b.id)||(b.d||0)-(a.d||0)||a.id-b.id));
  else{for(const a of L){const k=a.c+'|'+a.g;G.has(k)?G.get(k).push(a):G.set(k,[a])}
    for(const [k,l] of G){const [c,g]=k.split('|');add(k,`<h2>${icon(c)}${esc(g)}</h2>`,l)}}
  $('#list').innerHTML=L.length?(more?`<p class="more">${more} more outside your filters. <button class="link" id="wide">Show ${more>1?'them':'it'}</button></p>`:'')
    :more?`<div class="none"><h2>Nothing with these filters</h2><p>But there ${more>1?`are ${more} matches`:'is 1 match'} outside them.</p><button id="wide">Show ${more>1?'them':'it'}</button></div>`
      :'<div class="none"><h2>Nothing matches</h2><button id="clear">Clear filters</button></div>';
  build(quick===true?BLOCK*3:1/0);
  clearTimeout(st);tally(L.length);
  // while searching, the boxes above the list step aside: on a phone they pushed the result off the screen
  $('main').classList.toggle('seek',!!w.length);
  for(const b of $('#st').children)b.setAttribute('aria-pressed',b.dataset.v===F.st);
  for(const b of $('#cats').children)b.setAttribute('aria-pressed',b.dataset.v===F.cat);
  $('#who').value=F.who;$('#ord').value=F.ord||'';
  totals()}
let wide=innerWidth,wt;addEventListener('resize',()=>{if(innerWidth===wide)return;wide=innerWidth;clearTimeout(wt);wt=setTimeout(()=>measure([...document.querySelectorAll('#list .grid')]),200)});
document.fonts?.ready.then(()=>measure([...document.querySelectorAll('#list .grid')]));
function totals(){
  const n=l=>l.filter(a=>done.has(a.id)).length, H=A.filter(a=>a.h);
  $('#sDone').textContent=`${done.size} of ${A.length}`;
  $('#sHid').textContent=`${n(H)} of ${H.length}`;
  $('#sDia').lastElementChild.textContent=fmt(A.reduce((t,a)=>t+(done.has(a.id)?0:a.d||0),0));
  for(const b of $('#cats').children){const l=A.filter(a=>!b.dataset.v||a.c===b.dataset.v);b.querySelector('small').textContent=`${n(l)} of ${l.length}`;b.querySelector('i').style.setProperty('--p',100*n(l)/l.length+'%')}
  document.querySelectorAll('section[data-k]').forEach(s=>s.querySelector('header>span').outerHTML=got(s.dataset.k))}
const redraw=id=>{const e=document.getElementById('a'+id);if(e)e.outerHTML=card(byId.get(id))};

// in "To do" and "Done", what no longer belongs leaves the list once its star has been seen.
// Every tick starts the wait again, so nothing moves under the pointer of who ticks several in a row
let st;
function sweep(){
  flush();
  const w=words(),all=[...document.querySelectorAll('#list .a')],out=all.filter(e=>!pass(byId.get(+e.dataset.id),w));
  if(!out.length)return;
  if(out.length===all.length)return list();
  const close=e=>{const r=e.getBoundingClientRect();return r.bottom>-400&&r.top<innerHeight+800};
  const stay=all.filter(e=>!out.includes(e)),near=[...document.querySelectorAll('#list .grid')].filter(close).flatMap(g=>[...g.children]).filter(e=>!out.includes(e)&&close(e)),was=near.map(e=>e.getBoundingClientRect());
  const lost=out.find(e=>e.contains(document.activeElement)),next=lost&&(all.slice(all.indexOf(lost)).find(e=>stay.includes(e))||stay.at(-1));
  const hit=new Set(out.map(e=>e.closest('section')));out.forEach(e=>e.remove());
  // the gap is filled from the next block, so that every row stays full
  for(const s of hit){const gs=[...s.querySelectorAll('.grid')];
    gs.forEach((g,i)=>{for(let j=i+1;g.children.length<BLOCK&&j<gs.length;)gs[j].firstElementChild?g.append(gs[j].firstElementChild):j++});
    gs.forEach(g=>g.firstElementChild||g.remove());const last=[...s.querySelectorAll('.grid')].pop();last?measure([last]):s.remove()}
  next?.querySelector('.ck').focus({preventScroll:true});tally(stay.length);
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)near.forEach((e,i)=>{const r=e.getBoundingClientRect(),x=was[i].left-r.left,y=was[i].top-r.top;if(x||y)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'})})}

// navigation
function go(id){
  const a=byId.get(id);if(!pass(a,words())){Object.assign(F,{q:'',st:'all',cat:'',who:''});$('#q').value='';save();list()}else flush();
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
  const gone=F.st==='todo'||F.st==='done';if(gone){clearTimeout(st);st=setTimeout(sweep,900+ch.length*110)}
  if(ch.length>1)toast(on?`Unlocked ${a.n} and ${ch.length-1} before it`:`Removed ${a.n} and ${ch.length-1} after it`,()=>restore(prev));
  else if(gone)toast(on?`Unlocked ${nm(a)}`:`Removed ${nm(a)}`,()=>restore(prev));
  document.querySelector(`#a${id} .ck`)?.focus({preventScroll:true})}
$('#list').addEventListener('click',e=>{
  if(e.target.id==='wide'){Object.assign(F,{st:'all',cat:'',who:''});save();list(true);return top()}
  if(e.target.id==='clear'){Object.assign(F,{q:'',st:'all',cat:'',who:''});$('#q').value='';save();list(true);return top()}
  const c=e.target.closest('.a');if(!c)return;const id=+c.dataset.id;
  if(e.target.closest('[data-name]'))askName(id);
  else if(e.target.closest('[data-rep]'))askRep(id);
  else if(e.target.closest('[data-dia]'))askDia(+e.target.closest('.a').dataset.id);
  else if(e.target.closest('[data-pack]')){const b=e.target.closest('button'),p=b.closest('.rw').nextElementSibling;p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)}
  else if(e.target.closest('.ck,h3'))toggle(id);
  else if(e.target.closest('.veil'))bubble(e.target.closest('.veil'),byId.get(id))});

// filters
const top=seek=>{const b=$('.bar');if(seek||b.getBoundingClientRect().top<=0)scrollTo({top:$('main').offsetTop-b.offsetHeight,behavior:'instant'})};
let qt;$('#q').oninput=e=>{clearTimeout(qt);qt=setTimeout(()=>{F.q=e.target.value;list(scrollY<innerHeight);top(words().length&&matchMedia('(max-width:560px)').matches)},120)};
$('#st').onclick=e=>{const b=e.target.closest('button');if(b){F.st=b.dataset.v;save();list(true);top()}};
$('#cats').innerHTML=['',...CATS].map(c=>`<button data-v="${c}">${icon(c)}<span>${c||'Everything'}</span><small></small><i></i></button>`).join('');
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){F.cat=b.dataset.v;save();list(true);top()}};
$('#ord').onchange=e=>{F.ord=e.target.value;save();list(true);top()};
$('#who').onchange=e=>{F.who=e.target.value;save();list(true);top()};

const need=()=>A.filter(a=>a.u&&!names[a.id]).length;
$('#help').textContent=`${need()} names need checking. Help us fix them`;
$('#help').onclick=()=>{Object.assign(F,{q:'',cat:'',who:'',st:'names'});$('#q').value='';save();list(true);$('.bar').scrollIntoView()};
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

// something wrong with an achievement, or it cannot be done on some server
const repMsg=()=>{const a=byId.get(asking),d=new FormData($('#fRep')),t=d.get('t').trim().replace(/\s+/g,' ');return `@hallyucinando Love and Deepspace achievement ${a.id} (${nm(a)}): ${d.get('k')}. I play in ${d.get('s')}.${t?' '+t:''}`};
const repNeed=()=>{const k=new FormData($('#fRep')).get('k')||'',own=/server/.test(k);$('#tRep').required=!!k&&!own;$('#lRep').textContent=!k||own?'Anything else? (optional)':'What does your game say?'};
function askRep(id){asking=id;const a=byId.get(id),play=$('#sRep').value;$('#fRep').reset();$('#sRep').value=play;$('#pRep').textContent=`About “${nm(a)}”.`;$('#kHave').hidden=!a.cn;repNeed();$('#wRep').showModal();$('#wRep').scrollTop=0}
$('#fRep').onchange=repNeed;
$('#fRep').onsubmit=e=>{e.preventDefault();sendTo(repMsg());$('#wRep').close()};
$('#cRep').onclick=async()=>{if(!$('#fRep').reportValidity())return;const m=repMsg();$('#wRep').close();try{await navigator.clipboard.writeText(m);toast('Message copied')}catch{toast('Could not copy it. Use Send it on X instead')}};

// fill the list from a video of the game: js/video.js does the reading, here are only the steps
$('#move').onclick=()=>{$('#wMove').showModal();$('#wMove').scrollTop=0};
{
let halt=null,awake=null;
const WHY={video:'This browser cannot open that video. Try recording it again, or use another browser.',reader:'The text reader could not load. Check your connection and try again.',
  screen:'We could not find your achievements in that video. Record the Achievements screen in English, with the tabs on the left in view, and scroll slowly.'};
const step=n=>{for(const i of [1,2,3,4])$('#v'+i).hidden=i!==n;$('#wVid').scrollTop=0};
const script=()=>window.readVideo?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=ROOT+'js/video.js';s.onload=ok;s.onerror=()=>no(Error('reader'));document.head.append(s)});
const row=(a,on)=>`<label class="vr"><input type="checkbox" value="${a.id}"${on?' checked':''}><span>${esc(nm(a))}<small>${esc(a.t)}</small></span></label>`;
const count=()=>{const n=$('#vList').querySelectorAll(':checked').length;$('#vTick').textContent=n?`Tick ${n} achievement${n>1?'s':''}`:'Close'};
async function start(file){
  if(!file||halt)return;
  if(DISK){$('#vErr').textContent='This only works on the published site, not on a copy opened from disk.';return step(4)}
  const me=halt=new AbortController();let from=0;step(2);
  // before the reading starts there is no percentage: the bar just moves
  const wait=t=>{$('#vBox').classList.add('wait');$('#vBox').removeAttribute('aria-valuenow');$('#vBar').style.width='';$('#vSay').textContent=t;$('#vFound').textContent=$('#vLeft').textContent=''};
  wait('Opening the video');
  try{awake=await navigator.wakeLock?.request('screen')}catch{}
  try{
    await script();
    const got=await readVideo(file,{signal:me.signal,progress:p=>{
      if(p.step==='load')return wait('Loading the text reader');
      if(p.step==='find')return wait('Looking for your list');
      from||=performance.now();const n=Math.round(100*p.part),gone=(performance.now()-from)/1000,left=gone/p.part-gone;
      $('#vBox').classList.remove('wait');$('#vBox').setAttribute('aria-valuenow',n);$('#vBar').style.width=100*p.part+'%';
      if($('#vSay').textContent!=='Reading your video')$('#vSay').textContent='Reading your video';
      $('#vFound').textContent=`${n}%, ${p.found} unlocked so far`;
      $('#vLeft').textContent=gone<8?'':left>75?`About ${Math.round(left/60)} minute${left<90?'':'s'} left`:left>12?'About a minute left':'Almost done'}});
    if(me.signal.aborted)return;
    const have=new Set([...got].filter(x=>x[1]==='done').map(x=>x[0]));
    // a later level means the earlier ones are unlocked too
    for(const id of [...have]){const a=byId.get(id);if(a.k)chains[a.k].forEach(b=>b.v<a.v&&have.add(b.id))}
    const fresh=A.filter(a=>have.has(a.id)&&!done.has(a.id)),out=a=>!have.has(a.id)&&!done.has(a.id),maybe=A.filter(a=>got.get(a.id)===''&&out(a));
    // the game lists every achievement that is not hidden: in the categories the video covers, the ones we did not see were missed
    const open=A.filter(a=>!a.h),full=CATS.filter(c=>{const l=open.filter(a=>a.c===c);return l.filter(a=>got.has(a.id)||have.has(a.id)).length>l.length*.6});
    // a level does not show in the game until the one before is done
    const lost=open.filter(a=>full.includes(a.c)&&!got.has(a.id)&&out(a)&&!(a.k&&chains[a.k].some(b=>b.v===a.v-1&&!have.has(b.id)&&!done.has(b.id))));
    $('#vSum').textContent=`We found ${have.size} unlocked achievements. ${fresh.length===have.size?'':fresh.length?`${fresh.length} of them were not ticked yet. `:'You had already ticked all of them. '}${fresh.length?'Untick any that is wrong. ':''}${maybe.length+lost.length?`${fmt(maybe.length+lost.length)} could not be read: they are at the end, tick the ones you have.`:''}`;
    $('#vList').innerHTML=(fresh.length?`<h3>To tick<span>${fresh.length}</span></h3>${fresh.map(a=>row(a,true)).join('')}`:'')+(maybe.length?`<h3>Not sure, check them<span>${maybe.length}</span></h3>${maybe.map(a=>row(a,false)).join('')}`:'')+(lost.length?`<h3>Not read in the video<span>${lost.length}</span></h3>${lost.map(a=>row(a,false)).join('')}`:'');
    count();step(3)}
  catch(e){if(me.signal.aborted)return;$('#vErr').textContent=WHY[e.message]||WHY.video;step(4)}
  finally{if(halt===me)halt=null;awake?.release().catch(()=>{});awake=null}}
const stop=()=>{halt?.abort();halt=null};
$('#vid').onclick=()=>{step(1);$('#wVid').showModal()};
$('#vFile').onchange=e=>{const f=e.target.files[0];start(f);e.target.value=''};
$('#vStop').onclick=()=>{stop();step(1)};$('#vRetry').onclick=()=>step(1);$('#wVid').addEventListener('close',stop);
$('#vList').onchange=count;
$('#vTick').onclick=()=>{const ids=[...$('#vList').querySelectorAll(':checked')].map(i=>+i.value),prev=snap();$('#wVid').close();if(!ids.length)return;
  ids.forEach(i=>done.add(i));save();list();toast(`${ids.length} ticked, saved only on this device`,()=>restore(prev))};
// dropping a file, on a computer
const over=on=>$('#drop').classList.toggle('over',on);
$('#wVid').addEventListener('dragover',e=>{e.preventDefault();over(true)});$('#wVid').addEventListener('dragleave',()=>over(false));
$('#wVid').addEventListener('drop',e=>{e.preventDefault();over(false);if(!$('#v1').hidden)start(e.dataTransfer.files[0])});
}

// what the start page or a link asked for: ?who=Sylus, ?kind=Home, ?only=hidden or ?show=398
const ask4=new URLSearchParams(location.search);
if([...ask4].length){
  const who=ask4.get('who'),kind=ask4.get('kind'),only=ask4.get('only');
  Object.assign(F,{q:'',cat:CATS.includes(kind)?kind:'',who:A.some(a=>a.w&&a.w===who)?who:'',st:only==='hidden'?only:'all'});save();
  history.replaceState(null,'',location.pathname)}
refresh=list;show=go;
// coming back to the page, the browser looks for the same height: then everything is drawn at once
list(performance.getEntriesByType('navigation')[0]?.type==='navigate');arrive();
if(byId.has(+ask4.get('show')))go(+ask4.get('show'));
if(ask4.has('video'))$('#vid').click();
}
