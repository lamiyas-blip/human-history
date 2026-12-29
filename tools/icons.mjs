// Rebuilds the drawings in icons.js. Edit the iconOf list in icons.js first (names from https://game-icons.net), then:
//   npm install --no-save @iconify-json/game-icons && node tools/icons.mjs
// To add a drawing that no event uses (a tab or a custom story card), pass its name: node tools/icons.mjs island
import fs from 'node:fs';import vm from 'node:vm';
const root=new URL('../',import.meta.url),f=new URL('icons.js',root),src=fs.readFileSync(f,'utf8');
const lib=JSON.parse(fs.readFileSync(new URL('node_modules/@iconify-json/game-icons/icons.json',root),'utf8')).icons;
const {icons,iconOf}=vm.runInNewContext(src+';({icons,iconOf})');
const names=[...new Set([...Object.values(iconOf),...Object.keys(icons),...process.argv.slice(2)])].sort();
const rows=names.map(n=>{if(!lib[n])throw Error('No such icon: '+n);const d=[...lib[n].body.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]).join('').replace(/(\d+\.\d)\d+/g,'$1');return `"${n}":"${d}"`});
const a=src.indexOf('const icons={'),b=src.indexOf('// Which icon each event uses');
fs.writeFileSync(f,src.slice(0,a)+'const icons={\n'+rows.join(',\n')+'};\n'+src.slice(b));console.log(names.length+' drawings');
