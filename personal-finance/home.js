/* Personal Finance home page: the 3D opening, chapter cards with progress, the practice cards, the concept map and the formulas */
{const {$,esc}=NL2,S=NLS,site=NLSITE,ch=S.progress();

/* ---------- 3D opening: the same 20 coins in every state ---------- */
{const Y='#e0b32e',B='#3f78b5',O='#e08a35',G='#4f9d78',sum=ch.reduce((a,c)=>a+c.done,0),all=ch.reduce((a,c)=>a+c.total,0);
 const gone={p:[0,.1,0],s:[.01,.01,.01],c:'neutral',o:0},pile=(i,sizes,gap,f)=>{let k=0,n=i;while(k<sizes.length&&n>=sizes[k])n-=sizes[k++];return k<sizes.length?f(k,n,(k-(sizes.length-1)/2)*gap):gone};
 NL_SCENES.finhome={title:'Twenty coins, one plan',shape:'cyl',n:22,turn:-.4,tilt:.46,
  states:[['Your pay','Twenty coins stand for one month of take-home pay. Without a plan, it is just a pile.'],
   ['Give each a job','The 50/30/20 rule: ten coins for needs, six for wants and four for savings and debt.'],
   ['Let it grow','At 7.2% a year, money doubles about every ten years. One coin becomes eight in thirty years.'],
   ['Your progress',sum?`Green is what you have finished: ${sum} of ${all} sections.`:'Empty for now. Press “Got it” at the end of a section and its chapter starts to fill with green.']],
  at(i,s){
   if(s===0)return pile(i,[7,6,7],2.1,(k,n,x)=>({p:[x,n*.44,k===1?-.9:.5],s:[.95,.38,.95],c:Y}));
   if(s===1)return pile(i,[10,6,4],3,(k,n,x)=>({p:[x,n*.44,0],s:[1.05,.38,1.05],c:[B,O,G][k],l:n===[9,5,3][k]?['Needs 50%','Wants 30%','Savings 20%'][k]:''}));
   if(s===2)return pile(i,[1,2,4,8],2.7,(k,n,x)=>({p:[x,n*.44,0],s:[1.05,.38,1.05],c:n<2**(k-1)||!k?Y:G,l:n===2**k-1?['Today','10 years','20 years','30 years'][k]:''}));
   const k=i%11,c=ch[k],x=(k-5)*1.15,H=3.4,f=c.total?c.done/c.total:0;
   return i<11?(f?{p:[x,0,0],s:[.46,H*f,.46],c:G}:gone):{p:[x,H*f,0],s:f<1?[.46,H*(1-f),.46]:[.01,.01,.01],c:'neutral',o:f<1?.38:0,l:String(k+1)}}}}
NL2.page({subject:'fin',ch:'home'});NL2.stage('#open','finhome');

/* ---------- Continue ---------- */
const l=S.last();if(l){const a=$('#h-go');a.href=l.href;a.textContent='Continue where you left off';$('#h-where').hidden=false;$('#h-where').textContent=`${l.page}${l.label&&l.page.indexOf(l.label)<0?'. Section '+l.label:''}`}

/* ---------- Cards. Each has a small raised picture ---------- */
const P=(d,f,o='')=>`<path d="${d}" fill="${f}"${o}/>`,T='var(--soft)',M='color-mix(in srgb,var(--accent) 42%,var(--soft))',D='color-mix(in srgb,var(--accent) 70%,var(--soft))',A='var(--accent)';
/* a box: near corner at (x,y), a to the left, b to the right, z up */
const box=(x,y,a,b,z,t=T,m=M,d=D)=>P(`M${x-a} ${y-a/2}L${x} ${y}V${y-z}L${x-a} ${y-a/2-z}z`,m)+P(`M${x} ${y}L${x+b} ${y-b/2}V${y-b/2-z}L${x} ${y-z}z`,d)+P(`M${x} ${y-z}L${x+b} ${y-b/2-z}L${x+b-a} ${y-(a+b)/2-z}L${x-a} ${y-a/2-z}z`,t);
const el=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`,coin=(x,y,r,t=T,z=7)=>P(`M${x-r} ${y-z}V${y}A${r} ${r/2} 0 0 0 ${x+r} ${y}V${y-z}z`,D)+el(x,y-z,r,r/2,t);
const coins=(x,y,r,n,t=T)=>[...Array(n).keys()].map(i=>coin(x,y-i*9,r,i===n-1?t:M)).join('');
const shade=(x,y,rx,ry)=>el(x,y,rx,ry,'color-mix(in srgb,var(--ink) 12%,transparent)');
const PIC=[
 shade(104,88,76,13)+[0,1,2,3,4,5].map(i=>box(34+i*29,94-i*2,13,13,6+i*9,i===5?A:T)).join(''),
 shade(104,88,74,14)+[0,1,2].map(i=>box(72,88-i*19,28,28,16,i===2?A:T)).join('')+[0,1].map(i=>box(146,90-i*19,28,28,16)).join(''),
 shade(104,88,76,13)+[1,2,4,7].map((n,i)=>coins(38+i*44,88,17,n,i===3?A:T)).join(''),
 shade(104,88,76,13)+[10,20,32,46].map((z,i)=>box(46+i*42,92-i*2,17,17,z,T)+box(46+i*42,92-i*2-z,17,17,3+i*5,A,D,A)).join(''),
 shade(104,88,74,14)+box(70,92,24,24,20)+box(70,72,24,24,20)+box(70,52,24,24,20,A)+coins(148,88,24,4,T),
 shade(104,90,70,12)+[[74,84],[134,84],[104,94]].map(([x,y],i)=>coins(x,y,20,2+i,T)).join('')+coins(104,50,24,2,A),
 shade(104,90,74,13)+box(66,96,13,13,22)+box(98,98,11,11,30)+box(126,96,9,9,16)+box(150,94,7,7,10)+box(104,68,60,60,7,A),
 shade(104,90,76,13)+box(84,94,34,34,24)+P('M50 53L84 70L67 43.5z',M)+P('M84 70L118 53L101 26.5L67 43.5z',A)+P('M95 88.5V74L105 69V83.5z',T)+box(160,94,22,14,9)+box(160,85,12,10,8,A),
 shade(104,88,74,14)+[0,1,2].map(i=>box(90+i*7,94-i*15,46,30,5,i===2?A:T)).join('')+coins(166,90,17,3),
 shade(104,90,78,13)+[1,2,3,4,5].map((n,i)=>coins(30+i*32,90,14,n,T)).join('')+box(186,94,11,11,58,A),
 shade(104,90,76,13)+box(104,62,26,26,20,A)+[44,104,164].map((x,i)=>box(x,98,15,15,[12,16,12][i])).join('')+P('M70 66L52 78M104 64V74M138 66L156 78','none',' stroke="var(--accent)" stroke-width="2.5"')];
const LAB=[shade(104,88,66,13)+coins(70,86,20,3)+coins(114,92,20,5,A)+box(168,90,12,12,34),
 shade(104,88,62,13)+[0,1,2,3].map(i=>box(98+[0,4,-3,2][i],94-i*9,36,54,4,i===3?A:T)).join(''),
 shade(104,88,60,12)+coin(104,82,46,T,14)+P('M104 68L104 46A46 23 0 0 1 148 61z',A)+box(172,90,9,9,34),
 shade(104,88,70,13)+[0,1,2,3].map(i=>box(56+i*32,92-i*7,14,14,[14,34,22,48][i],i===3?A:T)).join('')];
const pic=s=>`<svg viewBox="0 0 208 104" aria-hidden="true">${s}</svg>`;
$('#h-cards').innerHTML=site.pages.filter(p=>p.ch).map((p,i)=>{const c=ch[i];return`<a class="h-card" href="${S.url(p.d)}">${pic(PIC[i])}<span class="no">Chapter ${p.ch}</span><b>${esc(p.name)}</b><p>${esc(p.about)}</p><span class="bar"><i style="--w:${c.done/c.total*100}%"></i>${c.done===c.total?'Finished':c.done?`${c.done} of ${c.total} sections done`:`${c.total} sections`}</span></a>`}).join('');
const srs=S.store.get(S.K('srs'))||{},due=Object.values(srs).filter(r=>r&&r.due<=Date.now()).length,ex=S.store.get(S.K('exam-last')),dr=S.store.get(S.K('drill'));
const PR=[['problem-gym/','Problem Gym','A new calculation every time, on 24 topics, with every step shown.',''],
 ['practice/#glossary','Flashcards','Every term of the course. A card you know comes back later.',due?`${due} ${due>1?'cards are':'card is'} due today`:''],
 ['practice/#quiz','Quiz and timed exam','Twenty questions with reasons, or an exam against the clock.',ex?`Last exam: ${ex.pct}%`:''],
 ['practice/#drill','Test drill','Multiple choice with negative marking, written answers and last-minute facts.',dr&&dr.c+dr.w?`${dr.c+dr.w} of ${dr.total} answered, ${Math.round(dr.c/(dr.c+dr.w)*100)}% right`:'']];
$('#h-labs').innerHTML=PR.map(([to,name,about,note],i)=>{const [d,h]=to.split('/');return`<a class="h-card" href="${S.url(d,h)}">${pic(LAB[i])}<b>${esc(name)}</b><p>${esc(about)}</p>${note?`<span class="bar">${esc(note)}</span>`:''}</a>`}).join('');

/* ---------- Concept map: CM boxes (key, title, chapter, place, page, text), CE links between them ---------- */
const CM=[
 {k:"plan",t:"Planning process",c:1,x:110,y:90,href:"chapter-1/#pf-process",d:"Six steps: evaluate financial health → define goals → risk tolerance → action plans → implement → review. Every later chapter is a tool for one of these steps."},
 {k:"goals",t:"SMART goals & 50/30/20",c:1,x:110,y:280,href:"chapter-1/#pf-smart",d:"Goals give each ringgit a job. The 50/30/20 rule turns take-home pay into needs, wants and the 20% that funds goals."},
 {k:"risk",t:"Risk tolerance",c:1,x:110,y:460,href:"chapter-1/#pf-risk",d:"Step 3 of the process. It decides how much of your plan goes into stocks versus bonds, deposits or money market funds."},
 {k:"bs",t:"Balance sheet & net worth",c:2,x:330,y:70,href:"chapter-2/#ms-bs",d:"Assets − debts = net worth. The snapshot that step 1 evaluates."},
 {k:"is",t:"Income statement & budget",c:2,x:330,y:250,href:"chapter-2/#ms-is",d:"Take-home pay minus living expenses = income for savings. The budget controls it; the savings feed your goals."},
 {k:"ratio",t:"Financial ratios",c:2,x:330,y:440,href:"chapter-2/#ms-ratios",d:"Current, months covered, debt, long-term debt coverage and savings ratios turn the two statements into a health check."},
 {k:"tvm",t:"Time value of money",c:3,x:560,y:160,href:"chapter-3/#tv-compound",d:"FV = PV(1 + i)ⁿ and its inverse. The engine behind goal saving, loans, bond prices, stock valuation and fund growth."},
 {k:"ann",t:"Annuities & loans",c:3,x:560,y:380,href:"chapter-3/#tv-annuity",d:"Equal periodic payments: sinking funds for goals, PVA for car loans and mortgages, perpetuities for preference shares."},
 {k:"tax",t:"Tax planning",c:4,x:760,y:70,href:"chapter-4/#tx-rates",d:"Reliefs lower chargeable income, rebates lower tax. What you save in tax becomes take-home pay on the income statement."},
 {k:"stock",t:"Stocks",c:5,x:760,y:260,href:"chapter-5/#sk-value",d:"P/E, the dividend growth model (with CAPM for rₑ) and DCF all discount future cash using time value of money."},
 {k:"bond",t:"Bonds",c:5,x:760,y:450,href:"chapter-5/#bd-price",d:"Price = PV of coupons (an annuity) + PV of par. Rates up → price down."},
 {k:"ut",t:"Unit trusts",c:6,x:930,y:260,href:"chapter-6/#ut-nav",d:"Pooled stocks and bonds run by professionals. NAV, total return and fees decide what you actually earn."},
 {k:"life",t:"Life & health cover",c:7,x:110,y:610,href:"chapter-7/#in-much",d:"Replaces your income for the people who need it, and pays the hospital. The human life value is the present value of your future pay."},
 {k:"prop",t:"Property & liability cover",c:8,x:330,y:700,href:"chapter-8/#pr-claim",d:"Avoid, reduce, accept or shift. Insure what is rare and large: your home, your car, and harm you cause to others."},
 {k:"credit",t:"Credit & debt",c:9,x:330,y:575,href:"chapter-9/#cc-car",d:"Borrowing uses future income today. Compare effective rates, and keep the payments inside the limits."},
 {k:"ret",t:"Retirement",c:10,x:830,y:610,href:"chapter-10/#rt-gap",d:"EPF, PRS and your own savings must pay for 20 years or more. The gap tells you how much more to save each year."},
 {k:"est",t:"Estate planning",c:11,x:570,y:690,href:"chapter-11/#es-faraid",d:"What you own minus what you owe passes on by will, nomination, faraid or the Distribution Act."}];
const CE=[["plan","goals","step 2"],["plan","risk","step 3"],["plan","bs","step 1: evaluate"],["bs","ratio","debt ratio, current ratio"],["is","ratio","savings ratio"],["goals","is","20% for goals"],["goals","ann","sinking fund"],["tvm","ann","series of payments"],["tax","is","lower tax, more take-home"],["tvm","stock","discount dividends"],["ann","bond","coupons are an annuity"],["risk","stock","higher risk, higher return"],["stock","ut","fund holds stocks"],["bond","ut","and bonds"],["risk","life","risks you cannot carry"],["life","prop","shift large losses"],["ratio","credit","debt limits"],["ann","credit","instalments"],["ann","ret","how much to save"],["ut","ret","PRS funds"],["bs","est","estate = net worth"],["ret","est","EPF nomination"]];
const CMC={1:"var(--accent)",2:"var(--blue)",3:"var(--orange)",4:"var(--red)",5:"var(--teal)",6:"var(--purple)",7:"var(--accent)",8:"var(--blue)",9:"var(--orange)",10:"var(--red)",11:"var(--teal)"};
{const go=h=>{const [d,x]=h.split('/');return S.url(d,x)},at=k=>CM.find(n=>n.k===k),m=$('#cmap');
 m.innerHTML=`<svg viewBox="0 0 1000 760" aria-hidden="true">${CE.map(([a,b],i)=>`<line data-e="${i}" x1="${at(a).x}" y1="${at(a).y}" x2="${at(b).x}" y2="${at(b).y}"/>`).join('')}</svg>`+CM.map(n=>`<button type="button" data-k="${n.k}" style="left:${n.x/10}%;top:${n.y/7.6}%;--c:${CMC[n.c]}"><small>Chapter ${n.c}</small>${esc(n.t)}</button>`).join('');
 const pick=k=>{const n=at(k),L=CE.map((e,i)=>[e,i]).filter(([e])=>e[0]===k||e[1]===k),near=new Set([k,...L.map(([e])=>e[0]===k?e[1]:e[0])]);
  m.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.k===k);b.setAttribute('aria-pressed',b.dataset.k===k);b.classList.toggle('dim',!near.has(b.dataset.k))});
  m.querySelectorAll('line').forEach(x=>x.classList.toggle('on',L.some(([,i])=>i===+x.dataset.e)));
  $('#cmap-info').innerHTML=`<p class="no">Chapter ${n.c}</p><h3>${esc(n.t)}</h3><p>${esc(n.d)}</p><p>Connects to:</p><ul>${L.map(([e])=>`<li><b>${esc(at(e[0]===k?e[1]:e[0]).t)}</b>: ${esc(e[2])}</li>`).join('')}</ul><a class="n-btn" href="${go(n.href)}">Open this topic</a>`};
 m.onclick=e=>{const b=e.target.closest('[data-k]');if(b)pick(b.dataset.k)};pick('tvm');
 /* ---------- Formulas ---------- */
 $('#h-forms').innerHTML=[['Net worth','Assets − debts','chapter-2/#ms-bs'],['Savings','Take-home pay − living expenses','chapter-2/#ms-is'],['Future value','PV(1 + i)ⁿ','chapter-3/#tv-fv'],['Present value','FV ÷ (1 + i)ⁿ','chapter-3/#tv-pv'],['Annuity','Payment × FVIFA or PVIFA','chapter-3/#tv-annuity'],['Tax','Tax on the band’s base + rate × the rest','chapter-4/#tx-rates'],['Share value','D₁ ÷ (rₑ − g)','chapter-5/#sk-value'],['Bond price','Coupon × PVIFA + par × PVIF','chapter-5/#bd-price'],['NAV per unit','(Assets − liabilities) ÷ units','chapter-6/#ut-nav'],['Human life value','Income for the family × PVIFA','chapter-7/#in-much'],['Insurance payment','Sum insured ÷ value × loss','chapter-8/#pr-claim'],['Finance charge','Amount × days × rate ÷ 365','chapter-9/#cc-min'],['Retirement gap','Money needed − money you will have','chapter-10/#rt-gap'],['Faraid','Fixed shares first, then the residue 2 : 1','chapter-11/#es-faraid']].map(([n,f,h])=>`<a href="${go(h)}"><b>${n}</b><span>${f}</span></a>`).join('')}

/* ---------- Reset: press twice ---------- */
let sure=0;$('#h-reset').onclick=e=>{if(!sure){sure=setTimeout(()=>{sure=0;e.target.textContent='Reset chapter progress'},5000);e.target.textContent='Press again to reset';return}
 S.chapters.forEach(p=>localStorage.removeItem(S.doneKey(p.ch)));S.store.set(S.K('learned'),[]);S.save();location.reload()};
/* coming back with the browser's Back button: show the newest progress */
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
