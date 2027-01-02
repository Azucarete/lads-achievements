// runs before the page is drawn: brings what the other page knew and sets light or dark
// Opened from disk, Firefox keeps a separate memory for each file, so links between pages carry
// the progress and the colours (#s=...). The newest wins. On a real site this does nothing.
{
const DISK=location.protocol==='file:', KEYS={'lads-achievements-v1':'lads-t-progress','lads-theme':'lads-t-theme'};
window.carry=()=>{if(!DISK)return '';try{return '#s='+encodeURIComponent(JSON.stringify(Object.entries(KEYS).map(([k,t])=>[k,localStorage.getItem(k),+localStorage.getItem(t)||(localStorage.getItem(k)?1:0)])))}catch{return ''}};
if(location.hash.startsWith('#s=')){
  if(DISK)try{for(const [k,v,t] of JSON.parse(decodeURIComponent(location.hash.slice(3)))){const T=KEYS[k];if(!T||!(t>(+localStorage.getItem(T)||0)))continue;
    v===null?localStorage.removeItem(k):localStorage.setItem(k,v);localStorage.setItem(T,t)}}catch{}
  history.replaceState(null,'',location.pathname+location.search)}
window.paint=()=>{try{const t=localStorage.getItem('lads-theme');if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme}catch{}};
paint();
}
// shown inside somebody else's page: only a link to the real one, so nobody can pass it off as theirs or trick a click
if(window.top!==window.self){
  document.documentElement.style.display='none';
  addEventListener('DOMContentLoaded',()=>{const l=document.createElement('a');l.href=location.href.split(/[?#]/)[0];l.target='_top';l.textContent='Open Deepspace Achievement Atlas';l.style.cssText='display:block;padding:40px;font-size:20px';
    document.body.replaceChildren(l);document.documentElement.style.display=''})}
