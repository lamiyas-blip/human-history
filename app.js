{
const $=i=>document.getElementById(i),NOW=2026;
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const pic=n=>`<svg viewBox="0 0 512 512" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}return null};

// ---- events ----
// Years are astronomical: 1 BCE is 0 and 2 BCE is -1, so subtracting works across the change of era.
function span(d){
 const n=(d.match(/\d[\d,.]*/g)||[]).map(x=>parseFloat(x.replace(/,/g,'')));
 if(d.includes('million'))return[NOW-n[0]*1e6,NOW-n[0]*1e6];
 if(d.includes('years ago'))return[NOW-n[0],NOW-(n[1]??n[0])];
 if(d.includes('BCE'))return[1-n[0],1-(n[1]??n[0])];
 let[a,b=a]=n;if(b<100&&a>1000)b+=Math.floor(a/100)*100;if(/\ds$/.test(d)&&n.length===1)b=a+9;return[a,b];
}
const E=[];
eras.forEach((e,n)=>e[3].trim().split('\n').forEach(l=>{const[d,t,x,c,k]=l.split('|'),[y0,y1]=span(d),q=places.get(t);
 E.push({i:E.length,d,t,x,c,k:!!k,era:n+1,y0,y1,about:/c\.|from|\ds|ago/.test(d),q,icon:iconOf[t],sad:iconOf[t]==='candle-flame'})}));
const byT=new Map(E.map(e=>[e.t,e]));
const hit=(e,f)=>f==='all'||(f==='k'?e.k:e.c===f);
const themes=[['all','All events'],['k','Turning points'],...Object.entries(cats)];

// ---- tabs ----
const tabs=[['timeline','Timeline','hourglass'],['map','Map','earth-america'],['stories','Stories','film-projector'],['game','Game','trophy'],['years','Years','calendar']];
$('tabs').innerHTML=tabs.map(([k,n,i])=>`<a href="#${k}" data-v="${k}">${pic(i)}${n}</a>`).join('');
let tab='',at={};const pane=$('pane');
function show(k,jump){
 if(!tabs.some(t=>t[0]===k))k='timeline';if(k===tab)return;
 if(tab)at[tab]=pane.scrollTop;for(const t of tabs)$('v-'+t[0]).hidden=t[0]!==k;
 tab=k;
 for(const a of $('tabs').children)a.dataset.v===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(k!=='map')stop();else draw();
 if(!jump)pane.scrollTop=at[k]||0;
 if(location.hash.slice(1)!==k)try{history.replaceState(null,'','#'+k)}catch{}
}
$('tabs').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();if(a.dataset.v===tab)pane.scrollTo({top:0,behavior:'smooth'});else{try{location.hash=a.dataset.v}catch{}show(a.dataset.v)}};
addEventListener('hashchange',()=>show(location.hash.slice(1)));

// ---- timeline ----
const row=e=>`<li class="${e.k?'k':''}" id="ev-${e.i}"><button class="ev" aria-expanded="false"><span class="ic e${e.era}">${pic(e.icon)}</span><span><small>${e.d}</small><b>${e.t}</b></span><i></i></button><div class="more" hidden><p>${e.x}</p><small>${cats[e.c]}</small>${e.q?`<button class="link" data-map="${e.i}">${e.q.p}, on the map</button>`:''}</div></li>`;
$('eras').innerHTML=eras.map((e,n)=>`<a class="e${n+1}" href="#timeline" data-n="${n}"><b>${e[0]}</b><span>${e[1]}</span><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#s${n+1}"/></svg></a>`).join('');
$('main').innerHTML=eras.map((e,n)=>`<section class="era"><h2><button class="hdr e${n+1}" id="h-${n+1}" aria-expanded="false" aria-controls="b-${n+1}"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#s${n+1}"/></svg><span><b>${e[0]}</b><small></small></span><i></i></button></h2><div class="body wrap" id="b-${n+1}" hidden><p class="in">${e[2]}</p><ol class="list">${E.filter(x=>x.era===n+1).map(row).join('')}</ol><div class="quiz"><h3>Quick quiz</h3><p id="s-${n}"></p><div class="qs">${quiz[n].map((q,j)=>`<div><h4>${q[0]}</h4>${q[1].map((o,k)=>`<button data-q="${n}-${j}" data-k="${k}"><span>${o}</span><small></small></button>`).join('')}<p class="why" id="w-${n}-${j}" aria-live="polite"></p></div>`).join('')}</div></div><button class="btn shut">Close ${e[0].toLowerCase()}</button></div></section>`).join('');
const secs=[...document.querySelectorAll('.era')],body=s=>s.querySelector('.body');
$('show').innerHTML=[...themes.slice(0,2),['q','Quizzes'],...themes.slice(2)].map(([k,v])=>`<option value="${k}">${v} (${k==='q'?quiz.length:E.filter(e=>hit(e,k)).length})</option>`).join('');
function setOpen(s,on){body(s).hidden=!on;s.querySelector('.hdr').setAttribute('aria-expanded',on);$('every').textContent=secs.some(s=>!s.hidden&&body(s).hidden)?'Open all':'Close all'}
const above=el=>el.getBoundingClientRect().top-pane.getBoundingClientRect().top;
const toTop=el=>{pane.scrollTop+=above(el)};
function filter(f){
 $('show').value=f;const qz=f==='all'||f==='q';for(const e of E)$('ev-'+e.i).hidden=!hit(e,f);
 secs.forEach((s,n)=>{const c=E.filter(e=>e.era===n+1&&hit(e,f)).length;s.querySelector('.list').hidden=f==='q';s.querySelector('.quiz').hidden=!qz;s.hidden=!qz&&!c;
  s.querySelector('small').textContent=`${eras[n][1]}, ${f==='q'?quiz[n].length+' questions':c+(c===1?' event':' events')}`});
 setOpen(secs[0],!body(secs[0]).hidden);
}
$('show').onchange=()=>filter($('show').value);
$('every').onclick=()=>{const on=$('every').textContent==='Open all';for(const s of secs)setOpen(s,on)};
const more=(li,on)=>{li.querySelector('.more').hidden=!on;li.querySelector('.ev').setAttribute('aria-expanded',on)};
$('main').addEventListener('click',e=>{
 const m=e.target.closest('[data-map]');if(m)return toMap(E[m.dataset.map]);
 const v=e.target.closest('.ev');if(v){const l=v.parentElement;return more(l,l.querySelector('.more').hidden)}
 const h=e.target.closest('.hdr,.shut');if(!h)return;const s=h.closest('.era'),on=body(s).hidden;setOpen(s,on);if(!on&&above(s)<0)toTop(s)});
$('eras').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const s=secs[a.dataset.n];if(s.hidden)filter('all');setOpen(s,true);toTop(s)};
function toEvent(e){show('timeline',1);const l=$('ev-'+e.i);if(l.hidden||l.parentElement.hidden)filter('all');setOpen(secs[e.era-1],true);more(l,true);l.scrollIntoView({block:'center'});l.classList.add('flash');setTimeout(()=>l.classList.remove('flash'),2500)}

// ---- map ----
const svg=$('svg'),K=182.8;
const proj=(lo,la)=>{const l=lo*Math.PI/180,p=la*Math.PI/180,a=p*p,b=a*a;return[K*l*(.8707-.131979*a+b*(-.013791+b*(.003971*a-.001529*b))),-K*p*(1.007226+a*(.015085+b*(-.044475+.028874*a-.005916*b)))]};
$('land').setAttribute('d',landPath);
const pts=E.filter(e=>e.q).sort((a,b)=>a.y0-b.y0||a.i-b.i);for(const p of pts)[p.x0,p.py]=proj(p.q.lo,p.q.la);
const views={World:[8,16,960],Europe:[12,49,150],'Middle East':[42,32,170],'South and East Asia':[105,25,300],Africa:[18,3,330],'North America':[-95,38,290],'Latin America':[-72,-8,340]};
let v={x:0,y:0,w:960},sel=null,groups=[],anim=0,timer=0,speed=1,list=[];
const size=()=>{const r=svg.getBoundingClientRect();return[r.width||360,r.height||280]};
const idx=()=>+$('time').value,whole=()=>idx()>=list.length-1&&!timer;
function relist(){stop();const n=+$('mapera').value,f=$('maptheme').value;list=pts.filter(p=>(!n||p.era===n)&&hit(p,f));$('time').max=Math.max(0,list.length-1);$('time').value=list.length;sel=null;draw()}
function draw(){
 const[cw,ch]=size(),u=v.w/cw,h=ch*u;v.x=Math.max(-500,Math.min(500,v.x));v.y=Math.max(-240,Math.min(190,v.y));
 svg.setAttribute('viewBox',`${v.x-v.w/2} ${v.y-h/2} ${v.w} ${h}`);
 groups=[];const all=whole(),now=all?list:list.slice(0,idx()+1),rad=n=>n===1?7:Math.min(20,11+Math.sqrt(n)*1.2);
 for(const p of now){const g=groups.find(g=>Math.hypot(g.x-p.x0,g.y-p.py)<27*u);if(g){g.m.push(p);const n=g.m.length;g.x+=(p.x0-g.x)/n;g.y+=(p.py-g.y)/n}else groups.push({x:p.x0,y:p.py,m:[p]})}
 // merge dots that would still overlap
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const a=groups[i],b=groups[j],n=a.m.length,m=b.m.length;if(Math.hypot(a.x-b.x,a.y-b.y)<(rad(n)+rad(m)+1)*u){a.x=(a.x*n+b.x*m)/(n+m);a.y=(a.y*n+b.y*m)/(n+m);a.m=a.m.concat(b.m).sort((p,q)=>p.y0-q.y0);groups.splice(j,1);i=-1;break}}
 const cur=all?null:now[now.length-1];
 $('pts').innerHTML=groups.map((g,i)=>{const n=g.m.length,on=sel&&g.m.some(p=>sel.has(p));
  return `<g class="pt${on?' on':''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(n===1?g.m[0].t+', '+g.m[0].q.p:n+' events around '+g.m[0].q.p)}"><circle cx="${g.x}" cy="${g.y}" r="${20*u}" fill="transparent"/><circle class="o" cx="${g.x}" cy="${g.y}" r="${rad(n)*u}" stroke-width="${1.5*u}"/>${n>1?`<text x="${g.x}" y="${g.y}" font-size="${13*u}">${n}</text>`:''}</g>`}).join('')+(cur?`<circle id="cur" cx="${cur.x0}" cy="${cur.py}" r="${10*u}" stroke-width="${3*u}" pointer-events="none"/>`:'');
 $('now').innerHTML=cur?`<span class="ic">${pic(cur.icon)}</span><p>${esc(cur.d)}<b>${esc(cur.t)}</b>${esc(cur.q.p)}</p>`:sel?'':`<p>${list.length} event${list.length===1?'':'s'} pinned. Press Play to watch them appear in order, or tap a dot. Two fingers move the map.</p>`;
 $('now').hidden=!cur&&!!sel;if(!sel)$('pick').innerHTML='';
}
function stop(){clearInterval(timer);timer=0;$('play').textContent='Play'}
function run(){clearInterval(timer);timer=setInterval(()=>{if(idx()>=list.length-1){stop();draw();return}$('time').value=idx()+1;draw()},1100/speed);$('play').textContent='Pause'}
$('play').onclick=()=>{if(timer){stop();return draw()}if(!list.length)return;sel=null;if(idx()>=list.length-1)$('time').value=0;run();draw()};
$('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent=speed+'×';if(timer)run()};
$('time').oninput=()=>{stop();sel=null;draw()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();draw()}});
function fly(x,y,w){cancelAnimationFrame(anim);w=Math.min(1040,Math.max(14,w));const a={...v},t0=performance.now(),ms=matchMedia('(prefers-reduced-motion:reduce)').matches?0:450;
 const step=t=>{const q=ms?Math.min(1,Math.max(0,(t-t0)/ms)):1,e=1-(1-q)**3;v={x:a.x+(x-a.x)*e,y:a.y+(y-a.y)*e,w:a.w*(w/a.w)**e};draw();if(q<1)anim=requestAnimationFrame(step)};step(t0)}
function pick(m){if(timer)stop();sel=new Set(m);const names=[...new Set(m.map(p=>p.q.p))],xs=m.map(p=>p.x0),ys=m.map(p=>p.py),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),far=Math.max(x1-x0,y1-y0)>.4;
 $('pick').innerHTML=`<h3>${esc(names.length===1?names[0]:m.length+' events in this area')}</h3>${far?'<button class="btn" id="closer">Zoom in on these</button>':''}<ol class="list">${m.map((p,i)=>`<li${i>5?' hidden':''}><button class="ev" data-e="${p.i}"><span class="ic">${pic(p.icon)}</span><span><small>${esc(p.d)}${names.length>1?', '+esc(p.q.p):''}</small><b>${esc(p.t)}</b></span></button></li>`).join('')}</ol>${m.length>6?`<button class="btn" id="morepins" style="margin-top:14px">Show all ${m.length}</button>`:''}`;
 if(m.length>6)$('morepins').onclick=()=>{for(const x of $('pick').querySelectorAll('li'))x.hidden=false;$('morepins').remove()};
 if(far)$('closer').onclick=()=>{const[cw,ch]=size();fly((x0+x1)/2,(y0+y1)/2,Math.max(14,(x1-x0)*1.5,(y1-y0)*1.6*cw/ch))};
 draw()}
$('pick').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(b)toEvent(E[b.dataset.e])});
$('mapera').innerHTML=['All eras',...eras.map(e=>e[0])].map((t,i)=>`<option value="${i}">${t}</option>`).join('');
$('maptheme').innerHTML=themes.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('mapgo').innerHTML=Object.keys(views).map(n=>`<option>${n}</option>`).join('');
$('mapera').onchange=$('maptheme').onchange=relist;
$('mapgo').onchange=()=>{const n=$('mapgo').value,[lo,la,w]=views[n],[x,y]=proj(lo,la),[cw,ch]=size();fly(x,y,n==='World'?w:Math.max(w,Math.min(w*1.5,w*cw/ch*.6)))};
$('zin').onclick=()=>fly(v.x,v.y,v.w/1.8);$('zout').onclick=()=>fly(v.x,v.y,Math.min(960,v.w*1.8));
function toMap(e){show('map',1);$('mapera').value=0;$('maptheme').value='all';relist();pane.scrollTop=0;fly(e.x0,e.py,170);pick([e])}
// Mouse drags the map. On touch, one finger scrolls the page and two fingers move or zoom the map.
let drag=null,moved=0,two=null;
svg.addEventListener('pointerdown',e=>{moved=0;if(e.pointerType!=='touch')drag=[e.clientX,e.clientY]});
addEventListener('pointermove',e=>{if(!drag)return;const n=[e.clientX,e.clientY];if(!moved&&Math.hypot(n[0]-drag[0],n[1]-drag[1])<6)return;moved=1;const u=v.w/size()[0];v.x-=(n[0]-drag[0])*u;v.y-=(n[1]-drag[1])*u;drag=n;draw()});
addEventListener('pointerup',()=>{drag=null});
const pair=e=>{const[a,b]=e.touches,q=svg.getBoundingClientRect();return{x:(a.clientX+b.clientX)/2-q.left-q.width/2,y:(a.clientY+b.clientY)/2-q.top-q.height/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}};
svg.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();cancelAnimationFrame(anim);two=pair(e)}},{passive:false});
svg.addEventListener('touchmove',e=>{if(!two||e.touches.length!==2)return;e.preventDefault();const n=pair(e),cw=size()[0],u=v.w/cw,w=Math.min(1040,Math.max(14,v.w*two.d/n.d));v.x+=two.x*u-n.x*w/cw;v.y+=two.y*u-n.y*w/cw;v.w=w;two=n;draw()},{passive:false});
for(const t of['touchend','touchcancel'])svg.addEventListener(t,()=>{two=null});
svg.addEventListener('click',e=>{const g=e.target.closest('.pt');if(g&&!moved)pick(groups[g.dataset.i].m)});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.pt');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(groups[g.dataset.i].m)}});
{const[x,y]=proj(...views.World);v={x,y,w:960}}
const mapRO=new ResizeObserver(()=>{if(tab==='map')draw()});mapRO.observe(svg);

// ---- stories ----
const deck=t=>t[3].map(c=>Array.isArray(c)?{d:c[0],t:c[1],x:c[2],icon:c[3]}:byT.get(c));
const art=[6,3,6,11,0,5,4,3]; // which card's picture goes on each cover
$('covers').innerHTML=tours.map((t,i)=>`<button class="e${t[2]}" data-s="${i}"><b>${t[0]}</b><span>${t[1]}</span><span>${t[3].length} cards</span>${pic(deck(t)[art[i]].icon)}</button>`).join('');
let sn=0,sc=0,goal=null,settle=0;const reel=$('reel');
function openStory(i){sn=i;sc=0;const t=tours[i],d=deck(t);$('story').className='e'+t[2];$('sname').textContent=t[0];
 reel.innerHTML=d.map(c=>`<article class="card"><div>${pic(c.icon)}<p class="yr">${c.d}</p><h3>${c.t}</h3><p>${c.x}</p></div></article>`).join('')+`<article class="card"><div>${pic('trophy')}<h3>That's the story</h3><p>Next up: ${tours[(i+1)%tours.length][0]}.</p></div></article>`;
 $('prog').innerHTML='<i></i>'.repeat(d.length+1);if(!$('story').open)$('story').showModal();reel.scrollLeft=0;mark()}
const last=()=>reel.children.length-1;
function mark(){[...$('prog').children].forEach((x,k)=>x.className=k<=sc?'y':'');$('sprev').style.visibility=sc?'':'hidden';$('snext').textContent=sc===last()?'Next story':'Next'}
const goCard=n=>{if(n>last())return openStory((sn+1)%tours.length);if(n<0)return;sc=goal=n;mark();reel.scrollTo({left:n*reel.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
reel.addEventListener('pointerdown',()=>{goal=null});
reel.addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(()=>{if(goal!==null&&Math.abs(reel.scrollLeft-goal*reel.clientWidth)>4)return;goal=null;sc=Math.round(reel.scrollLeft/reel.clientWidth);mark()},90)});
$('covers').onclick=e=>{const b=e.target.closest('button');if(b)openStory(+b.dataset.s)};
$('snext').onclick=()=>goCard(sc+1);$('sprev').onclick=()=>goCard(sc-1);$('sclose').onclick=()=>$('story').close();
$('story').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();goCard(sc+(e.key==='ArrowRight'?1:-1))}});

// ---- which came first ----
const pool=E.filter(e=>!e.sad&&e.y1-e.y0<120&&e.y0<2024);
let streak=0,best=+keep('history-best')||0,duo=[],recent=[];
const slack=e=>e.about?Math.max(60,(NOW-e.y0)*.06):0;
const clear=(a,b)=>{const[o,n]=a.y0<b.y0?[a,b]:[b,a];return n.y0-o.y1>=Math.max(2,slack(a)+slack(b))};
function deal(){
 const[lo,hi]=streak<3?[.7,9]:streak<7?[.3,1.1]:streak<12?[.12,.6]:[0,.35],far=(a,b)=>Math.abs(Math.log((NOW-a.y0+3)/(NOW-b.y0+3)));
 for(let n=0;n<4000;n++){const a=pool[Math.random()*pool.length|0],b=pool[Math.random()*pool.length|0],g=far(a,b);
  if(a!==b&&clear(a,b)&&(n>3000||g>=lo&&g<=hi)&&!recent.includes(a)&&!recent.includes(b)){duo=[a,b];break}}
 recent=[...duo,...recent].slice(0,24);
 $('duel').innerHTML=duo.map((e,i)=>`<button class="${i?'e3':'e4'}" data-g="${i}">${pic(e.icon)}<span>${e.t}</span><em></em></button>`).join('');
 $('verdict').textContent='';$('next').hidden=true;$('streak').textContent=streak;$('best').textContent=best;
}
$('duel').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const old=duo[0].y0<duo[1].y0?0:1,ok=+b.dataset.g===old;
 [...$('duel').children].forEach((x,i)=>{x.disabled=true;x.querySelector('em').textContent=duo[i].d;if(i===old)x.classList.add('y');else if(!ok)x.classList.add('n')});
 const was=streak;if(ok){streak++;if(streak>best){best=streak;keep('history-best',best)}}else streak=0;
 $('streak').textContent=streak;$('best').textContent=best;$('verdict').textContent=ok?'Right! '+duo[old].t+' came first.':`Not this time. ${duo[old].t} came first. ${was?'Your streak was '+was+'.':''}`;
 $('next').textContent=ok?'Next pair':'Try again';$('next').hidden=false};
$('next').onclick=deal;

// ---- era quizzes ----
let ans={};try{ans=JSON.parse(keep('history-quiz'))||{}}catch{}
const right=k=>{const[n,j]=k.split('-');return ans[k]===quiz[n]?.[j]?.[2]};
function marks(){
 for(const b of document.querySelectorAll('.qs button')){const k=b.dataset.q,[n,j]=k.split('-'),r=quiz[n][j][2],me=+b.dataset.k,done=k in ans;
  b.disabled=done;b.className=done?(me===r?'y':me===ans[k]?'n':''):'';b.lastChild.textContent=!done?'':me===r?(ans[k]===me?'Correct':'Right answer'):me===ans[k]?'Your answer':''}
 quiz.forEach((q,n)=>{q.forEach((x,j)=>$(`w-${n}-${j}`).textContent=`${n}-${j}` in ans?x[3]:'');const d=q.map((_,j)=>`${n}-${j}`).filter(k=>k in ans);$('s-'+n).textContent=d.length?`${d.filter(right).length} right out of ${d.length} answered`:`${q.length} questions on this era`});
 const all=Object.keys(ans),tot=quiz.flat().length;$('score').textContent=all.length?`Era quizzes: ${all.filter(right).length} right out of ${all.length}`:'Era quizzes';
 $('note').textContent=all.length===tot?'You have answered every question.':`${tot-all.length} of ${tot} questions left. You find them at the end of each era in the timeline.`;$('reset').hidden=!all.length}
$('main').addEventListener('click',e=>{const b=e.target.closest('.qs button');if(!b||b.disabled)return;ans[b.dataset.q]=+b.dataset.k;keep('history-quiz',JSON.stringify(ans));marks()});
$('reset').onclick=()=>{ans={};keep('history-quiz','{}');marks()};

// ---- meanwhile ----
const say=y=>y<=0?`${1-y} BCE`:y<1000?`${y} CE`:`${y}`;
function region(e){const{la,lo,p}=e.q;if(lo<-30)return'The Americas';if(la<-10&&lo>110)return'Oceania';if(/Egypt/.test(p))return'Africa';if(/Greece/.test(p))return'Europe';
 if(la<13&&lo<52||la<15&&lo<43||la<32&&lo<32.6||la<36&&lo<11.5)return'Africa';if(la>35&&lo<26.8||la>40.9&&lo<29.2||la>43.5&&lo<50)return'Europe';return'Asia'}
const regs=[['Africa',1],['Asia',4],['Europe',3],['The Americas',5],['Oceania',6]];
for(const p of pts)p.reg=region(p);
const age=t=>(Math.exp(4.8*(1-t))-1)*100,slot=y=>1-Math.log((NOW-y)/100+1)/4.8;
const gap=(e,y)=>y<e.y0?e.y0-y:y>e.y1?y-e.y1:0;
function when(e,y){let g=Math.round(gap(e,y));if(e.about&&g>=30)g=Math.round(g/10)*10;if(!g)return e.about?'Around that time':e.y1>e.y0?'Going on that year':'That very year';return `${e.about?'About ':''}${g.toLocaleString('en')} year${g===1?'':'s'} ${e.y0>y?'later':'earlier'}`}
function mean(y,from){
 y=Math.max(-9999,Math.min(NOW,Math.round(y)));if(from!=='text'){$('yr').value=y<=0?1-y:y;$('bce').value=y<=0?'BCE':'CE'}if(from!=='slide')$('yrs').value=Math.round(slot(y)*1000);
 $('regions').innerHTML=regs.map(([r,c])=>{const m=pts.filter(p=>p.reg===r).sort((a,b)=>gap(a,y)-gap(b,y)||b.k-a.k),a=m[0],near=m.slice(1).filter(e=>gap(e,y)<=Math.max(10,(NOW-y)*.02)).slice(0,2);
  return `<div class="reg e${c}">${pic(a.icon)}<div><h3>${r}</h3><b>${a.t}</b><p>${a.d}. ${when(a,y)}.</p>${near.length?`<p>Also: ${near.map(e=>`${e.t} (${e.d})`).join(', ')}</p>`:''}<button class="link" data-e="${a.i}">Read more</button></div></div>`}).join('');
}
const typed=()=>{const n=parseInt($('yr').value);if(n>0)mean($('bce').value==='BCE'?1-n:n,'text')};
$('yr').oninput=$('bce').onchange=typed;$('yrs').oninput=()=>mean(NOW-age($('yrs').value/1000),'slide');
$('yrchips').innerHTML=[-2559,-499,1206,1492,1804,1945,1969].map(y=>`<button data-y="${y}">${say(y)}</button>`).join('');
$('yrchips').onclick=e=>{const b=e.target.closest('button');if(b)mean(+b.dataset.y)};
$('regions').onclick=e=>{const b=e.target.closest('[data-e]');if(b)toEvent(E[b.dataset.e])};

// ---- your lifetime ----
let lifeAll=false;
function life(){const b=parseInt($('birth').value);if(!(b>=1900&&b<=NOW))return;
 const seen=E.filter(e=>e.y0>=b).sort((a,c)=>a.y0-c.y0||a.i-c.i),big=seen.filter(e=>e.k),back=NOW-b,close=E.filter(e=>e.k&&!e.sad&&!e.about&&e.y0<b&&e.y0>b-back).sort((a,c)=>a.y0-c.y0)[0];
 $('fact').textContent=`${seen.length} of the ${E.length} events here began in ${b} or later.`+(close?` ${b} is closer to "${close.t}" (${close.d}) than to today.`:'');
 const l=lifeAll||!big.length?seen:big;
 $('lived').innerHTML=l.map(e=>`<li><div class="ev"><span class="ic">${pic(e.icon)}</span><span><small>${e.y0===b?'Birth year':'The year you turned '+(e.y0-b)}, ${e.d}</small><b>${e.t}</b></span></div></li>`).join('');
 $('lifeall').hidden=!big.length||big.length===seen.length;$('lifeall').textContent=lifeAll?'Show only turning points':`Show all ${seen.length}`}
$('birth').oninput=life;$('lifeall').onclick=()=>{lifeAll=!lifeAll;life()};

filter('all');relist();deal();marks();mean(1206);life();show(location.hash.slice(1)||'timeline');
}
