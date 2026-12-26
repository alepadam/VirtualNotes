/* Chapter 5: pie charts and choosing the right chart. Charts, the chart wall and the games. Needs notes.js. */
{const {$,$$,press,plot,svg,esc,quiz}=NL2;

/* ---------- Helpers ---------- */
const B='var(--blue)',O='var(--orange)',G='var(--grey)',I='var(--ink)',M='var(--muted)',P='var(--sheet)';
const sum=a=>a.reduce((x,y)=>x+y,0),cum=a=>a.map((_,i)=>sum(a.slice(0,i)));
const mix=(c,p)=>`color-mix(in srgb,${c} ${p}%,var(--sheet))`;
/* Ten colours for the lessons that need one colour for every slice */
const TEN=['#3f78b5','#e08a35','#4f9d78','#b85c8e','#d9bb3e','#7a6bb5','#8d6b52','#5fb0c4','#c76a5a','#96a24a'];
const txt=(x,y,t,o={})=>`<text x="${x}" y="${y}"${o.a?` text-anchor="${o.a}"`:''}${o.c?` class="${o.c}"`:''}${o.x||''}>${esc(t)}</text>`;
const rect=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${f}" ${o}/>`;
const line=(x1,y1,x2,y2,c=M,w=1,o='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${o}/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pathOf=p=>'M'+p.map(q=>q.map(n=>+n.toFixed(1)).join(' ')).join('L');
const poly=(p,c,w=2)=>`<path d="${pathOf(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* A point on a circle. t is a share of the full turn, from 12 o'clock, clockwise. q below 1 tilts the circle. */
const at=(cx,cy,r,t,q=1)=>[cx+Math.sin(t*2*Math.PI)*r,cy-Math.cos(t*2*Math.PI)*r*q];
const slice=(cx,cy,r,a,b,q=1)=>{const n=Math.max(2,Math.ceil((b-a)*80)),p=[[cx,cy]];for(let i=0;i<=n;i++)p.push(at(cx,cy,r,a+(b-a)*i/n,q));return pathOf(p)+'Z'};
const pie=(cx,cy,r,v,f,gap=1.5)=>{const T=sum(v),c=cum(v);return v.map((x,i)=>`<path d="${slice(cx,cy,r,c[i]/T,(c[i]+x)/T)}" fill="${f(i)}" stroke="var(--sheet)" stroke-width="${gap}" stroke-linejoin="round"/>`).join('')};
/* Names around a pie, on one or two lines, moved apart so that they never overlap */
const around=(cx,cy,r,v,names,q=1,turn=t=>t)=>{const T=sum(v),c=cum(v),L=v.map((x,i)=>{const [X,Y]=at(cx,cy,r,turn((c[i]+x/2)/T),q);return{X,Y,y:Y,right:X>=cx,t:wrap(names[i],cx-r-16,6.9)}}),low=cy+r*q+32,H=l=>l.t.length*15+4;
 [true,false].forEach(s=>{const g=L.filter(l=>l.right===s).sort((a,b)=>a.Y-b.Y);g.forEach((l,i)=>{if(i)l.y=Math.max(l.y,g[i-1].y+(H(g[i-1])+H(l))/2)});for(let i=g.length-1,top=low;i>=0;i--){g[i].y=Math.min(g[i].y,top-H(g[i])/2);top=g[i].y-H(g[i])/2}});
 return L.map(l=>{const x=l.right?cx+r+14:cx-r-14;return line(l.X,l.Y,x-(l.right?3:-3),l.y)+l.t.map((q,j)=>txt(x,l.y+5+(j-(l.t.length-1)/2)*15,q,{a:l.right?'start':'end',c:'k s'})).join('')}).join('')};
/* Sideways bars with the name on the left and the value at the end */
const hbars=(rows,{L=96,max,unit='',row=32,right=44,label,past=0,col=()=>B,extra=()=>'',val=v=>v+unit})=>w=>{const m=max||Math.max(...rows.map(r=>r[1])),k=(w-L-right)/m,h=rows.length*row;
 return svg(w,h+4,rows.map(([n,v],i)=>txt(0,i*row+row/2+5,n)+rect(L,i*row+5,v*k,row-10,col(i,n),'rx="2"')+txt(L+Math.max(v,past)*k+7,i*row+row/2+5,val(v),{c:'k'})).join('')+line(L,0,L,h)+extra(L,k,h),label||rows.map(r=>r[0]+' '+r[1]+unit).join(', '))};
const wrap=(t,w,ch=7.4)=>{const out=[''];t.split(' ').forEach(x=>{const l=out[out.length-1],n=(l+' '+x).trim();if(n.length*ch<=w||!l)out[out.length-1]=n;else out.push(x)});return out};
const fits=(t,w,h)=>{const l=wrap(t,w-10,7.1);return l.every(x=>x.length*7.1<=w-9)&&l.length*17+6<=h?l:null};
const tie=(e,fn)=>{const b=$$('button',$(e));b.forEach((x,i)=>x.onclick=()=>{press(b,x);fn(i)})};
const picks=(el,list,on,fn)=>{$(el).innerHTML=list.map((t,i)=>`<button type="button" aria-pressed="${i===on}">${esc(t)}</button>`).join('');tie(el,fn)};
/* Invented café sales, January to June, in RM thousand. The same numbers as Chapter 3. */
const SALES={'Mid Valley':[58,60,59,62,61,63],Bangsar:[22,25,31,38,46,55],'UM Campus':[44,46,45,47,44,46],Kerinchi:[35,34,37,36,39,40],Subang:[30,31,29,32,30,31],Cheras:[27,26,28,25,26,24],Gombak:[18,19,17,18,16,17]},OUT=Object.keys(SALES);

/* ---------- Small pictures of all chart types, 120 by 80 ---------- */
const col=(v,f,x0=12,bw=14,g=6)=>v.map((q,i)=>rect(x0+i*(bw+g),68-q,bw,q,f(i))).join('')+line(8,68,112,68);
const cells=n=>{let s='';for(let r=0;r<4;r++)for(let c=0;c<6;c++){const v=[[1,2,8,3,2,1],[1,3,7,4,3,2],[2,4,9,5,3,1],[1,2,5,6,6,5]][r][c];s+=rect(10+c*17,10+r*15.5,15,13.5,mix('var(--blue)',8+v*(n?4:10)))+(n?`<text x="${17.5+c*17}" y="${20.5+r*15.5}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--ink)">${v}</text>`:'')}return s};
const boxT=(x,a,b,m,c,d)=>line(x,a,x,d,I,1.5)+rect(x-9,b,18,c-b,B)+line(x-9,m,x+9,m,P,2.5);
const PIC={
 bar:()=>col([54,42,33,24,14],i=>i?G:B),
 lollipop:()=>[54,42,33,24,14].map((v,i)=>line(18+i*21,68,18+i*21,68-v,i?M:B,2)+dot(18+i*21,68-v,5,i?G:B)).join('')+line(8,68,112,68),
 dot:()=>[[90,60],[74,52],[62,40],[44,30]].map(([a,b],i)=>line(10,16+i*16,110,16+i*16,'var(--rule)')+dot(b,16+i*16,4.5,G)+dot(a,16+i*16,4.5,B)).join(''),
 bullet:()=>[0,1,2].map(i=>{const y=11+i*21,a=[80,55,66][i],t=[70,66,60][i];return rect(10,y,100,15,mix(I,12))+rect(10,y,62,15,mix(I,20))+rect(10,y,34,15,mix(I,32))+rect(10,y+5,a,5,B)+rect(10+t,y+2,2.5,11,I)}).join(''),
 diverge:()=>[38,24,10,-14,-30].map((v,i)=>rect(v<0?60+v:60,10+i*12.5,Math.abs(v),9,v<0?O:B)).join('')+line(60,6,60,74),
 highlight:()=>cells(1),heat:()=>cells(0),
 line:()=>poly([[10,54],[30,50],[50,52],[70,42],[90,30],[110,16]],B,2.5)+poly([[10,38],[30,42],[50,39],[70,44],[90,41],[110,45]],G)+line(8,68,112,68),
 slope:()=>line(28,8,28,72)+line(92,8,92,72)+[[24,22,G],[36,40,G],[48,56,G],[60,14,B]].map(([a,b,c])=>line(28,a,92,b,c,c===B?3:2)+dot(28,a,3,c)+dot(92,b,3,c)).join(''),
 spark:()=>[0,1,2].map(i=>rect(10,16+i*20,30,5,G)+poly([[8,4,9,6,2,1],[3,5,4,6,5,7],[2,3,7,4,8,6]][i].map((v,j)=>[50+j*8,14+i*20+v]),B,1.8)+rect(98,16+i*20,12,5,I)).join(''),
 area:()=>`<path d="M10 68V50L30 44 50 47 70 34 90 28 110 16V68Z" fill="${B}"/>`+line(8,68,112,68),
 gantt:()=>[[10,34],[26,30],[44,40],[70,24],[88,22]].map(([x,w],i)=>rect(x,10+i*13,w,8.5,i===2?B:G,'rx="2"')).join('')+line(8,75,112,75),
 stacked:()=>[[24,16,10],[30,12,14],[20,20,8],[34,14,12]].map((v,i)=>{let y=68;return v.map((q,j)=>{y-=q;return rect(16+i*24,y,17,q-1.2,[B,O,G][j])}).join('')}).join('')+line(8,68,112,68),
 treemap:()=>[[10,10,46,60,100],[58,10,30,34,70],[90,10,20,34,50],[58,46,24,24,55],[84,46,14,24,35],[100,46,10,11,25],[100,59,10,11,18]].map(r=>rect(r[0],r[1],r[2],r[3],mix('var(--blue)',r[4]))).join(''),
 waterfall:()=>[[56,56,G],[56,16,O],[40,12,O],[42,14,B],[42,42,G]].map(([t,h,c],i)=>rect(12+i*20,68-t,15,h,c)).join('')+line(8,68,112,68),
 hist:()=>[8,18,34,50,54,40,22,10].map((v,i)=>rect(12+i*12,68-v,11.3,v,B)).join('')+line(8,68,112,68),
 box:()=>boxT(25,14,26,36,48,64)+boxT(60,8,18,26,40,56)+boxT(95,26,36,48,56,70),
 jitter:()=>{let s='';[56,42,28,18].forEach((y,r)=>{for(let i=0;i<[16,11,7,3][r];i++)s+=dot(14+((i*37+r*11)%93),y+((i*7)%5)-2,2.6,B)});return s},
 scatter:()=>[[18,60],[26,52],[34,56],[42,46],[50,48],[56,36],[66,40],[74,28],[84,30],[94,18],[102,22]].map((q,i)=>dot(...q,[3,4,5][i%3],i===9?O:B)).join('')+line(8,70,112,70)+line(8,8,8,70),
 choropleth:()=>['M12 20 40 10 52 24 44 42 18 44Z|60','M40 10 78 12 82 30 52 24Z|25','M52 24 82 30 76 52 44 42Z|85','M82 30 78 12 106 20 108 46 76 52Z|40','M18 44 44 42 76 52 62 72 26 66Z|15','M76 52 108 46 100 68 62 72Z|65'].map(q=>{const[d,p]=q.split('|');return`<path d="${d}" fill="${mix('var(--blue)',+p)}" stroke="var(--sheet)" stroke-width="1.5"/>`}).join(''),
 symbol:()=>`<path d="M10 24 40 9 82 12 110 26 104 62 62 73 20 64Z" fill="${mix(I,12)}"/>`+dot(36,34,10,B)+dot(66,28,6,B)+dot(84,46,13,B)+dot(50,56,5,B),
 sankey:()=>[['M12 10C40 10 40 8 62 8V34C40 34 40 36 12 36Z',B],['M12 36C40 36 40 50 62 50V70C40 70 40 56 12 56Z',O],['M66 8C88 8 88 10 108 10V24C88 24 88 22 66 22Z',B],['M66 22C88 22 88 34 108 34V46C88 46 88 34 66 34Z',B],['M66 50C88 50 88 46 108 46V66C88 66 88 70 66 70Z',O]].map(([d,c])=>`<path d="${d}" fill="${c}" opacity=".55"/>`).join('')+[[8,10,46],[62,8,26],[62,50,20],[108,10,14],[108,34,32]].map(([x,y,h])=>rect(x,y,4,h,I)).join(''),
 flow:()=>rect(6,8,108,31,mix(I,8))+rect(6,42,108,31,mix(I,14))+rect(12,15,24,16,B,'rx="3"')+rect(48,15,24,16,B,'rx="3"')+rect(48,49,24,16,O,'rx="3"')+rect(84,49,24,16,O,'rx="3"')+line(36,23,46,23,I,2)+line(60,31,60,47,I,2)+line(72,57,82,57,I,2),
 control:()=>line(8,16,112,16,O,1.5,'stroke-dasharray="4 3"')+line(8,64,112,64,O,1.5,'stroke-dasharray="4 3"')+line(8,40,112,40,M)+poly([[10,42],[23,34],[36,46],[49,38],[62,50],[75,36],[88,44],[101,9]],B)+dot(101,9,4,O),
 bubble:()=>dot(32,42,23,B)+dot(75,38,17,G)+dot(103,56,11,G)+dot(100,22,8,G),
 rings:()=>[[32,.7,B],[23,.55,G],[14,.4,G]].map(([r,t,c])=>`<circle cx="60" cy="40" r="${r}" fill="none" stroke="${c}" stroke-width="6.5" stroke-dasharray="${2*Math.PI*r*t} 999" transform="rotate(-90 60 40)"/>`).join(''),
 donut:()=>pie(60,40,32,[35,26,21,18],i=>TEN[i])+dot(60,40,16,P),
 pie:()=>pie(60,40,32,[35,26,21,18],i=>TEN[i]),
 cloud:()=>[['coffee',42,44,21,B],['milk',92,32,14,M],['toast',84,58,17,M],['tea',28,66,12,M],['rice',58,18,12,M]].map(([t,x,y,s,c])=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="600" text-anchor="middle" fill="${c}">${t}</text>`).join('')
};
const pic=(k,label)=>`<svg viewBox="0 0 120 80" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}>${PIC[k]()}</svg>`;

/* ---------- 5.4 data first: the tables must exist before the page is set up ---------- */
/* key, name, encodes with, use it for, take care, jobs, sizes (1: one or two, 2: 3 to 12, 3: 13 to 50, 4: hundreds) */
const CAT=[['Comparing amounts',[
 ['bar','Bar chart','Length from a common baseline','Precise comparison of categories','Start at zero. Sort it. Horizontal bars suit long names','amount target','123'],
 ['lollipop','Lollipop chart','Length and the position of the dot','The same as a bar, with less ink','The centre of the dot is the value','amount','23'],
 ['dot','Dot plot','Position','Comparing values, or several values per row','Can use a scale that does not start at zero','amount','23'],
 ['bullet','Bullet graph','Length, position and colour','Actual against target, with performance bands','Explain it once to new readers','target','123'],
 ['diverge','Diverging bar','Length from a midpoint','Positive and negative, agree and disagree','Precise within one side, rougher across the two sides','amount','23'],
 ['highlight','Highlight table','Colour and numbers','Exact values, plus a quick pattern','Keep the numbers readable on dark cells','amount','23'],
 ['heat','Heat map','Colour in a grid, without numbers','Patterns over two categories, such as day and hour','Not for exact values','amount time','23']]],
['Change over time',[
 ['line','Line chart','Position','Trends. Time runs along the horizontal axis, oldest on the left','Too many lines turn into spaghetti','time','12'],
 ['slope','Slopegraph','Position and slope','Change between two points in time, or in rank','Everything between the two points is hidden','time','2'],
 ['spark','Sparkline','Position, at word size','A trend inside a table or a sentence','Shows shape, not exact values','time','123'],
 ['area','Area chart','Height and filled area','One total over time','Stacked areas are hard to compare above the first','time','1'],
 ['gantt','Gantt chart','Length and position','Tasks with a start and an end','Shows schedule, not effort','time','23']]],
['Parts of a whole',[
 ['stacked','Stacked bar','Length and colour','A total and its parts','Only the segment on the baseline can be compared precisely. Few segments','parts','12'],
 ['treemap','Treemap','Size and colour','A hierarchy, or very many categories','Small boxes have no room for labels','parts amount','34'],
 ['waterfall','Waterfall','Height and colour','How increases and decreases lead from a start to an end','Label the start and the end clearly','parts','2']]],
['Distribution and relationship',[
 ['hist','Histogram','Height of bins','The shape of one variable’s distribution','Bars sit close together. The bin width changes the shape. It is not usually turned sideways','dist','1'],
 ['box','Box plot','Position and length','Comparing the distributions of groups','Explain it to a general audience','dist','123'],
 ['jitter','Dot plot with jitter','Position, with a small random offset','Seeing every point when many overlap','Do not jitter so much that it looks like data','dist','12'],
 ['scatter','Scatter plot','Position on two axes, size for a third measure','The relationship between two measures','A pattern does not prove a cause','rel','1234']]],
['Place, flow and process',[
 ['choropleth','Choropleth map','Colour by area','Rates by region','Big regions look more important. Use rates, not totals','place','234'],
 ['symbol','Symbol or dot map','Position and size','Amounts at places','Symbols overlap','place','1234'],
 ['sankey','Sankey','Band width','Flow between stages','Too many bands become a tangle','flow','2'],
 ['flow','Flow chart, swimlane','Boxes, arrows, lanes','Steps, and who does them','It shows a process, not amounts','flow','123'],
 ['control','Control chart','Position and limits','Checking whether a process is stable (statistical process control)','Limits come from the process, not from a wish','flow time','1']]],
['Not recommended for careful comparison',[
 ['bubble','Bubble chart (circles only)','Area','','Bars or a dot plot','',''],
 ['rings','Concentric circles','Arc and area','','Bars. Outer rings look longer for the same value','',''],
 ['donut','Donut','Arc and area','','Bars, or a single labelled number','',''],
 ['pie','Pie','Angle, area and arc','','Sorted bars or a 100% stacked bar','',''],
 ['cloud','Word cloud','Size of words','','Sorted bars of word counts (see Chapter 6)','','']]]];
const ALL=CAT.flatMap(g=>g[1]),NAME=Object.fromEntries(ALL.map(c=>[c[0],c[1]]));
$('#cat').innerHTML=CAT.map(([t,l],g)=>{const no=g===5;return`<h3>${t}</h3><table class="n-stack"><thead><tr><th>Chart</th><th>Encodes with</th>${no?'<th>Use this instead</th>':'<th>Use it for</th><th>Take care</th>'}</tr></thead><tbody>${l.map(c=>`<tr><td class="name">${c[1]}</td><td>${c[2]}</td>${no?'':`<td>${c[3]}</td>`}<td>${c[4]}</td></tr>`).join('')}</tbody></table>`}).join('');

NL2.page({subject:'viz',ch:5});
NL2.stage('#open','viz5');

/* ---------- 5.1 ---------- */
const DIG=[10,18,28,34,18,23,19,17,22,15];
plot('#f1a',w=>{const r=Math.min(w/2-26,118),h=2*r+52,cx=w/2,cy=h/2,c=cum(DIG);return svg(w,h,pie(cx,cy,r,DIG,i=>TEN[i])+DIG.map((v,i)=>{const p=at(cx,cy,r+14,(c[i]+v/2)/204);return txt(p[0],p[1]+5,i,{a:'middle',c:'k'})}).join(''),'A pie of ten digits. The slices for 4 and 6 look the same size')});
plot('#f1b',w=>{const h=288,b=w/10,k=218/34;return svg(w,h,DIG.map((v,i)=>rect(i*b+3,250-v*k,b-6,v*k,i===6?B:i===4?O:G,'rx="2"')+txt(i*b+b/2,250-v*k-7,v,{a:'middle',c:i===4||i===6?'k':''})+txt(i*b+b/2,270,i,{a:'middle',c:'k'})).join('')+line(0,250,w,250),'Bars for ten digits. The digit 6 has 19 and the digit 4 has 18')});

/* Straighten the pie: every slice glides into a bar */
{const F=[['Apples',26,1,'#e08a35'],['Oranges',18,3,'#d9bb3e'],['Bananas',35,0,'#6d9fd0'],['Grapes',21,2,'#a99be0']],c=cum(F.map(f=>f[1]));let t=0;
 const d=plot('#morph',w=>{const h=300,r=Math.min(118,w/2-54),cx=w/2,cy=145,bw=Math.min(74,w/4-14),ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},e=ease(t*2),f=ease(t*2-1),base=262,N=40;let s='';
  /* First half: each slice turns to stand upright over its place. Second half: the wedge becomes a bar. */
  F.forEach(([n,v,rk,hue],i)=>{const a=c[i]/100,z=(c[i]+v)/100,x=w/2+(rk-1.5)*(bw+14)-bw/2,H=v*6.4,mid=(a+z)/2,up=mid>.5?1:0,turn=(up-mid)*e,ax=cx+(x+bw/2-cx)*e,ay=cy+(base-cy)*e,k=1-.5*e;
   const p=[[ax,ay]],q=[[x,base]];for(let j=0;j<=N;j++){p.push(at(ax,ay,r*k,a+(z-a)*j/N+turn));q.push([x+bw*j/N,base-H])}p.push([ax,ay]);q.push([x+bw,base]);
   const m=p.map((o,j)=>[o[0]+(q[j][0]-o[0])*f,o[1]+(q[j][1]-o[1])*f]),L0=at(cx,cy,r+26,mid),lx=L0[0]+(x+bw/2-L0[0])*e,ly=L0[1]+5+(base+20-L0[1]-5)*e;
   s+=`<path d="${pathOf(m)}Z" fill="${hue}" stroke="var(--sheet)" stroke-width="2"/>`+txt(lx,ly,n,{a:'middle',c:'k'})+(t>.97?txt(x+bw/2,base-H-8,v+'%',{a:'middle',c:'k'}):'')});
  return svg(w,h,s+(t>.97?line(0,262,w,262):''),t>.97?'Sorted bars: bananas 35%, apples 26%, grapes 21%, oranges 18%':'A pie with four slices: apples, oranges, bananas and grapes')});
 const say=()=>$('#msay').textContent=t<.05?'Bananas are clearly first. But is second place apples or grapes?':t<.97?'The slices leave the centre and stand up. Watch the curved edges become level tops.':'Apples are second, with 26% against 21% for grapes. Same data, one baseline, no guessing.';say();
 $('#mr').oninput=e=>{t=e.target.value/100;d();say()}}

$('#f1c').innerHTML=[25,50,75,37].map(v=>`<div><svg viewBox="0 0 120 120" role="img" aria-label="One slice of ${v}%">${pie(60,60,56,[v,100-v],i=>i?G:v===37?O:B)}</svg>${v}%</div>`).join('');

/* Which is bigger? The same five pairs, first as slices and then as bars */
{const Q=[{p:[22,20],f:[17,25,16],r:.1},{p:[15,17],f:[24,14,30],r:.55},{p:[26,24],f:[12,21,17],r:.3},{p:[12,13],f:[31,18,26],r:.8},{p:[19,18],f:[22,13,28],r:.05}],el=$('#g1');let n,hit;
 const RUN=[...Q.map(q=>({...q,v:q.p,bar:0})),...[2,4,0,3,1].map(i=>({...Q[i],v:[Q[i].p[1],Q[i].p[0]],bar:1}))];
 const show=()=>{const q=RUN[n],v=q.v,vals=[q.f[0],v[0],q.f[1],v[1],q.f[2]],nm=['','A','','B',''],f=i=>i===1?B:i===3?O:G;
  el.innerHTML=`<p class="q"><b>${q.bar?'Bars':'Slices'}, pair ${n%5+1} of 5.</b> Which is bigger, A or B?</p><div class="g"></div><div class="n-pick"><button type="button">A is bigger</button><button type="button">B is bigger</button></div>`;
  plot(el.querySelector('.g'),w=>{const h=230;if(q.bar){const b=Math.min(56,w/6),x0=w/2-b*2.9;return svg(w,h,vals.map((x,i)=>rect(x0+i*b*1.2,196-x*5.6,b,x*5.6,f(i),'rx="2"')+(nm[i]?txt(x0+i*b*1.2+b/2,216,nm[i],{a:'middle',c:'k'}):'')).join('')+line(x0-8,196,x0+b*5.8+8,196),'Five bars. Two are marked A and B')}
   const c=cum(vals),r=100,T=sum(vals);return svg(w,h,vals.map((x,i)=>`<path d="${slice(w/2,112,r,q.r+c[i]/T,q.r+(c[i]+x)/T)}" fill="${f(i)}" stroke="var(--sheet)" stroke-width="2"/>`+(nm[i]?(p=>txt(p[0],p[1]+6,nm[i],{a:'middle',c:'inv'}))(at(w/2,112,r*.66,q.r+(c[i]+x/2)/T)):'')).join(''),'A pie with five slices. Two are marked A and B')});
  $$('button',el).forEach((b,i)=>b.onclick=()=>{if((v[0]>v[1])===(i===0))hit[q.bar]++;n++;n<10?show():end();el.querySelector('button').focus({preventScroll:true})})};
 const end=()=>{const [a,b]=hit;el.innerHTML=`<p class="q">Your two scores</p><div class="g"></div><p class="live" aria-live="polite">${a<b?'You did better with bars. Nothing about the numbers changed, only the job you gave your eyes.':a===b?'The same score both times. Did the bars take less effort?':'You did better with slices this time. A guess is right half the time, so try once more.'} The pairs were 22 and 20, 15 and 17, 26 and 24, 12 and 13, 19 and 18.</p><button type="button" class="n-btn">Play again</button>`;
  plot(el.querySelector('.g'),hbars([['Slices',a],['Bars',b]],{L:64,max:5,right:70,val:v=>v+' of 5',col:i=>i?B:G}));el.querySelector('.n-btn').onclick=go};
 const go=()=>{n=0;hit=[0,0];show()};go()}

/* ---------- 5.2 ---------- */
/* Rescue the pie: name, favourite (one answer), all drinks bought (many answers) */
{const D=[['Milo',16,38],['Water',1,28],['Teh tarik',31,62],['Latte',7,24],['Sirap',5,15],['Kopi',24,51],['Green tea',4,14],['Juice',3,11],['Iced lemon tea',9,29]],on=Array(9).fill(false);
 const R={2:['Total is 100%','Now each customer names one favourite drink, so the slices share one whole. Before, people could tick several drinks.'],3:['Few categories','Five small drinks join into “Other”, and the label says how many are inside.'],4:['Start at 12, clockwise','The first slice now starts straight up, where the eye expects it.'],5:['Largest first','The slices go from largest to smallest, with “Other” last.'],6:['Label with percentages','Names and values sit beside the slices, so the colour key is gone.'],7:['No 3D','Without the tilt, front slices stop looking bigger than they are.'],8:['Keep it simple','The slices are back together. The shine and the shadow are gone.'],1:['Don’t use a pie','Now it is a sorted bar chart. Every difference can be seen, and one colour is enough.']},ORD=[2,3,4,5,6,7,8,1];
 const d=plot('#resc',w=>{let v=D.map(([n,a,b],i)=>[n,on[2]?a:b,TEN[i]]);const other=x=>+(x[0].startsWith('Other'));
  if(on[3]){const big=['Teh tarik','Kopi','Milo','Iced lemon tea'],o=v.filter(x=>!big.includes(x[0]));v=[...v.filter(x=>big.includes(x[0])),['Other (5 drinks)',sum(o.map(x=>x[1])),'var(--grey)']]}
  if(on[5]||on[1])v=v.slice().sort((a,b)=>other(a)-other(b)||b[1]-a[1]);
  if(on[1])return hbars(v.map(x=>[x[0],x[1]]),{L:118,unit:'%',row:on[3]?42:32})(w);
  const vals=v.map(x=>x[1]),T=sum(vals),c=cum(vals),q=on[7]?1:.52,lab=on[6],r=lab?Math.max(60,Math.min(104,w/2-108)):Math.min(118,w/2-24),cx=w/2,cy=on[7]?150:120,dep=on[7]?0:26,turn=t=>on[4]?t:.21-t;
  const off=i=>on[8]?[0,0]:(p=>[p[0]*13,p[1]*13*q])(at(0,0,1,turn((c[i]+vals[i]/2)/T)));
  const S=(i,dy)=>{const a=turn(c[i]/T),b=turn((c[i]+vals[i])/T),o=off(i);return slice(cx+o[0],cy+o[1]+dy,r,Math.min(a,b),Math.max(a,b),q)};
  let s=on[8]?'':`<ellipse cx="${cx+10}" cy="${cy+dep+16}" rx="${r+16}" ry="${(r+12)*q}" fill="#0002"/>`;
  for(let y=dep;y>0;y-=2)s+=v.map((x,i)=>`<path d="${S(i,y)}" fill="color-mix(in srgb,${x[2]} 68%,#000)"/>`).join('');
  s+=v.map((x,i)=>`<path d="${S(i,0)}" fill="${x[2]}" stroke="var(--sheet)" stroke-width="1.5" stroke-linejoin="round"/>`).join('');
  if(!on[8])s+=`<defs><linearGradient id="gl" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><ellipse cx="${cx}" cy="${cy-r*q*.18}" rx="${r*.88}" ry="${r*q*.78}" fill="url(#gl)"/>`;
  let h;
  if(lab){s+=around(cx,cy,r+(on[8]?3:16),vals,v.map(x=>x[0].replace('(5 drinks)','(5)')+' '+x[1]+'%'),q,turn);h=cy+r*q+dep+50}
  else{const y0=cy+r*q+dep+44;v.forEach((x,i)=>{const X=i%2*(w/2),Y=y0+(i>>1)*21;s+=rect(X,Y-11,12,12,x[2])+txt(X+19,Y,x[0],{c:'s'})});h=y0+Math.ceil(v.length/2)*21}
  return svg(w,h,s,'Café drinks as a pie. Rules switched on: '+(ORD.filter(k=>on[k]).join(', ')||'none'))});
 $('#rb').innerHTML=ORD.map(k=>`<button type="button" data-k="${k}" aria-pressed="false">${k}. ${R[k][0]}</button>`).join('');
 const btn=k=>$(`#rb [data-k="${k}"]`),say=t=>$('#rsay').textContent=t,left=()=>ORD.filter(x=>!on[x]).length,flip=(k,v)=>{on[k]=v;btn(k).setAttribute('aria-pressed',v);d();$('#rnext').disabled=!left();say(v?`Rule ${k}. ${R[k][1]}`:`Rule ${k} is off again. Rules still broken: ${left()}.`)};
 const start='All eight rules are broken. Which drink is the favourite?';say(start);
 $('#rb').onclick=e=>{const b=e.target.closest('button');if(b)flip(+b.dataset.k,!on[b.dataset.k])};$('#rnext').onclick=()=>{const k=ORD.find(x=>!on[x]);k&&flip(k,true)};$('#rreset').onclick=()=>{ORD.forEach(k=>{on[k]=false;btn(k).setAttribute('aria-pressed',false)});$('#rnext').disabled=false;d();say(start)}}

const CAN=[['Palin',70],['Huckabee',63],['Romney',60]];
plot('#f2a',w=>{const r=Math.min(105,w/2-20),cx=w/2,cy=r+6,c=cum([70,63,60]);return svg(w,2*r+14,pie(cx,cy,r,[70,63,60],i=>[O,B,G][i],2)+CAN.map(([n,v],i)=>{const p=at(cx,cy,r*.58,(c[i]+v/2)/193),k=i===2?'k':'inv';return txt(p[0],p[1],n,{a:'middle',c:k})+txt(p[0],p[1]+18,v+'%',{a:'middle',c:k})}).join(''),'A pie with three slices labelled 70%, 63% and 60%, which add up to 193%')});
plot('#f2b',w=>{const L=78,W=w-L-46;return svg(w,190,CAN.map(([n,v],i)=>{const y=14+i*50;return txt(0,y+20,n)+rect(L,y,W,28,mix(I,10),'rx="3"')+rect(L,y,W*v/100,28,B,'rx="3"')+txt(L+W+7,y+20,v+'%',{c:'k'})}).join('')+txt(L,176,'0%')+txt(L+W,176,'100%',{a:'end'}),'Three bars, each measured out of 100%: Palin 70%, Huckabee 63%, Romney 60%')});

/* Cookie pie: one drawing pattern for each cookie */
const COOK=[['Thin Mints',25],['Samoas',19],['Tagalongs',13],['Do-si-dos',11],['Trefoils',9],['Other',23]];
plot('#f2c',w=>{const r=Math.max(72,Math.min(108,w/2-96)),cx=w/2,cy=r+34,v=COOK.map(c=>c[1]),c=cum(v),F=['#4a3128','#c98d4e','#7b4a2c','#ddb277','#efd092','#cbbfae'],ring=(k,col,sw,o='')=>`<circle cx="${cx}" cy="${cy}" r="${r*k}" fill="none" stroke="${col}" stroke-width="${sw}" ${o}/>`,crumb=(n,a,b,z,col)=>[...Array(n).keys()].map(k=>{const p=at(cx,cy,r*(.25+.7*((k*.618)%1)),a+(b-a)*((k*.7549)%1));return dot(p[0],p[1],z,col)}).join('');
 const S=i=>slice(cx,cy,r,c[i]/100,(c[i]+v[i])/100),deco=[()=>crumb(26,0,.25,2.6,'#6b4a3c'),()=>[.5,.65,.8,.95].map(k=>ring(k,'#4a2c1b',5)).join(''),()=>ring(.7,'#99623d',7),()=>crumb(24,.57,.68,1.8,'#a87434'),()=>ring(.86,'#c79f58',3,'stroke-dasharray="5 5"')+ring(.5,'#c79f58',3),()=>''];
 return svg(w,2*r+76,`<defs>${v.map((_,i)=>`<clipPath id="ck${i}"><path d="${S(i)}"/></clipPath>`).join('')}</defs>`+v.map((_,i)=>`<path d="${S(i)}" fill="${F[i]}"/><g clip-path="url(#ck${i})">${deco[i]()}</g><path d="${S(i)}" fill="none" stroke="var(--sheet)" stroke-width="3" stroke-linejoin="round"/>`).join('')+around(cx,cy,r+2,v,COOK.map(k=>k[0]+' '+k[1]+'%')),'A pie made to look like cookies: '+COOK.map(k=>k.join(' ')+'%').join(', '))});
plot('#f2d',hbars(COOK,{L:90,unit:'%',row:42,col:i=>i===5?G:B}));

plot('#f2e',w=>{const h=350,k=Math.min(4.4,w/78),A=[['Gombak',.62,.13,.75],['UM Campus',.37,.32,.7],['Bangsar',.65,.44,.8],['Kerinchi',.29,.66,.6],['Mid Valley',.58,.77,.55],['Cheras',.87,.7,.5],['Subang',.1,.44,.65]];
 return svg(w,h,rect(0,0,w,h,'var(--soft)','rx="10"')+`<path d="M${w*.78} 0C${w*.7} ${h*.25} ${w*.9} ${h*.4} ${w*.76} ${h*.6}S${w*.4} ${h*.9} ${w*.42} ${h}" fill="none" stroke="${mix('var(--blue)',28)}" stroke-width="9"/><path d="M0 ${h*.24}C${w*.3} ${h*.6} ${w*.6} ${h*.55} ${w} ${h*.9}M${w*.45} 0C${w*.4} ${h*.3} ${w*.55} ${h*.6} ${w*.2} ${h}" fill="none" stroke="var(--sheet)" stroke-width="6"/>`+A.map(([n,x,y,d])=>{const v=SALES[n][5],r=Math.sqrt(v)*k,X=x*w,Y=y*h;return pie(X,Y,r,[d,1-d],i=>i?O:B,1.5)+`<g style="paint-order:stroke" stroke="var(--soft)" stroke-width="4">${txt(X,Y+r+16,n,{a:'middle',c:'k s'})}${txt(X,Y+r+31,'RM'+v+'k',{a:'middle',c:'s'})}</g>`}).join(''),'A simple map with a pie for each of seven outlets. Mid Valley has the largest circle, with 63 thousand')});

/* ---------- 5.3 ---------- */
{const F=[['Bananas',23],['Apples',17],['Grapes',14],['Oranges',12]],PC=[35,26,21,18],cc=['#6d9fd0','#e08a35','#a99be0','#d9bb3e'];let q=0;const DARK='style="fill:#1d1a24;font-weight:600"';
 plot('#f3p',w=>{const r=Math.min(w/2-6,104),o=[1,3,0,2],v=o.map(i=>F[i][1]),c=cum(v);return svg(w,2*r+10,pie(w/2,r+4,r,v,i=>cc[o[i]])+v.map((x,i)=>{const p=at(w/2,r+4,r*.62,(c[i]+x/2)/66);return`<text x="${p[0]}" y="${p[1]+4}" text-anchor="middle" ${DARK}>${F[o[i]][0]}</text>`}).join(''),'A pie of four fruits without values')});
 const OV=[[28,30,31,33,35],[30,29,28,27,26],[20,20,21,21,21],[22,21,20,19,18]];
 const QS=[['Which sold most?','Sorted bars','Bananas sold most, by a clear margin. Sorting puts the answer at the top.',hbars(F,{L:72,row:44,col:i=>i?G:B})],
  ['Did each meet the target?','Bars with a target line at 16','Bananas beat the target by 7 and apples by 1. Grapes and oranges missed. One line answers it for all four.',hbars(F,{L:72,row:44,right:92,past:16,col:i=>i<2?B:O,val:v=>v+(v>16?`, +${v-16}`:`, −${16-v}`),extra:(L,k,h)=>line(L+16*k,0,L+16*k,h,I,3)})],
  ['What share is each?','One 100% stacked bar','35%, 26%, 21% and 18%. One bar is one whole, so the parts must add up to 100%.',w=>{const c=cum(PC);return svg(w,130,PC.map((p,i)=>rect(c[i]*w/100,34,p*w/100-2,64,cc[i])+`<text x="${(c[i]+p/2)*w/100}" y="72" text-anchor="middle" ${DARK}>${p}%</text>`+txt((c[i]+p/2)*w/100,118,F[i][0],{a:'middle',c:'s'})).join('')+txt(0,24,'0%')+txt(w,24,'100%',{a:'end'}),'One bar split into bananas 35%, apples 26%, grapes 21%, oranges 18%')}],
  ['How did the shares change?','Lines over five days','Bananas rose from 28% to 35%. Apples and oranges slipped. The slopes give the direction for each fruit. The fruit numbers from Monday to Thursday are invented, so that there is a trend to show.',w=>{const X=i=>30+i*(w-30-98)/4,Y=v=>222-(v-15)*9.5;return svg(w,254,OV.map((v,i)=>poly(v.map((y,j)=>[X(j),Y(y)]),i?G:B,i?2.2:3.5)+txt(X(0)-7,Y(v[0])+5,v[0],{a:'end',c:i?'':'k'})+txt(X(4)+8,Y(v[4])+5,F[i][0]+' '+v[4]+'%',{c:i?'':'k'})).reverse().join('')+['Mon','Tue','Wed','Thu','Fri'].map((t,i)=>txt(X(i),248,t,{a:'middle',c:'s'})).join(''),'Share by day. Bananas rise from 28% to 35%, apples fall from 30% to 26%, grapes stay near 21%, oranges fall from 22% to 18%')}]];
 const d=plot('#f3q',w=>QS[q][3](w)),set=i=>{q=i;$('#fqt').textContent=QS[i][1];$('#fqs').textContent=QS[i][2];d()};picks('#fq',QS.map(x=>x[0]),0,set);set(0)}

/* Energy bill */
{const U=['Lighting','Other','Food storage','Heating','Water and laundry','Cooking'],E=[34,39,17,34,11,4],A=[0,0,0,55,4,1],UC=['#d9bb3e','#8d8896','#4f9d78','#e08a35','#5fb0c4','#b85c8e'],T=U.map((_,i)=>E[i]+A[i]);let hot=false;
 $('#f3e').innerHTML=[['Total bill, $199',T],['Electricity, $139',E],['Gas, $60',A]].map(([n,v])=>`<div><svg viewBox="0 0 120 120" role="img" aria-label="Pie: ${n}">${pie(60,60,56,v,i=>UC[i])}</svg>${n}</div>`).join('');
 const d=plot('#f3s',w=>{const k=1.28,y0=36,n=9,x1=w*.27,x2=w-168,yu=[];let s='',y=14;T.forEach((v,i)=>{yu[i]=y;y+=v*k+17});const h=Math.max(y+6,350);
  const band=(xa,ya,xb,yb,t,c,o)=>{const m=(xa+xb)/2;return`<path d="M${xa} ${ya}C${m} ${ya} ${m} ${yb} ${xb} ${yb}V${yb+t}C${m} ${yb+t} ${m} ${ya+t} ${xa} ${ya+t}Z" fill="${c}" opacity="${o}"/>`};
  const ey=24,gy=ey+139*k+28,a=i=>hot?(i===3?.85:.13):.45,m=hot?.13:.45;s+=band(n,y0,x1,ey,139*k,B,m)+band(n,y0+139*k,x1,gy,60*k,O,m);
  let p=ey,q=gy;U.forEach((_,i)=>{s+=band(x1+n,p,x2,yu[i],E[i]*k,B,a(i));p+=E[i]*k;if(A[i]){s+=band(x1+n,q,x2,yu[i]+E[i]*k,A[i]*k,O,a(i));q+=A[i]*k}});
  s+=rect(0,y0,n,199*k,I)+rect(x1,ey,n,139*k,B)+rect(x1,gy,n,60*k,O)+T.map((v,i)=>rect(x2,yu[i],n,v*k,I)+txt(x2+n+7,yu[i]+v*k/2+5,U[i]+' $'+v,{c:hot&&i!==3?'':'k'})).join('');
  s+=txt(0,y0+199*k+20,'Total $199',{c:'k'})+(w<420?txt(x2-6,16,'Electricity $139',{a:'end',c:'k'})+txt(x1-4,gy+60*k+18,'Gas $60',{c:'k'}):txt(x1-20,16,'Electricity $139 (70%)',{c:'k'})+txt(x1-20,gy+60*k+18,'Gas $60 (30%)',{c:'k'}));
  if(hot)s+=txt(x2+n+7,yu[3]+89*k/2+23,'45% of the bill');
  return svg(w,h,s,'Flow of a $199 energy bill. Electricity $139 and gas $60 split into uses. Heating takes $34 of electricity and $55 of gas, $89 in all')});
 const b=$('#skb button');b.onclick=()=>{hot=!hot;b.setAttribute('aria-pressed',hot);d()}}

/* 26 slices. Only the first five values are real. */
{const top=[['Ontario Systems',16],['Columbia Ultimate',13],['Proprietary',10],['DebtNet',9],['DAKS',7]],v=[...top.map(t=>t[1]),6,5,5,4,4,4,3,3,3,3,2,2,2,2,2,1,1,1,1,1,1],T=sum(v),c=cum(v),ab='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 plot('#f3a',w=>{const r=Math.min(100,w/2-26),cx=w/2,cy=r+36;return svg(w,2*r+72,pie(cx,cy,r,v,i=>TEN[i%10],1)+v.map((x,i)=>{const p=at(cx,cy,r+(i>14&&i%2?23:11),(c[i]+x/2)/T);return`<text x="${p[0]}" y="${p[1]+4}" text-anchor="middle" style="font-size:12px">${ab[i]}</text>`}).join(''),'A pie with 26 thin slices labelled A to Z')});
 plot('#f3b',hbars(top,{L:136,row:44,right:34}))}

/* ---------- 5.4: the wall, the finder and the briefs ---------- */
{const JOB=[['amount','Compare amounts'],['target','Compare with a target'],['time','Change over time'],['parts','Parts of a whole'],['dist','A distribution'],['rel','A relationship'],['place','Places'],['flow','Flow or process']],SIZE=['One or two','3 to 12','13 to 50','Hundreds'];let job='',size='';
 const wall=$('#wall');wall.innerHTML=CAT.map(([t,l])=>`<h3>${t}</h3><div class="wall">${l.map(c=>`<button type="button" data-k="${c[0]}" aria-pressed="false">${pic(c[0])}${c[1]}</button>`).join('')}</div><div class="factbox" aria-live="polite"></div>`).join('');
 const btns=$$('button',wall);wall.onclick=e=>{const b=e.target.closest('button');if(!b)return;const open=b.getAttribute('aria-pressed')==='true';press(btns,open?null:b);$$('.factbox',wall).forEach(f=>f.innerHTML='');if(open)return;const c=ALL.find(x=>x[0]===b.dataset.k);
  b.parentNode.nextElementSibling.innerHTML=`<div class="fact">${pic(c[0])}<dl><dt>${c[1]}</dt><dd><b>Encodes with:</b> ${c[2]}.</dd>${c[3]?`<dd><b>Use it for:</b> ${c[3]}.</dd><dd><b>Take care:</b> ${c[4]}.</dd>`:`<dd><b>Main risk:</b> the eye judges this encoding poorly, so careful comparison is hard.</dd><dd><b>Use this instead:</b> ${c[4]}.</dd>`}</dl></div>`};
 const find=()=>{const any=job||size,fit=ALL.filter(c=>c[5]&&(!job||c[5].split(' ').includes(job))&&(!size||c[6].includes(size)));btns.forEach(b=>{const f=any&&fit.some(c=>c[0]===b.dataset.k);b.classList.toggle('fit',!!f);b.classList.toggle('off',!!any&&!f)});
  $('#fsay').textContent=!any?'Nothing chosen yet, so the whole wall is showing.':fit.length?`${fit.length} ${fit.length===1?'chart fits':'charts fit'}: ${fit.map(c=>c[1].toLowerCase().replace('gantt','Gantt').replace('sankey','Sankey')).join('; ')}.`:'No single chart does this well. Group the small categories, or use small multiples (section 5.8).'};
 const group=(el,list,set)=>{const e=$(el);e.innerHTML=list.map(t=>`<button type="button" aria-pressed="false">${t}</button>`).join('');const b=$$('button',e);b.forEach((x,i)=>x.onclick=()=>{const was=x.getAttribute('aria-pressed')==='true';press(b,was?null:x);set(was?-1:i);find()})};
 group('#fw',JOB.map(j=>j[1]),i=>job=i<0?'':JOB[i][0]);group('#fn',SIZE,i=>size=i<0?'':String(i+1));find();

 const Q=[['Exam marks in five classes',['bar','box','line','treemap'],1,'Five distributions sit side by side, with the median and the spread of each class.'],
  ['Project plan for a semester',['gantt','sankey','slope','hist'],0,'Each task has a start and an end, so length and position on a time axis fit.'],
  ['How RM 5,000 of income became RM 800 of savings',['pie','line','waterfall','scatter'],2,'Each step takes the total down or up, from a start to an end.'],
  ['Customers by weekday and hour',['donut','heat','bullet','box'],1,'Two categories make a grid, and colour shows the busy cells.'],
  ['Actual sales against target for eight outlets',['bullet','cloud','area','scatter'],0,'Each row holds an actual value and a target.'],
  ['How the rank of seven outlets changed from January to June',['hist','pie','choropleth','slope'],3,'Two points in time, and crossing lines show the changes in rank.'],
  ['Sales of 300 products in 12 groups',['line','treemap','bar','lollipop'],1,'There are too many categories for bars, and products sit inside groups.'],
  ['Does more study time go with higher marks?',['scatter','stacked','gantt','heat'],0,'Two measures for each student, one on each axis.'],
  ['Students changing from one major to another',['bubble','control','sankey','highlight'],2,'Band width shows how many students flow from one major to the next.'],
  ['Dengue cases per 100,000 people in each state',['waterfall','choropleth','spark','rings'],1,'It is a rate by region, so colour on a map is fair.']],el=$('#g4');let n=0,score=0;
 const show=()=>{const[t,k,ok,why]=Q[n];let tried=false;el.className='n-quiz';el.innerHTML=`<p class="q">${esc(t)}</p><div class="pics">${k.map(x=>`<button type="button">${pic(x)}<span>${NAME[x]}</span></button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="bar"><span>Brief ${n+1} of ${Q.length}</span></div>`;const b=$$('.pics button',el),fb=el.querySelector('.fb');
  b.forEach((x,i)=>x.onclick=()=>{if(i===ok){if(!tried)score++;x.classList.add('good');x.querySelector('span').textContent='✓ '+NAME[k[i]];b.forEach(y=>{y.onclick=null;y.disabled=y!==x});fb.innerHTML='<b>Right.</b> '+esc(why);const nx=document.createElement('button');nx.type='button';nx.className='n-btn main';nx.textContent=n+1<Q.length?'Next brief':'See my score';nx.onclick=()=>{n++;n<Q.length?show():end()};el.querySelector('.bar').append(nx)}else{tried=true;x.classList.add('bad');x.disabled=true;x.querySelector('span').textContent='✕ '+NAME[k[i]];const c=ALL.find(y=>y[0]===k[i]);fb.innerHTML='<b>Not quite.</b> '+(c[3]?`${esc(c[1])}, use it for: ${esc(c[3][0].toLowerCase()+c[3].slice(1))}.`:`${esc(c[1])} is not recommended for careful comparison.`)}})};
 const end=()=>{el.innerHTML=`<p class="q">You matched ${score} of ${Q.length} on the first try.</p><p class="fb">${score>8?'You can choose a chart for most situations now.':'Open the charts you missed on the wall above, then play again.'}</p><button type="button" class="n-btn main">Play again</button>`;el.querySelector('button').onclick=()=>{n=score=0;show()}};show();

 /* Jitter: 149 simulated tweets and the one real value, 121 */
 let j=0;const N=[58,34,20,13,9,6,4,3,2],H=[5,7,9,12,15,20,28,40,60];const d=plot('#f4j',w=>{const Y=v=>236-Math.log(v/4)/Math.log(121/4)*205;let s='',m=0;H.forEach((v,r)=>{for(let i=0;i<N[r];i++){m++;const x=j?44+((m*.618034)%1)*(w-60):w/2;s+=`<circle cx="${x.toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="${B}" fill-opacity=".55"/>`}});const x=j?w*.6:w/2;s+=dot(x,Y(121),5.5,O)+txt(x+10,Y(121)+5,'121 letters',{c:'k'});
  return svg(w,256,[5,10,20,40,121].map(v=>txt(0,Y(v)+5,v)+line(32,Y(v),w,Y(v),'var(--rule)')).join('')+s,j?'150 dots spread sideways, most of them on the low lines':'Ten dots in one column, hiding 150 tweets')});
 const say=i=>$('#jsay').textContent=i?'All 150 tweets appear. Most people wrote a short “goal”, and only a few went on and on.':'It looks like ten tweets. The rest are hiding behind each other. The numbers on the left count letters, and each step up the scale is a multiplication, not an addition.';tie('#jb',i=>{j=i;d();say(i)});say(0)}

/* ---------- 5.5 ---------- */
/* Squarified treemap: gives boxes [x,y,w,h] in the order of the values */
const squares=(v,x,y,w,h)=>{const T=sum(v),A=v.map(q=>q/T*w*h),out=[];let i=0;const worst=(r,s)=>{const t=sum(r);return Math.max(...r.map(a=>Math.max(s*s*a/(t*t),t*t/(s*s*a))))};
 while(i<A.length){const s=Math.min(w,h);let r=[A[i]],j=i+1;while(j<A.length&&worst([...r,A[j]],s)<=worst(r,s))r.push(A[j++]);const t=sum(r)/s,tall=w>=h;let o=0;r.forEach(a=>{const l=a/t;out.push(tall?[x,y+o,t,l]:[x+o,y,l,t]);o+=l});if(tall){x+=t;w-=t}else{y+=t;h-=t}i=j}return out};
const boxText=(t,b,c)=>{const l=fits(t,b[2],b[3]);return l?l.map((q,i)=>txt(b[0]+6,b[1]+18+i*17,q,{c})).join(''):''};
/* An invented drive: folder, then file, gigabytes, years since it was opened */
{const F=[['Videos',[['Lectures',90,0],['Holiday',60,3],['Clips',40,2]]],['Photos',[['2024',45,2],['2025',40,1],['Screenshots',25,1]]],['Games',[['Racing',70,3],['Puzzle',30,0]]],['Documents',[['Assignments',22,0],['Slides',18,1]]],['Music',[['Albums',20,3],['Podcasts',10,1]]],['System',[['System files',30,0]]]],AGE=['less than a year','1 year','2 years','3 years'],MX=[10,24,38,100];
 plot('#f5h',w=>{const h=w<500?430:360,big=squares(F.map(f=>sum(f[1].map(x=>x[1]))),0,0,w,h);return svg(w,h,F.map(([n,fs],i)=>{const[x,y,a,b]=big[i],inn=squares(fs.map(f=>f[1]),x+2,y+22,a-4,b-24);return rect(x+1,y+1,a-2,b-2,'var(--rule)','rx="4"')+(n.length*7.8<a-10?txt(x+7,y+16,n,{c:'k'}):'')+fs.map((f,j)=>{const q=inn[j];return rect(q[0]+1,q[1]+1,q[2]-2,q[3]-2,mix('var(--blue)',MX[f[2]]),`class="box" tabindex="0" role="button" aria-label="${n}, ${f[0]}, ${f[1]} gigabytes" data-t="${n}, ${f[0]}: ${f[1]} GB, or ${f[1]/5}% of the drive. Last opened ${AGE[f[2]]} ago."`)+`<g pointer-events="none">${boxText(f[0],q,f[2]===3?'inv':'k')}</g>`}).join('')}).join(''),'Treemap of a hard drive. Videos fill 190 of 500 gigabytes').replace('role="img"','role="group"')});
 const tell=e=>{const b=e.target.closest('.box');if(b)$('#hsay').textContent=b.dataset.t};['click','pointerover'].forEach(t=>$('#f5h').addEventListener(t,tell));$('#f5h').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){tell(e);e.preventDefault()}})}
const BANK=[['Bank of America',25796],['Wells Fargo',15871],['JPMorgan Chase',12078],['Citibank',8381],['Capital One',6225],['Ocwen',5818]],REST=50629;
const bankMap=val=>w=>{const h=320,t=h*(1-REST/124798),b=squares(BANK.map(x=>x[1]),0,0,w,t);return svg(w,h,b.map((q,i)=>rect(q[0]+1,q[1]+1,q[2]-2,q[3]-2,B)+boxText(BANK[i][0]+(val?' '+(BANK[i][1]/1247.98).toFixed(1)+'%':''),q,'inv')).join('')+rect(1,t+1,w-2,h-t-2,G)+boxText('601 others'+(val?' 40.6%':''),[0,t,w,h-t],'k'),'Treemap. Six companies fill about three fifths, and 601 others fill the rest')};
const bankBars=val=>hbars([...BANK,['601 others',REST]],{L:122,row:44,right:val?56:16,col:i=>i>5?G:B,val:v=>val?v.toLocaleString('en'):'',extra:val?undefined:(L,k,h)=>[1,2,3,4,5].map(v=>line(L+v*1e4*k,0,L+v*1e4*k,h,'var(--rule)')).join('')});
plot('#f5a',bankMap(true));plot('#f5b',bankBars(true));
{const Q=[['Do the six biggest companies hold more than half of all complaints?',0,['Yes, more than half','No, less than half'],0,'The blue area is 59.4% of the box. With bars you would have to add six values and compare them with the total.'],
  ['Which company is fourth?',1,['Citibank','Capital One','JPMorgan Chase'],0,'With bars you count down to the fourth row. In the treemap you must compare boxes of different shapes.'],
  ['About how many more complaints does Wells Fargo have than JPMorgan Chase?',1,['About 1,000','About 4,000','About 10,000'],1,'The gap is 3,793. Bars share a baseline, so the gap is a length you can see. Each faint line behind the bars marks 10,000.'],
  ['The page must show all 607 companies on one screen, in their real sizes.',0,null,0,'A treemap can hold all 607 boxes, although the smallest need a tap to be read. Bars at a readable height would run for many screens.']],el=$('#g5');let n=0,score=0;
 const show=()=>{const q=Q[n];el.className='n-quiz';el.innerHTML=`<p class="q">${esc(q[0])}</p><div class="n-pick v"><button type="button" aria-pressed="false">Use the treemap</button><button type="button" aria-pressed="false">Use the bars</button></div><div class="view"></div><div class="n-pick a"></div><p class="fb" aria-live="polite"></p><div class="bar"><span>Question ${n+1} of 4</span></div>`;const V=$$('.v button',el),fb=el.querySelector('.fb');let first=-1;
  const done=t=>{const good=first===q[1];if(good)score++;fb.innerHTML=`<b>${t}${good?'You chose the faster view.':`The ${q[1]?'bars are':'treemap is'} faster here.`}</b> ${esc(q[4])}`;const b=document.createElement('button');b.type='button';b.className='n-btn main';b.textContent=n<3?'Next question':'See my score';b.onclick=()=>{n++;n<4?show():end()};el.querySelector('.bar').append(b)};
  V.forEach((b,i)=>b.onclick=()=>{press(V,b);const old=el.querySelector('.view'),nw=old.cloneNode(false);old.replaceWith(nw);plot(nw,(i?bankBars:bankMap)(false));if(first>=0)return;first=i;if(!q[2])return done('');const a=el.querySelector('.a');a.innerHTML=q[2].map(t=>`<button type="button">${t}</button>`).join('');fb.textContent='Now answer the question with this view.';const A=$$('button',a);A.forEach((x,k)=>x.onclick=()=>{if(k===q[3]){x.classList.add('good');x.textContent='✓ '+q[2][k];A.forEach(y=>{y.onclick=null;y.disabled=y!==x});done('Right. ')}else{x.classList.add('bad');x.textContent='✕ '+q[2][k];x.disabled=true;fb.innerHTML='<b>Not quite.</b> Look again, or switch to the other view.'}})})};
 const end=()=>{el.innerHTML=`<p class="q">You chose the faster view ${score} of 4 times.</p><p class="fb">Treemap for the overall share and for very many categories. Bars for order and exact gaps.</p><button type="button" class="n-btn main">Play again</button>`;el.querySelector('button').onclick=()=>{n=score=0;show()}};show()}

/* ---------- 5.6 ---------- */
const med=a=>{const n=a.length;return n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2};
/* Five-number summary. Quartiles are the median of each half. all: whiskers reach the lowest and highest value */
const five=(v,all)=>{const a=v.slice().sort((x,y)=>x-y),n=a.length,q1=med(a.slice(0,n>>1)),q3=med(a.slice(Math.ceil(n/2))),lim=1.5*(q3-q1),inn=all?a:a.filter(x=>x>=q1-lim&&x<=q3+lim);return{lo:inn[0],q1,m:med(a),q3,hi:inn[inn.length-1],out:all?[]:a.filter(x=>x<q1-lim||x>q3+lim)}};
const boxH=(s,X,y,h,c=B)=>line(X(s.lo),y+h/2,X(s.q1),y+h/2,I,2)+line(X(s.q3),y+h/2,X(s.hi),y+h/2,I,2)+[s.lo,s.hi].map(v=>line(X(v),y+h*.25,X(v),y+h*.75,I,2)).join('')+rect(X(s.q1),y,X(s.q3)-X(s.q1),h,mix(c,35),`stroke="${c}" stroke-width="2"`)+line(X(s.m),y,X(s.m),y+h,I,3.5)+s.out.map(o=>`<circle cx="${X(o)}" cy="${y+h/2}" r="5.5" fill="none" stroke="${O}" stroke-width="3"/>`).join('');
const MARKS=[17,24,31,35,38,42,45,47,49,51,53,54,56,57,59,61,63,65,66,68,70,71,73,75,77,79,81,83,84,86,88,89,90,91,92,93,94,95,97,99];
plot('#f6a',w=>{const X=v=>6+v*(w-12)/100,s=five(MARKS),bins=Array(10).fill(0);MARKS.forEach(m=>bins[Math.min(9,m/10|0)]++);const y0=345,k=19,mean=sum(MARKS)/40,sd=Math.sqrt(sum(MARKS.map(m=>(m-mean)**2))/39),cur=[];for(let x=0;x<=100;x+=2)cur.push([X(x),y0-400/(sd*Math.sqrt(2*Math.PI))*Math.exp(-((x-mean)**2)/(2*sd*sd))*k]);
 const lab=(v,t,top,a)=>txt(X(v),top?16:128,t,{a,c:'k'})+txt(X(v),top?33:145,v,{a})+line(X(v),top?38:101,X(v),top?49:114);
 return svg(w,374,boxH(s,X,50,50)+lab(17,'Lowest',1,'middle')+lab(52,'Q1',1,'middle')+lab(87,'Q3',1,'middle')+lab(69,'Median',0,'middle')+lab(99,'Highest',0,'end')+txt((X(52)+X(87))/2,176,'The box: middle 50%',{a:'middle',c:'s'})+bins.map((b,i)=>rect(X(i*10)+.6,y0-b*k,(w-12)/10-1.2,b*k,G)+(b?txt(X(i*10+5),y0-6,b,{a:'middle',c:'k s'}):'')).join('')+`<path d="${pathOf(cur)}" fill="none" stroke="${O}" stroke-width="2.5"/>`+line(0,y0,w,y0)+[0,20,40,60,80,100].map(v=>txt(X(v),y0+20,v,{a:v===100?'end':v?'middle':'start'})).join(''),'Box plot of 40 marks: lowest 17, Q1 52, median 69, Q3 87, highest 99, above a histogram of the same marks with a normal curve')});
plot('#f6n',w=>{const X=z=>(z+4)*w/8,y0=190,f=z=>y0-150*Math.exp(-z*z/2),area=(a,b,c)=>{const p=[[X(a),y0]];for(let i=0;i<=30;i++){const z=a+(b-a)*i/30;p.push([X(z),f(z)])}p.push([X(b),y0]);return`<path d="${pathOf(p)}Z" fill="${c}"/>`},L=mix('var(--blue)',32);
 return svg(w,276,area(-4,-2.698,O)+area(2.698,4,O)+area(-2.698,-.6745,L)+area(.6745,2.698,L)+area(-.6745,.6745,B)+line(0,y0,w,y0)+txt(X(0),150,'50%',{a:'middle',c:'inv'})+[-1,1].map(s=>txt(X(s*2.05),110,'24.65%',{a:'middle',c:'k'})+txt(X(s*3.38),170,'0.35%',{a:'middle',c:'k'})+line(X(s*.6745),y0,X(s*.6745),208,M,1,'stroke-dasharray="3 3"')+line(X(s*2.698),y0,X(s*2.698),216,M,1,'stroke-dasharray="3 3"')).join('')+boxH({lo:-2.698,q1:-.6745,m:0,q3:.6745,hi:2.698,out:[]},X,208,32)+[[-2.7,'−2.7 SD'],[-.6745,'−0.67'],[0,'0'],[.6745,'0.67'],[2.7,'2.7 SD']].map(([v,t])=>txt(X(v)+(Math.abs(v)<1?v*10:0),264,t,{a:'middle',c:'s'})).join(''),'Normal curve above a box plot. The box covers 50%, each whisker 24.65%, and 0.35% lies beyond each whisker')});
{const D=[['Sales',{lo:2400,q1:3200,m:4300,q3:5900,hi:8800,out:[11500]}],['IT',{lo:3500,q1:4600,m:5600,q3:6700,hi:8600,out:[]}],['Finance',{lo:3600,q1:4300,m:4900,q3:5600,hi:7000,out:[]}],['HR',{lo:3000,q1:3500,m:3900,q3:4400,hi:5400,out:[]}]];
 plot('#f6s',w=>{const L=64,X=v=>L+(v-2000)*(w-L-14)/10000;return svg(w,236,D.map(([n,s],i)=>txt(0,i*50+31,n,{c:'k'})+boxH(s,X,i*50+8,34,i?G:B)).join('')+[2000,4000,6000,8000,10000,12000].map(v=>line(X(v),204,X(v),210)+txt(X(v),229,v/1000+'k',{a:'middle'})).join('')+line(L,204,w-14,204),'Box plots of salary. Sales: median 4,300 with an outlier at 11,500. IT: median 5,600. Finance: 4,900. HR: 3,900')})}
/* Move the marks */
{const SET={base:[22,30,38,45,50,54,58,62,66,72,80,88],out:[40,44,47,50,52,54,56,58,60,63,66,97],two:[14,17,20,22,25,28,72,75,78,81,84,87]};let v=SET.base.slice(),all=0,grab=-1,w0=1;const el=$('#f6m'),X=x=>16+x*(w0-32)/100;
 const d=plot(el,w=>{w0=w;const s=five(v,all),pos=[];return svg(w,218,boxH(s,X,34,44)+[s.lo,s.q1,s.m,s.q3,s.hi].map((x,i)=>txt(X(x),i%2?22:98,x,{a:'middle',c:i===2?'k':''})).join('')+line(16,186,w-16,186)+[0,20,40,60,80,100].map(x=>txt(X(x),208,x,{a:'middle'})).join('')+v.map((x,i)=>{let l=0;while(pos.some(p=>p[1]===l&&Math.abs(X(p[0])-X(x))<19))l++;pos.push([x,l]);const y=174-l*19;return`<g tabindex="0" role="slider" aria-label="Mark ${i+1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${x}" data-i="${i}"><circle cx="${X(x)}" cy="${y}" r="16" fill="transparent"/>${dot(X(x),y,9,s.out.includes(x)?O:B)}</g>`}).join(''),`Box plot: lowest ${s.lo}, Q1 ${s.q1}, median ${s.m}, Q3 ${s.q3}, highest ${s.hi}`).replace('role="img"','role="group"')});
 const say=()=>{const s=five(v,all),a=v.slice().sort((x,y)=>x-y),iqr=s.q3-s.q1,n=five(v,0).out;let gap=false;for(let i=4;i<=8;i++)if(a[i]-a[i-1]>=25)gap=true;
  $('#bsay').textContent=(s.out.length?`Outlier found: ${s.out.join(', ')}. The limits are ${s.q1-1.5*iqr} and ${s.q3+1.5*iqr}. `:n.length?`These whiskers reach the lowest and highest marks, so ${n.join(', ')} no longer stands out as an outlier. `:'')+(gap?'The dots form two groups with an empty middle, but the box plot shows one long box. It hides the two peaks.':'')||`IQR = ${s.q3} − ${s.q1} = ${iqr}. No outliers: every mark is within 1.5 × IQR of the box.`};
 const move=(i,x)=>{v[i]=Math.max(0,Math.min(100,Math.round(x)));d();say()};
 el.addEventListener('pointerdown',e=>{const g=e.target.closest('g[data-i]');if(!g)return;grab=+g.dataset.i;el.setPointerCapture(e.pointerId);e.preventDefault()});el.addEventListener('pointermove',e=>{if(grab<0)return;const r=el.getBoundingClientRect();move(grab,(e.clientX-r.left-16)/(r.width-32)*100)});['pointerup','pointercancel'].forEach(t=>el.addEventListener(t,()=>grab=-1));
 el.addEventListener('keydown',e=>{const g=e.target.closest('g[data-i]'),q={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:10,PageDown:-10}[e.key];if(!g||!q)return;e.preventDefault();const i=+g.dataset.i;move(i,v[i]+q);el.querySelector(`[data-i="${i}"]`).focus({preventScroll:true})});
 tie('#bw',i=>{all=i;d();say()});$$('[data-b]').forEach(b=>b.onclick=()=>{v=SET[b.dataset.b].slice();d();say()});say()}

/* ---------- 5.7 ---------- */
const bandFill=i=>mix(I,[32,20,10][i]);
{let m=0;const d=plot('#f7a',w=>{const x=v=>4+v*(w-8)/300,y=62,h=66;return svg(w,192,txt(4,16,'Label: Sales, June',{c:'k'})+(m?rect(x(0),y,x(300)-x(0),h,mix(I,6)):[[0,100,'Poor'],[100,200,'Fair'],[200,300,'Good']].map(([a,b,t],i)=>rect(x(a),y,x(b)-x(a),h,bandFill(i))+txt(x(a)+6,y+16,t,{c:'k s'})).join(''))+rect(x(0),y+23,x(270)-x(0),20,B)+txt(x(0)+8,y+38,m===2?'$270, or 112.5% of target':'Bar: actual $270',{c:'inv'})+rect(x(240)-2.5,y+9,5,h-18,I)+line(x(240),y-10,x(240),y+8)+txt(x(240)+20,y-15,'Line: target $240',{a:'end',c:'k'})+[0,100,200,300].map(v=>line(x(v),y+h,x(v),y+h+6)+txt(x(v),y+h+22,v,{a:v===300?'end':v?'middle':'start'})).join('')+txt(4,186,m?'Scale in dollars':'Scale in dollars. The grey areas are the bands.'),'Bullet graph. Sales $270 against a target of $240 on a scale from 0 to 300')});tie('#bv',i=>{m=i;d()})}
const OUT3=[['Mid Valley',63,60,70],['Bangsar',55,45,50],['UM Campus',46,50,60]];
plot('#f7g',w=>{const c=w/3,r=Math.min(c/2-7,58),y=84;return svg(w,168,OUT3.map(([n,v,t,m],i)=>{const cx=c*i+c/2,A=f=>[cx-Math.cos(f*Math.PI)*r,y-Math.sin(f*Math.PI)*r],arc=(a,b,k)=>{const p=[];for(let j=0;j<=16;j++)p.push(A(a+(b-a)*j/16));return poly(p,bandFill(k),13)},q=A(Math.min(1,v/m)),u=A(t/m);return arc(0,.33,0)+arc(.34,.66,1)+arc(.67,1,2)+dot(u[0],u[1],4,O)+line(cx,y,cx+(q[0]-cx)*.86,y+(q[1]-y)*.86,v>m?O:I,3.5)+dot(cx,y,5,I)+txt(cx,y+27,n,{a:'middle',c:'k s'})+txt(cx,y+45,v>m?'at the stop':String(v),{a:'middle',c:'s'})+txt(cx,y+63,'0 to '+m,{a:'middle',c:'s'})}).join(''),'Three gauges. The Bangsar needle is stuck at its stop of 50, although sales were 55')});
plot('#f7b',w=>{const L=82,X=v=>L+v*(w-L-10)/75;return svg(w,168,OUT3.map(([n,v,t],i)=>{const y=6+i*44;return txt(0,y+20,n,{c:'k s'})+[0,1,2].map(k=>rect(X(k*25),y,X(25)-X(0),30,bandFill(k))).join('')+rect(L,y+10,X(v)-L,10,B)+rect(X(t)-2,y+4,4,22,I)}).join('')+[0,25,50,75].map(v=>txt(X(v),156,v,{a:'middle'})).join(''),'Bullet graphs. Mid Valley 63 against 60, Bangsar 55 against 45, UM Campus 46 against 50')});
{let m=0;const SAY=['The bar is long and ends in the band called “Good”. At a glance 42 complaints look like a success, although the target was 20.','Now the bar runs past the target and into “Poor”. The label says that lower is better, so nobody misreads it.'],d=plot('#f7l',w=>{const x=v=>4+v*(w-8)/60,y=34;return svg(w,126,txt(4,18,m?'Complaints (lower is better)':'Complaints',{c:'k'})+[0,1,2].map(i=>rect(x(i*20),y,x(20)-x(0),60,bandFill(m?2-i:i))+txt(x(i*20)+6,y+15,(m?['Good','Fair','Poor']:['Poor','Fair','Good'])[i],{c:'k s'})).join('')+rect(x(0),y+22,x(42)-x(0),18,m?O:B)+txt(x(0)+8,y+36,'42',{c:'inv'})+rect(x(20)-2.5,y+19,5,34,I)+[0,20,40,60].map(v=>txt(x(v),114,v+(v===20?' (target)':''),{a:v===60?'end':v?'middle':'start'})).join(''),'Bullet graph of 42 complaints against a target of 20. The bar ends in the band called '+(m?'Poor':'Good'))}),say=i=>$('#lsay').textContent=SAY[i];tie('#lb',i=>{m=i;d();say(i)});say(0)}
{let m='Bangsar';const d=plot('#f7s',w=>{const a=118,b=w-116,Y=v=>38+(64-v)*6.1;return svg(w,336,txt(a,14,'January',{a:'end',c:'k'})+txt(b,14,'June',{c:'k'})+line(a,24,a,328,'var(--rule)')+line(b,24,b,328,'var(--rule)')+OUT.slice().sort((x,y)=>(x===m)-(y===m)).map(n=>{const s=SALES[n][0],e=SALES[n][5],k=m==='dir'?e<s:n===m,c=k?(m==='dir'?O:B):G;return line(a,Y(s),b,Y(e),c,k?4:2.2)+dot(a,Y(s),k?5:3.5,c)+dot(b,Y(e),k?5:3.5,c)+txt(a-10,Y(s)+5,n+' '+s,{a:'end',c:k?'k':''})+txt(b+10,Y(e)+5,e+' '+n,{c:k?'k':''})}).join(''),'Slopegraph of sales in January and June: '+OUT.map(n=>`${n} ${SALES[n][0]} to ${SALES[n][5]}`).join(', '))});
 const rank=(n,i)=>OUT.filter(o=>SALES[o][i]>SALES[n][i]).length+1,say=()=>{if(m==='dir')return $('#ssay').textContent='Orange lines fall: Cheras and Gombak. The other five rise. Direction is now the message, and the names step back.';const s=SALES[m][0],e=SALES[m][5],a=rank(m,0),b=rank(m,5);$('#ssay').textContent=`${m} went from ${s} to ${e}, a change of ${e<s?'−':'+'}${Math.abs(e-s)}. Its rank ${a===b?`stayed at ${a}`:`went from ${a} to ${b}`}.`};
 picks('#sb',[...OUT,'Colour by direction'],1,i=>{m=OUT[i]||'dir';d();say()});say();
 quiz('#q7',[{q:'Which outlets did Bangsar overtake?',a:['UM Campus only','UM Campus and Kerinchi','UM Campus, Kerinchi, Subang and Cheras','All six others'],ok:2,why:'Its line crosses four others: UM Campus, Kerinchi, Subang and Cheras.',no:{0:'Follow the line from the bottom. It crosses more than one.',1:'Two more start above it on the left.',3:'Mid Valley is still on top, and Gombak was already below.'}},{q:'What does the steepness of a line show?',a:['The size of the change','The number of months','The size of the outlet'],ok:0,why:'Both ends are the same two dates, so a steeper line means a larger change.',no:{1:'Every line covers the same two dates.',2:'Size is the height, not the slope.'}},{q:'What can this slopegraph not tell you?',a:['Which outlet was largest in June','What happened in March','Whether Cheras fell'],ok:1,why:'Everything between the two points is hidden.',no:{0:'Look at the top of the right side.',2:'Its line goes down.'}}])}

/* ---------- 5.8 ---------- */
const spark=(v,w,h,o={})=>{const lo=Math.min(...v,...(o.band||[])),hi=Math.max(...v),Y=x=>h-4-(x-lo)*(h-8)/(hi-lo||1),X=i=>2+i*(w-8)/(v.length-1);return`<svg class="spk" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${o.label}">${o.band?rect(0,Y(o.band[1]),w,Y(o.band[0])-Y(o.band[1]),mix(I,18)):''}${poly(v.map((x,i)=>[X(i),Y(x)]),B,1.8)}${dot(X(v.length-1),Y(v[v.length-1]),2.8,O)}</svg>`};
$('#spk').innerHTML=spark([82,88,84,91,87,95,93,99,104,101,110,117,122,128],96,26,{band:[70,99],label:'Glucose rising from 82 to 128, above the normal band'});
$('#f8t').innerHTML=`<table class="sp"><thead><tr><th>Outlet</th><th>January to June</th><th class="num">June</th><th>Change since January</th></tr></thead><tbody>${OUT.map(n=>{const v=SALES[n],c=v[5]-v[0];return`<tr><td>${n}</td><td>${spark(v,84,24,{label:n+': '+v.join(', ')})}</td><td class="num">${v[5]}</td><td><svg width="80" height="20" viewBox="0 0 80 20" role="img" aria-label="${c>0?'plus':'minus'} ${Math.abs(c)}">${rect(c<0?12+c*1.15:12,4,Math.abs(c)*1.15,12,c<0?O:B)}${line(12,0,12,20)}<text x="${c<0?18:18+c*1.15}" y="15" font-size="13" fill="var(--ink)">${c<0?'−':'+'}${Math.abs(c)}</text></svg></td></tr>`}).join('')}</tbody></table>`;
plot('#f8a',w=>{const X=i=>4+i*(w-12)/5,Y=v=>232-(v-10)*4.1;return svg(w,344,OUT.map((n,j)=>poly(SALES[n].map((v,i)=>[X(i),Y(v)]),TEN[j],2.5)).join('')+line(0,232,w,232)+txt(0,250,'January')+txt(w,250,'June',{a:'end'})+OUT.map((n,j)=>rect(j%2*(w/2),266+(j>>1)*20,12,12,TEN[j])+txt(j%2*(w/2)+19,277+(j>>1)*20,n,{c:'s'})).join(''),'Seven coloured lines on one chart, with a colour key below')});
const panels=free=>OUT.map(n=>{const v=SALES[n],lo=free?Math.min(...v):10,hi=free?Math.max(...v):66,Y=x=>62-(x-lo)*54/(hi-lo);return`<div><b>${n}</b><svg viewBox="0 0 120 70" role="img" aria-label="${n}, January ${v[0]} to June ${v[5]}">${poly(v.map((x,i)=>[8+i*20.8,Y(x)]),n==='Bangsar'?B:n==='Gombak'&&free?O:M,2.8)}</svg><small>${free?`Scale ${lo} to ${hi}`:`${v[0]} to ${v[5]}`}</small></div>`}).join('');
$('#f8b').className='panels';$('#f8b').innerHTML=panels(0);
{const e=$('#f8c');e.className='panels wide';const set=i=>{e.innerHTML=panels(i);$('#scs').textContent=i?'Now Gombak jumps up and down as wildly as anyone. Look at its scale: it runs only from 16 to 19.':'All seven panels run from 10 to 66. Bangsar’s climb is the only big change, and Gombak is nearly flat.'};tie('#sc',set);set(0);
 quiz('#q8',[{q:'With free scales, why does Gombak look dramatic?',a:['Its sales changed a lot','Its panel stretches a range of 3 to the full height','It is the largest outlet'],ok:1,why:'A change from 16 to 19 fills the panel, just as 22 to 55 does for Bangsar. Height no longer means the same thing.',no:{0:'Read the small numbers under its panel.',2:'It is the smallest.'}},{q:'You must use separate scales. What do you do?',a:['Say so clearly','Remove the scales','Use a different colour for each panel'],ok:0,why:'Then the reader knows to compare shapes only, not levels.',no:{1:'That hides the problem.',2:'Colour does not explain a scale.'}}])}

/* ---------- 5.9 ---------- */
const ANS=[['Never',29],['Every few months',42],['Every few weeks',19],['Every few days',8],['Daily',2]],BYSIZE=ANS.slice().sort((a,b)=>b[1]-a[1]),TITLE='“Every few months” is the most common answer';
const key=(w,y)=>ANS.map(([n],i)=>rect(i%2*(w/2),y+(i>>1)*21,12,12,TEN[i])+txt(i%2*(w/2)+19,y+11+(i>>1)*21,n,{c:'s'})).join('');
const stageDraw=n=>w=>{const v=ANS.map(a=>a[1]),c=cum(v),H=340,r=Math.min(108,w/2-20),cx=w/2,cy=r+12;
 if(n===0){const sw=(t,k)=>at(cx,cy,r*k,t+.24*k*k);return svg(w,H,ANS.map((_,i)=>{const a=c[i]/100,b=(c[i]+v[i])/100,p=[];for(let k=0;k<=20;k++)p.push(sw(a,k/20));for(let k=0;k<=60;k++)p.push(sw(a+(b-a)*k/60,1));for(let k=20;k>=0;k--)p.push(sw(b,k/20));return`<path d="${pathOf(p)}Z" fill="${TEN[i]}" stroke="var(--sheet)" stroke-width="2"/>`}).join('')+key(w,2*r+34),'A pie with curved, banana-shaped slices and a colour key')}
 if(n===1)return svg(w,H,pie(cx,cy,r,v,i=>TEN[i])+key(w,2*r+34),'A plain pie with a colour key');
 if(n===2){const R=Math.max(58,Math.min(92,w/2-92));return svg(w,H,pie(cx,160,R,v,i=>TEN[i])+ANS.map((a,i)=>{const m=(c[i]+v[i]/2)/100,s=Math.sin(m*2*Math.PI),up=Math.cos(m*2*Math.PI)>.6,low=Math.cos(m*2*Math.PI)<-.7,p=at(cx,160,R+13,m),t=wrap(a[0]+' '+a[1]+'%',88,7),an=low?'middle':s>0||i===4?'start':'end',X=i===4?cx-8:p[0],Y=i===4?160-R-32:p[1]+4-(up?(t.length-1)*16:0)+(low?10:0);return(i===4?line(cx-3,160-R-28,cx-6,160-R-2):'')+t.map((q,j)=>txt(X,Y+j*16,q,{a:i===4?'middle':an,c:'k s'})).join('')}).join(''),'A pie with a name and a percentage beside each slice')}
 if(n<6){const def=n===3,ttl=n===5,x0=ttl?8:38,x1=w-(def?72:6),base=250,top=ttl?70:26,k=(base-top)/(ttl?42:45),b=(x1-x0)/5;let s=def?rect(.5,.5,w-1,H-1,'none',`stroke="${I}" stroke-width="1.5"`):'';
  if(!ttl)s+=[0,10,20,30,40].map(q=>(def?line(x0,base-q*k,x1,base-q*k,I,1.2):'')+txt(x0-6,base-q*k+5,q,{a:'end',c:'s'})).join('');else s+=wrap(TITLE,w,8.6).map((t,i)=>txt(0,16+i*21,t,{c:'t'})).join('');
  s+=ANS.map((a,i)=>{const X=x0+i*b+b*.18,q=X+b*.32+6;return rect(X,base-a[1]*k,b*.64,a[1]*k,B)+(ttl?txt(X+b*.32,base-a[1]*k-7,a[1]+'%',{a:'middle',c:'k'}):'')+`<text x="${q}" y="${base+15}" text-anchor="end" transform="rotate(-42 ${q} ${base+15})" style="font-size:12.5px">${a[0]}</text>`}).join('')+line(x0,base,x1,base);
  if(def)s+=rect(w-66,120,10,10,B)+txt(w-52,130,'Series1',{c:'s'});return svg(w,H,s,['','','','A default column chart with heavy gridlines, a border and a key that says Series1','The same columns without gridlines, border or key','Columns with a title and a percentage on each'][n])}
 const D=n===6?ANS:BYSIZE,par=n===8,L=122,k=(w-L-(par?18:46))/(par?100:42),tl=wrap(par?'Three answers cover 90% of people':TITLE,w,8.6),y0=tl.length*21+18,cc=cum(D.map(d=>d[1]));
 let s=tl.map((t,i)=>txt(0,16+i*21,t,{c:'t'})).join('')+D.map((a,i)=>{const y=y0+i*46;return txt(0,y+27,a[0])+rect(L,y+6,a[1]*k,32,par||(n===7&&i)?G:B,'rx="2"')+(par?'':txt(L+a[1]*k+7,y+27,a[1]+'%',{c:'k'}))}).join('')+line(L,y0,L,y0+230);
 if(par){const p=D.map((a,i)=>[L+(cc[i]+a[1])*k,y0+i*46+22]);s+=poly(p,O,3)+p.map((q,i)=>dot(...q,5,O)+txt(q[0]+(i?-11:10),q[1]+(i?16:5),cc[i]+D[i][1]+'%',{a:i?'end':'start',c:'k s'})).join('')}
 return svg(w,Math.max(H,y0+236),s,D.map(a=>a[0]+' '+a[1]+'%').join(', ')+(par?'. Cumulative line: 42, 71, 90, 98, 100%':''))};
{const STEP=[['The original','Curved slices have no clear angle, area or length, so nobody can compare them.'],['A plain pie','Straight edges give each share its correct angle. You still have to match five colours to a key.'],['Labels on the slices','No more trips to the key. But if every number must be printed, what is the pie doing?'],['A default column chart','Length on a common baseline. The software also added a border, heavy lines and a key that says “Series1”.'],['Less clutter','The border, the gridlines and the useless key are gone, and nothing was lost.'],['A title and direct labels','The title states the finding. With values on the bars, the axis can go too.'],['Turned sideways','Long answers now read like normal text. No tilted head.'],['Sorted','The order is visible at once, and one colour points at the top answer.'],['A Pareto chart','The orange line adds the answers up. Use this step only if the running total is your message.']];let n=0,keep=-1;
 const d=plot('#f9',w=>stageDraw(n)(w)),p=plot('#f9p',w=>keep<0?'':stageDraw(keep)(w)),name=i=>i?`Step ${i}: ${STEP[i][0]}`:STEP[0][0];
 const go=i=>{n=Math.max(0,Math.min(8,i));$('#mkr').value=n;$('#mkr').setAttribute('aria-valuetext',name(n));$('#mkt').textContent=name(n);$('#mks').textContent=STEP[n][1];$('#mkb').disabled=!n;$('#mkn').disabled=n===8;d()};
 $('#mkr').oninput=e=>go(+e.target.value);$('#mkb').onclick=()=>go(n-1);$('#mkn').onclick=()=>go(n+1);$('#mkk').onclick=()=>{const k=$('#mkk');if(keep<0){keep=n;$('#mkp').hidden=false;$('#mkpt').textContent='Kept. '+name(n);k.textContent='Remove the kept one'}else{keep=-1;$('#mkp').hidden=true;k.textContent='Keep this one to compare'}k.setAttribute('aria-pressed',keep>=0);p();d()};go(0)}
{let m=0;const d=plot('#f9a',w=>{const x0=40,x1=w-(m?8:44),y0=236,h=196,b=(x1-x0)/5,kb=h/(m?100:50),kl=h/100,cc=cum(BYSIZE.map(a=>a[1])),p=BYSIZE.map((a,i)=>[x0+i*b+b/2,y0-(cc[i]+a[1])*kl]);
 return svg(w,306,(m?[0,50,100]:[0,25,50]).map(v=>txt(x0-6,y0-v*kb+5,v+'%',{a:'end',c:'s'})+line(x0-4,y0-v*kb,x0,y0-v*kb)).join('')+(m?'':[0,50,100].map(v=>txt(x1+6,y0-v*kl+5,v+'%',{c:'s',x:' style="fill:var(--orange)"'})+line(x1,y0-v*kl,x1+4,y0-v*kl,O)).join('')+line(x1,y0-h,x1,y0,O))+BYSIZE.map((a,i)=>rect(x0+i*b+b*.12,y0-a[1]*kb,b*.76,a[1]*kb,B)+wrap(a[0],b,7).map((t,j)=>txt(x0+i*b+b/2,y0+18+j*15,t,{a:'middle',c:'s'})).join('')).join('')+line(x0,y0,x1,y0)+line(x0,y0-h,x0,y0)+poly(p,O,3)+p.map(q=>dot(...q,5,O)).join('')+`<g style="paint-order:stroke" stroke="var(--sheet)" stroke-width="4">`+p.map((q,i)=>txt(q[0],q[1]-11,cc[i]+BYSIZE[i][1],{a:'middle',c:'k s'})).join('')+'</g>',m?'Pareto chart with one scale. The line starts at the top of the first bar':'Pareto chart with two scales. The line starts at half the height of the first bar')}),say=i=>$('#pas').textContent=i?'One scale for both. The line starts exactly at the top of the first bar, 42%. The price is shorter bars.':'The bars are tall and easy to read. But 42 on the line sits at half the height of the 42% bar, because the scales differ. The right-hand scale belongs to the line.';tie('#pa',i=>{m=i;d();say(i)});say(0)}
{let m=0;const d=plot('#f9o',w=>hbars(m?ANS:BYSIZE,{L:122,unit:'%',row:38,col:(i,n)=>n==='Every few months'?B:G})(w)),say=i=>$('#pos').textContent=i?'In order of meaning, from never to daily. You see that most answers sit at the rare end.':'In order of size. The most common answer is on top.';tie('#po',i=>{m=i;d();say(i)});say(0)}

/* ---------- 5.10 and practice ---------- */
{const q=(k,see,a,ok,why,no)=>({pic:`<div class="qpic">${pic(k,see)}</div>`,q:'What is this chart called?',a,ok,why,no});
 quiz('#q10',[q('hist','Eight touching bars that rise to a peak and fall',['Bar chart','Histogram'],1,'The bars sit together and show ranges of one number, so they cannot be reordered.',{0:'Look at the gaps. There are almost none.'}),
 q('highlight','A grid of coloured cells with a number in each',['Highlight table','Heat map','Treemap'],0,'The values are printed in the cells. Without them it would be a heat map.',{1:'Are values printed?',2:'Do the boxes differ in size?'}),
 q('treemap','Boxes of different sizes packed into a rectangle',['Heat map','Treemap'],1,'The boxes differ in size, and size shows the value.',{0:'Heat map cells are all equal.'}),
 q('slope','Four lines between two vertical scales',['Line chart','Slopegraph'],1,'There are only two points in time.',{0:'Count the times.'}),
 q('bullet','Three rows, each with a bar, a short line and pale bands',['Box plot','Bullet graph'],1,'The short dark line is a target.',{0:'Is there a target?'}),
 q('scatter','Dots between two numeric axes',['Dot plot','Scatter plot'],1,'Both axes are numeric, so each dot has two measures.',{0:'Are both axes numeric?'}),
 q('spark','Three tiny lines between words and numbers',['Sparkline','Small multiples'],0,'Each line is the size of a word, has no axis and sits beside a number.',{1:'Would it fit in a sentence?'}),
 {pic:`<div class="qpic"><svg viewBox="0 0 120 80" role="img" aria-label="Five sorted bars with a rising line">${col([24,17,11,5,2],()=>B)}${poly([[19,44],[39,27],[59,16],[79,11],[99,9]],O,2.5)}</svg></div>`,q:'What is this chart called?',a:['Pareto chart','Sorted bar chart'],ok:0,why:'The orange cumulative line rises towards 100%.',no:{1:'It has something extra. Look above the bars.'}}])}
plot('#fp3',w=>{const X=v=>12+v*(w-24)/70,s=five([12,15,15,18,20,22,25,60]);return svg(w,120,boxH(s,X,26,40)+[[12,12],[19,19],[25,25]].map(([v,t])=>txt(X(v),18,t,{a:'middle'})).join('')+txt(X(60),18,'60, outlier',{a:'middle',c:'k'})+line(12,88,w-12,88)+[0,10,20,30,40,50,60,70].map(v=>txt(X(v),108,v,{a:'middle'})).join(''),'Box plot: whiskers from 12 to 25, box from 15 to 23.5, median 19, outlier at 60')});
}
