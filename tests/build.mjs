// Writes the Lite page into index.html from app/views.js, plus the file sizes the loading bar needs.
// Run: npm run build. With --check it only reports whether index.html is up to date.
import {readFileSync,writeFileSync,statSync} from 'node:fs';
process.env.NODE_ENV='production';
const {default:React}=await import('react'),{default:{renderToStaticMarkup}}=await import('react-dom/server');
globalThis.React=React;
const {Lite,Bus,html}=await import('../app/views.js');
const at=p=>new URL('../'+p,import.meta.url),old=readFileSync(at('index.html'),'utf8');
const files=['app/vendor/three.module.min.js','app/vendor/react-dom.production.min.js','app/vendor/react.production.min.js','app/vendor/htm.module.js','app/world.js','app/sound.js','app/views.js','app/main.js','app/content.js'].map(f=>[f,statSync(at(f)).size]);
const put=(s,name,body)=>{const a=`<!--${name}-->`,b=`<!--/${name}-->`,i=s.indexOf(a),j=s.indexOf(b);if(i<0||j<0)throw Error(name);return s.slice(0,i+a.length)+body+s.slice(j)};
let out=put(old,'lite',renderToStaticMarkup(html`<${Lite}/>`));out=put(out,'bus',renderToStaticMarkup(html`<${Bus}/>`));out=put(out,'files',`<script type="application/json" id="files">${JSON.stringify(files)}</script>`);
if(process.argv.includes('--check')){if(out!==old){console.error('index.html is out of date. Run: npm run build');process.exit(1)}console.log('index.html is up to date')}else writeFileSync(at('index.html'),out);
