// End-to-end checks in a real browser. Run: npm test
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import assert from 'node:assert/strict';
import {STOPS,ROADS} from '../app/content.js';
const root=new URL('..',import.meta.url).pathname,types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf'};
const server=createServer(async(q,r)=>{try{const p=new URL(q.url,'http://x').pathname;const f=await readFile(join(root,p==='/'?'index.html':p));r.writeHead(200,{'content-type':types[extname(p==='/'?'.html':p)]||types[extname('x.html')]});r.end(f)}catch{r.writeHead(404);r.end()}}).listen(0);
const url=`http://localhost:${server.address().port}/`,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],exe={executablePath:process.env.CHROMIUM||undefined};
const browser=await chromium.launch({...exe,args});let n=0;const ok=m=>console.log(`ok ${++n} ${m}`);
async function open(opts={},hash=''){const c=await browser.newContext({viewport:{width:1280,height:800},...opts}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>r.status()>=400&&bad.push(`${r.status()} ${r.url()}`));p.on('requestfailed',r=>bad.push(r.url()));await p.goto(url+hash);await p.waitForFunction(()=>window.island);await p.waitForTimeout(400);await p.evaluate(()=>island.test.pause());return{c,p,bad}}
const step=(p,s)=>p.evaluate(s=>island.test.step(s),s);
const clashes=p=>p.evaluate(()=>{const s=[...document.querySelectorAll('.signs button:not([hidden])')],o=[...s,...document.querySelectorAll('.top>*,.dash,.stick,.panel')].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].width),out=[];for(const e of s){const a=e.getBoundingClientRect();for(const[f,b]of o)if(f!==e&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)out.push(e.textContent)}return out});
const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true};

for(const[name,o]of[['desktop',{}],['phone',phone],['small phone',{...phone,viewport:{width:360,height:640}}],['tablet',{viewport:{width:820,height:1180}}]]){
 const{c,p,bad}=await open(o);await step(p,3);assert.deepEqual(await clashes(p),[]);
 for(let i=1;i<STOPS.length;i++){await p.evaluate(i=>island.drive(i),i);await step(p,12);await p.waitForSelector('.panel h2');await p.waitForTimeout(60);await step(p,2);assert.equal(await p.evaluate(()=>location.hash),'#'+STOPS[i].id);assert.deepEqual(await clashes(p),[],STOPS[i].n);
  assert.ok(await p.evaluate(()=>{const e=document.querySelector('.panel');return e.scrollWidth<=e.clientWidth+1}),`${STOPS[i].n} panel is too wide`);
  if(STOPS[i].id==='gesture')assert.ok(await p.evaluate(()=>{const c=document.querySelector('.dots').getBoundingClientRect(),d=document.querySelector('.demo').getBoundingClientRect();return c.top>d.top&&c.bottom<d.bottom&&c.width<=d.width}),'accuracy chart must stay inside its box')}
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(bad,[]);await c.close();ok(`${name}: every stop opens, no overlaps, no errors`)}

{const{c,p}=await open();await p.evaluate(()=>{island.test.bus.p.set(-9,0,-6);island.test.bus.a=2.9});await p.keyboard.down('ArrowUp');await step(p,1.5);await p.keyboard.up('ArrowUp');assert.ok(await p.evaluate(()=>island.test.blocks.filter(b=>b.awake).length)>3);ok('keyboard driving knocks blocks over');
 await p.click('text=Reset');await step(p,2);assert.equal(await p.evaluate(()=>island.test.blocks.filter(b=>b.awake).length),0);ok('reset rebuilds the name');
 await p.evaluate(()=>{island.test.bus.p.set(-37,0,0);island.test.bus.a=-1.57});await p.keyboard.down('KeyW');await step(p,3);await p.keyboard.up('KeyW');await step(p,2);assert.equal(await p.evaluate(()=>island.test.bus.p.y),0);ok('driving into the sea returns the bus to land');
 const near=ROADS.map((r,i)=>r.includes(6)?i:-1).filter(i=>i>=0);await p.evaluate(a=>{island.drive(0);island.test.step(12);a.forEach(i=>island.test.toggle(i,true));island.drive(6)},near);await p.waitForFunction(()=>/closed/.test(document.querySelector('output').textContent));ok('closing every road to a stop is reported');
 for(const h of[0,6,12,19,24])await p.evaluate(h=>{island.setTime(h);island.test.step(.1)},h);ok('every time of day renders');await c.close()}

{const{c,p}=await open({...phone});const b=await p.locator('.stick').boundingBox(),before=await p.evaluate(()=>[island.test.bus.p.x,island.test.bus.p.z]);await p.mouse.move(b.x+58,b.y+58);await p.mouse.down();await p.mouse.move(b.x+100,b.y+58);await step(p,1);await p.mouse.up();const after=await p.evaluate(()=>[island.test.bus.p.x,island.test.bus.p.z]);assert.ok(Math.hypot(after[0]-before[0],after[1]-before[1])>2);await c.close();ok('phone joystick drives the bus')}

{const{c,p}=await open({},'#resume');await step(p,12);await p.waitForSelector('.panel h2');assert.equal(await p.innerText('.panel h2'),'Resume');await p.fill('#ask','retreival');assert.match(await p.innerText('.hits'),/retrieval/);await p.keyboard.press('Escape');await p.waitForSelector('.panel',{state:'detached'});ok('links to a section work, search tolerates typos, Escape closes')
 await p.click('text=Read as a page');assert.equal(await p.locator('.page section').count(),STOPS.length-1);for(const h of await p.$$eval('.page a',a=>a.map(x=>x.href)))assert.match(h,/^(https:\/\/|mailto:)/);await c.close();ok('page view shows every section with valid links')}

{const{c,p}=await open({reducedMotion:'reduce'});await p.evaluate(()=>island.drive(8));await p.waitForSelector('.panel h2');await c.close();ok('reduced motion skips the drive')}
await browser.close();
{const b=await chromium.launch({...exe,args:['--disable-gpu','--disable-3d-apis']}),p=await b.newPage();await p.goto(url);await p.waitForSelector('.page h1');assert.match(await p.innerText('.page'),/HashedIn/);await b.close();ok('without WebGL the page view appears')}
server.close();console.log('All checks passed');
