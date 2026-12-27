/* Data Mining home page: the 3D opening, chapter cards with progress, the map of the course and the memory hooks */
{const {$,$$,esc,press}=NL2,S=NLS,site=NLSITE,ch=S.progress();

/* ---------- 3D opening: seven blocks, one for each chapter ---------- */
{const B='#3f78b5',O='#e08a35',G='#5f9a57',N='neutral',sum=ch.reduce((a,c)=>a+c.done,0),all=ch.reduce((a,c)=>a+c.total,0),fin=ch.filter(c=>c.done===c.total).length;
 NL_SCENES.minehome={title:'Seven chapters, three jobs',shape:'box',n:14,
  states:[['The whole course','Each block is a chapter. The later ones stand on the earlier ones.'],['Build','Chapters 1 to 3: what a warehouse is, how to plan it and how to build it.'],['Discover','Chapters 4 and 5: find patterns in the data, with a method.'],['Trust','Chapters 6 and 7: keep the data good and deal with the gaps.'],
   ['Your progress',sum?`Blue is what you have finished: ${sum} of ${all} sections${fin?`, with ${fin} full ${fin>1?'chapters':'chapter'}`:''}.`:'Empty for now. Press “Got it” at the end of a section and its chapter starts to fill with blue.']],
  at(n,s){const i=n%7,rest=n>6,g=i<3?1:i<5?2:3,w=7.4-i*.75,y=i*.92,col=[B,O,G][g-1],c=ch[i];
   if(s===4){const f=c.total?c.done/c.total:0;return rest?f<1?{p:[w*f/2,y,0],s:[w*(1-f),.84,w*.6],c:N,o:.45,l:f<.5?'Chapter '+(i+1):'',low:1}:{p:[0,y,0],s:[.01,.01,.01],c:N,o:0}:f?{p:[-w*(1-f)/2,y,0],s:[w*f,.84,w*.6],c:B,l:f>=.5?'Chapter '+(i+1):'',low:1}:{p:[-w/2,y,0],s:[.01,.01,.01],c:N,o:0}}
   if(rest)return{p:[0,y+.1,0],s:[.01,.01,.01],c:N,o:0};if(!s)return{p:[0,y,0],s:[w,.84,w*.6],c:col,l:'Chapter '+(i+1),low:1};
   const on=g===s;return{p:[on?1.6:0,y,0],s:[w,.84,w*.6],c:on?col:N,l:on?['What it is','Plan it','Build it','Mining','SEMMA','Data quality','Missing data'][i]:'',low:1}}}}
NL2.page({subject:'mine',ch:'home'});NL2.stage('#open','minehome');

/* ---------- Continue ---------- */
const l=S.last();if(l){const a=$('#h-go');a.href=l.href;a.textContent='Continue where you left off';$('#h-where').textContent=`${l.page}${l.label&&l.page.indexOf(l.label)<0?'. Section '+l.label:''}`}

/* ---------- Cards. Each has a small raised picture of its page ---------- */
const P=(d,f,o='')=>`<path d="${d}" fill="${f}"${o}/>`,T='var(--soft)',M='color-mix(in srgb,var(--accent) 42%,var(--soft))',D='color-mix(in srgb,var(--accent) 70%,var(--soft))',A='var(--accent)';
/* a box: near corner at (x,y), a to the left, b to the right, z up */
const box=(x,y,a,b,z,t=T,m=M,d=D)=>P(`M${x-a} ${y-a/2}L${x} ${y}V${y-z}L${x-a} ${y-a/2-z}z`,m)+P(`M${x} ${y}L${x+b} ${y-b/2}V${y-b/2-z}L${x} ${y-z}z`,d)+P(`M${x} ${y-z}L${x+b} ${y-b/2-z}L${x+b-a} ${y-(a+b)/2-z}L${x-a} ${y-a/2-z}z`,t);
const el=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`,drum=(x,y,r,z,t=T)=>P(`M${x-r} ${y}A${r} ${r/2} 0 0 0 ${x+r} ${y}V${y-z}H${x-r}z`,D)+el(x,y-z,r,r/2,t);
const shade=(x,y,rx,ry)=>el(x,y,rx,ry,'color-mix(in srgb,var(--ink) 12%,transparent)');
const PIC=[
 shade(104,88,74,13)+drum(46,84,13,10)+drum(46,62,13,10)+P('M66 70h22v-6l12 10-12 10v-6H66z',M)+[0,1,2].map(i=>drum(142,82-i*20,34,16,i===2?A:T)).join(''),
 shade(104,92,76,10)+[4,3,2,1,0].map(i=>box(52+i*28,94-i*3,18,18,8+i*11,i===4?A:T)).join(''),
 shade(104,92,62,11)+[0,1,2,3].map(i=>box(102,92-i*17,46,46,9,i===2?A:T)).join(''),
 shade(104,90,72,12)+[[40,72],[56,84],[62,64],[44,54],[152,88],[170,76],[158,66],[176,58],[120,40],[134,30]].map(([x,y])=>el(x,y,6,6,M)+el(x-2,y-2,2.500,2,T)).join('')+el(108,66,30,22,T)+[[94,62],[106,74],[118,60],[106,56],[122,72]].map(([x,y])=>el(x,y,7,7,A)+el(x-2,y-2,2.500,2,T)).join(''),
 shade(104,92,78,9)+[0,1,2,3,4].map(i=>drum(36+i*34,88,13,[44,36,28,36,52][i],i===4?A:T)).join('')+[0,1,2,3].map(i=>P(`M${51+i*34} 84h4v-3l6 5-6 5v-3h-4z`,D)).join(''),
 shade(104,90,70,12)+[1,0].flatMap(j=>[2,1,0].map(i=>box(86+(i-j)*28,92-(i+j)*14,24,24,i===1&&j===0?26:12,i===1&&j===0?A:T))).join(''),
 shade(104,90,72,13)+[2,1,0].flatMap(j=>[3,2,1,0].map(i=>{const x=88+(i-j)*22,y=92-(i+j)*11;return (i===1&&j===1)||(i===3&&j===0)?P(`M${x} ${y}L${x+19} ${y-9.5}L${x} ${y-19}L${x-19} ${y-9.5}z`,'none',` stroke="${A}" stroke-width="2" stroke-dasharray="4 3"`):box(x,y,19,19,12,T)})).join('')];
const LAB=[shade(104,88,62,13)+[0,1,2,3].map(i=>box(98+[0,4,-3,2][i],94-i*9,36,54,4,i===3?A:T)).join(''),
 shade(104,90,72,13)+[2,1,0].flatMap(j=>[3,2,1,0].map(i=>box(88+(i-j)*22,92-(i+j)*11,19,19,(i*3+j)%5===1?3:12,(i*3+j)%5===1?A:T))).join(''),
 shade(104,92,62,10)+[0,1,2,3].map(i=>box(102,94-i*17,50-i*7,50-i*7,14,i===3?A:T)).join(''),
 shade(104,92,70,10)+P('M44 88V20l116-8v76z',M)+P('M44 32l116-8V12L44 20z',D)+[0,1,2,3].map(i=>P(`M${56+[0,12,12,0][i]} ${46+i*11}l${[60,44,70,36][i]} ${-[4,3,5,2.5][i]}v5l-${[60,44,70,36][i]} ${[4,3,5,2.5][i]}z`,i===2?A:T)).join(''),
 shade(104,92,66,10)+box(74,94,22,22,34,A)+box(112,84,22,22,9)+box(112,102,22,22,16)+box(154,94,22,22,62)];
const pic=s=>`<svg viewBox="0 0 208 104" aria-hidden="true">${s}</svg>`;
$('#h-cards').innerHTML=site.pages.filter(p=>p.ch).map((p,i)=>{const c=ch[i];return`<a class="h-card" href="${S.url(p.d)}">${pic(PIC[i])}<span class="no">Chapter ${p.ch}</span><b>${esc(p.name)}</b><p>${esc(p.about)}</p><span class="bar"><i style="--w:${c.done/c.total*100}%"></i>${c.done===c.total?'Finished':c.done?`${c.done} of ${c.total} sections done`:`${c.total} sections`}</span></a>`}).join('');
const srs=S.store.get(S.K('srs'))||{},due=Object.values(srs).filter(r=>r&&r.due<=Date.now()).length,ex=S.store.get(S.K('exam-last')),dr=S.store.get(S.K('drill')),sit=Object.keys(S.store.get(S.K('scen'))||{}).length,cod=Object.values((S.store.get(S.K('code'))||{}).e||{}).filter(v=>v===1||v===2).length;
const note={practice:[due?`${due} ${due>1?'cards are':'card is'} due today`:'',ex?`Last exam: ${ex.pct}%`:''].filter(Boolean).join('. '),midterm:dr&&dr.c+dr.w?`${dr.c} right of ${dr.c+dr.w} answered`:'',situations:sit?`${sit} of 35 done`:'',coding:cod?`${cod} of 24 exercises done`:''};
$('#h-labs').innerHTML=site.pages.filter(p=>!p.ch).map((p,i)=>`<a class="h-card" href="${S.url(p.d)}">${pic(LAB[i])}<b>${esc(p.name)}</b><p>${esc(p.about)}</p>${note[p.d]?`<span class="bar">${esc(note[p.d])}</span>`:''}</a>`).join('');

/* ---------- Map of the course: topics, and why they are linked ---------- */
const CM=[
 {"k": "dw", "t": "Data warehouse (SITN)", "c": 1, "x": 100, "y": 80, "href": "chapter-1/#dw-def", "d": "Central, integrated, historical store for analysis. Everything else either feeds it, models it or reads from it."},
 {"k": "vs", "t": "OLTP database vs OLAP warehouse", "c": 1, "x": 100, "y": 270, "href": "chapter-1/#dw-vs", "d": "Databases run the business; warehouses analyse it. Databases are also the source of most warehouse data."},
 {"k": "lake", "t": "Lakes & lakehouses", "c": 1, "x": 100, "y": 450, "href": "chapter-1/#dw-lake", "d": "Raw and unstructured storage; the lakehouse merges it with warehouse performance."},
 {"k": "plan", "t": "10 planning phases", "c": 2, "x": 310, "y": 70, "href": "chapter-2/#pd-phases", "d": "Requirements → scope → sources → model → ETL → architecture → security → prototype → deploy → maintain."},
 {"k": "etl", "t": "ETL / ELT", "c": 2, "x": 310, "y": 250, "href": "chapter-2/#pd-etl", "d": "How data gets in. Chapter 6 makes every ETL stage a quality gate."},
 {"k": "layers", "t": "Architecture layers", "c": 3, "x": 519, "y": 70, "href": "chapter-3/#ar-layers", "d": "Source → staging → ETL → storage → presentation → access, with metadata alongside."},
 {"k": "star", "t": "Star schema & OLAP cube", "c": 3, "x": 519, "y": 250, "href": "chapter-3/#ar-star", "d": "Facts in the middle, dimensions around. Three dimensions make a cube you can slice and dice."},
 {"k": "kdd", "t": "KDD process", "c": 4, "x": 310, "y": 440, "href": "chapter-4/#dm-kdd", "d": "Clean → integrate → select → transform → mine → evaluate → present."},
 {"k": "tech", "t": "Mining techniques", "c": 4, "x": 519, "y": 440, "href": "chapter-4/#dm-class", "d": "Classification, clustering, regression, association, anomaly, sequence, prediction, text."},
 {"k": "semma", "t": "SEMMA", "c": 5, "x": 729, "y": 250, "href": "chapter-5/#se-intro", "d": "Sample → Explore → Modify → Model → Assess. A practical cousin of KDD."},
 {"k": "assess", "t": "Metrics & validation", "c": 5, "x": 729, "y": 440, "href": "chapter-5/#se-assess", "d": "Confusion matrix, precision/recall/F1, ROC/AUC, cross-validation, MLOps."},
 {"k": "dq", "t": "Data quality (6 dims, GX)", "c": 6, "x": 729, "y": 70, "href": "chapter-6/#dq-dims", "d": "Accuracy, completeness, consistency, timeliness, validity, uniqueness; enforced with Great Expectations."},
 {"k": "miss", "t": "Missing data", "c": 7, "x": 900, "y": 250, "href": "chapter-7/#md-mech", "d": "MCAR/MAR/MNAR decides whether deletion, MICE or sensitivity analysis is valid."}];
const CE=[
 ["dw", "vs", "OLAP vs OLTP"],
 ["dw", "lake", "combine → lakehouse"],
 ["plan", "etl", "phase 5"],
 ["plan", "star", "phase 4: model"],
 ["etl", "layers", "ETL layer"],
 ["layers", "star", "storage & marts"],
 ["dw", "layers", "built in layers"],
 ["vs", "kdd", "source data"],
 ["kdd", "semma", "similar steps"],
 ["kdd", "tech", "step 5: mine"],
 ["semma", "assess", "A = assess"],
 ["etl", "dq", "quality gates"],
 ["dq", "miss", "completeness"],
 ["dq", "kdd", "step 1: clean"],
 ["semma", "miss", "Modify step"]];
{const el=$("#cmap"),at=k=>CM.find(n=>n.k===k),G=c=>c<4?"g1":c<6?"g2":"g3";
el.innerHTML=`<svg viewBox="0 0 1000 540" aria-hidden="true">${CE.map(([a,b],i)=>{const A=at(a),B=at(b);return`<line data-e="${i}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`}).join("")}</svg>`+CM.map(n=>`<button type="button" class="${G(n.c)}" data-k="${n.k}" style="left:${n.x/10}%;top:${n.y/5.4}%"><small>Chapter ${n.c}</small>${esc(n.t)}</button>`).join("");
const pick=k=>{const n=at(k),L=CE.map((e,i)=>[e,i]).filter(([e])=>e[0]===k||e[1]===k);$$("button",el).forEach(b=>{const me=b.dataset.k===k;b.setAttribute("aria-pressed",me);b.classList.toggle("near",L.some(([e])=>e.includes(b.dataset.k))&&!me)});$$("line",el).forEach(l=>l.classList.toggle("on",L.some(([,i])=>i===+l.dataset.e)));
$("#cmap-info").innerHTML=`<h3>${esc(n.t)}</h3><p>${esc(n.d)}</p><p><b>Connects to</b></p><ul>${L.map(([e])=>{const o=at(e[0]===k?e[1]:e[0]);return`<li>${esc(o.t)}: ${esc(e[2])}</li>`}).join("")}</ul><a class="n-btn main" href="${n.href}">Open in Chapter ${n.c}</a>`};
el.onclick=e=>{const b=e.target.closest("button");b&&pick(b.dataset.k)};pick(CM[0].k)}

/* ---------- Memory hooks: [sentence, page, section, what it holds, the list] ---------- */
{const H=[
 ["SITN","chapter-1/#dw-def","1.1","A warehouse just <i>sits</i> there and keeps history",["<b>S</b>ubject-oriented","<b>I</b>ntegrated","<b>T</b>ime-variant","<b>N</b>on-volatile"]],
 ["Decide · Design · Deliver","chapter-2/#pd-phases","2.1","Ten planning phases in three acts",["Decide: requirements, scope & plan, sources","Design: model, ETL, architecture, security","Deliver: prototype, implement, maintain"]],
 ["One Process Scales Securely, Flexibly","chapter-3/#ar-why","3.2","Five reasons for layers",["<b>O</b>rganisation & management","<b>P</b>rocessing & transformation","<b>S</b>calability & performance","<b>S</b>ecurity & access control","<b>F</b>lexibility & adaptability"]],
 ["Can I See The Mine Entrance, Please?","chapter-4/#dm-kdd","4.5","The seven KDD steps in order",["<b>C</b>lean · <b>I</b>ntegrate · <b>S</b>elect","<b>T</b>ransform · <b>M</b>ine","<b>E</b>valuate · <b>P</b>resent"]],
 ["S-E-M-M-A","chapter-5/#se-intro","5.1","SAS Institute's five steps",["<b>S</b>ample a subset","<b>E</b>xplore it","<b>M</b>odify (clean, scale, encode)","<b>M</b>odel","<b>A</b>ssess"]],
 ["A C C T V U","chapter-6/#dq-dims","6.1","Six dimensions of data quality",["<b>A</b>ccuracy · <b>C</b>ompleteness","<b>C</b>onsistency · <b>T</b>imeliness","<b>V</b>alidity · <b>U</b>niqueness"]],
 ["Very Silly Data Needs Human Effort Immediately","chapter-6/#dq-chal","6.3","Seven DQ challenges",["<b>V</b>olume & velocity · <b>S</b>ilos","<b>D</b>iverse sources · <b>N</b>o standardisation","<b>H</b>uman error · <b>E</b>volving data","<b>I</b>nadequate tools"]],
 ["Please Clean Some Very Expensive Machines First","chapter-6/#dq-life","6.5","The DQ lifecycle",["<b>P</b>rofile · <b>C</b>lean · <b>S</b>tandardise","<b>V</b>alidate · <b>E</b>nrich","<b>M</b>onitor · <b>F</b>eedback"]],
 ["Completely · At · Not","chapter-7/#md-mech","7.2","Why is it missing?",["MCAR: <b>completely</b> at random, depends on nothing","MAR: depends on what you <b>can</b> see","MNAR: depends on the missing value itself"]]];
$('#hook-list').innerHTML=H.map(h=>`<div><button type="button" aria-expanded="false"><small>${h[2]}, ${h[3]}</small><b>${h[0]}</b></button><div hidden><ul>${h[4].map(x=>`<li>${x}</li>`).join('')}</ul><a href="${h[1]}">Go to ${h[2]}</a></div></div>`).join('');
$('#hook-list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.nextElementSibling;x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden)}}

/* ---------- Reset: press twice ---------- */
let sure=0;$('#h-reset').onclick=e=>{if(!sure){sure=setTimeout(()=>{sure=0;e.target.textContent='Reset chapter progress'},5000);e.target.textContent='Press again to reset';return}
 S.chapters.forEach(p=>localStorage.removeItem(S.doneKey(p.ch)));S.store.set(S.K('learned'),[]);S.save();location.reload()};
/* coming back with the browser's Back button: show the newest progress */
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
