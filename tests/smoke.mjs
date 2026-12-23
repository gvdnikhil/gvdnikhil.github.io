// End-to-end checks in a real browser. Run: npm test
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import assert from 'node:assert/strict';
import {STOPS,ROADS,PROJECTS} from '../app/content.js';
const root=new URL('..',import.meta.url).pathname,types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf'};
const server=createServer(async(q,r)=>{try{const p=new URL(q.url,'http://x').pathname;const f=await readFile(join(root,p==='/'?'index.html':p));r.writeHead(200,{'content-type':types[extname(p==='/'?'.html':p)]||types[extname('x.html')]});r.end(f)}catch{r.writeHead(404);r.end()}}).listen(0);
const url=`http://localhost:${server.address().port}/`,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],exe={executablePath:process.env.CHROMIUM||undefined};
const browser=await chromium.launch({...exe,args});let n=0;const ok=m=>console.log(`ok ${++n} ${m}`);
async function open(opts={},hash=''){const c=await browser.newContext({viewport:{width:1280,height:800},...opts}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('response',r=>r.status()>=400&&bad.push(`${r.status()} ${r.url()}`));p.on('requestfailed',r=>bad.push(r.url()));await p.goto(url+'?full'+hash);await p.waitForFunction(()=>window.island&&document.querySelector('#load.gone'));await p.waitForTimeout(400);await p.evaluate(()=>island.test.pause());return{c,p,bad}}
const step=(p,s)=>p.evaluate(s=>island.test.step(s),s);
const clashes=p=>p.evaluate(()=>{const s=[...document.querySelectorAll('.signs button:not([hidden])')],o=[...s,...document.querySelectorAll('.top>*,.dash,.stick,.panel')].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].width),out=[];for(const e of s){const a=e.getBoundingClientRect();for(const[f,b]of o)if(f!==e&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)out.push(e.textContent)}return out});
const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true};

for(const[name,o]of[['desktop',{}],['phone',phone],['small phone',{...phone,viewport:{width:360,height:640}}],['tablet',{viewport:{width:820,height:1180}}]]){
 const{c,p,bad}=await open(o);await step(p,3);assert.deepEqual(await clashes(p),[]);
 for(let i=1;i<STOPS.length;i++){await p.evaluate(i=>island.drive(i),i);await step(p,18);await p.waitForSelector('.panel h2');await p.waitForTimeout(520);await step(p,2);assert.equal(await p.evaluate(()=>location.hash),'#'+STOPS[i].id);assert.deepEqual(await clashes(p),[],STOPS[i].n);
  assert.ok(await p.evaluate(()=>{const e=document.querySelector('.panel');return e.scrollWidth<=e.clientWidth+1}),`${STOPS[i].n} panel is too wide`);
  if(STOPS[i].id==='gesture')assert.ok(await p.evaluate(()=>{const c=document.querySelector('.dots').getBoundingClientRect(),d=document.querySelector('.demo').getBoundingClientRect();return c.top>d.top&&c.bottom<d.bottom&&c.width<=d.width}),'accuracy chart must stay inside its box')}
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(bad,[]);await c.close();ok(`${name}: every stop opens, no overlaps, no errors`)}

{const{c,p}=await open();await p.evaluate(()=>{island.test.bus.p.set(-9,0,-6);island.test.bus.a=2.9});await p.keyboard.down('ArrowUp');await step(p,2.4);await p.keyboard.up('ArrowUp');assert.ok(await p.evaluate(()=>island.test.blocks.filter(b=>b.awake).length)>3);ok('keyboard driving knocks blocks over');
 await p.click('text=Reset');await step(p,2);assert.equal(await p.evaluate(()=>island.test.blocks.filter(b=>b.awake).length),0);ok('reset rebuilds the name');
 await p.evaluate(()=>{island.test.bus.p.set(-37,0,0);island.test.bus.a=-1.57});await p.keyboard.down('KeyW');await step(p,4);await p.keyboard.up('KeyW');await step(p,2);assert.equal(await p.evaluate(()=>island.test.bus.p.y),0);ok('driving into the sea returns the bus to land');
 const near=ROADS.map((r,i)=>r.includes(6)?i:-1).filter(i=>i>=0);await p.evaluate(a=>{island.drive(0);island.test.step(18);a.forEach(i=>island.test.toggle(i,true));island.drive(6)},near);await p.waitForFunction(()=>/closed/.test(document.querySelector('output').textContent));ok('closing every road to a stop is reported');
 for(const h of[0,6,12,19,24])await p.evaluate(h=>{island.setTime(h);island.test.step(.1)},h);ok('every time of day renders');await c.close()}

{const{c,p}=await open({...phone});const b=await p.locator('.stick').boundingBox(),before=await p.evaluate(()=>[island.test.bus.p.x,island.test.bus.p.z]);await p.mouse.move(b.x+58,b.y+58);await p.mouse.down();await p.mouse.move(b.x+58,b.y+12);await step(p,2);await p.mouse.up();const after=await p.evaluate(()=>[island.test.bus.p.x,island.test.bus.p.z]);assert.ok(Math.hypot(after[0]-before[0],after[1]-before[1])>2);await c.close();ok('phone joystick drives the bus')}

{const{c,p}=await open();await p.keyboard.press('ArrowUp');const seen=[];for(let i=0;i<3;i++){await step(p,2);seen.push(await p.evaluate(()=>{const c=island.test.cam.position,b=island.test.bus;return[island.test.pov(),Math.hypot(c.x-b.p.x,c.z-b.p.z),(c.x-b.p.x)*Math.sin(b.a)+(c.z-b.p.z)*Math.cos(b.a)]}));await p.keyboard.press('v')}
 assert.deepEqual(seen.map(s=>s[0]),['chase','first','orbit']);assert.ok(seen[0][2]<-8,'chase sits behind the bus');assert.ok(seen[1][1]<3&&seen[1][2]>0,'first person sits at the windscreen');await c.close();ok('V cycles behind, driver and free views')}

{const{c,p}=await open({},'#resume');await p.waitForSelector('.panel h2');assert.equal(await p.innerText('.panel h2'),'Resume');await p.fill('#ask','retreival');assert.match(await p.innerText('.hits'),/retrieval/);await p.keyboard.press('Escape');await p.waitForSelector('.panel',{state:'detached'});await c.close();ok('section links open at once, search tolerates typos, Escape closes')}

for(const[name,o]of[['desktop',{}],['phone',phone]]){const{c,p,bad}=await open(o);await p.click('.who .btn');await p.waitForSelector('.sheet .work');assert.equal(await p.evaluate(()=>location.hash),'#work');const all=await p.locator('.sheet [data-tags]:visible').count();assert.equal(all,PROJECTS.length);
 await p.click('.sheet [data-filter=Agents]');const few=await p.locator('.sheet [data-tags]:visible').count();assert.ok(few>1&&few<all);await p.click('.sheet [data-filter=""]');
 await p.click('text=Who won the football last night?');assert.match(await p.innerText('.sheet .verdict'),/blocked/);await p.click('text=How is data at rest encrypted?');assert.match(await p.innerText('.sheet .verdict'),/passed/);
 assert.match(await p.innerText('.sheet #p-ranking .score'),/D, whose[\s\S]*0\.\d+\s*$/);await p.click('text=Consistency checks on');assert.match(await p.innerText('.sheet #p-ranking .score'),/^1\. Candidate D/);
 assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.sheet button,.dash button,.top button')].filter(b=>{const s=getComputedStyle(b);return s.color===s.backgroundColor}).map(b=>b.textContent)),[],'button text must be visible');assert.ok(await p.evaluate(()=>{const e=document.querySelector('.sheet');return e.scrollWidth<=e.clientWidth}));assert.deepEqual(bad,[]);await c.close();ok(`${name}: Work view, filters and both project demos`)}

{const{c,p}=await open({},'#p-ranking');await p.waitForSelector('.sheet');await p.waitForTimeout(700);assert.ok(Math.abs(await p.evaluate(()=>document.querySelector('.sheet #p-ranking').getBoundingClientRect().top))<140);await c.close();ok('a project can be linked directly')}

for(const scheme of['light','dark']){const{c,p}=await open({colorScheme:scheme});assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),scheme);await p.click('.top [data-act=theme]');const now=await p.evaluate(()=>document.documentElement.dataset.theme);assert.notEqual(now,scheme);await p.reload();await p.waitForFunction(()=>window.island);assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),now);await c.close();ok(`${scheme} system theme is followed, and a manual choice is remembered`)}

{const c=await browser.newContext(phone),p=await c.newPage(),got=[];p.on('response',async r=>got.push(r.url()));await p.goto(url+'?lite');await p.waitForTimeout(500);assert.ok(!got.some(u=>/vendor|world|main\.js/.test(u)),'Lite must not download React or Three.js');assert.equal(await p.locator('#static [data-tags]').count(),PROJECTS.length);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click('[data-filter=Pipelines]');assert.ok(await p.locator('#static [data-tags]:visible').count()<5);for(const h of await p.$$eval('#static a',a=>a.map(x=>x.getAttribute('href'))))assert.match(h,/^(https:\/\/|mailto:|#)/);
 await p.click('[data-act=full]');await p.waitForFunction(()=>window.island&&document.querySelector('#load.gone'),null,{timeout:60000});await p.click('.tools [data-act=lite]');await p.waitForSelector('#static .work');await p.waitForFunction(()=>!window.island);await c.close();ok('Lite loads no 3D code, and switching works both ways')}

{const c=await browser.newContext(),p=await c.newPage();await p.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>1}));await p.goto(url);assert.ok(await p.evaluate(()=>document.documentElement.classList.contains('lite')));await c.close();ok('low-memory devices start in Lite')}

{const c=await browser.newContext(),p=await c.newPage();let release;const held=new Promise(r=>release=r);await p.route('**/three.module.min.js',async r=>{await held;await r.continue()});await p.goto(url+'?full',{waitUntil:'commit'});await p.waitForFunction(()=>/\d+%/.test(document.querySelector('#pct')?.textContent));const at=+(await p.innerText('#pct')).match(/(\d+)%/)[1];assert.ok(at<60);await p.click('#load [data-act=lite]');await p.waitForSelector('#static .work');release();await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>!window.island));await c.close();ok('loading screen shows real progress and can be skipped')}

{const c=await browser.newContext(),p=await c.newPage();await p.route('**/world.js',r=>r.abort());await p.goto(url+'?full');await p.waitForSelector('#static .work');assert.match(await p.innerText('#note'),/didn’t load/);await c.close();ok('a failed download falls back to Lite')}

{const c=await browser.newContext({javaScriptEnabled:false}),p=await c.newPage();await p.goto(url);assert.ok(await p.locator('#static h1').isVisible());assert.ok(!await p.locator('#load').isVisible());await c.close();ok('all content is readable without JavaScript')}

{const{c,p,bad}=await open();await p.mouse.click(640,300);await p.evaluate(()=>{window.seen=[4,7].map(id=>{island.drive(id);for(let i=0;i<60;i++){island.test.step(.5);if(island.test.bits.some(b=>b.l>0)){island.test.step(5);return true}}return false})});assert.deepEqual(await p.evaluate(()=>window.seen),[true,true],'invoices and awards should burst');
 await p.evaluate(()=>{island.honk();for(let i=1;i<11;i++){island.drive(i);island.test.step(16)}});await p.click('[aria-label="Mute sounds"]');await p.waitForSelector('[aria-label="Turn sounds on"]');await p.reload();await p.waitForSelector('[aria-label="Turn sounds on"]');assert.deepEqual(bad,[]);await c.close();ok('every place plays its sounds without errors, and mute is remembered')}

{const{c,p}=await open({reducedMotion:'reduce'});await p.evaluate(()=>island.drive(8));await p.waitForSelector('.panel h2');await c.close();ok('reduced motion skips the drive')}
await browser.close();
{const b=await chromium.launch({...exe,args:['--disable-gpu','--disable-3d-apis']}),p=await b.newPage();await p.goto(url+'?full');await p.waitForSelector('#static .work');assert.match(await p.innerText('#note'),/3D/);await b.close();ok('without WebGL the Lite page appears')}
server.close();console.log('All checks passed');
