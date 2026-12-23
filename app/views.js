// Everything the visitor reads. Used twice: by main.js in the browser, and by tests/build.mjs to write the Lite page.
import htm from 'htm';
import {ME,JOBS,SCHOOL,SKILLS,AWARD,CERTS,PAPER,RESUME,LINKS,STOPS,PROJECTS,TAGS,BUILT} from './content.js';
const {createElement,useState,useEffect,useRef,Fragment}=globalThis.React;
export const html=htm.bind(createElement),idx=id=>STOPS.findIndex(s=>s.id===id);
const P=id=>PROJECTS.find(p=>p.id===id);

/* ---------- shared drawings ---------- */
export const Bus=()=>html`<svg viewBox="0 0 130 74" aria-hidden="true"><rect x="3" y="4" width="122" height="56" rx="9" fill="#e03a28"/><path d="M12 13h20v18H12zM37 13h20v18H37zM62 13h20v18H62zM88 13h29v24H88z" fill="#fff"/><path d="M3 43h122" stroke="#fff" stroke-width="4"/><circle cx="31" cy="60" r="12" fill="#191d4a"/><circle cx="31" cy="60" r="5" fill="#fff"/><circle cx="98" cy="60" r="12" fill="#191d4a"/><circle cx="98" cy="60" r="5" fill="#fff"/></svg>`;
export const ThemeButton=()=>html`<button class="icon" type="button" data-act="theme" aria-label="Switch between light and dark mode" title="Light or dark"><svg class="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.200" fill="currentColor"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M5 19l1.700-1.700M17.300 6.700L19 5"/></svg></button>`;

/* ---------- demos for the personal projects ---------- */
// Sentences from the sample knowledge base in the rag-observability-agent repository.
const DOCS=[['deployment.md','Nimbus supports three deployment modes: Managed Cloud, Self-Hosted, and Hybrid.'],['deployment.md','Every deployment mode supports zero-downtime upgrades.'],['pricing.md','The Team tier costs $49 per month per environment.'],['pricing.md','The Free tier includes 1 environment, 5,000 requests per month, and 7 days of log retention.'],['security.md','Data at rest is encrypted with AES-256, using per-tenant encryption keys.'],['security.md','Nimbus enforces multi-factor authentication for all internal engineering access.']];
const ASK=['Which deployment modes does Nimbus support?','What does the Team tier cost per month?','How is data at rest encrypted?','Who won the football last night?'],STOPWORDS=new Set('the a an is are was of for to in and does do how what which who with per at on'.split(' '));
const stem=s=>(s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!STOPWORDS.has(w)).map(w=>w.replace(/(ed|s)$/,''));
const LIMIT=.3;
function Trace(){const[q,set]=useState(0),w=stem(ASK[q]),r=DOCS.map(([f,t])=>{const d=stem(t),n=w.filter(x=>d.includes(x)).length;return{f,t,s:n/Math.sqrt(w.length*Math.min(d.length,8))}}).sort((a,b)=>b.s-a.s).slice(0,3),ok=r[0].s>=LIMIT;
 return html`<div class="demo"><p><strong>Ask it something</strong></p><div class="row">${ASK.map((a,i)=>html`<button key=${a} aria-pressed=${i===q} onClick=${()=>set(i)}>${a}</button>`)}</div>
  <p><strong>What it retrieved</strong></p><div class="score">${r.map(x=>html`<div key=${x.t} style=${{'--w':Math.min(100,x.s*100)+'%'}}><span>${x.t}</span><b>${x.s.toFixed(2)}</b></div>`)}</div>
  <p class=${'verdict'+(ok?'':' no')} aria-live="polite">${ok?`Guardrail passed: the best match beats the ${LIMIT} limit, so it answers.`:`Guardrail blocked: nothing reaches the ${LIMIT} limit, so it refuses to guess.`}</p>
  <p class="fine">A simplified browser version that matches words. The real project uses LangGraph, FAISS and embeddings.</p></div>`}
const PEOPLE=[['Candidate A',.92,.42,.6,1,1],['Candidate B',.7,.88,.85,1,.9],['Candidate C',.78,.75,.9,1,.55],['Candidate D',.97,.95,1,1,1,.1]];
function Rank(){const[w,set]=useState([35,30,25]),[check,setCheck]=useState(true),names=['Matches the role','Career quality','Must-have skills'];
 const r=PEOPLE.map(([n,a,b,c,l,av,pl=1])=>({n,fake:pl<1,s:(w[0]*a+w[1]*b+w[2]*c+10*l)/(w[0]+w[1]+w[2]+10)*av*(check?pl:1)})).sort((x,y)=>y.s-x.s);
 return html`<div class="demo"><p><strong>Change what matters</strong></p>${names.map((n,i)=>html`<label class="slide" key=${n}><span>${n}</span><input type="range" min="0" max="60" value=${w[i]} onInput=${e=>set(w.map((x,j)=>j===i?+e.target.value:x))}/><b>${w[i]}</b></label>`)}
  <div class="row"><button aria-pressed=${check} onClick=${()=>setCheck(!check)}>Consistency checks ${check?'on':'off'}</button></div>
  <div class="score" aria-live="polite">${r.map((x,i)=>html`<div key=${x.n} style=${{'--w':x.s*100+'%'}}><span>${i+1}. ${x.n}${x.fake?', whose dates don’t add up':''}</span><b>${x.s.toFixed(2)}</b></div>`)}</div>
  <p class="fine">Made-up candidates, scored with a simplified version of the project’s formula and its default weights.</p></div>`}
const More=({p,work})=>html`<ul>${p.points.map(x=>html`<li key=${x}>${x}</li>`)}</ul><p class="tech">${p.tech}</p><div class="go"><a class="btn" href=${p.url}>Code on GitHub</a>${work&&html`<button onClick=${()=>work()}>See all the work</button>`}</div>`;

/* ---------- small demos ---------- */
const FACTS=[...JOBS.flatMap(j=>[`${j.what}, ${j.where}, ${j.when}`,...j.points]),`${SCHOOL.what}, ${SCHOOL.where}, ${SCHOOL.when}, ${SCHOOL.note}`,...SKILLS.map(([a,b])=>`${a}: ${b}`),`${AWARD.n}, ${AWARD.by}`,...CERTS.map(([a,b])=>`${a}, ${b}`),...PROJECTS.filter(p=>p.group==='personal').map(p=>`${p.t}: ${p.d}`),'Gesture Communicator: real-time ASL fingerspelling to text with OpenCV and a CNN',`IEEE paper: ${PAPER.t}, ${PAPER.where}`];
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
 useEffect(()=>{const e=c.current,ink=getComputedStyle(e).color,x=e.getContext('2d'),w=e.width=1000,h=e.height=500;let r=11;const bad=new Set();while(bad.size<miss){r=(r*16807)%2147483647;bad.add(r%1000)}x.clearRect(0,0,w,h);for(let i=0;i<1000;i++){const m=bad.has(i);x.fillStyle=m?'#e8402e':ink;x.beginPath();x.arc(i%40*25+12,Math.floor(i/40)*20+10,m?9.5:4.5,0,7);x.fill()}},[after]);
 return html`<div class="demo"><p>Of every 1,000 held-out samples, <strong>${miss} are misread</strong>.</p><canvas ref=${c} class="dots" role="img" aria-label=${`${miss} of 1,000 dots marked as errors`}/>
  <div class="row"><button aria-pressed=${!after} onClick=${()=>set(false)}>Before, 95.8%</button><button aria-pressed=${after} onClick=${()=>set(true)}>After, 98.0%</button></div></div>`}

/* ---------- sections ---------- */
const List=({a})=>html`<ul>${a.map(x=>html`<li key=${x}>${x}</li>`)}</ul>`;
const Certs=()=>html`<ul class="certs">${CERTS.map(([a,b,u])=>html`<li key=${a}><strong>${a}</strong><br/>${b}${u&&html`, <a href=${u}>verify</a>`}</li>`)}</ul>`;
const Paper=()=>html`<div class="paper"><strong>${PAPER.t}</strong><p>${PAPER.by}</p><p>${PAPER.where}</p><div class="go"><a class="btn" href=${PAPER.url}>Read the paper</a></div></div>`;
export const VIEWS={
 about:({go,work})=>html`<h2>About</h2><p class="lead">${ME.full} builds GenAI products and the backend systems underneath them, at HashedIn by Deloitte in ${ME.place}.</p><img class="pic" src="app/media/portrait.jpg" alt="Nikhil in sunglasses and a patterned shirt by the sea"/>
  <p>He joined as a full-stack intern in June 2024 and moved into his current role that September. Since then he has worked on agent platforms, document pipelines, retrieval systems and code generation, taking features from estimate to delivery.</p><p>He also evaluates and mentors engineers moving into GenAI: 20 participants across three cohorts so far.</p>
  ${go&&html`<div class="go"><button onClick=${()=>work()}>See the work</button><button onClick=${()=>go(idx('contact'))}>Get in touch</button></div>`}`,
 resume:({go})=>html`<h2>Resume</h2><div class="go"><a class="btn" href=${RESUME}>Download PDF</a></div>${JOBS.map(j=>html`<${Fragment} key=${j.what}><h3>${j.what}</h3><p class="when">${j.where}, ${j.when}</p><${List} a=${j.points}/><//>`)}
  <h3>${SCHOOL.what}</h3><p class="when">${SCHOOL.where}, ${SCHOOL.when}</p><p>${SCHOOL.note}</p>
  <h3>Skills</h3><dl>${SKILLS.map(([a,b])=>html`<${Fragment} key=${a}><dt>${a}</dt><dd>${b}</dd><//>`)}</dl>${go&&html`<${Ask}/>`}`,
 work:({go,work})=>html`<h2>Work</h2><p class="lead">Two personal projects, six systems at HashedIn and an IEEE paper.</p><div class="go"><button onClick=${()=>work()}>See all the work</button></div>
  <h3>Or drive to one</h3><div class="go">${['rag','ranking','invoices','agents','gesture'].map(i=>html`<button key=${i} onClick=${()=>go(idx(i))}>${STOPS[idx(i)].n}</button>`)}</div>`,
 invoices:()=>html`<h2>Invoice pipeline</h2><strong class="big">35%</strong><p class="lead">lower document-parsing costs, approximately.</p><p>Nikhil replaced a pay-as-you-go cloud document service with open-source tools, kept a fallback path for complex invoices, and then owned the new parser’s rollout across the platform.</p>
  <p>PDF and email results arrive in unpredictable order. His asynchronous design uses shared trace IDs and a staging table to keep each pair matched.</p><${Queue}/>`,
 agents:()=>html`<h2>Agent workflows</h2><p class="lead">Conversational workflows, a memory agent, widget filtering and role-based access control for an enterprise AI platform.</p><p>Built with LangGraph, FastAPI and Redis channels, then adapted to Deep Agents. Nikhil coordinated frontend, backend, agent, QA and DevOps teams through deployment.</p><${Ask}/>`,
 gesture:()=>html`<h2>Gesture Communicator</h2><p class="lead">A webcam that turns American Sign Language fingerspelling into text, in real time.</p><p>Nikhil led a team of four. They built their own capture tool in OpenCV, gathered about 600 training and 150 test images per symbol, and trained a CNN. A second classification layer untangled signs that look alike.</p><${Dots}/>
  <p>The app confirms each letter over 60 frames and suggests spellings. Changing light and backgrounds remain its main limitation.</p><h3>Published by IEEE</h3><${Paper}/>`,
 awards:()=>html`<h2>Awards and certifications</h2><h3>${AWARD.n}</h3><p class="when">${AWARD.by}</p><p>${AWARD.why}</p><h3>Certifications</h3><${Certs}/>`,
 rag:({work})=>html`<h2>${P('rag').t}</h2><p class="lead">${P('rag').d}</p><${Trace}/><${More} p=${P('rag')} work=${work}/>`,
 ranking:({work})=>html`<h2>${P('ranking').t}</h2><p class="lead">${P('ranking').d}</p><${Rank}/><${More} p=${P('ranking')} work=${work}/>`,
 contact:()=>html`<h2>Contact</h2><p class="lead">Email is the quickest way to reach Nikhil.</p><div class="links">${LINKS.map(([a,b,u])=>html`<a key=${u} href=${u}><strong>${a}</strong><span>${b}</span></a>`)}</div><div class="go"><a class="btn" href=${RESUME}>Download resume</a></div>`};

/* ---------- the Work view ---------- */
const tagged=p=>({id:'p-'+p.id,'data-tags':p.tags.join('|')});
const Feature=({p,demo})=>html`<section class=${'feat'+(demo?'':' solo')} ...${tagged(p)}><div class="wide"><div><h3>${p.t}</h3><p class="when">${p.when}</p><p class="lead">${p.d}</p><ul>${p.points.map(x=>html`<li key=${x}>${x}</li>`)}</ul><p class="tech">${p.tech}</p><div class="go"><a class="btn" href=${p.url}>${p.urlText||'Code on GitHub'}</a></div></div>${demo}</div></section>`;
export function Work({live}){const of=g=>PROJECTS.filter(p=>p.group===g);
 return html`<div class="work"><div class="wide" style=${{paddingBottom:40}}><h2>Work</h2><p class="lead">AI agents, search and data pipelines: personal projects first, then what Nikhil has built at HashedIn by Deloitte.</p>
  <div class="filter" role="group" aria-label="Filter the work by type">${['All',...TAGS].map((t,i)=>html`<button key=${t} type="button" data-filter=${i?t:''} aria-pressed=${i===0}>${t}</button>`)}</div></div>
  ${of('personal').map(p=>html`<${Feature} key=${p.id} p=${p} demo=${live&&html`<${p.id==='rag'?Trace:Rank}/>`}/>`)}
  <div class="wide" data-group><h3>At HashedIn by Deloitte</h3><p>Client names stay private.</p><div class="jobs">${of('job').map(p=>html`<article key=${p.id} ...${tagged(p)}>${p.fig&&html`<span class="fig">${p.fig}</span><span class="cap">${p.cap}</span>`}<h4>${p.t}</h4><p>${p.d}</p><p class="tech">${p.tech}</p></article>`)}</div></div>
  ${of('research').map(p=>html`<${Feature} key=${p.id} p=${p} demo=${live&&html`<${Dots}/>`}/>`)}
  <div class="wide" data-group><h3>Earlier experiments</h3><div class="early">${of('early').map(p=>html`<a key=${p.id} href=${p.url} ...${tagged(p)}><strong>${p.t}</strong><span>${p.d}</span><span>${p.tech}</span></a>`)}</div></div>
  <div class="feat" id=${live?'built-3d':'built'}><div class="wide solo"><div><h3>How this site is built</h3><dl class="built">${BUILT.map(([a,b])=>html`<${Fragment} key=${a}><dt>${a}</dt><dd>${b}</dd><//>`)}</dl><div class="go"><a class="btn" href="https://github.com/gvdnikhil/gvdnikhil.github.io">Read the source</a></div></div></div></div></div>`}

/* ---------- the Lite page ---------- */
const GLYPH={N:['1001','1101','1101','1011','1001'],I:['1','1','1','1','1'],K:['1001','1010','1100','1010','1001'],H:['1001','1001','1111','1001','1001'],L:['1000','1000','1000','1000','1111']};
function Scene(){const out=[];let x=250;[...ME.first].forEach((c,n)=>{GLYPH[c].forEach((row,y)=>[...row].forEach((v,i)=>v==='1'&&out.push(html`<rect key=${n+'-'+y+'-'+i} x=${x+i*27} y=${52+y*27} width="25" height="25" fill=${n%2?'#e03a28':'#fff'}/>`)));x+=(GLYPH[c][0].length+1)*27});
 const palm=(x,s)=>html`<g key=${x} transform=${`translate(${x} 187) scale(${s})`} fill="none" stroke="#2b7f86" stroke-width="9" stroke-linecap="round"><path d="M0 0Q8-50 0-96" stroke="#8b5e52"/><path d="M0-96q-24-26-54-8M0-96q-36-4-44 28M0-96q24-28 54-8M0-96q36-4 44 28M0-96q-4-30-28-38M0-96q8-30 32-36"/></g>`;
 return html`<svg class="scene" viewBox="0 0 1240 250" aria-hidden="true">${palm(1050,1.05)}${palm(1150,.8)}${palm(205,.75)}${out}<path d="M-600 187h2440v63H-600z" fill="#191d4a"/><path d="M-600 219h2440" stroke="#fff" stroke-width="4" stroke-dasharray="30 26"/><svg x="36" y="128" width="130" height="74" viewBox="0 0 130 74"><${Bus}/></svg></svg>`}
export const Lite=()=>html`<${Fragment}><header class="litetop"><nav aria-label="Sections"><a href="#work">Work</a><a href="#resume">Resume</a><a href="#about">About</a><a href="#contact">Contact</a><span class="gap"></span><${ThemeButton}/><button type="button" data-act="full">3D site</button></nav></header>
 <main><section class="hello" id="home"><div class="wide"><h1>${ME.name}</h1><p class="lead">${ME.role}</p><div class="go"><a class="btn" href="#work">See my work</a><a class="btn" href=${RESUME}>Resume PDF</a></div><${Scene}/></div></section>
 <section id="work"><${Work}/></section>${['resume','awards','about','contact'].map(k=>html`<section key=${k} id=${k} class="plain"><div class="wide">${VIEWS[k]({})}</div></section>`)}</main><//>`;
