// Reads a screen recording of the game's Achievements screen, inside the visitor's browser. Nothing is uploaded or stored.
// How: it walks through the video, reads the text of each new stretch of the list and compares it with our own list.
// In the game, an unlocked achievement shows its date (24/01/23) and a pending one shows GO or its progress (0/1).
(()=>{
const LIST=window.ACHIEVEMENTS, HERE=document.currentScript.src.replace(/js\/video\.js.*$/,'reader/');
const TABS=['all','progress','training','kitty','plushies','spare','home'];
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('reader'));document.head.append(s)});

// ---- comparing text
const flat=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const grams=s=>{const g=new Map();for(let i=0;i<s.length-1;i++){const k=s.substr(i,2);g.set(k,(g.get(k)||0)+1)}return g};
const dice=(a,b,na,nb)=>{let n=0;for(const [k,v] of a)n+=Math.min(v,b.get(k)||0);return 2*n/Math.max(1,na+nb-2)};
function near(a,b){if(!a||!b)return 0;let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return 1-p[b.length]/Math.max(a.length,b.length)}
// "Ill", "1l" and "II" are easy to mix up: split the level from the name
const level=s=>{const m=s.match(/^(.*\S) ([il1|vxy]{1,5})$/);return m?[m[1],m[2].replace(/[l1|]/g,'i').replace(/y/g,'v')]:[s,'']};
const digits=s=>(s.replace(/(\d)[,.](?=\d{3})/g,'$1').match(/\d+/g)||[]);
// numbers that tell one level from another: "Collect 120 stars" is III, "Collect 180 stars" is IV
const KNOWN=LIST.flatMap(a=>[...new Set([a.n,a.alt].filter(Boolean))].map(n=>{const f=flat(n),t=flat(a.t),[base,lv]=level(f);return {a,base,lv,g:grams(base),t,num:digits(a.t)}}));
for(const k of KNOWN)k.kin=!!k.lv&&k.num.length>0&&KNOWN.some(o=>o.a!==k.a&&o.base===k.base&&o.lv&&o.num.join()!==k.num.join());
const has=(k,num)=>k.num.every(x=>num.some(y=>+y===+x));
function who(title,rest){
  const tries=[flat(title.replace(/\|/g,'l'))];const cut=tries[0].replace(/^[a-z0-9]{1,2} /,'');if(cut!==tries[0]&&cut.length>2)tries.push(cut);
  const told=flat(rest),num=digits(rest);let best=null,second=0;
  for(const f of tries){const [base,lv]=level(f),g=grams(base);if(base.length<3)continue;
    for(const k of KNOWN){if(k.kin&&!has(k,num))continue; // the level alone is easy to misread: its number must be there too
      if(dice(g,k.g,base.length,k.base.length)<.45)continue;
      const n=near(base,k.base);if(n<.62)continue;
      const d=told?near(told.slice(0,k.t.length+6),k.t):0;
      let s=n*.5+d*.5;if(lv!==k.lv)s-=lv&&k.lv?.14:.07;if(k.num.length&&num.length)s+=has(k,num)?.05:-.12;
      if(!best||s>best.s){if(best&&best.a!==k.a)second=Math.max(second,best.s);best={a:k.a,s,n,d}}else if(k.a!==best.a)second=Math.max(second,s)}}
  if(!best)return null;
  const alone=best.n>.9&&best.d>.35&&!KNOWN.some(k=>k.a!==best.a&&k.base===flat(best.a.n));
  return alone||best.s>=.66&&best.s-second>=.03?best:null}

// ---- what one picture says
// year, month and something of the day, because a slash is often read as 1 or lost: 24/0119 is 24/01/19.
// A counter such as 61/100 or 20/50 must never pass for a date
const DATE=/(^|\D)2[3-9]\s?[\/|]\s?(?:0[\dIlO]|1[0-2])\s?(?:[\/|]\s?\S|[0-3]?\d?[1-9A-Za-z])/, GO=/^G[O0Q]$/, COUNT=/([\d,]+\s?\/\s?[\d,]+|\s(on|01|071))\s*$/; // 0/1 is often read as "on"
// the button is on the right: further left, "Go" is a reward picture read as letters
const button=(l,from)=>/in progress/i.test(l.text)||l.words.some(w=>GO.test(w.text)&&w.bbox.x0>from);
function understand(lines,high,wide){
  const L=lines.map(l=>({x:l.text.trim(),y:l.bbox.y0,go:button(l,wide*.56)})).filter(l=>l.x),hits=[];
  for(let i=0;i<L.length;i++){const l=L[i];if(DATE.test(l.x))continue;
    const count=COUNT.test(l.x),title=l.x.replace(COUNT,'');let rest='';
    for(let j=i+1;j<L.length&&j<i+5&&L[j].y-l.y<high*.16;j++){if(DATE.test(L[j].x)||L[j].go||!(j===i+1?/[a-z]{3}/i:/[a-z]{3}|^\W*\d{1,3}\W*$/).test(L[j].x))break;rest+=' '+L[j].x}
    const w=who(title,rest);if(w)hits.push({...w,i,y:l.y,count})}
  hits.forEach((h,n)=>{const next=hits[n+1],to=next?next.i:L.length;h.to=next?next.y:h.y+high*.3;h.st=h.count?'todo':'';
    for(let j=h.i+1;j<to&&L[j].y-h.y<=high*.32&&h.st!=='done'&&!h.count;j++){
      if(/[a-z]{3}.*\d\s?\/\s?[\d,]+\s*$/i.test(L[j].x)&&!DATE.test(L[j].x)){h.to=L[j].y;break} // the next achievement, with its counter
      if(DATE.test(L[j].x))h.st='done';else if(L[j].go)h.st='todo'}});
  return hits}
// second look, only at the right side, where the date or the button is
function again(hits,lines,scale){
  for(const l of lines){const y=l.bbox.y0/scale,h=hits.find(h=>!h.st&&y>h.y&&y<h.to);if(!h)continue;
    if(DATE.test(l.text))h.st='done';else if(button(l,90))h.st='todo'}}

// ---- the picture
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// dark, even text on white: takes away the game's gradients and faded edges
function clean(src,x,y,w,h,W,force=4.2){
  const H=Math.round(h*W/w),c=canvas(W,H),k=c.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';k.drawImage(src,x,y,w,h,0,0,W,H);
  const im=k.getImageData(0,0,W,H),d=im.data,g=new Float32Array(W*H);for(let i=0;i<g.length;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
  const S=new Float64Array((W+1)*(H+1));for(let j=0;j<H;j++){let r=0;for(let i=0;i<W;i++){r+=g[j*W+i];S[(j+1)*(W+1)+i+1]=S[j*(W+1)+i+1]+r}}
  const R=Math.round(W/45);
  for(let j=0;j<H;j++){const a=Math.max(0,j-R),b=Math.min(H,j+R+1);for(let i=0;i<W;i++){const l=Math.max(0,i-R),r=Math.min(W,i+R+1),m=(S[b*(W+1)+r]-S[a*(W+1)+r]-S[b*(W+1)+l]+S[a*(W+1)+l])/((b-a)*(r-l));
    const v=255-Math.max(0,Math.min(255,(m-g[j*W+i]-3)*force)),q=(j*W+i)*4;d[q]=d[q+1]=d[q+2]=v;d[q+3]=255}}
  k.putImageData(im,0,0);return c}
// how far the list moved between two moments, as a part of its height
const TW=64,TH=260;
function thumb(v,box){const c=canvas(TW,TH),k=c.getContext('2d',{willReadFrequently:true});k.drawImage(v,...box,0,0,TW,TH);const d=k.getImageData(0,0,TW,TH).data,o=new Float32Array(TW*TH);
  for(let j=1;j<TH;j++)for(let i=0;i<TW;i++){const p=(j*TW+i)*4,q=p-TW*4;o[j*TW+i]=d[p]+d[p+1]-d[q]-d[q+1]}return o}
function moved(a,b){let top=-1,at=0;const all=[];const M=Math.round(TH*.62);
  for(let s=-M;s<=M;s++){let x=0,y=0,z=0;for(let j=Math.max(1,-s);j<Math.min(TH,TH-s);j+=1){const p=(j+s)*TW,q=j*TW;for(let i=0;i<TW;i+=2){const m=a[p+i],n=b[q+i];x+=m*n;y+=m*m;z+=n*n}}
    const r=x/Math.sqrt(y*z+1);all.push([s,r]);if(r>top){top=r;at=s}}
  // a run of almost equal achievements fits in more than one place: then it is not to be trusted
  const twin=all.some(([s,r])=>Math.abs(s-at)>TH*.1&&r>top-.12);
  return {part:Math.abs(at)/TH,sure:top>.55&&!twin}}

const seek=(v,t)=>new Promise((ok,no)=>{const end=()=>{clearTimeout(k);v.removeEventListener('seeked',end);ok()},k=setTimeout(()=>{v.removeEventListener('seeked',end);no(Error('video'))},15000);v.addEventListener('seeked',end);v.currentTime=t});

// found: Map id -> 'done' | 'todo' | '' (seen, but its date could not be read)
window.readVideo=async(file,{progress=()=>{},signal}={})=>{
  const stop=()=>{if(signal?.aborted)throw new DOMException('stopped','AbortError')};
  const url=URL.createObjectURL(file),v=document.createElement('video'),crew=[],busy=new Set();let over=false;
  v.muted=true;v.playsInline=true;v.preload='auto';
  try{
    await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('video'));setTimeout(()=>no(Error('video')),30000);
      // iPhones only prepare the pictures once the video has started
      v.onloadedmetadata=()=>v.play().then(()=>v.pause()).catch(()=>{});v.src=url;v.load()});
    const long=v.duration,W=v.videoWidth,H=v.videoHeight;if(!isFinite(long)||!W)throw Error('video');
    progress({step:'load'});if(!window.Tesseract)await load(HERE+'tesseract.min.js').catch(()=>load(HERE+'tesseract.min.js'));stop();
    const phone=matchMedia('(pointer:coarse)').matches,n=Math.max(1,Math.min(phone?2:4,Math.floor((navigator.hardwareConcurrency||2)/2)));
    const hire=async()=>{const w=await Tesseract.createWorker('eng',1,{workerPath:HERE+'worker.min.js',corePath:HERE+'core.wasm.js',langPath:HERE.replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});if(over){w.terminate();throw Error('over')}crew.push(w);await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'0'});return w};
    const first=await hire().catch(hire).catch(()=>{throw Error('reader')});stop();
    const lines=async(w,c)=>{const r=await w.recognize(c,{},{blocks:true,text:false});return (r.data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines))};
    // where the list is: to the right of the tabs (All, Progress, Training...)
    progress({step:'find'});let box=null;await first.setParameters({tessedit_pageseg_mode:'11'});
    for(const p of [.03,.3,.6,.9]){await seek(v,long*p);stop();
      const c=clean(v,0,0,W,H,1100),K=W/1100,words=(await lines(first,c)).flatMap(l=>l.words).map(w=>({x:w.text.toLowerCase().replace(/[^a-z]/g,''),b:w.bbox}));
      const tabs=words.filter(w=>TABS.includes(w.x)&&w.b.x0*K<W*.4);
      if(new Set(tabs.map(t=>t.x)).size<3)continue;
      // the second word of "Kitty Cards" and "Spare Time" is the widest part of the column
      const edge=Math.max(...words.filter(w=>['cards','time','kitty','plushies','progress','training'].includes(w.x)&&tabs.some(t=>Math.abs(t.b.y0-w.b.y0)<30)&&w.b.x0*K<W*.45).map(w=>w.b.x1))*K;
      const points=words.find(w=>w.x==='objective'||w.x==='points'),y0=points&&points.b.y1*K<H*.5?points.b.y1*K+H*.03:H*.18;
      box=[edge+W*.012,y0,W*.985-edge-W*.012,H*.9-y0];break}
    if(!box)throw Error('screen');
    await first.setParameters({tessedit_pageseg_mode:'6'});
    const idle=[first],wait=[];for(let i=1;i<n;i++)hire().then(w=>{idle.push(w);wait.shift()?.()},()=>{});
    const seen=new Map();let trouble=null;
    const tell=({a,st})=>{const o=seen.get(a.id)||{done:0,todo:0,n:0};o.n++;if(st)o[st]++;seen.set(a.id,o)};
    const read=async raw=>{while(!idle.length){await new Promise(r=>wait.push(r));stop()}
      const w=idle.pop(),c=clean(raw,0,0,raw.width,raw.height,1050),job=lines(w,c).then(async l=>{const hits=understand(l,c.width*1.9,c.width);
        if(!over&&hits.some(h=>!h.st)){const x=raw.width*.52,W2=880,k=W2/(raw.width-x)/(1050/raw.width);again(hits,await lines(w,clean(raw,x,0,raw.width-x,raw.height,W2,9)),k)}
        hits.forEach(tell)}).catch(e=>{trouble=e}).finally(()=>{idle.push(w);busy.delete(job);wait.shift()?.()});busy.add(job)};
    let t=0,prev=0,dt=.5,last=null;
    while(t<long){await seek(v,Math.min(t,long-.05));stop();if(trouble&&!seen.size&&!busy.size)throw Error('reader');
      const now=thumb(v,box),m=last&&moved(last,now);
      if(m&&m.sure&&m.part<.22){prev=t;dt=Math.min(1,dt*1.3);t+=dt;continue}
      if(m&&(!m.sure||m.part>.42)&&t-prev>.13){dt=(t-prev)/2;t=prev+dt;continue}
      last=now;const raw=canvas(Math.round(box[2]),Math.round(box[3]));raw.getContext('2d').drawImage(v,...box,0,0,raw.width,raw.height);await read(raw);prev=t;t+=dt;
      progress({step:'read',part:Math.min(.99,t/long),found:[...seen.values()].filter(o=>o.done>o.todo).length})}
    await Promise.all(busy);stop();
    if(!seen.size)throw Error('screen');
    return new Map([...seen].map(([id,o])=>[id,o.done>o.todo*3?'done':o.todo&&!o.done?'todo':'']))
  }finally{over=true;
    // let each reader finish its piece: closing one halfway leaves an error behind
    Promise.allSettled([...busy]).then(()=>setTimeout(()=>crew.forEach(w=>w.terminate()),300));
    v.removeAttribute('src');v.load();URL.revokeObjectURL(url)}};
})();
