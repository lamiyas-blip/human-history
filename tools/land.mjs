// Rebuilds land.js, the map outline. Rarely needed.
//   npm install --no-save world-atlas@2 topojson-client@3 topojson-simplify@3 d3-geo@3 && node tools/land.mjs
import fs from 'fs';import * as tc from 'topojson-client';import * as ts from 'topojson-simplify';import{geoNaturalEarth1,geoPath}from'd3-geo';
let t=JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/land-50m.json',import.meta.url)));t=ts.simplify(ts.presimplify(t),0.06);
const f=tc.feature(t,t.objects.land),p=geoPath(geoNaturalEarth1().scale(182.8).translate([0,0]));
let d='';for(const ring of p(f).split('M').slice(1)){const q=ring.replace('Z','').split('L').map(c=>c.split(',').map(v=>Math.round(v*10)));
 if(q.every(c=>c[1]>1930))continue;const xs=q.map(c=>c[0]),ys=q.map(c=>c[1]);if(Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys)<12)continue;
 let[x0,y0]=q[0];d+='M'+x0+' '+y0;for(const[x,y]of q.slice(1)){if(x!==x0||y!==y0)d+='l'+(x-x0)+' '+(y-y0);x0=x;y0=y}d+='z'}
fs.writeFileSync(new URL('../land.js',import.meta.url),'// World land outline (Natural Earth, public domain) in the Natural Earth projection, units of 0.1\nconst landPath="'+d.replace(/ -/g,'-')+'";\n');console.log(d.length)
