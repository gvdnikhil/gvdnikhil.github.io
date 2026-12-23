// React interface for the 3D island. No build step: `html` tagged templates are JSX that runs in the browser.
import {createWorld} from './world.js';
import {html,idx,VIEWS,Work,ThemeButton} from './views.js';
import {ME,STOPS,PROJECTS} from './content.js';
const {useState,useEffect,useRef}=React;
const clockText=h=>{const m=Math.round(h*2)*30,H=Math.floor(m/60)%24;return`${H%12||12}:${m%60?'30':'00'} ${H<12?'am':'pm'}`};
const themeHour=()=>document.documentElement.dataset.theme==='dark'?21:14.5;
const POVS={chase:'Behind the bus',first:'Driver’s seat',orbit:'Free view'};
const setHash=h=>history.replaceState(null,'',h?'#'+h:location.pathname+location.search);

function Stick({world}){const k=useRef(),r=useRef();
 const mv=e=>{if(!r.current)return;const b=e.currentTarget.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/40,y=(e.clientY-b.top-b.height/2)/40;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}k.current.style.transform=`translate(${x*36}px,${y*36}px)`;world.current.stick(x,y)};
 const up=()=>{r.current=false;k.current.style.transform='';world.current.stick(0,0)};
 return html`<div class="stick" aria-hidden="true" style=${{bottom:150}} onPointerDown=${e=>{r.current=true;e.currentTarget.setPointerCapture(e.pointerId);mv(e)}} onPointerMove=${mv} onPointerUp=${up} onPointerCancel=${up}><i ref=${k}/></div>`}

function App({ready,low}){
 const cv=useRef(),sg=useRef(),w=useRef(),box=useRef(),keep=useRef(false);
 const[open,setOpen]=useState(null),[work,setWork]=useState(null),[say,setSay]=useState('Where to? Pick a sign, or drive the bus yourself.'),[hour,setHour]=useState(themeHour),[near,setNear]=useState(null),[shut,setShut]=useState(false),[slow,setSlow]=useState(false),[pov,setPov]=useState('chase'),[sound,setSound]=useState(true);
 const showWork=(id='')=>{setOpen(null);setWork({id});setHash(id?'p-'+id:'work')},close=()=>{setOpen(null);setWork(null);setHash('')};
 // From a menu: show the content at once, and let the bus catch up behind it.
 const jump=id=>{if(id==='work')return showWork();setWork(null);keep.current=true;setOpen(id);setHash(id);w.current.drive(idx(id))};
 useEffect(()=>{
  try{w.current=createWorld(cv.current,sg.current,{ready,
   depart:(i,via)=>{if(!keep.current)setOpen(null);setNear(null);setSay(`Driving to ${STOPS[i].n}${via.length?` by way of ${via.map(v=>STOPS[v].n).join(', ')}`:''}`)},
   arrive:i=>{const id=STOPS[i].id;setSay(i?`You’re at ${STOPS[i].n}.`:'Back at the start.');setNear(null);if(keep.current){keep.current=false;return}if(VIEWS[id]){setOpen(id);setHash(id)}else setOpen(null)},
   blocked:i=>{keep.current=false;setSay(`Every road to ${STOPS[i].n} is closed. Reopen one, or drive there yourself.`)},
   road:(a,b,c)=>{setShut(!w.current.isOpen());setSay(`${a} to ${b} is ${c?'closed. The bus will find another way.':'open again.'}`)},
   free:()=>{keep.current=false;setOpen(null);setSay('You’re driving. Mind the big letters.')},
   sound:setSound,pov:p=>{setPov(p);setSay(`View: ${POVS[p].toLowerCase()}.`)},
   near:i=>{setNear(i>0?i:null);if(i>0)setSay(`You’ve reached ${STOPS[i].n}.`)},
   splash:()=>setSay('Splash! The bus is back on dry land.'),slow:()=>{setSlow(true);setSay('Running slowly? The Lite version has the same content.')}},{low})}
  catch(e){console.error(e);window.site.lite('This device can’t show the 3D island, so here is the Lite version.');return}
  w.current.setTime(hour);setSound(w.current.soundOn());window.island=w.current;
  const go=()=>{const h=location.hash.slice(1);if(h.startsWith('p-')&&PROJECTS.some(p=>'p-'+p.id===h))showWork(h.slice(2));else if(h==='work'||idx(h)>0)jump(h)};go();
  const th=()=>{const h=themeHour();setHour(h);w.current.setTime(h)};addEventListener('hashchange',go);addEventListener('themechange',th);
  return()=>{removeEventListener('hashchange',go);removeEventListener('themechange',th);w.current.destroy();delete window.island}},[]);
 useEffect(()=>{w.current?.panel(!!open);w.current?.hold(!!work);if(open||work)box.current?.focus({preventScroll:true});if(work?.id)document.getElementById('p-'+work.id)?.scrollIntoView()},[open,work]);
 useEffect(()=>{const k=e=>e.key==='Escape'&&close();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 const go=i=>{keep.current=false;setWork(null);w.current.drive(i)},V=open&&VIEWS[open];
 return html`<main class="stage"><canvas ref=${cv} aria-label="A 3D island with a red bus. Use the signs and buttons to travel."/><div class="signs" ref=${sg}/>
  <header class="top"><div class="who"><h1>${ME.name}</h1><p>${ME.role}</p><button class="btn" onClick=${()=>showWork()}>See my work</button></div><nav aria-label="Sections">${['work','about','resume','contact'].map(k=>html`<button key=${k} aria-pressed=${open===k} onClick=${()=>jump(k)}>${STOPS[idx(k)].n}</button>`)}<button class="icon" aria-pressed=${sound?'false':'true'} aria-label=${sound?'Mute sounds':'Turn sounds on'} title="Sound (M)" onClick=${()=>setSound(w.current.sound())}><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path fill="none" d=${sound?'M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11':'M16 9.500l5 5M21 9.500l-5 5'}/></svg></button><${ThemeButton}/></nav></header>
  ${!open&&!work&&html`<${Stick} world=${w}/>`}
  <div class="dash"><div><div><output aria-live="polite">${say}</output><small>Arrow keys or WASD to drive, Shift to speed up, V to change view, H to honk, M to mute. Drag to look around.</small></div></div>
   <label class="time" htmlFor="hour">${clockText(hour)}<input id="hour" type="range" min="0" max="24" step="0.25" value=${hour} aria-label="Time of day" aria-valuetext=${clockText(hour)} onInput=${e=>{setHour(+e.target.value);w.current.setTime(+e.target.value)}}/></label>
   <div class="tools">${near?html`<button aria-pressed="true" onClick=${()=>go(near)}>Open ${STOPS[near].n}</button>`:html`<button onClick=${()=>w.current.honk()}>Honk</button>`}<button onClick=${()=>w.current.pov()} title="Change the driving view (V)">View: ${{chase:'behind',first:'driver',orbit:'free'}[pov]}</button><button onClick=${()=>{w.current.rebuild();if(shut)w.current.open()}}>Reset</button><button onClick=${()=>{close();w.current.overview()}}>Whole island</button><button aria-pressed=${slow} data-act="lite">Lite version</button></div></div>
  ${V&&html`<section key=${open} class="panel" ref=${box} tabIndex="-1" aria-label=${STOPS[idx(open)].n}><button class="shut" onClick=${close}>Close</button>${V({go,work:showWork})}</section>`}
  ${work&&html`<section class="sheet" ref=${box} tabIndex="-1" aria-label="Work"><div class="bar"><strong>${ME.name}</strong><div class="row"><button onClick=${()=>jump('contact')}>Contact</button><${ThemeButton}/><button onClick=${close}>Back to the island</button></div></div><${Work} live=${true}/></section>`}
 </main>`}
let root;
export const mount=(ready,low)=>{root=ReactDOM.createRoot(document.getElementById('root'));root.render(html`<${App} ready=${ready} low=${low}/>`)};
export const unmount=()=>{root?.unmount();root=null};
