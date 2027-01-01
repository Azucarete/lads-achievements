// the start page
{
// start page
const sample=(id)=>card(byId.get(id)).replace(/ id="a\d+"/,'').replace('class="a done"','class="a"').replace('aria-pressed="true"','aria-pressed="false"');
const GUYS={Xavier:'#f3d583',Zayne:'#93d3f0',Rafayel:'#ff9fca',Sylus:'#f4756f',Caleb:'#ffa35c'};
const enter=(k,v)=>location.href=at('achievements/','?'+new URLSearchParams({[k]:v}));
function drawHome(){
  const H=A.filter(a=>a.h),n=done.size,got=l=>l.filter(a=>done.has(a.id)).length,sum=l=>n?`${got(l)} of ${l.length}`:`${l.length}`;
  $('#hello').textContent=`All ${A.length} known so far, ${H.length} hidden ones included. Tick yours and see what is left.`;
  $('#mine').innerHTML=n?`<span>Unlocked</span><span>${n} of ${A.length}</span><i style="--p:${100*n/A.length}%"></i>`:'';$('#mine').hidden=!n;
  $('#demoP').innerHTML=`<div class="a mycard"><span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 14.5l5-5M11 6.5l1.8-1.8a4.6 4.6 0 0 1 6.5 6.5L17.500 13M13 17.500l-1.800 1.800a4.600 4.600 0 0 1-6.500-6.500L6.500 11" stroke-linecap="round"/></svg></span><div><h3 style="cursor:auto">${n?`${n} of ${A.length} unlocked`:'Nothing ticked yet'}</h3><div class="t"><span>${n?'Saved in this browser.':'It will be saved in this browser.'}</span></div></div><div class="rw"><button data-link>Copy my link</button><button data-load>Load a backup</button></div><div></div></div>`;
  $('#open').textContent=n?'Go to my list':'Open the list';
  $('#five').innerHTML=Object.entries(GUYS).map(([w,c])=>{const l=A.filter(a=>a.w===w);return `<button data-who="${w}" style="--c:${c}"><span class="im"><img src="art/${w.toLowerCase()}.webp" alt="" width="781" height="1200"></span><span class="tag">${w}<small>${sum(l)}${n?'':'<span class="w2"> achievements</span>'}</small></span></button>`}).join('');
  $('#doors').innerHTML=[...CATS.map(c=>[c,A.filter(a=>a.c===c),`data-cat="${c}"`]),['Hidden',H,'data-hid']]
    .map(([t,l,x])=>`<button ${x}>${icon(t)}<b>${t}</b><small>${sum(l)}</small>${n?`<i style="--p:${100*got(l)/l.length}%"></i>`:''}</button>`).join('')}
$('#demo').innerHTML=sample(13);$('#demoH').innerHTML=sample(400);
$('#home').addEventListener('click',e=>{
  if(e.target.closest('[data-video]'))return enter('video',1);
  const d=e.target.closest('#five button,#doors button');
  if(d){const {who,cat}=d.dataset;return who?enter('who',who):cat?enter('kind',cat):enter('only','hidden')}
  const c=e.target.closest('.a');if(!c||!c.dataset.id)return;
  if(e.target.closest('.veil'))return bubble(e.target.closest('.veil'),byId.get(+c.dataset.id));
  if(e.target.closest('.ck,h3')){const on=c.classList.toggle('done');c.querySelector('.ck').setAttribute('aria-pressed',on);c.style.setProperty('--d','0s');c.classList.add('just');c.classList.toggle('pop',on);c.onmouseleave=()=>c.classList.remove('just')}});
refresh=drawHome;
drawHome();arrive();
}

// install as an app: a button where the browser allows it, and the steps are always in view
{let offer=null;const b=$('#install'),ua=navigator.userAgent;
// on a phone, its own steps first
$(`[data-os=${/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1?'ios':/Android/.test(ua)?'android':'pc'}]`).classList.add('yours');
$('#app').onclick=()=>$('#wApp').showModal();
$('#app').hidden=matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;b.hidden=false});
addEventListener('appinstalled',()=>{$('#app').hidden=true;$('#wApp').close()});
b.onclick=()=>{offer?.prompt();offer=null;b.hidden=true}}
