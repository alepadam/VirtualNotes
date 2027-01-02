/* Big Data home page: the 3D opening, chapter cards with progress, and the practice cards */
{const {$,esc}=NL2,S=NLS,site=NLSITE,ch=S.progress();

/* ---------- 3D opening: the same 24 blocks of data in every state ---------- */
{const B='#3f78b5',O='#e08a35',G='#4f9d78',sum=ch.reduce((a,c)=>a+c.done,0),all=ch.reduce((a,c)=>a+c.total,0),COL=[B,O,G];
 NL_SCENES.bighome={title:'From one pile to the cloud',shape:'box',n:30,turn:-.5,tilt:.42,
  states:[['One pile','Chapter 1. There is more data than one machine can hold or read in time.'],
   ['A cluster','Chapter 2. Hadoop cuts the data into blocks and spreads them over many machines, with copies.'],
   ['Tables','Chapter 3. Hive describes the same files as tables, so that you can ask questions in HiveQL.'],
   ['Memory','Chapter 4. Spark keeps the pieces in memory and works on all of them at the same time.'],
   ['One row','Chapter 5. HBase sorts the rows by key and goes straight to the one you want.'],
   ['Rented','Chapter 6. In the cloud, you rent many machines for an hour and give them back.'],
   ['Your progress',sum?`Blue is what you have finished: ${sum} of ${all} sections.`:'Empty for now. Press “Got it” at the end of a section and its chapter starts to fill with blue.']],
  at(i,s){const gone={p:[0,-.3,0],s:[.01,.01,.01],c:'neutral',o:0};
   if(s===6){const k=i%6,c=ch[k],x=(k-2.5)*1.9,H=3.4,f=c&&c.total?c.done/c.total:0;if(i>11)return gone;return i<6?(f?{p:[x,0,0],s:[1.5,H*f,1.5],c:B}:gone):{p:[x,H*f,0],s:f<1?[1.5,H*(1-f),1.5]:[.01,.01,.01],c:'neutral',o:f<1?.38:0,l:String(k+1)}}
   if(i>23){const k=i-24,x=(k%3-1)*3.6,z=k<3?-1.7:1.7;if(s===1)return{p:[x,0,z],s:[3,.25,2.7],c:'neutral',l:k<3?'':`Node ${k+1}`,low:1};if(s===2)return k<3?{p:[(k-1)*3.6,0,0],s:[3.1,.25,4.6],c:'neutral',l:['sales','users','page views'][k],low:1}:gone;
    if(s===3)return k?gone:{p:[0,0,0],s:[10.6,.3,4.4],c:'#d9bb3e',l:'Memory',low:1};if(s===4)return k<3?{p:[(k-1)*3.6,0,0],s:[3.2,.25,3],c:'neutral',l:`Region ${k+1}`,low:1}:gone;return gone}
   const c=COL[i%3];
   if(s===0)return{p:[(i%2-.5)*1.35,Math.floor(i/4)*.72,(Math.floor(i/2)%2-.5)*1.35],s:[1.28,.66,1.28],c};
   if(s===1){const n=i%6,q=Math.floor(i/6);return{p:[(n%3-1)*3.6+(q%2-.5)*1.3,.27+Math.floor(q/2)*.75,n<3?-1.7:1.7],s:[1.15,.66,1.5],c:COL[(n+q)%3]}}
   if(s===3)return{p:[(i%8-3.5)*1.25,.32,(Math.floor(i/8)-1)*1.35],s:[1.05,.7,1.1],c};
   if(s===4){const g=Math.floor(i/8),r=i%8,hit=i===12;return{p:[(g-1)*3.6,.27+(7-r)*.36,hit?.9:0],s:[2.8,.28,2],c:hit?O:g===1?B:'neutral',l:hit?'found':''}}
   if(s===5){const up=i<6;return{p:[(i%6-2.5)*1.7,0,(Math.floor(i/6)-1.5)*1.7],s:up?[1.3,1.5,1.3]:[1.3,1.1,1.3],c:up?B:'neutral',o:up?1:.45,l:i===0?'always':i===20?'for one hour':''}}
   const t=i%3,r=Math.floor(i/3);return{p:[(t-1)*3.6,.27,(r-3.5)*.54],s:[2.8,.26,.42],c:COL[t]}}}}
NL2.page({subject:'big',ch:'home'});NL2.stage('#open','bighome');

/* ---------- Continue ---------- */
const l=S.last();if(l){const a=$('#h-go');a.href=l.href;a.textContent='Continue where you left off';$('#h-where').hidden=false;$('#h-where').textContent=`${l.page}${l.label&&l.page.indexOf(l.label)<0?'. Section '+l.label:''}`}

/* ---------- Cards. Each has a small raised picture ---------- */
const P=(d,f,o='')=>`<path d="${d}" fill="${f}"${o}/>`,T='var(--soft)',M='color-mix(in srgb,var(--accent) 42%,var(--soft))',D='color-mix(in srgb,var(--accent) 70%,var(--soft))',A='var(--accent)';
/* a box: near corner at (x,y), a to the left, b to the right, z up */
const box=(x,y,a,b,z,t=T,m=M,d=D)=>P(`M${x-a} ${y-a/2}L${x} ${y}V${y-z}L${x-a} ${y-a/2-z}z`,m)+P(`M${x} ${y}L${x+b} ${y-b/2}V${y-b/2-z}L${x} ${y-z}z`,d)+P(`M${x} ${y-z}L${x+b} ${y-b/2-z}L${x+b-a} ${y-(a+b)/2-z}L${x-a} ${y-a/2-z}z`,t);
const el=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`,drum=(x,y,r,z,t=T)=>P(`M${x-r} ${y}A${r} ${r/2} 0 0 0 ${x+r} ${y}V${y-z}H${x-r}z`,D)+el(x,y-z,r,r/2,t);
const shade=(x,y,rx,ry)=>el(x,y,rx,ry,'color-mix(in srgb,var(--ink) 12%,transparent)');
const PIC=[
 shade(104,88,68,13)+[0,1,2,3].map(i=>box(44+i*42,92-i*2,12+i*3,12+i*3,8+i*17,i===3?A:T,M,D)).join(''),
 shade(104,86,74,15)+[[104,44],[62,64],[146,64],[104,86]].map(([x,y],i)=>box(x,y,22,22,14)+box(x,y-14,14,14,10,i===2?T:A,i===2?M:D,D)).join(''),
 shade(104,90,72,12)+[0,1,2].map(i=>box(66+i*42,92-i*11,22,30,8+(i===1?30:0),i===1?A:T,i===1?D:M,D)).join(''),
 shade(104,88,70,14)+box(104,96,62,62,8)+[[104,60],[78,72],[130,72],[104,84]].map(([x,y],i)=>box(x,y,18,18,i===3?24:16,i===3?A:T)).join(''),
 shade(104,90,66,13)+[0,1,2,3,4].map(i=>box(i===2?84:104,96-i*13,46,46,9,i===2?A:T,i===2?D:M,D)).join(''),
 el(74,40,30,20,M)+el(108,30,36,24,M)+el(142,42,28,18,M)+el(104,46,56,14,M)+shade(104,92,60,9)+[0,1,2].map(i=>P(`M${71+i*32} 62h4v10h-4z`,D)+box(74+i*32,94,13,13,14,i===1?A:T)).join('')];
const LAB=[shade(104,88,62,13)+[0,1,2,3].map(i=>box(98+[0,4,-3,2][i],94-i*9,36,54,4,i===3?A:T)).join(''),
 shade(104,88,60,12)+drum(104,72,44,12)+P('M104 60L104 38A44 22 0 0 1 146 54z',A)+box(170,90,9,9,34),
 shade(104,88,70,13)+[0,1,2,3].map(i=>box(56+i*32,92-i*7,14,14,[14,34,22,48][i],i===3?A:T)).join(''),
 shade(104,86,66,14)+P('M40 60L112 24L172 54L100 90z',M)+P('M40 56L112 20L172 50L100 86z',T)+[0,1,2].map(i=>P(`M${62+i*13} ${56+i*7}l${[34,46,24][i]} -${[17,23,12][i]}l5 2.500l-${[34,46,24][i]} ${[17,23,12][i]}z`,i===1?A:D)).join(''),
 shade(104,92,62,9)+P('M42 20H166V88H42z',D)+P('M48 26H160V82H48z',T)+[0,1,2].map(i=>P(`M56 ${34+i*15}l8 5l-8 5z`,A)+P(`M72 ${37+i*15}h${[58,38,70][i]}v5h-${[58,38,70][i]}z`,M)).join(''),
 shade(104,92,62,9)+[6,5,3,2,2].map((n,i)=>P(`M44 ${18+i*14}h${n*20}v9H44z`,i?M:A)).join('')];
const pic=s=>`<svg viewBox="0 0 208 104" aria-hidden="true">${s}</svg>`;
$('#h-cards').innerHTML=site.pages.filter(p=>p.ch).map((p,i)=>{const c=ch[i];return`<a class="h-card" href="${S.url(p.d)}">${pic(PIC[i])}<span class="no">Chapter ${p.ch}</span><b>${esc(p.name)}</b><p>${esc(p.about)}</p><span class="bar"><i style="--w:${c.done/c.total*100}%"></i>${c.done===c.total?'Finished':c.done?`${c.done} of ${c.total} sections done`:`${c.total} sections`}</span></a>`}).join('');
const srs=S.store.get(S.K('srs'))||{},due=Object.values(srs).filter(r=>r&&r.due<=Date.now()).length,ex=S.store.get(S.K('exam-last')),dr=S.store.get(S.K('drill')),hq=S.store.get(S.K('hql-done')),hb=S.store.get(S.K('hbase')),hn=hb&&Array.isArray(hb.done)?hb.done.filter(d=>Array.isArray(d)&&d.every(Boolean)).length:0;
const PR=[['practice/#cards','Flashcards','Every term of the course. A card you know comes back later.',due?`${due} ${due>1?'cards are':'card is'} due today`:''],
 ['practice/#quiz','Quiz and timed exam','Twenty questions with reasons, or an exam against the clock.',ex?`Last exam: ${ex.pct}%`:''],
 ['practice/#drill','Test drill','Chapters 1 and 2, with marks taken away for wrong answers if you like.',dr&&dr.c+dr.w?`${dr.c+dr.w} of ${dr.total} answered, ${Math.round(dr.c/(dr.c+dr.w)*100)}% right`:''],
 ['chapter-3/#s10','HiveQL practice','Seven exercises. Write a query, run it and check your answer.',hq&&hq.length?`${hq.length} of 7 done`:''],
 ['chapter-5/#s11','HBase practice shell','A case study in thirteen tasks. Type real commands and read the answers.',hn?`${hn} of 13 done`:''],
 ['chapter-4/#s8','Word count with PySpark','Put in your own text and step through the program.','']];
$('#h-labs').innerHTML=PR.map(([to,name,about,note],i)=>{const [d,h]=to.split('/');return`<a class="h-card" href="${S.url(d,h)}">${pic(LAB[i])}<b>${esc(name)}</b><p>${esc(about)}</p>${note?`<span class="bar">${esc(note)}</span>`:''}</a>`}).join('');

/* ---------- Reset: press twice ---------- */
let sure=0;$('#h-reset').onclick=e=>{if(!sure){sure=setTimeout(()=>{sure=0;e.target.textContent='Reset chapter progress'},5000);e.target.textContent='Press again to reset';return}
 S.chapters.forEach(p=>localStorage.removeItem(S.doneKey(p.ch)));S.store.set(S.K('learned'),[]);S.save();location.reload()};
/* coming back with the browser's Back button: show the newest progress */
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
