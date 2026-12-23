// Regenerates app/media/Nikhil-Reddy-Resume.pdf from app/content.js. Run: npm run resume
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import {ME,JOBS,SCHOOL,SKILLS,AWARD,CERTS,PAPER,LINKS} from '../app/content.js';
const font=readFileSync(new URL('../app/media/anek-telugu.woff2',import.meta.url)).toString('base64');
const a=(u,t)=>`<a href="${u}">${t}</a>`,ul=x=>`<ul>${x.map(p=>`<li>${p}</li>`).join('')}</ul>`,row=(l,r)=>`<h3><span>${l}</span><em>${r}</em></h3>`;
const html=`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>${ME.name}, resume</title><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 800;font-stretch:75% 125%}
*{margin:0}body{font:10pt/1.26 A,sans-serif;color:#191d4a}a{color:inherit}h1{font-size:21pt;font-weight:800;font-stretch:125%;line-height:1}h2{font-size:13pt;font-weight:800;font-stretch:120%;margin:8pt 0 2pt;border-bottom:1.5pt solid #d93222}
h3{display:flex;justify-content:space-between;gap:12pt;font-size:11pt;margin-top:4pt;break-after:avoid}em{font-style:normal;font-weight:500;white-space:nowrap}ul{padding-left:13pt}li{margin-top:.5pt;break-inside:avoid}.c{margin-top:5pt}</style>
<h1>${ME.full}</h1><p class="c">${ME.role}. ${ME.place}</p><p>${LINKS.map(([n,v,u])=>`${n}: ${a(u,n==='Email'?v:u.replace(/https:\/\/(www\.)?/,''))}`).join('&emsp;')}</p>
<h2>Experience</h2>${JOBS.map(j=>row(j.what,j.when)+`<p>${j.where}</p>`+ul(j.points)).join('')}
<h2>Education</h2>${row(SCHOOL.what,SCHOOL.when)}<p>${SCHOOL.where}. ${SCHOOL.note}</p>
<h2>Academic project and publication</h2>${row('Gesture Communicator: real-time ASL fingerspelling to text','Sep 2023 to May 2024')}${ul(['Led a team of four to build a webcam-based system with OpenCV and a CNN','Improved held-out test accuracy from 95.8% to 98.0% with a second classification layer for similar signs',`${PAPER.by}, “${PAPER.t}”, ${PAPER.where}. ${a(PAPER.url,'doi.org/10.1109/ICAC2N63387.2024.10895319')}`])}
<h2>Skills</h2>${SKILLS.map(([n,v])=>`<p><b>${n}:</b> ${v}</p>`).join('')}
<h2>Award and certifications</h2>${ul([`${AWARD.n}, ${AWARD.by}`,...CERTS.map(([n,b,u])=>`${n}, ${b}${u?` (${a(u,'verify')})`:''}`)])}</html>`;
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined}),p=await b.newPage();await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:new URL('../app/media/Nikhil-Reddy-Resume.pdf',import.meta.url).pathname,format:'A4',margin:{top:'10mm',bottom:'9mm',left:'15mm',right:'15mm'},tagged:true});await b.close();
