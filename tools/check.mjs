// Checks the content for broken links between files. No installs needed: node tools/check.mjs
import fs from 'node:fs';import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8');
const app=read('app.js');
const {places,cats,eras,quiz,tours,icons,iconOf,landPath}=vm.runInNewContext(['data.js','icons.js','land.js'].map(read).join('\n')+'\n;({places,cats,eras,quiz,tours,icons,iconOf,landPath})');
const bad=[],E=[];
eras.forEach((e,n)=>e[3].trim().split('\n').forEach(l=>{const p=l.split('|');if(p.length<4||p.length>5||(p[4]&&p[4]!=='k'))bad.push('Badly formed line: '+l);E.push({d:p[0],t:p[1],c:p[3],k:!!p[4],n})}));
const titles=new Set(E.map(e=>e.t));
if(titles.size!==E.length)bad.push('Duplicate titles: '+E.map(e=>e.t).filter((t,i,a)=>a.indexOf(t)!==i));
for(const e of E){if(!cats[e.c])bad.push(`Unknown category "${e.c}": ${e.t}`);if(!iconOf[e.t])bad.push('No icon: '+e.t);else if(!icons[iconOf[e.t]])bad.push('Icon drawing missing: '+iconOf[e.t]);if(!/\d/.test(e.d))bad.push('No year in date: '+e.t)}
for(const [t,p] of places){if(!titles.has(t))bad.push('Place for unknown event: '+t);if(!(Math.abs(p.la)<=90&&Math.abs(p.lo)<=180&&p.p))bad.push('Bad place: '+t)}
for(const t of Object.keys(iconOf))if(!titles.has(t))bad.push('Icon for unknown event: '+t);
for(const t of tours)for(const c of t[3])if(Array.isArray(c)?!icons[c[3]]:!titles.has(c))bad.push(`Story "${t[0]}" has a broken card: ${c}`);
if(quiz.length!==eras.length)bad.push('Each era needs a quiz');
quiz.flat().forEach(q=>{if(!q[1][q[2]]||!q[3])bad.push('Broken quiz question: '+q[0])});
const art=JSON.parse(app.match(/const art=(\[[^\]]*\])/)[1]);tours.forEach((t,i)=>{if(!t[3][art[i]])bad.push('Cover picture (art in app.js) missing for story '+t[0])});
if(landPath.length<1000)bad.push('Map outline is empty');
const by=k=>E.filter(e=>e.c===k).length;
console.log(`${E.length} events, ${E.filter(e=>e.k).length} turning points, ${places.size} pinned, ${tours.length} stories, ${quiz.flat().length} quiz questions, ${Object.keys(icons).length} drawings`);
console.log(eras.map((e,n)=>`${e[0]} ${E.filter(x=>x.n===n).length}`).join(', '));
console.log(Object.keys(cats).map(k=>`${cats[k]} ${by(k)}`).join(', '));
console.log('Not pinned: '+E.filter(e=>!places.has(e.t)).map(e=>e.t).join(', '));
if(bad.length){console.error('\nPROBLEMS\n'+bad.join('\n'));process.exit(1)}console.log('OK');
