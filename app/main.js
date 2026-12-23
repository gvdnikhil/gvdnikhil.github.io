// React interface. No build step: `html` tagged templates are JSX that runs directly in the browser.
import htm from 'htm';
import {createWorld} from './world.js';
import {ME,JOBS,SCHOOL,SKILLS,AWARD,CERTS,PAPER,RESUME,LINKS,STOPS} from './content.js';
const {createElement,useState,useEffect,useRef,Fragment}=React,html=htm.bind(createElement);
const idx=id=>STOPS.findIndex(s=>s.id===id);

/* ---------- small demos ---------- */
const FACTS=[...JOBS.flatMap(j=>[`${j.what}, ${j.where}, ${j.when}`,...j.points]),`${SCHOOL.what}, ${SCHOOL.where}, ${SCHOOL.when}, ${SCHOOL.note}`,...SKILLS.map(([a,b])=>`${a}: ${b}`),`${AWARD.n}, ${AWARD.by}`,...CERTS.map(([a,b])=>`${a}, ${b}`),'Gesture Communicator: real-time ASL fingerspelling to text with OpenCV and a CNN',`IEEE paper: ${PAPER.t}, ${PAPER.where}`];
const words=s=>s.toLowerCase().match(/[a-z0-9.%]+/g)||[],grams=s=>{const o=new Set(),t=` ${words(s).join(' ')} `;for(let i=0;i<t.length-2;i++)o.add(t.slice(i,i+3));return o};
function search(q){const w=words(q).filter(x=>x.length>1),g=grams(q);if(!w.length)return[];
 return FACTS.map(f=>{const fw=words(f),fg=grams(f);let hit=0;g.forEach(x=>fg.has(x)&&hit++);return{f,s:w.filter(x=>fw.includes(x)).length/w.length+hit/Math.sqrt(g.size*fg.size)}}).filter(r=>r.s>.16).sort((a,b)=>b.s-a.s).slice(0,3)}
function Ask(){const[q,set]=useState('invoce costs'),r=search(q);
 return html`<div class="demo"><label for="ask">Search the resume</label><input id="ask" type="text" value=${q} onInput=${e=>set(e.target.value)} autoComplete="off"/>
  <div class="hits" aria-live="polite">${r.length?r.map(x=>html`<div key=${x.f}>${x.f}</div>`):html`<div>Nothing close. Try “award”, “retrieval” or “university”.</div>`}</div>
  <p class="fine">A tiny hybrid search running in your browser. It blends exact words with letter patterns, so typos still work.</p></div>`}
function Queue(){const[s,set]=useState({wait:4,busy:0,done:0});const add=()=>set(x=>({...x,wait:Math.min(18,x.wait+3)}));
 useEffect(()=>{const t=setInterval(()=>set(x=>{const done=Math.min(x.busy,2),wait=x.wait,take=Math.min(wait,3-(x.busy-done));if(!done&&!take)return x;return{wait:wait-take,busy:x.busy-done+take,done:(x.done+done)%25}}),900);return()=>clearInterval(t)},[]);
 const n=k=>Array.from({length:k},(_,i)=>html`<b key=${i}/>`);
 return html`<div class="demo"><p>Drop invoices in and keep dropping. The queue takes them at once, and the workers catch up in their own time.</p>
  <div class="lane"><span>Waiting</span><div>${n(s.wait)}</div><span>Parsing</span><div>${n(s.busy)}</div><span>Done</span><div class="ok">${n(s.done)}</div></div>
  <div class="row"><button onClick=${add}>Add 3 invoices</button></div><p class="fine">An illustration of asynchronous ingestion, not the production system.</p></div>`}
function Dots(){const[after,set]=useState(false),c=useRef();const miss=after?20:42;
 useEffect(()=>{const e=c.current,x=e.getContext('2d'),w=e.width=1000,h=e.height=500;let r=11;const bad=new Set();while(bad.size<miss){r=(r*16807)%2147483647;bad.add(r%1000)}x.clearRect(0,0,w,h);for(let i=0;i<1000;i++){const m=bad.has(i);x.fillStyle=m?'#d93222':'#191d4a';x.beginPath();x.arc(i%40*25+12,Math.floor(i/40)*20+10,m?9.5:4.5,0,7);x.fill()}},[after]);
 return html`<div class="demo"><p>Of every 1,000 held-out samples, <strong>${miss} are misread</strong>.</p><canvas ref=${c} class="dots" role="img" aria-label=${`${miss} of 1,000 dots marked as errors`}/>
  <div class="row"><button aria-pressed=${!after} onClick=${()=>set(false)}>Before, 95.8%</button><button aria-pressed=${after} onClick=${()=>set(true)}>After, 98.0%</button></div></div>`}

/* ---------- sections ---------- */
const List=({a})=>html`<ul>${a.map(x=>html`<li key=${x}>${x}</li>`)}</ul>`;
const Certs=()=>html`<ul class="certs">${CERTS.map(([a,b,u])=>html`<li key=${a}><strong>${a}</strong><br/>${b}${u&&html`, <a href=${u}>verify</a>`}</li>`)}</ul>`;
const Paper=()=>html`<div class="paper"><strong>${PAPER.t}</strong><p>${PAPER.by}</p><p>${PAPER.where}</p><div class="go"><a class="btn" href=${PAPER.url}>Read the paper</a></div></div>`;
const Case=({t,children})=>html`<details><summary>${t}</summary>${children}</details>`;
const VIEWS={
 about:({go})=>html`<h2>About</h2><p class="lead">${ME.full} builds GenAI products and the backend systems underneath them, at HashedIn by Deloitte in ${ME.place}.</p><img class="pic" src="app/media/portrait.jpg" alt="Nikhil in sunglasses and a patterned shirt by the sea"/>
  <p>He joined as a full-stack intern in June 2024 and moved into his current role that September. Since then he has worked on agent platforms, document pipelines, retrieval systems and code generation, taking features from estimate to delivery.</p><p>He also evaluates and mentors engineers moving into GenAI: 20 participants across three cohorts so far.</p>
  ${go&&html`<div class="go"><button onClick=${()=>go(idx('work'))}>See the work</button><button onClick=${()=>go(idx('contact'))}>Get in touch</button></div>`}`,
 resume:()=>html`<h2>Resume</h2><div class="go"><a class="btn" href=${RESUME}>Download PDF</a></div>${JOBS.map(j=>html`<${Fragment} key=${j.what}><h3>${j.what}</h3><p class="when">${j.where}, ${j.when}</p><${List} a=${j.points}/><//>`)}
  <h3>${SCHOOL.what}</h3><p class="when">${SCHOOL.where}, ${SCHOOL.when}</p><p>${SCHOOL.note}</p>
  <h3>Skills</h3><dl>${SKILLS.map(([a,b])=>html`<${Fragment} key=${a}><dt>${a}</dt><dd>${b}</dd><//>`)}</dl><${Ask}/>`,
 work:({go})=>html`<h2>Work</h2><p class="lead">Selected systems from HashedIn by Deloitte. Client names stay private.</p>
  ${go&&html`<div class="go">${['invoices','agents','gesture'].map(i=>html`<button key=${i} onClick=${()=>go(idx(i))}>${STOPS[idx(i)].n}</button>`)}</div>`}
  <${Case} t="Form framework, delivered in 10 days"><p>A proof of concept for a configurable, workflow-based form framework for a global data-storage client. The estimate was four sprints. Nikhil learned a new YAML-based build approach in two to three days, proved the design with a user-delegation feature, trained two teammates and presented it to leadership.</p><//>
  <${Case} t="Clinical study reports"><p>A Kedro pipeline covering front-loading, ingestion and authoring for a global biopharma client. It has repeatable Weave evaluations and a chat assistant for editing afterwards.</p><//>
  <${Case} t="Financial assistant retrieval"><p>Hybrid vector and SQL retrieval with Milvus, MySQL and NVIDIA reranking behind FastAPI. Redis session memory keeps multi-turn conversations on track.</p><//>
  <${Case} t="Infrastructure code generation"><p>FastAPI services combining RAG on PGVector, GPT-4/4o and LangChain to write Terraform and pipeline code. DevOps teams cut manual Terraform coding by at least 50%.</p><//>`,
 invoices:()=>html`<h2>Invoice pipeline</h2><strong class="big">35%</strong><p class="lead">lower document-parsing costs, approximately.</p><p>Nikhil replaced a pay-as-you-go cloud document service with open-source tools, kept a fallback path for complex invoices, and then owned the new parser’s rollout across the platform.</p>
  <p>PDF and email results arrive in unpredictable order. His asynchronous design uses shared trace IDs and a staging table to keep each pair matched.</p><${Queue}/>`,
 agents:()=>html`<h2>Agent workflows</h2><p class="lead">Conversational workflows, a memory agent, widget filtering and role-based access control for an enterprise AI platform.</p><p>Built with LangGraph, FastAPI and Redis channels, then adapted to Deep Agents. Nikhil coordinated frontend, backend, agent, QA and DevOps teams through deployment.</p><${Ask}/>`,
 gesture:()=>html`<h2>Gesture Communicator</h2><p class="lead">A webcam that turns American Sign Language fingerspelling into text, in real time.</p><p>Nikhil led a team of four. They built their own capture tool in OpenCV, gathered about 600 training and 150 test images per symbol, and trained a CNN. A second classification layer untangled signs that look alike.</p><${Dots}/>
  <p>The app confirms each letter over 60 frames and suggests spellings. Changing light and backgrounds remain its main limitation.</p><h3>Published by IEEE</h3><${Paper}/>`,
 awards:()=>html`<h2>Awards and certifications</h2><h3>${AWARD.n}</h3><p class="when">${AWARD.by}</p><p>${AWARD.why}</p><h3>Certifications</h3><${Certs}/>`,
 contact:()=>html`<h2>Contact</h2><p class="lead">Email is the quickest way to reach Nikhil.</p><div class="links">${LINKS.map(([a,b,u])=>html`<a key=${u} href=${u}><strong>${a}</strong><span>${b}</span></a>`)}</div><div class="go"><a class="btn" href=${RESUME}>Download resume</a></div>`};
const clockText=h=>{const m=Math.round(h*2)*30,H=Math.floor(m/60)%24;return`${H%12||12}:${m%60?'30':'00'} ${H<12?'am':'pm'}`};

function Page({back}){return html`<div class="page"><button class="back" hidden=${!back} onClick=${back}>Back to the island</button><div class="in"><h1>${ME.name}</h1><p class="lead">${ME.role}</p><div style=${{height:60}}/>
 ${['about','resume','work','invoices','agents','gesture','awards','contact'].map(k=>html`<section key=${k} class="panel" id=${'p-'+k}>${VIEWS[k]({})}</section>`)}</div></div>`}

function Stick({world}){const k=useRef(),r=useRef();
 const mv=e=>{if(!r.current)return;const b=e.currentTarget.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/40,y=(e.clientY-b.top-b.height/2)/40;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}k.current.style.transform=`translate(${x*36}px,${y*36}px)`;world.current.stick(x,y)};
 const up=()=>{r.current=false;k.current.style.transform='';world.current.stick(0,0)};
 return html`<div class="stick" aria-hidden="true" style=${{bottom:150}} onPointerDown=${e=>{r.current=true;e.currentTarget.setPointerCapture(e.pointerId);mv(e)}} onPointerMove=${mv} onPointerUp=${up} onPointerCancel=${up}><i ref=${k}/></div>`}

function App(){
 const cv=useRef(),sg=useRef(),w=useRef(),box=useRef();
 const[open,setOpen]=useState(null),[say,setSay]=useState('Where to? Pick a sign, or drive the bus yourself.'),[hour,setHour]=useState(14.5),[plain,setPlain]=useState(false),[fail,setFail]=useState(false),[near,setNear]=useState(null),[shut,setShut]=useState(false),touch=matchMedia('(pointer:coarse)').matches;
 useEffect(()=>{if(plain||fail)return;const show=i=>{const id=STOPS[i].id;setNear(null);if(VIEWS[id]){setOpen(id);history.replaceState(null,'','#'+id)}else setOpen(null)};
  try{w.current=createWorld(cv.current,sg.current,{
   depart:(i,via)=>{setOpen(null);setNear(null);setSay(`Driving to ${STOPS[i].n}${via.length?` by way of ${via.map(v=>STOPS[v].n).join(', ')}`:''}`)},
   arrive:i=>{setSay(i?`You’re at ${STOPS[i].n}.`:'Back at the start.');show(i)},
   blocked:i=>setSay(`Every road to ${STOPS[i].n} is closed. Reopen one, or drive there yourself.`),
   road:(a,b,c)=>{setShut(!w.current.isOpen());setSay(`${a} to ${b} is ${c?'closed. The bus will find another way.':'open again.'}`)},
   free:()=>{setOpen(null);setSay('You’re driving. Mind the big letters.')},
   near:i=>{setNear(i>0?i:null);if(i>0)setSay(`You’ve reached ${STOPS[i].n}.`)},
   splash:()=>setSay('Splash! The bus is back on dry land.')});
   w.current.setTime(hour);window.island=w.current;
   const go=()=>{const i=idx(location.hash.slice(1));if(i>0)w.current.drive(i)};go();addEventListener('hashchange',go);return()=>{removeEventListener('hashchange',go);w.current.destroy()}}
  catch(e){console.error(e);setFail(true)}},[plain,fail]);
 useEffect(()=>{w.current?.panel(!!open);if(open)box.current?.focus({preventScroll:true})},[open]);
 useEffect(()=>{const k=e=>e.key==='Escape'&&close();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 const close=()=>{setOpen(null);history.replaceState(null,'',location.pathname+location.search)};
 if(plain||fail)return html`<${Page} back=${fail?null:()=>setPlain(false)}/>`;
 const go=i=>w.current.drive(i),V=open&&VIEWS[open];
 return html`<main class="stage"><canvas ref=${cv} aria-label="A 3D island with a red bus. Use the signs and buttons to travel."/><div class="signs" ref=${sg}/>
  <header class="top"><div class="who"><h1>${ME.name}</h1><p>${ME.role}</p></div><nav aria-label="Sections">${['about','resume','work','contact'].map(k=>html`<button key=${k} aria-pressed=${open===k} onClick=${()=>go(idx(k))}>${STOPS[idx(k)].n}</button>`)}</nav></header>
  ${!open&&html`<${Stick} world=${w}/>`}
  <div class="dash"><div><div><output aria-live="polite">${say}</output><small>Arrow keys or WASD to drive, H to honk. Drag to look around. Click a road to close it.</small></div></div>
   <label class="time" htmlFor="hour">${clockText(hour)}<input id="hour" type="range" min="0" max="24" step="0.25" value=${hour} aria-label="Time of day" aria-valuetext=${clockText(hour)} onInput=${e=>{setHour(+e.target.value);w.current.setTime(+e.target.value)}}/></label>
   <div class="tools">${near?html`<button aria-pressed="true" onClick=${()=>go(near)}>Open ${STOPS[near].n}</button>`:html`<button onClick=${()=>w.current.honk()}>Honk</button>`}<button onClick=${()=>{w.current.rebuild();if(shut)w.current.open()}}>Reset</button><button onClick=${()=>{close();w.current.overview()}}>Whole island</button><button onClick=${()=>setPlain(true)}>Read as a page</button></div></div>
  ${V&&html`<section key=${open} class="panel" ref=${box} tabIndex="-1" aria-label=${STOPS[idx(open)].n}><button class="shut" onClick=${close}>Close</button>${V({go})}</section>`}
 </main>`}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
