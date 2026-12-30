/* Data Visualization home page: the 3D opening, chapter cards with progress, and the map of ideas */
{const {$,$$,esc,press}=NL2,S=NLS,site=NLSITE,ch=S.progress();

/* ---------- 3D opening: eight blocks, one for each chapter ---------- */
{const B='#3f78b5',O='#e08a35',G='#4f9d78',group=[0,1,0,2,1,2,2,2],COL=[B,O,G],NAME=['How we see','How to draw it','How to tell it'],sum=ch.reduce((a,c)=>a+c.done,0),all=ch.reduce((a,c)=>a+c.total,0),fin=ch.filter(c=>c.done===c.total).length;
 NL_SCENES.vizhome={title:'Eight chapters, one path',shape:'box',n:16,
  states:[['The path','Each chapter builds on the one before it. Start at the bottom step, or jump to the one you need.'],
   ['Three questions','Chapters 1 and 3 explain how we see. Chapters 2 and 5 help you choose and draw a chart. Chapters 4, 6, 7 and 8 help you present it.'],
   ['Your progress',sum?`Blue is what you have finished: ${sum} of ${all} sections${fin?`, with ${fin} full ${fin>1?'chapters':'chapter'}`:''}.`:'Empty for now. Press “Got it” at the end of a section and its chapter starts to fill with blue.']],
  at(i,s){const k=i%8,top=i>7,c=ch[k],x=(k-3.5)*1.45,none={p:[x,.02,0],s:[.01,.01,.01],c:'neutral',o:0};
   if(s===0)return top?none:{p:[x,0,0],s:[1.35,.5+k*.42,2.2],c:'#96bce0',l:String(k+1)};
   if(s===1){if(top)return none;const g=group[k],q=group.slice(0,k).filter(v=>v===g).length;return{p:[(g-1)*4.1,q*.86,0],s:[2.5,.8,2.2],c:COL[g],l:`${k+1}`,lz:1,...(q===group.filter(v=>v===g).length-1?{l:`${NAME[g]}: ${group.map((v,n)=>v===g?n+1:0).filter(Boolean).join(', ')}`,lz:0}:{})}}
   const H=3.4,f=c.total?c.done/c.total:0;return top?{p:[x,H*f,0],s:f<1?[1.25,H*(1-f),2.1]:[.01,.01,.01],c:'neutral',o:f<1?.38:0,l:String(k+1)}:f?{p:[x,0,0],s:[1.25,H*f,2.1],c:B,l:f===1?`${k+1}`:''}:none}}}
NL2.page({subject:'viz',ch:'home'});NL2.stage('#open','vizhome');

/* ---------- Continue ---------- */
const l=S.last();if(l){const a=$('#h-go');a.href=l.href;a.textContent='Continue where you left off';$('#h-where').hidden=false;$('#h-where').textContent=`${l.page}${l.label&&l.page.indexOf(l.label)<0?'. Section '+l.label:''}`}

/* ---------- Cards. Each has a small raised picture of its chapter ---------- */
const P=(d,f,o='')=>`<path d="${d}" fill="${f}"${o}/>`,T='var(--soft)',M='color-mix(in srgb,var(--accent) 42%,var(--soft))',D='color-mix(in srgb,var(--accent) 70%,var(--soft))',A='var(--accent)';
/* a box: near corner at (x,y), a to the left, b to the right, z up */
const box=(x,y,a,b,z,t=T,m=M,d=D)=>P(`M${x-a} ${y-a/2}L${x} ${y}V${y-z}L${x-a} ${y-a/2-z}z`,m)+P(`M${x} ${y}L${x+b} ${y-b/2}V${y-b/2-z}L${x} ${y-z}z`,d)+P(`M${x} ${y-z}L${x+b} ${y-b/2-z}L${x+b-a} ${y-(a+b)/2-z}L${x-a} ${y-a/2-z}z`,t);
const el=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`,drum=(x,y,r,z,t=T)=>P(`M${x-r} ${y}A${r} ${r/2} 0 0 0 ${x+r} ${y}V${y-z}H${x-r}z`,D)+el(x,y-z,r,r/2,t);
const shade=(x,y,rx,ry)=>el(x,y,rx,ry,'color-mix(in srgb,var(--ink) 12%,transparent)');
const PIC=[
 shade(104,84,70,14)+[0,1,2,3,4].map(i=>el(48+i*26,72-(i%2)*6,10,10,i===3?A:M)+el(45+i*26,68-(i%2)*6,5,4,i===3?D:T)).join('')+[0,1,2,3].map(i=>el(61+i*26,44-(i%2)*6,10,10,M)+el(58+i*26,40-(i%2)*6,5,4,T)).join(''),
 shade(104,90,60,10)+[0,1,2].map(i=>P(`M${62+i*42} 88v-${26+i*8}h4v${26+i*8}z`,D)+el(64+i*42,54-i*8,17,19,i===2?A:M)+el(58+i*42,47-i*8,6,7,i===2?D:T)).join(''),
 shade(104,88,66,12)+`<g opacity=".82">${drum(80,60,38,7,M)}</g><g opacity=".82">${drum(126,68,38,7,D)}</g>`+el(103,60,13,12,A),
 shade(104,86,66,14)+box(96,92,52,30,7)+box(132,74,26,34,7)+box(94,62,24,24,30,A,D,D)+box(140,60,16,16,14),
 shade(104,86,60,14)+drum(92,74,46,12)+P('M92 62L132 50.5A46 23 0 0 1 134 71z',A)+box(162,88,10,10,40)+box(182,78,10,10,24),
 shade(104,92,60,8)+`<text x="112" y="92" text-anchor="middle" font-family="Literata,Georgia,serif" font-weight="600" font-size="96" fill="${D}">Aa</text><text x="106" y="87" text-anchor="middle" font-family="Literata,Georgia,serif" font-weight="600" font-size="96" fill="${A}">Aa</text>`,
 shade(104,90,70,11)+P('M104 90L36 70L42 34L104 54z',T)+P('M104 90L172 70L166 34L104 54z',M)+P('M42 34L104 54L166 34L104 47z',D)+[0,1,2].map(i=>P(`M118 ${64+i*7}l40-12v3l-40 12z`,D)).join('')+P('M50 48l44 14v3l-44-14zM50 56l30 9.500v3l-30-9.500z',A),
 shade(104,88,62,13)+box(100,94,34,50,20)+[[0,0],[1,0],[2,0]].map(([i])=>drum(94+i*17,64-i*8.500,7,5,A)).join('')+[0,1,2].map(i=>drum(78+i*17,56-i*8.500,7,5)).join('')];
const LAB=[shade(104,86,56,13)+[0,1,2].map(i=>drum(84,82-i*20,34,15,i===2?A:T)).join('')+box(160,86,11,11,48)+box(182,76,11,11,28),
 shade(104,86,70,14)+[2,1,0].flatMap(j=>[3,2,1,0].map(i=>box(88+(i-j)*22,92-(i+j)*11,19,19,i===3?16:6,j===1&&i<3?A:T))).join(''),
 shade(104,88,68,13)+box(74,88,30,40,8)+box(160,88,30,40,8,A)+box(116,62,30,40,8)+P('M84 74L134 76',D,` stroke="${D}" stroke-width="4"`)+[0,1,2].map(i=>box(108+i*13,48-i*6.500,8,8,[12,20,30][i],i===2?A:T)).join(''),
 shade(104,88,62,13)+[0,1,2,3].map(i=>box(98+[0,4,-3,2][i],94-i*9,36,54,4,i===3?A:T)).join('')];
const pic=s=>`<svg viewBox="0 0 208 104" aria-hidden="true">${s}</svg>`;
$('#h-cards').innerHTML=site.pages.filter(p=>p.ch).map((p,i)=>{const c=ch[i];return`<a class="h-card" href="${S.url(p.d)}">${pic(PIC[i])}<span class="no">Chapter ${p.ch}</span><b>${esc(p.name)}</b><p>${esc(p.about)}</p><span class="bar"><i style="--w:${c.done/c.total*100}%"></i>${c.done===c.total?'Finished':c.done?`${c.done} of ${c.total} sections done`:`${c.total} sections`}</span></a>`}).join('');
const srs=S.store.get(S.K('srs'))||{},due=Object.values(srs).filter(r=>r&&r.due<=Date.now()).length,ex=S.store.get(S.K('exam-last')),note={practice:[due?`${due} ${due>1?'cards are':'card is'} due today`:'',ex?`Last exam: ${ex.pct}%`:''].filter(Boolean).join('. ')};
$('#h-labs').innerHTML=site.pages.filter(p=>!p.ch).map((p,i)=>`<a class="h-card" href="${S.url(p.d)}">${pic(LAB[i])}<b>${esc(p.name)}</b><p>${esc(p.about)}</p>${note[p.d]?`<span class="bar">${esc(note[p.d])}</span>`:''}</a>`).join('');

/* ---------- Map of ideas: ideas in chapter order, one arc for each link ---------- */
const I=[['bi',1,'Data to strategy','s2','Data becomes information, then knowledge, then a plan. Every chart is a step on this path.'],
 ['pre',1,'Preattentive attributes','s3','Colour, size and position are noticed before you start to think.'],
 ['len',1,'Noticing or measuring','s4','Colour is good for noticing. Length and position are good for comparing amounts.'],
 ['hist',1,'History of charts','s5','Tables, the grid, Playfair’s charts, Minard’s march and Tukey’s box plot.'],
 ['perc',1,'Your brain guesses','s7','Background, depth and light change what we think we see.'],
 ['time',2,'Time on the x-axis','s3','Time runs from left to right, and a line usually suits it.'],
 ['ink',2,'Remove to improve','s4','Take away what shows no data, and the data stands out.'],
 ['pit',2,'Chart clinic','s5','Running totals read as counts, reversed time and other traps.'],
 ['five',3,'Five jobs of colour','s3','Sequential, diverging, categorical, highlight and alert.'],
 ['cvd',3,'Colour vision deficiency','s5','Why red and green can look alike, and who is affected.'],
 ['dash',4,'What a dashboard is','s2','The most important information, seen at a glance.'],
 ['kpi',4,'KPIs','s7','A measure compared with a goal.'],
 ['act',4,'Duell rules','s8','Five checks that a chart leads to action.'],
 ['pie',5,'Pie problems','s1','When slices hide the answer that bars would show.'],
 ['bul',5,'Bullet graphs and slopegraphs','s7','Small, dense charts for a target, or for before and after.'],
 ['type',6,'Type on a dashboard','s7','Fonts, sizes and weights that keep a busy page readable.'],
 ['story',7,'Three stages of a story','s3','Attract attention, engage the reader, then land the punchline.'],
 ['size',8,'Pictures and size','s4','The area of a picture has to match its value.']];
const E=[['pre','five','colour is noticed first'],['pre','dash','make the key number stand out'],['pre','story','the first stage has to catch the eye'],['len','pie','slices are judged by angle, bars by length'],['len','size','area is hard to judge'],['perc','ink','heavy gridlines disturb the eye'],['perc','size','depth changes how big things look'],['hist','ink','Tufte’s clear design'],['hist','dash','Few’s work on simple displays'],['hist','pie','Playfair drew the first pie chart'],['time','pit','reversed time is one of the traps'],['ink','dash','no useless bling'],['five','dash','colour alerts, it does not decorate'],['five','cvd','pick palettes that everyone can read'],['kpi','dash','KPIs decide the layout'],['kpi','bul','a bullet graph shows a KPI and its goal'],['kpi','act','from where to look to what to do'],['pit','act','check the numbers before you act'],['pit','size','two ways a chart can mislead'],['bi','kpi','a goal turns knowledge into a plan'],['bi','story','a story turns a finding into action'],['type','dash','type sets the order of reading'],['act','story','the punchline is a clear next step']];
const list=$('#arc-list'),svgBox=$('#arc-svg'),pos=k=>I.findIndex(i=>i[0]===k);
list.innerHTML=I.map((i,n)=>`<button type="button" aria-label="Chapter ${i[1]}: ${esc(i[2])}"><small>${n&&I[n-1][1]===i[1]?'':i[1]}</small>${esc(i[2])}</button>`).join('');
let now='dash';const draw=()=>{const w=svgBox.clientWidth||150,H=I.length*44,y=n=>n*44+22,arcs=E.map(e=>({on:e.includes(now),a:pos(e[0]),b:pos(e[1])})).sort((p,q)=>p.on-q.on);
 svgBox.innerHTML=`<svg viewBox="0 0 ${w} ${H}" height="${H}">${arcs.map(({on,a,b})=>{const y1=y(Math.min(a,b)),y2=y(Math.max(a,b)),r=Math.min(w-14,(y2-y1)/2*.62+8);return`<path d="M${w-9} ${y1}C${w-9-r*1.3} ${y1} ${w-9-r*1.3} ${y2} ${w-9} ${y2}" fill="none" stroke="${on?'var(--accent)':'var(--grey)'}" stroke-width="${on?3:1.25}"/>`}).join('')}${I.map((i,n)=>`<circle cx="${w-9}" cy="${y(n)}" r="${i[0]===now?7:4.500}" fill="${i[0]===now||E.some(e=>e.includes(now)&&e.includes(i[0]))?'var(--accent)':'var(--grey)'}"/>`).join('')}</svg>`};
const pick=k=>{now=k;const i=I[pos(k)],L=E.filter(e=>e.includes(k)).map(e=>[I[pos(e[0]===k?e[1]:e[0])],e[2]]).sort((a,b)=>I.indexOf(a[0])-I.indexOf(b[0]));press([...list.children],list.children[pos(k)]);[...list.children].forEach((b,n)=>b.classList.toggle('linked',L.some(x=>x[0]===I[n])));
 $('#arc-say').innerHTML=`<h3>${esc(i[2])}</h3><p>${esc(i[4])}</p><ul>${L.map(([o,why])=>`<li><b>Chapter ${o[1]}: ${esc(o[2])}</b>${esc(why[0].toUpperCase()+why.slice(1))}.</li>`).join('')}</ul><a class="n-btn main" href="${S.url('chapter-'+i[1],'#'+i[3])}">Open this section</a>`;draw()};
list.onclick=e=>{const b=e.target.closest('button');b&&pick(I[[...list.children].indexOf(b)][0])};pick(now);new ResizeObserver(draw).observe(svgBox);

/* ---------- Reset: press twice ---------- */
let sure=0;$('#h-reset').onclick=e=>{if(!sure){sure=setTimeout(()=>{sure=0;e.target.textContent='Reset chapter progress'},5000);e.target.textContent='Press again to reset';return}
 S.chapters.forEach(p=>localStorage.removeItem(S.doneKey(p.ch)));S.store.set(S.K('learned'),[]);S.save();location.reload()};
/* coming back with the browser's Back button: show the newest progress */
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
