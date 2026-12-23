// Every sound on the island, synthesised with the Web Audio API. There are no audio files to download.
export function createSound(){
 let ac,out,eng,noise,on=true,zone=null,beat=0,step=0,last=0,clinks=0;
 try{on=localStorage.getItem('sound')!=='off'}catch{}
 // Browsers only allow sound after the visitor has clicked or pressed a key.
 function start(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();out=ac.createGain();out.gain.value=on?.55:0;const lim=ac.createDynamicsCompressor();out.connect(lim).connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const g=ac.createGain(),f=ac.createBiquadFilter(),a=ac.createOscillator(),b=ac.createOscillator();g.gain.value=0;f.type='lowpass';f.frequency.value=220;a.type='sawtooth';b.type='square';a.frequency.value=42;b.frequency.value=21;a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();eng={g,f,a,b}}
 const live=()=>ac&&on&&ac.state==='running';
 function tone(f,{at=0,len=.2,vol=.12,type='sine',to}={}){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.03)}
 function hiss({at=0,len=.1,vol=.15,f=1200,q=1,type='bandpass'}={}){const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.02,len/4));g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.8);s.stop(t+len+.03)}
 const run=(ns,gap,o)=>ns.forEach((n,i)=>tone(n,{at:i*gap,...o}));
 // Played once on reaching a place.
 const ARRIVE={
  about:()=>run([523,659,784],.13,{len:.6,vol:.09,type:'triangle'}),
  resume:()=>run([392,330,349,262],.42,{len:1.3,vol:.12}),
  work:()=>{hiss({len:.35,vol:.1,f:500});run([220,277,330],.1,{len:.25,vol:.08,type:'square'})},
  invoices:()=>{hiss({len:.08,vol:.3,f:2600});tone(1975,{at:.09,len:.5,vol:.12,type:'triangle'});tone(2637,{at:.17,len:.9,vol:.13,type:'triangle'});for(let i=0;i<7;i++)hiss({at:.5+i*.075,len:.05,vol:.13,f:3200,q:3})},
  agents:()=>run([660,880,740,990,1320],.085,{len:.08,vol:.06,type:'square'}),
  gesture:()=>run([440,554,659],.12,{len:.12,vol:.12,type:'triangle'}),
  awards:()=>{[[392,0,.16],[392,.17,.1],[392,.29,.1],[523,.41,.35],[659,.77,.3],[784,1.08,.9]].forEach(([f,at,len])=>{tone(f,{at,len:len+.15,vol:.08,type:'sawtooth'});tone(f*1.5,{at,len:len+.15,vol:.04,type:'triangle'})});for(let i=0;i<70;i++)hiss({at:.9+Math.random()*2.4,len:.035,vol:.1*Math.random()+.03,f:1100+Math.random()*1200,q:1.5})},
  contact:()=>{tone(110,{len:1.5,vol:.16,type:'triangle'});tone(82,{len:1.7,vol:.16,type:'triangle'})},
  rag:()=>{tone(1180,{len:1.1,vol:.1});tone(1180,{at:.4,len:.9,vol:.04});tone(1180,{at:.8,len:.8,vol:.02})},
  ranking:()=>run([330,415,494,659],.15,{len:.22,vol:.09,type:'triangle'})};
 // Quiet background while the bus is nearby: [seconds between beats, what to play].
 const AMBIENT={
  about:[1.3,()=>{if(Math.random()<.7){const f=2100+Math.random()*900;for(let i=0;i<3;i++)tone(f,{at:i*.1,len:.07,vol:.022,to:f*1.25})}}],
  resume:[.5,n=>tone(n%2?1500:1900,{len:.03,vol:.05,type:'triangle'})],
  work:[.13,()=>{if(Math.random()<.62)hiss({len:.022,vol:.08,f:1900+Math.random()*1500,q:2})}],
  invoices:[.32,n=>{tone(n%4?92:138,{len:.09,vol:.08,type:'square'});if(n%8===5)hiss({len:.16,vol:.05,f:4200});if(n%12===11)tone(2350,{len:.35,vol:.035,type:'triangle'})}],
  agents:[.24,()=>{if(Math.random()<.5)tone([523,659,784,988,1175][Math.floor(Math.random()*5)],{len:.055,vol:.028,type:'square'})}],
  gesture:[.6,()=>tone(300+Math.random()*220,{len:.07,vol:.045,to:620})],
  awards:[.42,()=>{if(Math.random()<.6)tone([1568,1976,2349,3136][Math.floor(Math.random()*4)],{len:.7,vol:.022})}],
  contact:[2.6,()=>hiss({len:2.4,vol:.05,f:480,q:.5})],
  rag:[1.7,()=>{tone(1180,{len:.9,vol:.03});tone(1180,{at:.35,len:.6,vol:.01})}],
  ranking:[.75,n=>tone([330,415,494][n%3],{len:.16,vol:.035,type:'triangle'})]};
 return{start,
  get on(){return on},
  toggle(){on=!on;try{localStorage.setItem('sound',on?'on':'off')}catch{}start();if(ac)out.gain.setTargetAtTime(on?.55:0,ac.currentTime,.03);return on},
  arrive(id){if(live())ARRIVE[id]?.()},
  honk(){if(live())for(const f of[311,392])tone(f,{len:.36,vol:.09,type:'sawtooth'})},
  hit(force){if(!live()||ac.currentTime-last<.035)return;last=ac.currentTime;tone(150+Math.random()*90,{len:.14,vol:Math.min(.24,.06+force*.02),type:'triangle',to:70});hiss({len:.05,vol:.14,f:900+Math.random()*700})},
  land(v){if(!live()||clinks>5)return;clinks++;setTimeout(()=>clinks--,130);tone(260+Math.random()*260,{len:.06,vol:Math.min(.09,v*.012),type:'triangle',to:140})},
  splash(){if(live()){hiss({len:.9,vol:.35,f:700,q:.4});hiss({at:.12,len:.6,vol:.15,f:2400,q:.5})}},
  update(dt,speed,near){if(!live()){return}
   const v=Math.min(1,Math.abs(speed)/17),t=ac.currentTime;eng.g.gain.setTargetAtTime(v<.02?0:.05+v*.075,t,.09);eng.a.frequency.setTargetAtTime(42+v*66,t,.08);eng.b.frequency.setTargetAtTime(21+v*33,t,.08);eng.f.frequency.setTargetAtTime(190+v*520,t,.1);
   if(near!==zone){zone=near;beat=.2;step=0}const a=AMBIENT[zone];if(a&&(beat-=dt)<=0){beat=a[0];a[1](step++)}},
  quiet(){if(eng)eng.g.gain.setTargetAtTime(0,ac.currentTime,.05)},
  destroy(){ac?.close();ac=null}}}
