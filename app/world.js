// The 3D island. It knows nothing about React: main.js calls its methods and listens through `on`.
import * as T from 'three';
import {createSound} from './sound.js';
import {ME,THEME as C,STOPS,ROADS} from './content.js';

const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;   // same island every visit
const RX=38,RZ=25,edge=a=>1+.055*Math.sin(3*a+1)+.035*Math.cos(5*a);
const inland=(x,z,k=1)=>Math.hypot(x/RX,z/RZ)<edge(Math.atan2(z/RZ,x/RX))*k;

// 24-hour light: [hour, sky, sunlight colour, sun strength, ambient, sea]
const SKY=[[0,'#171a48','#8fa2ff',.55,.75,'#1b2c66'],[5,'#3b3580','#b59cff',.7,.9,'#28407f'],[7.5,'#f7b9a4','#ffd0a0',2,1.35,'#5a86b4'],[12,'#a9d3ee','#fff6e4',2.9,1.6,'#3c92bd'],[16,'#b8c6f4','#ffe9c4',2.8,1.45,'#3d83b6'],[18,'#f39c86','#ffb27a',2.5,1.2,'#5b68ac'],[19.6,'#5e4a99','#c79bff',1,.95,'#33407f'],[21,'#1c1e52','#8fa2ff',.6,.78,'#1d2f6b'],[24,'#171a48','#8fa2ff',.55,.75,'#1b2c66']];

export function createWorld(canvas,signs,on,{low=false}={}){
 const snd=createSound();
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const gl=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
 gl.setPixelRatio(Math.min(devicePixelRatio,low?1:1.75));gl.shadowMap.enabled=!low;gl.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog('#fff',90,240);
 const cam=new T.PerspectiveCamera(34,1,.4,600);
 const c1=new T.Color(),c2=new T.Color();
 const M={},mat=(c,o)=>M[c+(o?JSON.stringify(o):'')]??=new T.MeshLambertMaterial({color:c,flatShading:true,...o});
 const add=(geo,m,x=0,y=0,z=0,to=scene,cast=true)=>{const o=new T.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;to.add(o);return o};
 const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),ball=(r,n=1)=>new T.IcosahedronGeometry(r,n);
 const glow=new T.MeshLambertMaterial({color:'#ffe9a8',emissive:'#ffc04d',emissiveIntensity:0});   // windows and lamps at night

 /* light */
 const sun=new T.DirectionalLight('#fff',2),amb=new T.HemisphereLight('#fff','#8a7fd0',1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-46,right:46,top:36,bottom:-36,near:10,far:170});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target,amb);

 /* sea and land */
 const seaGeo=new T.PlaneGeometry(520,520,low?44:90,low?44:90).rotateX(-Math.PI/2),seaMat=new T.MeshPhongMaterial({color:C.sea,flatShading:true,shininess:60,specular:'#8899cc'});
 const sea=new T.Mesh(seaGeo,seaMat);sea.position.y=-1.5;sea.receiveShadow=true;scene.add(sea);
 const slab=(k,h,y,m)=>{const s=new T.Shape();for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,r=edge(a)*k;s[i?'lineTo':'moveTo'](Math.cos(a)*RX*r,-Math.sin(a)*RZ*r)}
  return add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.5,bevelThickness:.4,bevelSegments:2}).rotateX(-Math.PI/2),m,0,y-h-.4,0,scene,false)};
 slab(1,1.4,0,C.land);slab(1.065,1.2,-.75,C.sand);
 const foam=slab(1.11,.05,-1.0,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.4}));

 /* roads */
 const roads=ROADS.map(([a,b,c],i)=>{const[x,z]=STOPS[a].at,[X,Z]=STOPS[b].at,L=Math.hypot(X-x,Z-z);
  const k=new T.QuadraticBezierCurve3(V(x,0,z),V((x+X)/2-(Z-z)/L*c*1.7,0,(z+Z)/2+(X-x)/L*c*1.7),V(X,0,Z));
  const len=k.getLength(),n=Math.ceil(len*2),pts=k.getSpacedPoints(n),pos=[],idx=[];
  pts.forEach((p,j)=>{const t=k.getTangentAt(j/n);pos.push(p.x-t.z*1.15,.05,p.z+t.x*1.15,p.x+t.z*1.15,.05,p.z-t.x*1.15);if(j)idx.push(j*2-2,j*2-1,j*2,j*2-1,j*2+1,j*2)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=add(g,new T.MeshLambertMaterial({color:C.road,side:T.DoubleSide}),0,0,0,scene,false);m.userData.road=i;
  const mid=k.getPointAt(.5),tan=k.getTangentAt(.5),bar=new T.Group();bar.position.copy(mid);bar.rotation.y=Math.atan2(tan.x,tan.z);
  for(let s=-2;s<3;s++)add(box(.5,.55,.18),s%2?C.paper:C.signal,s*.5,.85,0,bar);add(box(.14,.9,.14),C.ink,-1,.45,0,bar);add(box(.14,.9,.14),C.ink,1,.45,0,bar);bar.visible=false;scene.add(bar);
  return{a,b,len,pts,m,bar,mid,shut:false}});
 {const all=[];roads.forEach(r=>{for(let d=2;d<r.pts.length-2;d+=3){const p=r.pts[d],q=r.pts[d+1];all.push([p,Math.atan2(q.x-p.x,q.z-p.z)])}});
  const im=new T.InstancedMesh(box(.13,.02,.75),mat(C.paper),all.length),o=new T.Object3D();all.forEach(([p,a],i)=>{o.position.set(p.x,.08,p.z);o.rotation.y=a;o.updateMatrix();im.setMatrixAt(i,o.matrix)});scene.add(im)}
 STOPS.forEach(s=>{add(cyl(2,2,.12,28),C.road,s.at[0],.05,s.at[1],scene,false);s.ring=add(new T.TorusGeometry(1.5,.12,6,32).rotateX(Math.PI/2),C.paper,s.at[0],.13,s.at[1],scene,false)});

 /* landmarks: each returns an optional per-frame function */
 const ticks=[],solids=[];
 const mark=(i,r,build)=>{const g=new T.Group(),[x,z]=STOPS[i].lm;g.position.set(x,0,z);g.userData.stop=i;scene.add(g);solids.push([x,z,r]);const f=build(g);if(f)ticks.push(f);STOPS[i].g=g};
 const win=(g,x,y,z,w=.7,h=.8)=>add(box(w,h,.12),glow,x,y,z,g,false);
 mark(1,2.7,g=>{                                                     // a home
  add(box(4.2,2.8,3.4),C.paper,0,1.4,0,g);const r=add(cyl(.01,3.5,2.1,4),C.signal,0,3.8,0,g);r.rotation.y=Math.PI/4;r.scale.set(1,1,.86);
  add(box(.9,1.6,.15),C.ink,0,.8,1.72,g);win(g,-1.35,1.6,1.72);win(g,1.35,1.6,1.72);add(box(.6,1.6,.6),C.ink,1.2,4,-.5,g)});
 mark(2,2.2,g=>{                                                     // a clock tower showing the visitor's time
  add(box(2.6,7,2.6),C.paper,0,3.5,0,g);add(box(3.1,.4,3.1),C.ink,0,5,0,g);add(box(3,2.6,3),C.signal,0,7,0,g);const r=add(cyl(.01,2.3,2.2,4),C.ink,0,9.4,0,g);r.rotation.y=Math.PI/4;
  const hands=[];for(const a of[0,Math.PI/2]){const f=new T.Group();f.rotation.y=a;g.add(f);const d=add(cyl(1.05,1.05,.1,28),glow,0,7,1.52,f,false);d.rotation.x=Math.PI/2;
   for(const[w,h]of[[.16,.6],[.1,.88]]){const p=new T.Group();p.position.set(0,7,1.62);f.add(p);add(box(w,h,.05),C.ink,0,h/2,0,p,false);hands.push([p,h])}}
  win(g,0,2.2,1.32);win(g,0,3.6,1.32);let last=-1;
  return()=>{const d=new Date(),m=d.getMinutes();if(m===last)return;last=m;hands.forEach(([p,h])=>p.rotation.z=-(h<.7?(d.getHours()%12+m/60)/12:m/60)*Math.PI*2)}});
 mark(3,2.7,g=>{                                                     // the office, with a working crane
  add(box(4,3.6,3),C.ink,0,1.8,0,g);add(box(2.6,2.6,2.6),C.paper,-.5,4.9,0,g);for(let i=0;i<3;i++)for(let j=0;j<2;j++)win(g,-1.2+i*1.2,1+j*1.3,1.52);win(g,-1,5,1.32);win(g,.1,5,1.32);
  const c=new T.Group();c.position.set(1.5,3.6,-.4);g.add(c);add(box(.35,6,.35),C.signal,0,3,0,c);const arm=new T.Group();arm.position.y=5.8;c.add(arm);add(box(6,.35,.35),C.signal,1.6,0,0,arm);add(box(.9,.8,.8),C.paper,-1.2,-.2,0,arm);
  const rope=add(box(.06,2.4,.06),C.ink,4,-1.2,0,arm),load=add(box(1,.8,1),C.sand,4,-2.7,0,arm);
  return t=>{arm.rotation.y=Math.sin(t*.35)*1.1-.4;const y=Math.sin(t*.8)*.5;rope.scale.y=1+y*.4;rope.position.y=-1.2-y*.48;load.position.y=-2.7-y*.96}});
 mark(4,3,g=>{                                                       // invoices riding through a parser
  add(box(8,.5,1.5),C.ink,0,.9,0,g);for(const x of[-3.4,0,3.4])add(box(.4,.9,1.1),C.ink,x,.4,0,g);add(box(2.4,2.6,2.5),C.signal,0,2,0,g);const f=add(cyl(1.3,.5,1.1,4),C.paper,0,3.8,0,g);f.rotation.y=Math.PI/4;win(g,-.5,2.5,1.28,.5,.5);win(g,.5,2.5,1.28,.5,.5);
  const items=[0,1,2,3,4,5].map(i=>{const p=new T.Group();g.add(p);const a=add(box(.9,.08,1.05),C.paper,0,0,0,p);add(box(.55,.03,.1),C.ink,0,.06,-.2,p,false);add(box(.55,.03,.1),C.ink,0,.06,.1,p,false);const b=add(box(.7,.6,.7),'#59c3c3',0,.28,0,p);return{p,a,b,o:i/6}});
  return t=>items.forEach(i=>{const u=(t*.09+i.o)%1;i.p.position.set(-4+u*8,1.22,0);const done=u>.5;i.b.visible=done;i.p.children.forEach(c=>{if(c!==i.b)c.visible=!done})})});
 mark(5,2.4,g=>{                                                     // agents: three workers passing a message
  add(cyl(2.9,3.1,.4,6),C.ink,0,.2,0,g);const bots=[0,1,2].map(i=>{const a=i/3*Math.PI*2+.5,p=new T.Group();p.position.set(Math.cos(a)*1.9,.4,Math.sin(a)*1.9);g.add(p);const col=[C.signal,C.paper,'#59c3c3'][i];
   add(box(1,1.1,.8),col,0,.75,0,p);const h=new T.Group();h.position.y=1.8;p.add(h);add(box(.95,.75,.8),col,0,0,0,h);add(box(.65,.26,.06),glow,0,.03,.42,h,false);add(cyl(.04,.04,.5,5),C.ink,0,.6,0,h);add(ball(.13),C.signal,0,.9,0,h);return{p,h}});
  const m=add(ball(.28,1),glow,0,0,0,g);
  return t=>{const u=t*.55,i=Math.floor(u)%3,k=u%1,a=bots[i].p.position,b=bots[(i+1)%3].p.position;m.position.set(mix(a.x,b.x,k),2.9+Math.sin(k*Math.PI)*1.6,mix(a.z,b.z,k));bots.forEach((q,j)=>{q.h.rotation.y=Math.atan2(m.position.x-q.p.position.x,m.position.z-q.p.position.z);q.p.position.y=.4+(j===(k<.5?i:(i+1)%3)?Math.abs(Math.sin(k*Math.PI*2))*.2:0)})}});
 mark(6,2.3,g=>{                                                     // a hand that opens and closes
  add(cyl(1.9,2.2,.7,20),C.ink,0,.35,0,g);const skin='#f0a98a';add(cyl(.75,.85,1.6,10),C.signal,0,1.4,0,g);add(box(2.3,2.2,.8),skin,0,3.2,0,g);
  const F=[0,1,2,3].map(i=>{const p=new T.Group();p.position.set(-.86+i*.575,4.25,0);g.add(p);const L=[.8,1,1.05,.95][i];add(box(.48,L,.55),skin,0,L/2,0,p);const q=new T.Group();q.position.y=L;p.add(q);add(box(.46,L*.85,.5),skin,0,L*.42,0,q);return[p,q]});
  const th=new T.Group();th.position.set(1.15,2.7,.1);th.rotation.z=-.7;g.add(th);add(box(.52,1.6,.55),skin,0,.7,0,th);
  return t=>F.forEach(([p,q],i)=>{const k=clamp(Math.sin(t*1.1-i*.45)*1.4,-1,1)*.5+.5;p.rotation.x=k*1.35;q.rotation.x=k*1.5})});
 mark(7,1.9,g=>{                                                     // a trophy
  add(box(2.8,1,2.8),C.ink,0,.5,0,g);add(box(2,.7,2),C.paper,0,1.3,0,g);const c=new T.Group();c.position.y=1.7;g.add(c);const gold=mat('#ffc93c');add(cyl(.25,.7,1,10),gold,0,.5,0,c);add(cyl(1.35,.5,1.8,14),gold,0,1.8,0,c);for(const s of[-1,1])add(new T.TorusGeometry(.55,.13,6,14),gold,s*1.25,1.95,0,c);
  const s=add(new T.OctahedronGeometry(.5),glow,0,3.5,0,c);return t=>{c.rotation.y=t*.5;s.position.y=3.5+Math.sin(t*2)*.18}});
 let beam;mark(8,2,g=>{                                              // a lighthouse
  add(cyl(2,2.4,.8,16),C.ink,0,.4,0,g);[C.paper,C.signal,C.paper,C.signal].forEach((c,i)=>add(cyl(1.3-i*.17,1.47-i*.17,1.9,16),c,0,1.75+i*1.9,0,g));add(cyl(1.15,1.15,.25,16),C.ink,0,8.5,0,g);add(cyl(.6,.6,1.1,12),glow,0,9.2,0,g);add(cyl(.01,1,1,12),C.signal,0,10.2,0,g);
  beam=new T.Group();beam.position.y=9.2;g.add(beam);const bm=new T.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.2,depthWrite:false,fog:false});for(const s of[-1,1]){const b=new T.Mesh(cyl(3.6,.3,30,16),bm);b.rotation.z=-s*Math.PI/2;b.position.x=s*15;beam.add(b)}
  return t=>{beam.rotation.y=t*.6}});

 mark(9,2.6,g=>{                                                     // an observatory: nothing hidden
  add(cyl(2.5,2.7,2.4,18),C.paper,0,1.2,0,g);add(cyl(2.7,2.7,.35,18),C.ink,0,2.5,0,g);const top=new T.Group();top.position.y=2.6;g.add(top);
  add(new T.SphereGeometry(2.45,18,9,0,Math.PI*2,0,Math.PI/2),C.signal,0,0,0,top);add(box(1.1,2.5,1.4),C.ink,0,1.15,1.55,top);const tube=new T.Group();tube.position.set(0,1.3,1.2);tube.rotation.x=.95;top.add(tube);add(cyl(.42,.52,3.4,12),C.paper,0,1.5,0,tube);add(cyl(.5,.5,.3,12),glow,0,3.2,0,tube,false);
  win(g,-1,1.2,2.4,.6,.7);win(g,1,1.2,2.4,.6,.7);return t=>{top.rotation.y=Math.sin(t*.3)*1.1;tube.rotation.x=.9+Math.sin(t*.47)*.2}});
 mark(10,2.6,g=>{                                                    // a podium whose places keep being recalculated
  const cols=[C.paper,C.signal,'#59c3c3'],bars=[-1.75,0,1.75].map((x,i)=>{const b=add(box(1.65,1,1.9),cols[i],x,.5,0,g),p=new T.Group();g.add(p);add(cyl(.32,.45,.95,8),C.ink,0,.48,0,p);add(ball(.36,1),'#f0a98a',0,1.25,0,p);p.position.x=x;return{b,p,h:1}});
  return t=>{const k=Math.floor(t/3);bars.forEach((o,i)=>{const target=[1.3,2.3,3.3][(i*2+k)%3];o.h+=(target-o.h)*.06;o.b.scale.y=o.h;o.b.position.y=o.h/2;o.p.position.y=o.h})}});

 /* palms, hills, rocks */
 const clear=(x,z,r)=>inland(x,z,.93)&&!STOPS.some(s=>Math.hypot(x-s.at[0],z-s.at[1])<r+2||(s.lm&&Math.hypot(x-s.lm[0],z-s.lm[1])<r+3.2))&&!roads.some(q=>q.pts.some(p=>Math.hypot(x-p.x,z-p.z)<r+1.4))&&!(x>-14&&x<12&&z<-7.5);
 const palms=[];for(let i=0;i<900&&palms.length<(low?30:62);i++){const x=(rnd()*2-1)*RX,z=(rnd()*2-1)*RZ;if(clear(x,z,.7)&&!palms.some(p=>Math.hypot(p.x-x,p.z-z)<2.1))palms.push({x,z,s:.75+rnd()*.6,a:rnd()*6.3})}
 const trunk=cyl(.1,.17,2.6,6).translate(0,1.3,0),leafG=new T.ConeGeometry(.34,2,4).rotateX(Math.PI/2).scale(1,.22,1).translate(0,0,1);
 const TR=new T.InstancedMesh(trunk,mat('#8b5e52'),palms.length),LV=new T.InstancedMesh(leafG,mat(C.palm),palms.length*7);TR.castShadow=LV.castShadow=true;TR.frustumCulled=LV.frustumCulled=false;scene.add(TR,LV);
 const o1=new T.Object3D(),o2=new T.Object3D();o1.add(o2);o2.rotation.order='YXZ';
 let nearCam=false;const sway=t=>{palms.forEach((p,i)=>{o1.position.set(p.x,0,p.z);o1.scale.setScalar(nearCam&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<6.5?.001:p.s);o1.rotation.set(Math.sin(t*1.2+p.x)*.04,p.a,.09+Math.sin(t+p.z)*.04);o1.updateMatrix();TR.setMatrixAt(i,o1.matrix);
   for(let j=0;j<7;j++){o2.position.set(0,2.6,0);o2.rotation.set(.38+(j%2)*.22,j/7*Math.PI*2,0);o2.updateMatrix();LV.setMatrixAt(i*7+j,new T.Matrix4().multiplyMatrices(o1.matrix,o2.matrix))}});TR.instanceMatrix.needsUpdate=LV.instanceMatrix.needsUpdate=true};
 for(let i=0,n=0;i<300&&n<13;i++){const x=(rnd()*2-1)*RX,z=(rnd()*2-1)*RZ,r=1.2+rnd()*1.5;if(!clear(x,z,r)||palms.some(p=>Math.hypot(p.x-x,p.z-z)<r))continue;n++;const h=add(ball(r,1),C.hill,x,-.2,z);h.scale.y=.65;solids.push([x,z,r*.8])}
 for(let i=0;i<16;i++){const a=rnd()*6.3,k=1.12+rnd()*.12,r=.5+rnd();const s=add(ball(r,0),'#6d64b8',Math.cos(a)*RX*k,-1.4,Math.sin(a)*RZ*k);s.rotation.set(a,a*2,0)}
 /* street lamps */
 const lamps=[];roads.forEach((r,i)=>{const j=Math.floor(r.pts.length*.32),p=r.pts[j],q=r.pts[j+1],d=p.distanceTo(q),x=p.x-(q.z-p.z)/d*1.6,z=p.z+(q.x-p.x)/d*1.6;const post=[add(cyl(.07,.1,2.4,6),C.ink,x,1.2,z),add(ball(.27,1),glow,x,2.55,z,scene,false)];const g=new T.Mesh(new T.CircleGeometry(2.3,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffcf6b',transparent:true,opacity:0,depthWrite:false}));g.position.set(x,.1+i*.002,z);scene.add(g);g.post=post;lamps.push(g)});
 /* clouds, boat */
 const clouds=[0,1,2,3,4].map(i=>{const g=new T.Group();for(let j=0;j<4;j++){const b=add(ball(1.5+rnd()*1.3,1),mat('#ffffff',{transparent:true,opacity:.92}),j*2-3,rnd()*.8,rnd()*1.6,g);b.scale.y=.6}g.position.set(-60+i*28,17+rnd()*5,-34-rnd()*16);scene.add(g);return g});
 const boat=new T.Group();{const h=add(cyl(1.2,.6,.9,4),C.signal,0,.3,0,boat);h.scale.set(1,1,2);h.rotation.y=0;add(cyl(.07,.07,4,5),C.ink,0,2.4,0,boat);const s=add(new T.ConeGeometry(1.7,3.4,3),C.paper,0,2.8,-.5,boat);s.scale.x=.12;scene.add(boat)}

 /* the name, in blocks the bus can knock over */
 const FONT={N:['1001','1101','1101','1011','1011','1001','1001'],I:['1','1','1','1','1','1','1'],K:['1001','1010','1100','1100','1010','1001','1001'],H:['1001','1001','1001','1111','1001','1001','1001'],L:['1000','1000','1000','1000','1000','1000','1111']};
 const B=.92,blocks=[];{let w=0;const cs=[...ME.first].map(c=>FONT[c]);cs.forEach(c=>w+=c[0].length+1);let x0=-1-(w-2)*B/2;cs.forEach((c,li)=>{c.forEach((row,r)=>[...row].forEach((v,k)=>{if(v==='1'){const h=V(x0+k*B,(6-r+.5)*B,-13.5);blocks.push({h,p:h.clone(),v:V(0,0,0),q:new T.Quaternion(),w:V(0,0,0),col:x0+k*B,awake:false,li})}}));x0+=(c[0].length+1)*B})}
 const NB=new T.InstancedMesh(box(B*.96,B*.96,B*1.5),mat('#ffffff'),blocks.length);NB.castShadow=NB.receiveShadow=true;NB.frustumCulled=false;scene.add(NB);blocks.forEach((b,i)=>NB.setColorAt(i,new T.Color(b.li%2?C.signal:C.paper)));
 const wake=(b,x,y,z)=>{if(!b.awake)snd.hit(Math.hypot(x,z));b.awake=true;b.v.add(V(x,y,z));b.w.set(rnd()*8-4,rnd()*8-4,rnd()*8-4);blocks.forEach(o=>{if(!o.awake&&o.col===b.col&&o.h.y>b.h.y){o.awake=true;o.v.set(x*.25+rnd()-.5,0,z*.25+rnd()-.5);o.w.set(rnd()*4-2,0,rnd()*4-2)}})};
 let rebuild=0;const dq=new T.Quaternion(),ax=V(0,0,0),bm=new T.Matrix4(),one=V(1,1,1);
 function stepBlocks(dt){blocks.forEach((b,i)=>{
   if(rebuild>0){b.p.lerp(b.h,1-Math.exp(-7*dt));b.q.slerp(new T.Quaternion(),1-Math.exp(-7*dt))}
   else{const dx=b.p.x-bus.p.x,dz=b.p.z-bus.p.z,d=Math.hypot(dx,dz);if(d<1.7&&b.p.y<2.6&&Math.abs(bus.v)>1)wake(b,dx/d*Math.abs(bus.v)*.75,2+rnd()*4,dz/d*Math.abs(bus.v)*.75);
    if(b.awake){b.v.y-=22*dt;b.p.addScaledVector(b.v,dt);const floor=inland(b.p.x,b.p.z,1.02)?B/2:-9;if(b.p.y<floor){if(b.v.y<-3)snd.land(-b.v.y);b.p.y=floor;b.v.y*=-.35;b.v.x*=.72;b.v.z*=.72;b.w.multiplyScalar(.6)}const s=b.w.length();if(s>.05){ax.copy(b.w).divideScalar(s);b.q.premultiply(dq.setFromAxisAngle(ax,s*dt))}}}
   NB.setMatrixAt(i,bm.compose(b.p,b.q,one))});
  if(rebuild>0&&(rebuild-=dt)<=0)blocks.forEach(b=>{b.p.copy(b.h);b.q.identity();b.v.set(0,0,0);b.awake=false});NB.instanceMatrix.needsUpdate=true}

 /* the bus */
 const busG=new T.Group(),body=new T.Group();busG.add(body);scene.add(busG);
 add(box(1.5,1.15,3.1),C.signal,0,1,0,body);add(box(1.42,.5,2.9),C.paper,0,1.8,0,body);add(box(1.55,.14,3.15),C.signal,0,2.12,0,body);
 for(const s of[-1,1]){for(let i=0;i<4;i++)add(box(.05,.34,.5),C.ink,s*.73,1.8,-1.05+i*.68,body,false);add(box(.3,.22,.08),glow,s*.45,.85,1.57,body,false)}add(box(1.15,.36,.05),C.ink,0,1.8,1.47,body,false);
 const wheels=[];for(const x of[-.72,.72])for(const z of[-.95,.95]){const w=add(cyl(.38,.38,.24,14).rotateZ(Math.PI/2),C.ink,x,.4,z,busG);add(cyl(.16,.16,.26,8).rotateZ(Math.PI/2),C.paper,0,0,0,w,false);wheels.push(w)}
 const head=new T.SpotLight('#ffe2a0',0,26,.5,.6,1.2);head.position.set(0,1.4,1.4);head.target.position.set(0,0,10);busG.add(head,head.target);
 const bus={p:V(STOPS[0].at[0],0,STOPS[0].at[1]),v:0,a:2.4,fall:0};let route=null,free=false,near=0,lean=0;
 const puffs=[...Array(14)].map(()=>{const p=new T.Mesh(ball(.3,1),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false}));scene.add(p);return{p,l:0}});let pi=0,pt=0;

 /* bursts: receipts and coins at the invoice pipeline, gold confetti at the awards */
 const BITS=low?50:110,bits=[...Array(BITS)].map(()=>({p:V(0,-50,0),v:V(0,0,0),r:V(0,0,0),l:0,s:V(1,1,1)})),BM=new T.InstancedMesh(box(1,1,1),new T.MeshLambertMaterial({color:'#fff'}),BITS),bo=new T.Object3D();BM.frustumCulled=false;bits.forEach((b,i)=>BM.setColorAt(i,new T.Color('#fff')));scene.add(BM);
 function burst(id){if(still||!['invoices','awards'].includes(id))return;const[x,z]=STOPS.find(s=>s.id===id).lm,pay=id==='invoices';
  bits.forEach((b,i)=>{const coin=pay&&i%2,a=Math.random()*6.3,s=1.5+Math.random()*3.5;b.p.set(x,pay?4:5.5,z);b.v.set(Math.cos(a)*s,7+Math.random()*6,Math.sin(a)*s);b.r.set(Math.random()*6,Math.random()*6,Math.random()*6);b.l=2.6+Math.random()*1.4;b.drag=coin?0:1.6;coin?b.s.set(.3,.3,.08):pay?b.s.set(.5,.03,.75):b.s.set(.28,.03,.4);BM.setColorAt(i,c1.set(coin?'#ffc93c':pay?'#ffffff':['#ffc93c','#ffffff','#e03a28','#59c3c3'][i%4]))});BM.instanceColor.needsUpdate=true}
 function stepBits(dt){bits.forEach((b,i)=>{if(b.l>0){b.l-=dt;b.v.y-=(b.drag?7:18)*dt;b.v.multiplyScalar(1-Math.min(.5,b.drag*dt));b.p.addScaledVector(b.v,dt);if(b.p.y<.15){b.p.y=.15;b.v.set(b.v.x*.5,b.drag?0:-b.v.y*.45,b.v.z*.5)}else{b.r.x+=dt*5;b.r.y+=dt*3}}else b.p.y=-50;bo.position.copy(b.p);bo.rotation.set(b.r.x,b.r.y,b.r.z);bo.scale.copy(b.s).multiplyScalar(clamp(b.l*2,0,1)||.001);bo.updateMatrix();BM.setMatrixAt(i,bo.matrix)});BM.instanceMatrix.needsUpdate=true}
 let greeted='start';const greet=i=>{const id=i>=0?STOPS[i].id:null;if(id&&id!==greeted){snd.arrive(id);burst(id)}greeted=id||''};

 /* camera and controls */
 const view={az:.32,el:.62,dist:60,tx:-3,ty:0,tz:-3,mode:'intro',ox:0,oy:0},want={dist:60};let W=1,H=1,panel=false,wide=true;
 const keys=new Set(),stick={x:0,y:0};
 // Driving views, cycled with V. 'orbit' is the free view that drags around the island.
 const POV=['chase','first','orbit'];let pov='chase',camA=bus.a,look=0,steer=0,snap=still;const eye=V(0,0,0),aim=V(0,0,0),want3=V(0,0,0),aim3=V(0,0,0);
 const riding=()=>pov!=='orbit'&&view.mode==='follow'&&(!!route||free);
 function setPov(p=POV[(POV.indexOf(pov)+1)%3]){pov=p;look=0;camA=bus.a;on.pov?.(p)}
 const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
 const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName)||e.target.closest?.('.panel,.page');
 const kd=e=>{if(typing(e)||e.metaKey||e.ctrlKey||e.altKey)return;if(K[e.code]){keys.add(K[e.code]);e.preventDefault();take()}else if(e.code==='KeyH')honk();else if(e.code==='KeyV'&&!e.repeat)setPov();else if(e.code==='KeyM'&&!e.repeat)on.sound?.(snd.toggle());if(e.key==='Shift')keys.add('fast')},ku=e=>{if(e.key==='Shift')keys.delete('fast');if(K[e.code])keys.delete(K[e.code])},bl=()=>keys.clear();
 addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',bl);
 function take(){if(!free){free=true;route=null;view.mode='follow';on.free?.()}}
 const wakeSound=()=>snd.start();addEventListener('pointerdown',wakeSound);addEventListener('keydown',wakeSound);
 const ptr=new Map();let moved=0,pinch=0;const ray=new T.Raycaster(),m2=new T.Vector2();
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0});
 canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);p[0]=e.clientX;p[1]=e.clientY;
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)want.dist=clamp(want.dist*pinch/d,18,190);pinch=d}else if(moved>6&&riding())look=clamp(look-dx*.006,-2.6,2.6);else if(moved>6){view.az-=dx*.006;view.el=clamp(view.el+dy*.004,.25,1.35)}});
 const up=e=>{if(ptr.delete(e.pointerId)&&moved<7&&e.type==='pointerup')tap(e);pinch=0};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',e=>{e.preventDefault();want.dist=clamp(want.dist*(1+Math.sign(e.deltaY)*.08),18,190)},{passive:false});
 function tap(e){const r=canvas.getBoundingClientRect();m2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(m2,cam);
  for(const h of ray.intersectObjects(scene.children,true)){if(h.object===NB){const b=blocks[h.instanceId];wake(b,rnd()*4-2,4,8);return}if(h.object.userData.road!==undefined)return toggle(h.object.userData.road);let o=h.object;while(o&&o.userData.stop===undefined)o=o.parent;if(o)return drive(o.userData.stop);if(h.object.type==='Mesh'&&!h.object.material.transparent)return}}
 function toggle(i,shut=!roads[i].shut){const r=roads[i];r.shut=shut;r.bar.visible=shut;r.m.material.color.set(shut?C.hill:C.road);on.road?.(STOPS[r.a].n,STOPS[r.b].n,shut);if(route&&shut)drive(route.goal)}
 function honk(){snd.start();snd.honk();body.scale.set(1.12,.84,1.1);blocks.forEach(b=>{const dx=b.p.x-bus.p.x,dz=b.p.z-bus.p.z,d=Math.hypot(dx,dz);if(d<9)wake(b,dx/d*(11-d),3+rnd()*5,dz/d*(11-d))})}

 /* Dijkstra over open roads */
 const nearest=()=>STOPS.reduce((m,s,i)=>{const d=Math.hypot(s.at[0]-bus.p.x,s.at[1]-bus.p.z);return d<m[1]?[i,d]:m},[0,1e9]);
 function path(from,to){const D=STOPS.map(()=>Infinity),P=[],done=new Set();D[from]=0;for(;;){let u=-1;D.forEach((d,i)=>{if(!done.has(i)&&d<Infinity&&(u<0||d<D[u]))u=i});if(u<0||u===to)break;done.add(u);roads.forEach((r,k)=>{if(r.shut)return;const v=r.a===u?r.b:r.b===u?r.a:-1;if(v>=0&&D[u]+r.len<D[v]){D[v]=D[u]+r.len;P[v]=[u,k]}})}
  if(D[to]===Infinity)return null;const out=[];for(let t=to;t!==from;t=P[t][0])out.unshift([P[t][1],t]);return out}
 function drive(to){const[from]=nearest(),legs=path(from,to);free=false;route=null;bus.v=0;view.mode='follow';if(!legs){on.blocked?.(to);return}
  const pts=[V(STOPS[from].at[0],0,STOPS[from].at[1])];legs.forEach(([k,t])=>{const r=roads[k];pts.push(...(r.b===t?r.pts:[...r.pts].reverse()).slice(1))});
  if(still||pts.length<2){bus.p.copy(pts[pts.length-1]);near=to;on.arrive?.(to);return}
  greeted='';route={pts,i:0,goal:to,via:legs.slice(0,-1).map(l=>l[1])};on.depart?.(to,route.via);want.dist=wide?36:46}

 /* signs: real HTML buttons, hidden when they would overlap */
 const tags=STOPS.map((s,i)=>{const b=document.createElement('button');b.textContent=s.n;b.onclick=()=>drive(i);signs.append(b);return{b,w:0,h:0}}),pv=V(0,0,0);
 function placeSigns(){const ride2=riding(),goal=route?.goal??near,used=[...signs.parentElement.querySelectorAll('.top>*,.dash,.panel,.stick')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
  [...STOPS.keys()].sort((a,b)=>(b===goal)-(a===goal)).forEach(i=>{const s=STOPS[i],t=tags[i];if(!t.w){t.b.hidden=false;t.w=t.b.offsetWidth;t.h=t.b.offsetHeight}
   pv.set(s.lm?s.lm[0]:s.at[0],s.lm?[0,6.2,11.3,9.5,5.4,5.2,7.4,6.4,11.6,6.6,6][i]:3.4,s.lm?s.lm[1]:s.at[1]).project(cam);const x=(pv.x*.5+.5)*W-t.w/2,y=(.5-pv.y*.5)*H-t.h,r={left:x-5,top:y-5,right:x+t.w+5,bottom:y+t.h+5};
   const hide=pv.z>1||(ride2&&Math.hypot(s.at[0]-bus.p.x,s.at[1]-bus.p.z)>26)||x<4||y<4||x+t.w>W-4||y+t.h>H-4||used.some(u=>r.left<u.right&&r.right>u.left&&r.top<u.bottom&&r.bottom>u.top);
   if(t.b.hidden!==hide)t.b.hidden=hide;if(!hide){used.push(r);t.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;t.b.classList.toggle('on',i===goal)}})}

 /* time of day */
 let night=0;
 function setTime(h){let i=1;while(SKY[i][0]<h)i++;const a=SKY[i-1],b=SKY[i],k=(h-a[0])/(b[0]-a[0]),L=(n,o)=>o.copy(c1.set(a[n]).lerp(c2.set(b[n]),k));
  L(1,scene.background);scene.fog.color.copy(scene.background);L(2,sun.color);sun.intensity=mix(a[3],b[3],k);amb.intensity=mix(a[4],b[4],k);L(5,seaMat.color);
  const day=h>6&&h<19,u=day?(h-6)/13:((h+5)%24)/11;sun.position.set(Math.cos(Math.PI*(1-u))*62,18+Math.sin(Math.PI*u)*62,34);
  night=clamp(h<12?(7.2-h)/1.4:(h-17.6)/1.8,0,1);glow.emissiveIntensity=night*1.5;head.intensity=night*90;lamps.forEach(l=>l.material.opacity=night*.3);beam.visible=night>.05;beam.children.forEach(b=>b.material.opacity=night*.17);clouds.forEach(c=>c.children[0].material.opacity=mix(.92,.3,night));on.night?.(night>.4||(h>18.9||h<6.5))}

 function size(){const r=canvas.parentElement.getBoundingClientRect();W=r.width;H=r.height;gl.setSize(W,H,false);cam.aspect=W/H;const was=wide;wide=W>820;tags.forEach(t=>t.w=0);if(view.mode==='intro'||was!==wide){home()}}
 function home(){view.mode='intro';if(wide){want.dist=clamp(112/Math.max(cam.aspect,.9)*1.15,66,120)}else want.dist=104}
 function overview(){view.mode='all';view.az=wide?.32:1.35;view.el=wide?.62:.95;want.dist=wide?clamp(140/cam.aspect,74,130):175}
 const ro=new ResizeObserver(size);ro.observe(canvas.parentElement);size();view.dist=still?want.dist:want.dist*1.7;

 let wasRide=false,wasPov=pov,glide=0;const from=V(0,0,0),fromAim=V(0,0,0);
 let last=performance.now(),clock=0,raf=0,skip=0;const sp=seaGeo.attributes.position,base=Float32Array.from(sp.array);
 function step(dt){clock+=dt;const t=clock;
  /* bus */
  if(bus.fall>0){bus.fall-=dt;bus.p.y-=6*dt;if(bus.fall<=0){const[i]=nearest();bus.p.set(STOPS[i].at[0],0,STOPS[i].at[1]);bus.v=0;on.splash?.()}}
  else if(route){bus.v=mix(bus.v,route.pts.length-route.i<9?4.5:12,1-Math.exp(-3*dt));let go=bus.v*dt;while(go>0&&route.i<route.pts.length){const q=route.pts[route.i],d=bus.p.distanceTo(q);if(d<=go){bus.p.copy(q);go-=d;route.i++}else{bus.p.addScaledVector(q.clone().sub(bus.p),go/d);go=0}}
   const q=route.pts[Math.min(route.i+1,route.pts.length-1)],dx=q.x-bus.p.x,dz=q.z-bus.p.z;if(Math.hypot(dx,dz)>.2){const b=bus.a;bus.a=turn(bus.a,Math.atan2(dx,dz),1-Math.exp(-9*dt));lean=mix(lean,clamp((bus.a-b)/Math.max(dt,.001)*.06,-.16,.16),.12)}
   if(route.i>=route.pts.length){const g=route.goal;route=null;bus.v=0;near=g;greet(g);on.arrive?.(g)}}
  else if(free){let th=(keys.has('u')?1:0)-(keys.has('d')?.6:0),st=(keys.has('l')?1:0)-(keys.has('r')?1:0);const m=Math.hypot(stick.x,stick.y);
   if(m>.15&&pov!=='orbit'){th=Math.abs(stick.y)>.12?(stick.y<0?-stick.y:-stick.y*.6):.35;st=-stick.x*Math.abs(stick.x)}
   else if(m>.15){const f=view.az,wx=stick.x*Math.cos(f)+stick.y*Math.sin(f),wz=-stick.x*Math.sin(f)+stick.y*Math.cos(f);bus.a=turn(bus.a,Math.atan2(wx,wz),1-Math.exp(-6*dt));th=m;st=0}
   bus.v=mix(bus.v,th*(keys.has('fast')?17:10.5),1-Math.exp(-(th?1.5:2.4)*dt));steer=mix(steer,st,1-Math.exp(-6*dt));bus.a+=steer*1.55*dt*clamp(bus.v/4.5,-1,1);lean=mix(lean,st*clamp(bus.v/17,0,1)*.16,.12);bus.p.x+=Math.sin(bus.a)*bus.v*dt;bus.p.z+=Math.cos(bus.a)*bus.v*dt;
   for(const[x,z,r]of solids){const dx=bus.p.x-x,dz=bus.p.z-z,d=Math.hypot(dx,dz),R=r+1.1;if(d<R){bus.p.x=x+dx/d*R;bus.p.z=z+dz/d*R;bus.v*=.86}}
   if(!inland(bus.p.x,bus.p.z,1.07)){bus.fall=1.1;snd.splash();}
   const[i,d]=nearest(),n=d<3?i:-1;if(n!==near){near=n;greet(n);on.near?.(n)}}
  busG.position.copy(bus.p);busG.rotation.set(bus.fall>0?.7:0,bus.a,0);body.rotation.z=lean;body.position.y=Math.sin(t*22)*.02*clamp(Math.abs(bus.v),0,1);body.scale.lerp(one,1-Math.exp(-9*dt));wheels.forEach(w=>w.rotation.x+=bus.v*dt/.38);
  if(Math.abs(bus.v)>3&&(pt-=dt)<0){pt=.07;const q=puffs[pi=(pi+1)%puffs.length];q.l=1;q.p.position.set(bus.p.x-Math.sin(bus.a)*1.7,.3,bus.p.z-Math.cos(bus.a)*1.7)}
  puffs.forEach(q=>{q.l=Math.max(0,q.l-dt*1.8);q.p.material.opacity=q.l*.5;q.p.scale.setScalar(1.9-q.l);q.p.position.y+=dt*.8});
  stepBlocks(dt);stepBits(dt);{const[i,d]=nearest();snd.update(dt,bus.v,d<8&&i?STOPS[i].id:null)}
  if(!still){ticks.forEach(f=>f(t));if(skip++%2===0){sway(t);for(let i=0;i<sp.count;i++){const x=base[i*3],z=base[i*3+2];if(x*x+z*z<34000)sp.array[i*3+1]=Math.sin(x*.21+t*1.1)*.28+Math.cos(z*.27+t*.9)*.28}sp.needsUpdate=true}
   clouds.forEach((c,i)=>{c.position.x+=dt*(.7+i*.12);if(c.position.x>75)c.position.x=-75});foam.material.opacity=.32+Math.sin(t*1.3)*.12;const a=t*.05+2.6;boat.position.set(Math.cos(a)*57,-1.3+Math.sin(t*1.4)*.2,Math.sin(a)*41);boat.rotation.set(Math.sin(t)*.05,-a,Math.sin(t*1.2)*.07)}
  STOPS.forEach((s,i)=>s.ring.scale.setScalar(i===(route?.goal??near)?1.12+Math.sin(t*4)*.1:1));
  /* camera */
  const F=view.mode==='follow',k=still?1:1-Math.exp(-(F?3.2:2.2)*dt),lm=F&&!route&&!free&&near>0?STOPS[near].lm:null;
  const gx=F?(lm?mix(bus.p.x,lm[0],.55):bus.p.x):view.mode==='all'?0:wide?0:-2,gz=F?(lm?mix(bus.p.z,lm[1],.55):bus.p.z):view.mode==='all'?0:wide?-1:-7;
  view.tx=mix(view.tx,gx,k);view.tz=mix(view.tz,gz,k);view.ty=mix(view.ty,lm?2.6:0,k);view.dist=mix(view.dist,want.dist,k);
  if(view.mode==='intro'&&!still&&!ptr.size)view.az=(wide?.3:.06)+Math.sin(t*.16)*.12;
  view.ox=mix(view.ox,panel&&wide?Math.min(500,W*.44)/2:0,k);view.oy=mix(view.oy,wide?(panel?0:30):(panel?H*.24:20),k);
  const ride=riding(),ce=Math.cos(view.el);
  if(ride){camA=turn(camA,bus.a,1-Math.exp(-(pov==='first'?9:3.6)*dt));if(!ptr.size&&Math.abs(bus.v)>1)look=mix(look,0,1-Math.exp(-2.5*dt));const a=camA+look,sx=Math.sin(a),sz=Math.cos(a);
   if(pov==='first'){const fx=Math.sin(bus.a),fz=Math.cos(bus.a);want3.set(bus.p.x+fx*1.75,1.95,bus.p.z+fz*1.75);aim3.set(want3.x+sx*12,1.1,want3.z+sz*12)}
   else{const back=wide?10.5:12.5;want3.set(bus.p.x-sx*back,wide?5.6:7,bus.p.z-sz*back);aim3.set(bus.p.x+sx*5,1.3,bus.p.z+sz*5)}}
  else{camA=bus.a;want3.set(view.tx+Math.sin(view.az)*ce*view.dist,view.ty+Math.sin(view.el)*view.dist,view.tz+Math.cos(view.az)*ce*view.dist);aim3.set(view.tx,view.ty,view.tz)}
  // glide between views, then lock on so driving never feels laggy
  if(ride!==wasRide||pov!==wasPov){glide=still||snap?0:1;wasRide=ride;wasPov=pov;from.copy(eye);fromAim.copy(aim)}
  // clear anything standing between the camera and the bus
  nearCam=ride;lamps.forEach(l=>{const v=!ride||Math.hypot(l.position.x-cam.position.x,l.position.z-cam.position.z)>(pov==='first'?3.2:11);l.post.forEach(m=>m.visible=v)});
  glide=Math.max(0,glide-dt/.9);const e2=glide*glide*(3-2*glide);eye.copy(want3).lerp(from,e2);aim.copy(aim3).lerp(fromAim,e2);snap=false;
  cam.position.copy(eye);cam.lookAt(aim);const fov=ride?(pov==='first'?66:52)+(wide?0:10):34;cam.fov=mix(cam.fov,fov,still?1:1-Math.exp(-5*dt));cam.setViewOffset(W,H,ride?0:view.ox,ride?(wide?40:H*.06):view.oy,W,H);cam.updateMatrixWorld();
  const fd=ride?20:view.dist;scene.fog.near=fd+45;scene.fog.far=fd+190}
 sway(0);ticks.forEach(f=>f(1));
 let slow=0,ratio=gl.getPixelRatio();
 let ready=false,held=false;
 function frame(now){raf=requestAnimationFrame(frame);if(held){last=now;return}
  // step quality down on devices that cannot keep up
  const ms=now-last;if(ms<250){slow=ms>30?slow+1:Math.max(0,slow-1);if(slow>75&&ratio>.7){slow=0;ratio*=.8;gl.setPixelRatio(ratio);if(ratio<1)sun.castShadow=false}else if(slow>150){slow=-1e9;on.slow?.()}}
  const dt=clamp((now-last)/1000,0,.05);last=now;step(dt);gl.render(scene,cam);placeSigns();if(!ready){ready=true;on.ready?.()}}
 raf=requestAnimationFrame(frame);
 return{pov:setPov,sound:()=>snd.toggle(),soundOn:()=>snd.on,hold:v=>{held=v;if(v)snd.quiet()},drive,honk,setTime,overview,stick:(x,y)=>{stick.x=x;stick.y=y;if(x||y)take()},rebuild:()=>{rebuild=1},open:()=>roads.forEach((r,i)=>r.shut&&toggle(i,false)),panel:p=>{panel=p;if(p)want.dist=wide?30:44},
  isOpen:()=>roads.every(r=>!r.shut),test:{bits,pov:()=>pov,cam,step:(s)=>{for(let i=0;i<s*30;i++)step(1/30);gl.render(scene,cam);placeSigns()},bus,blocks,toggle,pause:()=>cancelAnimationFrame(raf)},
  destroy(){cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',bl);removeEventListener('pointerdown',wakeSound);removeEventListener('keydown',wakeSound);snd.destroy();signs.textContent='';gl.dispose()}}}
