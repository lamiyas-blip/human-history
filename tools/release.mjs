// Run before every commit that changes the app: node tools/release.mjs
// Gives the offline copy a new name in sw.js, so installed phones download the update.
import fs from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),u=f=>new URL(f,root),sw=fs.readFileSync(u('sw.js'),'utf8');
const files=JSON.parse(sw.match(/FILES=(\[[^\]]*\])/)[1]).filter(f=>f!=='./'),h=createHash('sha1');
for(const f of files)h.update(fs.readFileSync(u(f)));
const name='human-history-'+h.digest('hex').slice(0,8),out=sw.replace(/NAME='[^']*'/,`NAME='${name}'`);
if(out===sw)console.log('No change: '+name);else{fs.writeFileSync(u('sw.js'),out);console.log('New version: '+name)}
