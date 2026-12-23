// Runs first and stays small. index.html already holds the whole Lite page as plain HTML and has picked a mode;
// this file loads the 3D version on top of it, and handles theme, mode and filter buttons for both.
{
const doc=document.documentElement,$=i=>document.getElementById(i),save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const page=$('static'),saved=[...page.childNodes],files=JSON.parse($('files').textContent),load=$('load');
let stop,app,run=0;

function progress(p,text){load.style.setProperty('--p',p);load.querySelector('progress').value=p;$('pct').textContent=`${text}, ${Math.round(p*100)}%`}
// Downloads with real byte counts. The browser then takes the same files from its cache.
async function download(signal){const total=files.reduce((a,f)=>a+f[1],0);let got=0;
 await Promise.all(files.map(async([url,size])=>{const r=await fetch(url,{signal});if(!r.ok)throw Error(`${r.status} ${url}`);const rd=r.body.getReader();let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;got+=value.length;progress(Math.min(.9,got/total*.9),'Loading the island')}got+=Math.max(0,size-n)}))}
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error(src));document.head.append(s)});
const painted=()=>new Promise(r=>{const t=setTimeout(r,120);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(t);r()}))});

async function full(){const me=++run;stop=new AbortController();doc.classList.replace('lite','full');load.classList.remove('gone');page.replaceChildren();progress(0,'Loading the island');
 const nudge=setTimeout(()=>$('hint').hidden=false,6000);
 try{await download(stop.signal);if(!window.React){await script('app/vendor/react.production.min.js');await script('app/vendor/react-dom.production.min.js')}
  app??=await import('./main.js');if(me!==run)return;progress(.96,'Building the island');await painted();if(me!==run)return;
  const n=navigator,low=n.deviceMemory<=4||n.hardwareConcurrency<=4;
  app.mount(()=>{if(me!==run)return;progress(1,'Ready');setTimeout(()=>me===run&&load.classList.add('gone'),180)},low)}
 catch(e){if(me!==run)return;console.error(e);lite('The 3D island didn’t load, so here is the Lite version.')}
 finally{clearTimeout(nudge);$('hint').hidden=true}}
function lite(note){run++;stop?.abort();doc.classList.replace('full','lite');page.replaceChildren(...saved);$('note').textContent=note||'';$('note').hidden=!note;setTimeout(()=>app?.unmount());fonts();const t=location.hash&&$(location.hash.slice(1));t?t.scrollIntoView():scrollTo(0,0)}
// Lite starts in the device's own font, and swaps only when that costs the visitor nothing they need.
function fonts(){if(!navigator.connection?.saveData)(window.requestIdleCallback||setTimeout)(()=>doc.classList.add('fonts'))}
function theme(t){doc.dataset.theme=t;save('theme',t);document.querySelector('meta[name=theme-color]').content=t==='dark'?'#0c0e2c':'#191d4a';dispatchEvent(new Event('themechange'))}
window.site={lite,full,theme};

addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-filter]');if(!b)return;const a=b.dataset.act;
 if(a==='theme')theme(doc.dataset.theme==='dark'?'light':'dark');
 else if(a==='lite'){save('mode','lite');lite()}
 else if(a==='full'){save('mode','full');full()}
 else if('filter'in b.dataset){const w=b.closest('.work'),t=b.dataset.filter;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  w.querySelectorAll('[data-tags]').forEach(p=>p.hidden=!!t&&!p.dataset.tags.split('|').includes(t));w.querySelectorAll('[data-group]').forEach(g=>g.hidden=!g.querySelector('[data-tags]:not([hidden])'))}});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',e=>{let own;try{own=localStorage.getItem('theme')}catch{}if(!own){doc.dataset.theme=e.matches?'dark':'light';dispatchEvent(new Event('themechange'))}});
doc.classList.contains('full')?full():fonts();
}
