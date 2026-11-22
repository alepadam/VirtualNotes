/* WIE3007 Data Mining and Data Warehousing: shared helpers, quick checks, mnemonics, Chapter 1–3 labs and their 3D stages.
   Runs after shared/core.js and viz.js. 2D labs build when they scroll near; the 3D stages are registered with NL.start in labs2.js. */
(function(){
"use strict";
const {$,esc,store,K,reduced,makeStage,tweener,facePlane,flatView,modeSwitch,blocksScene}=NL;
const {chart}=DVZ;
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const lazyIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){lazyIO.unobserve(e.target);const f=e.target._lazy;delete e.target._lazy;try{f()}catch(err){console.error(err)}}}),{rootMargin:"500px 0px"});
const lazy=(id,f)=>{const el=document.getElementById(id);if(!el)return;el._lazy=f;lazyIO.observe(el)};
function seg(id,cb){const el=typeof id==="string"?$("#"+id):id;if(!el)return()=>{};const btns=$$("button",el);const set=m=>{btns.forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));cb(m)};btns.forEach(b=>b.onclick=()=>set(b.dataset.m));const on=btns.find(b=>b.getAttribute("aria-pressed")==="true")||btns[0];return{set,first:on&&on.dataset.m}}
function tabs(el,items,cb,start){el.innerHTML=items.map((t,i)=>`<button class="btn${i===(start||0)?" on":""}" type="button" role="tab" aria-selected="${i===(start||0)}" data-i="${i}">${esc(t)}</button>`).join("");const set=i=>{$$("button",el).forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});cb(i)};el.onclick=e=>{const b=e.target.closest("button");if(b)set(+b.dataset.i)};set(start||0);return set}
const svgW=el=>Math.max(260,el.clientWidth||600);
const onResize=(el,f)=>{let w=el.clientWidth;new ResizeObserver(()=>{if(Math.abs(el.clientWidth-w)>2){w=el.clientWidth;f()}}).observe(el)};
const f0=v=>Math.round(v).toLocaleString("en-MY");
const f2=v=>(+v).toLocaleString("en-MY",{minimumFractionDigits:2,maximumFractionDigits:2});
const fx=(v,d)=>(+v).toFixed(d==null?2:d);
const pct=(v,d)=>(v*100).toFixed(d==null?1:d)+"%";
const num=id=>{const el=typeof id==="string"?$("#"+id):id;const v=parseFloat(el&&el.value);return isFinite(v)?v:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COL={teal:"#4FD1C5",blue:"#7C98FF",amber:"#F5B83D",red:"#F2727F",green:"#8FD694",purple:"#B79CFF",sky:"#7FC6E8",muted:"#97A3BA",dim:"#6C7A94",grid:"#2A3852",fg:"#E7EBF3",bg:"#0A101A",surface:"#121A28"};
const SEGC=[COL.teal,COL.amber,COL.purple,COL.red,COL.blue,COL.green];
const nice=v=>{const m=Math.pow(10,Math.floor(Math.log10(v||1))),r=v/m;return(r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*m};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* seeded random, so the "same" data look the same on every visit */
const rng=seed=>{let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
const sd=(a,pop)=>{const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/((a.length-(pop?0:1))||1))};
const quant=(a,q)=>{const s=a.slice().sort((x,y)=>x-y);const p=(s.length-1)*q,lo=Math.floor(p),hi=Math.ceil(p);return s[lo]+(s[hi]-s[lo])*(p-lo)};
const median=a=>quant(a,.5);
const pearson=(x,y)=>{const mx=mean(x),my=mean(y);let n=0,a=0,b=0;for(let i=0;i<x.length;i++){n+=(x[i]-mx)*(y[i]-my);a+=(x[i]-mx)**2;b+=(y[i]-my)**2}return n/Math.sqrt(a*b||1)};
const svg=(W,H,inner,o)=>`<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc((o&&o.aria)||"Diagram")}" style="display:block;font-family:IBM Plex Sans,system-ui,sans-serif">${inner}</svg>`;
const T=(x,y,t,o)=>{o=o||{};return`<text x="${x}" y="${y}" fill="${o.c||COL.fg}" font-size="${o.s||12}" text-anchor="${o.a||"start"}"${o.w?` font-weight="${o.w}"`:""}${o.f?` font-family="${o.f}"`:""}>${esc(t)}</text>`};

/* ---------- sorting game: tap (or drag) an item, then a bucket ---------- */
function sortGame(el,o){
 let place={},sel=null,checked=false;const items=o.shuffle===false?o.items:shuffle(o.items);
 const draw=()=>{const pool=items.filter(it=>!place[it.t]);
  el.innerHTML=`${o.intro?`<p class="sub">${o.intro}</p>`:""}<div class="sg-pool" data-b="">${pool.length?pool.map(it=>chip(it)).join(""):`<span class="sg-empty">All placed. Press Check.</span>`}</div>
  <div class="sg-buckets" style="--n:${o.buckets.length}">${o.buckets.map(b=>`<div class="sg-b" data-b="${b.k}" tabindex="0" role="button" aria-label="Put the selected item in ${esc(b.label)}"><div class="sg-bh">${esc(b.label)}${b.sub?`<small>${esc(b.sub)}</small>`:""}</div><div class="sg-bi">${items.filter(it=>place[it.t]===b.k).map(it=>chip(it)).join("")}</div></div>`).join("")}</div>
  <div class="controls"><button class="btn primary" type="button" data-a="check">Check</button><button class="btn ghost" type="button" data-a="reset">Reset</button><span class="sg-score"></span></div><div class="sg-msg" aria-live="polite"></div>`;
  if(checked)check(true)};
 const chip=it=>{const st=checked&&place[it.t]?(place[it.t]===it.k?" ok":" bad"):"";return`<button type="button" class="sg-it${sel===it.t?" sel":""}${st}" draggable="true" data-t="${esc(it.t)}">${esc(it.t)}</button>`};
 const move=(t,b)=>{if(b)place[t]=b;else delete place[t];sel=null;checked=false;draw()};
 const check=()=>{const placed=items.filter(it=>place[it.t]),ok=placed.filter(it=>place[it.t]===it.k);checked=true;
  $$(".sg-it",el).forEach(x=>{const it=items.find(i=>i.t===x.dataset.t);if(it&&place[it.t])x.classList.add(place[it.t]===it.k?"ok":"bad")});
  el.querySelector(".sg-score").innerHTML=`<b>${ok.length}</b> / ${items.length} correct${placed.length<items.length?` · ${items.length-placed.length} not placed`:""}`;
  const wrong=placed.filter(it=>place[it.t]!==it.k);
  el.querySelector(".sg-msg").innerHTML=wrong.length?`<ul>${wrong.map(it=>`<li><b>${esc(it.t)}</b> → ${esc(o.buckets.find(b=>b.k===it.k).label)}. ${esc(it.why||"")}</li>`).join("")}</ul>`:(placed.length===items.length?`<p class="good">All correct.${o.done?" "+o.done:""}</p>`:"")};
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(a){if(a.dataset.a==="check")check();else{place={};sel=null;checked=false;draw()}return}
  const it=e.target.closest(".sg-it");if(it){sel=sel===it.dataset.t?null:it.dataset.t;$$(".sg-it",el).forEach(x=>x.classList.toggle("sel",x.dataset.t===sel));return}
  const b=e.target.closest("[data-b]");if(b&&sel)move(sel,b.dataset.b)});
 el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("sg-b")&&sel){e.preventDefault();move(sel,e.target.dataset.b)}});
 el.addEventListener("dragstart",e=>{const it=e.target.closest(".sg-it");if(it){e.dataTransfer.setData("text/plain",it.dataset.t);e.dataTransfer.effectAllowed="move"}});
 el.addEventListener("dragover",e=>{if(e.target.closest("[data-b]"))e.preventDefault()});
 el.addEventListener("drop",e=>{const b=e.target.closest("[data-b]");if(!b)return;e.preventDefault();const t=e.dataTransfer.getData("text/plain");if(items.some(i=>i.t===t))move(t,b.dataset.b)});
 draw()}

/* ---------- one-at-a-time multiple choice ---------- */
function stepQuiz(el,qs,o){o=o||{};let i=0,score=0,ans=[],order=o.shuffle?shuffle(qs):qs.slice();
 const draw=()=>{if(i>=order.length){el.innerHTML=`<div class="sq-end"><b>${score} / ${order.length}</b><p>${o.end?o.end(score,ans):""}</p><button class="btn" type="button" data-a="again">Try again</button></div>`;return}
  const q=order[i];el.innerHTML=`<div class="sq-top"><span class="kicker">${o.label||"Question"} ${i+1} of ${order.length}</span><span class="sq-dots">${order.map((_,k)=>`<i class="${k<i?(ans[k]?"ok":"bad"):k===i?"cur":""}"></i>`).join("")}</span></div><p class="sq-q">${q.q}</p><div class="sq-o">${q.o.map((t,k)=>`<button type="button" class="sq-btn" data-k="${k}">${esc(t)}</button>`).join("")}</div><div class="sq-fb" aria-live="polite"></div>`};
 el.addEventListener("click",e=>{if(e.target.closest("[data-a=again]")){i=0;score=0;ans=[];if(o.shuffle)order=shuffle(qs);draw();return}if(e.target.closest("[data-a=next]")){i++;draw();return}
  const b=e.target.closest(".sq-btn");if(!b||el.querySelector(".sq-btn[disabled]"))return;const q=order[i],k=+b.dataset.k,ok=k===q.a;ans[i]=ok;if(ok)score++;
  $$(".sq-btn",el).forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)x.classList.add("ok");else if(kk===k)x.classList.add("bad")});
  el.querySelector(".sq-fb").innerHTML=`<p><b>${ok?"Right.":"Not quite."}</b> ${q.e||""}</p><button class="btn primary" type="button" data-a="next">${i+1<order.length?"Next":"See score"}</button>`});
 draw()}

/* ---------- flip cards: front = the word, back = what it means ---------- */
function flipCards(el,cards,o){o=o||{};
 el.innerHTML=`<div class="dm-flips${o.cls?" "+o.cls:""}" style="--cols:${o.cols||cards.length}">${cards.map((c,i)=>`<button type="button" class="pf-flip" aria-pressed="false" data-i="${i}" style="--c:${c.c||"var(--ch)"}"><span class="ff">${c.k?`<small>${c.k}</small>`:""}<b>${c.f}</b>${c.s?`<em>${c.s}</em>`:""}<em class="dm-tapme">Tap to flip</em></span><span class="fb">${c.k?`<small>${c.k}</small>`:""}${Array.isArray(c.b)?`<ul>${c.b.map(x=>`<li>${x}</li>`).join("")}</ul>`:`<span class="dm-fbt">${c.b}</span>`}</span></button>`).join("")}</div>${o.all!==false?`<div class="controls"><button class="btn ghost" type="button" data-a="all">Flip all</button></div>`:""}`;
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a=all]");if(a){const fl=$$(".pf-flip",el),any=fl.some(f=>f.getAttribute("aria-pressed")==="false");fl.forEach(f=>f.setAttribute("aria-pressed",any));a.textContent=any?"Flip all back":"Flip all";return}
  const f=e.target.closest(".pf-flip");if(f)f.setAttribute("aria-pressed",f.getAttribute("aria-pressed")==="true"?"false":"true")})}

/* ---------- stepper: one card at a time, dots to jump ---------- */
function stepper(el,steps,o){o=o||{};let i=0;
 const draw=()=>{const s=steps[i];el.innerHTML=`<div class="dm-dots" role="tablist">${steps.map((x,k)=>`<button type="button" class="${k===i?"on":k<i?"done":""}" data-k="${k}" aria-label="${esc(x.t)}" style="${x.c?`--c:${x.c}`:""}"><b>${x.n!=null?x.n:k+1}</b><span>${esc(x.short||x.t)}</span></button>`).join("")}</div>
  <div class="dm-scard" style="${s.c?`--c:${s.c}`:""}">${s.g?`<span class="kicker">${s.g}</span>`:""}<h4>${s.n!=null?s.n+". ":""}${s.t}</h4>${s.b}</div>
  <div class="controls"><button class="btn" type="button" data-a="prev" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="next" ${i<steps.length-1?"":"disabled"}>Next →</button><span class="dm-count">${i+1} of ${steps.length}</span></div>`;o.onStep&&o.onStep(i)};
 el.addEventListener("click",e=>{const d=e.target.closest("[data-k]");if(d){i=+d.dataset.k;draw();return}const a=e.target.closest("[data-a]");if(!a)return;i=clamp(i+(a.dataset.a==="next"?1:-1),0,steps.length-1);draw()});
 draw();return{go:k=>{i=k;draw()}}}

/* ---------- side-by-side comparison, one aspect at a time ---------- */
function vsGrid(el,heads,rows,o){o=o||{};let cur=0;
 const draw=()=>{const r=rows[cur];el.innerHTML=`<div class="dm-aspects">${rows.map((x,k)=>`<button type="button" class="${k===cur?"on":""}" data-k="${k}">${esc(x[0])}</button>`).join("")}</div>
  <div class="dm-vscols" style="--n:${heads.length}">${heads.map((h,k)=>`<div class="dm-vsc" style="--c:${h.c}"><span class="kicker">${esc(h.t)}</span><p>${r[k+1]}</p></div>`).join("")}</div>
  <div class="controls"><button class="btn ghost" type="button" data-a="table">${o.table?"Hide":"Show"} the whole table</button></div>${o.table?`<div class="tbl-wrap"><table class="tbl dm-vstable"><thead><tr><th>Aspect</th>${heads.map(h=>`<th style="color:${h.c}">${esc(h.t)}</th>`).join("")}</tr></thead><tbody>${rows.map(x=>`<tr><th>${esc(x[0])}</th>${x.slice(1).map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){cur=+b.dataset.k;draw();return}if(e.target.closest("[data-a=table]")){o.table=!o.table;draw()}});draw()}

/* ---------- spot-the-problem table: tap a flagged cell, then name the dimension ---------- */
function cellHunt(el,o){const found={};let sel=null;
 const draw=()=>{const n=Object.keys(found).length,total=o.issues.length;
  el.innerHTML=`<div class="tbl-wrap"><table class="tbl dm-hunt"><thead><tr>${o.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${o.rows.map((r,ri)=>`<tr>${r.map((v,ci)=>{const k=ri+","+ci,iss=o.issues.findIndex(x=>x.c===k);const cls=iss<0?"":found[iss]?(found[iss]===1?" ok":" bad"):sel===iss?" sel":" sus";return iss<0?`<td>${esc(v)}</td>`:`<td class="hc${cls}"><button type="button" data-i="${iss}">${esc(v)||"<em>empty</em>"}</button></td>`}).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="dm-huntbar">${sel!=null?`<p><b>Cell:</b> ${esc(o.issues[sel].hint||"")} Which ${o.ask||"dimension"} does it break?</p><div class="chips">${o.dims.map(d=>`<button type="button" class="chip" data-d="${esc(d)}">${esc(d)}</button>`).join("")}</div>`:`<p class="sub">${n<total?`Tap a highlighted cell. ${total-n} left.`:"All found."}</p>`}<div class="dm-huntlog">${Object.keys(found).map(i=>{const x=o.issues[i];return`<p class="${found[i]===1?"good":"bad"}"><b>${esc(x.a)}</b>${found[i]===1?"":" (not "+esc(x.pick)+")"}: ${esc(x.why)}</p>`}).join("")}</div></div>
  <div class="controls"><span class="sg-score"><b>${Object.values(found).filter(v=>v===1).length}</b> / ${total} named first time</span><button class="btn ghost" type="button" data-a="reset">Start again</button></div>`};
 el.addEventListener("click",e=>{const c=e.target.closest("[data-i]");if(c){const i=+c.dataset.i;if(found[i]==null){sel=i;draw()}return}
  const d=e.target.closest("[data-d]");if(d&&sel!=null){const x=o.issues[sel];found[sel]=d.dataset.d===x.a?1:2;if(found[sel]===2)x.pick=d.dataset.d;sel=null;draw();return}
  if(e.target.closest("[data-a=reset]")){Object.keys(found).forEach(k=>delete found[k]);sel=null;draw()}});draw()}

window.DM={$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt};

/* =============================== HOME =============================== */
(()=>{const m=$("#dm-meta");if(!m)return;const tp=$$("section.chapter[data-ch] article.topic").length,st=$$(".stage").length;const s=$$("span b",m);if(s[1])s[1].textContent=tp;if(s[3])s[3].textContent=st;
 if(s[5]&&typeof QZ!=="undefined")s[5].textContent=QZ.length;if(s[6]&&typeof DR_MCQ!=="undefined")s[6].textContent=DR_MCQ.length})();

lazy("dm-mnem",()=>{const H=[
 ["SITN","dw-def","1.1","A warehouse just <i>sits</i> there and keeps history",["<b>S</b>ubject-oriented","<b>I</b>ntegrated","<b>T</b>ime-variant","<b>N</b>on-volatile"],COL.teal],
 ["Decide · Design · Deliver","pd-phases","2.1","Ten planning phases in three acts",["Decide: requirements, scope & plan, sources","Design: model, ETL, architecture, security","Deliver: prototype, implement, maintain"],COL.blue],
 ["One Process Scales Securely, Flexibly","ar-why","3.2","Five reasons for layers",["<b>O</b>rganisation & management","<b>P</b>rocessing & transformation","<b>S</b>calability & performance","<b>S</b>ecurity & access control","<b>F</b>lexibility & adaptability"],COL.amber],
 ["Can I See The Mine Entrance, Please?","dm-kdd","4.5","The seven KDD steps in order",["<b>C</b>lean · <b>I</b>ntegrate · <b>S</b>elect","<b>T</b>ransform · <b>M</b>ine","<b>E</b>valuate · <b>P</b>resent"],COL.red],
 ["S-E-M-M-A","se-intro","5.1","SAS Institute's five steps",["<b>S</b>ample a subset","<b>E</b>xplore it","<b>M</b>odify (clean, scale, encode)","<b>M</b>odel","<b>A</b>ssess"],COL.green],
 ["A C C T V U","dq-dims","6.1","Six dimensions of data quality",["<b>A</b>ccuracy · <b>C</b>ompleteness","<b>C</b>onsistency · <b>T</b>imeliness","<b>V</b>alidity · <b>U</b>niqueness"],COL.purple],
 ["Very Silly Data Needs Human Effort Immediately","dq-chal","6.3","Seven DQ challenges",["<b>V</b>olume & velocity · <b>S</b>ilos","<b>D</b>iverse sources · <b>N</b>o standardisation","<b>H</b>uman error · <b>E</b>volving data","<b>I</b>nadequate tools"],COL.purple],
 ["Please Clean Some Very Expensive Machines First","dq-life","6.5","The DQ lifecycle",["<b>P</b>rofile · <b>C</b>lean · <b>S</b>tandardise","<b>V</b>alidate · <b>E</b>nrich","<b>M</b>onitor · <b>F</b>eedback"],COL.purple],
 ["Completely · At · Not","md-mech","7.2","Why is it missing?",["MCAR: <b>completely</b> at random, depends on nothing","MAR: depends on what you <b>can</b> see","MNAR: depends on the missing value itself"],COL.sky]];
 const el=$("#dm-mnem");el.innerHTML=`<h2 class="cmap-h">Memory hooks</h2><p class="sub">One hook per list you must recite. Tap a card to see what each letter stands for; the link takes you to the topic.</p><div class="dm-hooks">${H.map((h,i)=>`<div class="dm-hook" style="--c:${h[5]}"><button type="button" class="dm-hookb" aria-expanded="false" data-i="${i}"><small>${h[2]} · ${h[3]}</small><b>${h[0]}</b></button><div class="dm-hookx" hidden><ul>${h[4].map(x=>`<li>${x}</li>`).join("")}</ul><a href="#${h[1]}">Go to ${h[2]} →</a></div></div>`).join("")}</div>`;
 el.addEventListener("click",e=>{const b=e.target.closest(".dm-hookb");if(!b)return;const x=b.nextElementSibling,open=x.hidden;x.hidden=!open;b.setAttribute("aria-expanded",open)})});

/* ---------- quick check at the end of every topic ---------- */
(()=>{if(typeof QC==="undefined")return;const done=store.get(K("qc"))||{};
 $$(".dm-qc[data-qc]").forEach(box=>{const id=box.dataset.qc,q=QC[id];if(!q)return;
  const draw=()=>{const ord=shuffle(q.o.map((t,i)=>[t,i]));box.innerHTML=`<div class="dm-qch"><span class="kicker">Quick check</span>${done[id]?`<span class="dm-qcdone">${done[id]===1?"Got it first time":"Answered"}</span>`:""}</div><p class="dm-qcq">${q.q}</p><div class="dm-qco">${ord.map(([t,i])=>`<button type="button" data-k="${i}">${esc(t)}</button>`).join("")}</div><p class="dm-qce" hidden></p>`};
  box.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b&&!box.querySelector("[data-k][disabled]")){const k=+b.dataset.k,ok=k===q.a;$$("[data-k]",box).forEach(x=>{x.disabled=true;if(+x.dataset.k===q.a)x.classList.add("ok");else if(x===b)x.classList.add("bad")});
    const ex=box.querySelector(".dm-qce");ex.hidden=false;ex.innerHTML=`<b>${ok?"Right.":"Not quite."}</b> ${q.e||""} <button type="button" class="btn ghost" data-a="again">Try again</button>`;if(!done[id]){done[id]=ok?1:2;store.set(K("qc"),done)}return}
   if(e.target.closest("[data-a=again]"))draw()});draw()})})();

/* =============================== CHAPTER 1 =============================== */
lazy("dw-sitn",()=>flipCards($("#dw-sitn"),[
 {k:"S",f:"Subject-oriented",s:"organised around subjects",b:["Grouped by business subject (customer, product, sales), not by the application that created it.","Shop: one <b>Sales</b> subject combines the POS, the website and the app."],c:COL.teal},
 {k:"I",f:"Integrated",s:"one consistent format",b:["Names, codes, units and formats are made consistent across sources.","Shop: POS writes \"M/F\", the app writes \"Male/Female\"; the warehouse stores one code."],c:COL.blue},
 {k:"T",f:"Time-variant",s:"keeps history",b:["Every record is tied to a time, and history is kept for years, so you can see trends.","Shop: sales for every month of the last 5 years, not just today's stock level."],c:COL.amber},
 {k:"N",f:"Non-volatile",s:"read, not overwritten",b:["Data is loaded in batches and then read; it is not edited or deleted by daily transactions.","Shop: last March's sales stay exactly as loaded, even after a price change."],c:COL.purple}],{cols:4}));

lazy("dw-timeline",()=>{const E=[
 ["1960s","Large-scale data processing","Businesses start collecting data for decisions on mainframes.","Data sits in separate files per application; hard to combine."],
 ["1970s","Relational databases","Edgar F. Codd's relational model (1970) stores data in tables, so it is easier to manage and query with SQL.","Operational databases are tuned for transactions, not for analysis across the business."],
 ["1980s","Executive Information Systems (EIS)","Dashboards and reports give executives a summary view.","Each EIS pulls from its own sources: inconsistent numbers."],
 ["1988","The \"business data warehouse\"","Barry Devlin and Paul Murphy (IBM) define a single integrated store for business reporting.","Loading and modelling the data is still mostly manual."],
 ["1990s","ETL and OLAP mature","ETL becomes sophisticated; OLAP tools allow multi-dimensional analysis (slice, dice, drill).","Batch loads mean the data is a day or more old."],
 ["2000s","Real-time / near-real-time","Warehouses load more often, closer to real time.","Volumes, variety and velocity of big data keep growing."],
 ["2010s","Big data and Hadoop","Traditional warehouses struggle with big data; Hadoop and big data platforms are integrated alongside.","Running clusters is costly and complex."],
 ["Today","Cloud data warehouses","Amazon Redshift, Google BigQuery and Snowflake: elastic, pay-as-you-go, with machine learning built in.","Next: lakehouses, edge, AI-driven self-healing warehouses (1.7, 1.8)."]];
 const el=$("#dw-timeline");let cur=0;
 const draw=()=>{const e=E[cur];el.innerHTML=`<div class="dm-tl">${E.map((x,i)=>`<button type="button" class="${i===cur?"on":i<cur?"done":""}" data-i="${i}"><b>${x[0]}</b><span>${esc(x[1])}</span></button>`).join("")}</div><input type="range" min="0" max="${E.length-1}" value="${cur}" aria-label="Decade" class="dm-tlr"><div class="dm-tlcard"><span class="kicker">${e[0]}</span><h4>${esc(e[1])}</h4><p>${esc(e[2])}</p><p class="dm-left"><b>Left behind:</b> ${esc(e[3])}</p></div>`;
  el.querySelector("input").oninput=ev=>{cur=+ev.target.value;draw();el.querySelector("input").focus()}};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("dw-benefits",()=>{const B=[["Real-time decision making",40,COL.teal,"Streaming and near-real-time loads let teams act on what is happening now, not last week."],["Cost efficiency",30,COL.amber,"Cloud-native platforms charge for what you use and scale down when idle."],["Advanced analytics",20,COL.purple,"AI/ML runs directly on warehouse data for predictive and prescriptive insight."],["Scalability",10,COL.blue,"Storage and compute grow with the data without buying new hardware."]];
 let cur=0;const el=$("#dw-benefits"),p=$("#dw-benefits-p");
 const draw=()=>{chart(el,{type:"donut",title:"Benefits of modern data warehousing",sub:"Slide 10 weighting (no units or source given)",cats:B.map(b=>b[0]),values:B.map(b=>b[1]),colors:B.map((b,i)=>i===cur?b[2]:b[2]+"55"),h:280,center:B[cur][1]+"",legend:"right"});
  p.innerHTML=`<span class="kicker">Tap a benefit</span><div class="dm-blist">${B.map((b,i)=>`<button type="button" class="${i===cur?"on":""}" data-i="${i}" style="--c:${b[2]}"><b>${b[1]}</b>${esc(b[0])}</button>`).join("")}</div><p>${esc(B[cur][3])}</p>`};
 p.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw();onResize(el,draw)});

lazy("dw-failq",()=>{const R=["Lack of clear objectives & requirements","Poor planning & project management","Inadequate resources","Data quality issues","Complexity & technical challenges","User resistance & no stakeholder buy-in","Insufficient training & support","Scope creep"];
 const S=[["Six months in, nobody can say which business questions the warehouse must answer. Each department asks for different reports.",0,"Without written objectives and requirements, the team builds the wrong thing."],
  ["The project has no milestones; tasks slip and nobody notices until the launch date has passed.",1,"No plan or tracking: poor project management."],
  ["Halfway through, the budget is cut and two of the three ETL developers are moved to another project.",2,"Not enough money, people or skills: inadequate resources."],
  ["The first dashboard shows a customer aged 212 and sales totals that don't match finance's books.",3,"Garbage in, garbage out: data quality issues erode trust."],
  ["Integrating 14 legacy systems with different formats turns out far harder than the vendor promised.",4,"Complexity and technical challenges."],
  ["Sales managers keep using their own spreadsheets because \"the warehouse numbers are IT's numbers\".",5,"Users were never involved, so they resist: no buy-in."],
  ["The warehouse launches, but users don't know how to build a report, and there is no help desk.",6,"Insufficient training and support."],
  ["Every meeting adds \"just one more\" source and dashboard; the original 6-month project is now in year two.",7,"Uncontrolled additions: scope creep."]];
 stepQuiz($("#dw-failq"),S.map(([q,a,e])=>{const wrong=shuffle(R.map((_,i)=>i).filter(i=>i!==a)).slice(0,3),o=shuffle([a,...wrong]);return{q,o:o.map(i=>R[i]),a:o.indexOf(a),e}}),{label:"Story",shuffle:true,end:s=>s>=7?"You can name all eight. In an essay, add a mitigation for each.":"Review the eight reasons in the Remember box, then try again."})});

lazy("dw-roles",()=>{const ST=["Sources","ETL","Warehouse","BI & users"],R=[
 ["Centralised repository",[2],"Integrates data from many sources into one place: a single, consistent view for analysis and reporting."],
 ["Historical storage & analysis",[2],"Keeps years of history so analysts can compare periods, spot trends and forecast."],
 ["Data quality & consistency",[1],"The ETL process cleanses, transforms and integrates data, so it is accurate and consistent across the organisation."],
 ["Advanced analytics",[2,3],"Optimised for read access and complex queries, so data mining, predictive analytics and ML can run on it."],
 ["Descriptive & diagnostic analytics",[3],"Answers what happened (descriptive) and why it happened (diagnostic)."],
 ["Decision-making support",[3],"Feeds the reports, dashboards and visualisations decision-makers use."],
 ["Operational efficiency",[0,2],"Separates analytical work from transactional systems, so heavy queries don't slow down daily operations."],
 ["Security & compliance",[2,3],"Controls who sees what, and supports regulatory requirements."],
 ["Accessibility & productivity",[3],"Self-service BI: users find and analyse data themselves, without waiting for IT."]];
 const el=$("#dw-roles");let cur=0;
 const draw=()=>{const r=R[cur];el.innerHTML=`<div class="dm-pipe">${ST.map((s,i)=>`<div class="dm-pstage${r[1].includes(i)?" on":""}"><b>${s}</b><small>${["CRM · ERP · POS · files","Extract · clean · integrate","History · integrated · read-optimised","Reports · dashboards · ML"][i]}</small></div>${i<3?'<i aria-hidden="true">→</i>':""}`).join("")}</div>
  <div class="chips dm-rolechips">${R.map((x,i)=>`<button type="button" class="chip${i===cur?" on":""}" data-i="${i}">${i+1}. ${esc(x[0])}</button>`).join("")}</div><div class="dm-roledesc"><b>${cur+1}. ${esc(r[0])}</b><p>${esc(r[2])}</p></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("dw-vsgrid",()=>vsGrid($("#dw-vsgrid"),[{t:"Database",c:COL.blue},{t:"Data warehouse",c:COL.teal}],[
 ["Purpose","Stores and manages <b>transactional</b> data; built for CRUD operations by applications.","Built for <b>analytical processing</b>: complex queries, reporting and analysis."],
 ["Data type & structure","<b>Current, operational</b> data; <b>normalised</b> to remove redundancy.","<b>Historical, aggregated</b> data; <b>denormalised</b> (star or snowflake schema) for fast reads."],
 ["Volume","Smaller volumes, very high transaction rates.","Very large volumes, highly scalable."],
 ["Performance","Optimised for high-concurrency transactions; <b>ACID</b> properties.","Optimised for query performance on large datasets."],
 ["Integration","Usually serves <b>one application</b>.","Integrates <b>many heterogeneous sources</b>."],
 ["Usage","Day-to-day operations.","Strategic analysis, decision support, knowledge discovery."],
 ["Time variance","Current data, little history.","Extensive history for trend analysis."],
 ["Processing","<b>OLTP</b>: many short read/write transactions.","<b>OLAP</b>: few long, complex read queries."],
 ["Modification","Frequent inserts, updates and deletes.","Mostly read; changed only by periodic ETL loads (static between loads)."]]));

lazy("dw-oltp",()=>{const rows=[[1041,"2026-10-02","Selangor","Q4","Laptop",2,7600],[1042,"2026-10-02","Penang","Q4","Phone",1,2900],[1043,"2026-10-03","Johor","Q4","Laptop",1,3800],[1044,"2026-07-14","Selangor","Q3","Tablet",3,4200],[1045,"2026-07-20","Penang","Q3","Laptop",1,3800],[1046,"2026-08-01","Johor","Q3","Phone",2,5800],[1047,"2026-04-11","Selangor","Q2","Phone",1,2900],[1048,"2026-05-09","Penang","Q2","Tablet",2,2800]];
 const el=$("#dw-oltp");let m=0;
 const draw=()=>{const ol=m===0;const agg={};if(!ol)rows.forEach(r=>{agg[r[2]]=(agg[r[2]]||0)+r[6]});
  el.innerHTML=`<div class="seg" role="group" aria-label="Question type"><button type="button" data-m="0" aria-pressed="${ol}">OLTP: change one order</button><button type="button" data-m="1" aria-pressed="${!ol}">OLAP: revenue by state</button></div>
  <pre class="dm-sql">${ol?"UPDATE sales SET qty = 2, amount = 7600\nWHERE order_id = 1043;":"SELECT state, SUM(amount) AS revenue\nFROM sales\nGROUP BY state;"}</pre>
  <div class="dm-two"><div class="tbl-wrap"><table class="tbl dm-otbl"><thead><tr><th>order_id</th><th>date</th><th>state</th><th>product</th><th>qty</th><th>amount</th></tr></thead><tbody>${rows.map(r=>`<tr class="${ol?(r[0]===1043?"hit":""):"scan"}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[4]}</td><td>${ol&&r[0]===1043?"<b>1 → 2</b>":r[5]}</td><td>${ol&&r[0]===1043?"<b>3,800 → 7,600</b>":f0(r[6])}</td></tr>`).join("")}</tbody></table></div>
  <div class="dm-ores"><span class="kicker">${ol?"What it does":"Result"}</span>${ol?`<p>Touches <b>1 row</b> by its key, writes it, and commits in milliseconds. Thousands of these run at once: that is why databases are <b>normalised</b> and use <b>ACID</b> transactions.</p>`:`<table class="tbl"><tbody>${Object.entries(agg).map(([s,v])=>`<tr><td>${s}</td><td>RM${f0(v)}</td></tr>`).join("")}</tbody></table><p>Reads <b>every row</b> (${rows.length} here, millions in real life) and writes nothing. That is why warehouses store <b>history</b>, <b>denormalise</b>, and are optimised for big reads.</p>`}</div></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(b){m=+b.dataset.m;draw()}});draw()});

lazy("dw-vsgame",()=>sortGame($("#dw-vsgame"),{buckets:[{k:"db",label:"Database"},{k:"dw",label:"Data warehouse"}],items:[
 {t:"Normalised tables",k:"db",why:"Normalisation removes redundancy for transactional updates."},{t:"Star or snowflake schema",k:"dw",why:"Denormalised dimensional models make analytical queries fast."},
 {t:"OLTP",k:"db"},{t:"OLAP",k:"dw"},{t:"Frequent inserts, updates, deletes",k:"db"},{t:"Mostly read; periodic ETL loads",k:"dw"},
 {t:"Years of history for trends",k:"dw"},{t:"Current data for one application",k:"db"},{t:"Integrates many heterogeneous sources",k:"dw"},
 {t:"High-concurrency ACID transactions",k:"db"},{t:"Strategic analysis and knowledge discovery",k:"dw"},{t:"Day-to-day operations",k:"db"}]}));

lazy("dw-lake3",()=>{const D=[["Sales transactions (table)","Structured rows from the POS.",[2,"Ideal: cleaned, integrated, fast SQL and dashboards."],[1,"Can be stored raw, but you query it without a fixed schema."],[2,"Stored once, queried with warehouse-speed SQL."]],
 ["Product photos","Unstructured images.",[0,"Doesn't fit rows and columns."],[2,"Stored as-is, cheaply; usable later for ML (image recognition)."],[2,"Stored as files and usable by ML on the same platform."]],
 ["Clickstream logs (JSON)","Semi-structured, very high volume.",[1,"Must be parsed and modelled first (ETL), which loses detail."],[2,"Land raw at any volume; decide the structure when you read it."],[2,"Land raw, then refine into tables in place."]],
 ["Call-centre recordings","Unstructured audio.",[0,"Can only store a summary (e.g. call length)."],[2,"Stored raw for speech-to-text and sentiment later."],[2,"Stored raw; transcripts can become tables alongside."]],
 ["Monthly KPI summary for the board","Aggregated, must be trusted.",[2,"Best: governed, consistent, fast."],[0,"Raw data with no schema is risky for official numbers."],[2,"Governed tables give warehouse-quality numbers."]]];
 const L=["Data warehouse","Data lake","Data lakehouse"],I=["✕ poor fit","~ possible","✓ good fit"],C=[COL.red,COL.amber,COL.teal];
 const el=$("#dw-lake3");let cur=0;
 const draw=()=>{const d=D[cur];el.innerHTML=`<div class="chips">${D.map((x,i)=>`<button type="button" class="chip${i===cur?" on":""}" data-i="${i}">${esc(x[0])}</button>`).join("")}</div><p class="sub">${esc(d[1])}</p>
  <div class="dm-lakes">${L.map((l,k)=>`<div class="dm-lakec" style="--c:${C[d[k+2][0]]}"><span class="kicker">${l}</span><b>${I[d[k+2][0]]}</b><p>${esc(d[k+2][1])}</p><small>${["Schema on write: structure first, then load","Schema on read: load first, structure when queried","Both: raw files plus governed tables (Databricks, Delta Lake)"][k]}</small></div>`).join("")}</div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("dw-trends",()=>flipCards($("#dw-trends"),[
 {k:"Trend 1",f:"Quantum computing",s:"the next frontier",b:"Quantum computing is seen as the next frontier of compute power: problems too large for classical machines may become solvable.",c:COL.purple},
 {k:"Trend 2",f:"Edge computing",s:"process near the source",b:"Data is processed close to where it is created (sensors, shops, phones), cutting latency and bandwidth before it reaches the warehouse.",c:COL.blue},
 {k:"Trend 3",f:"Blockchain",s:"secure warehousing",b:"Blockchain is proposed for secure data warehousing: a tamper-evident record of what was stored and changed.",c:COL.amber},
 {k:"Trend 4",f:"Self-healing warehouses",s:"driven by AI",b:"AI detects and fixes problems (slow queries, failed loads, bad data) automatically, without waiting for an engineer.",c:COL.teal}],{cols:4}));

/* =============================== CHAPTER 2 =============================== */
lazy("pd-steps",()=>{const A=["Decide","Decide","Decide","Design","Design","Design","Design","Deliver","Deliver","Deliver"],AC={Decide:COL.blue,Design:COL.amber,Deliver:COL.teal};
 const P=[["Define business requirements","Requirements","Identify stakeholders (business users, IT, decision-makers) · gather requirements (interviews, questionnaires, data profiling) · define objectives.","Agreed goals and objectives; list of data, analyses, reports and performance needs."],
 ["Scope and plan the project","Scope & plan","Define what is in and out of scope · create a project plan with timeline, resources and milestones.","Scope statement and project plan (e.g. 6 milestones over 2 years, or agile sprints)."],
 ["Analyse and assess source systems","Sources","Identify sources (databases, flat files, APIs) · check accessibility · assess quality (accuracy, completeness, consistency, timeliness, uniqueness).","Source inventory and data quality assessment."],
 ["Design the data model","Model","Choose star, snowflake or another schema · identify facts and dimensions.","Dimensional model: fact and dimension tables."],
 ["Define the ETL process","ETL","Design extract logic · develop transformation logic · design the load strategy.","ETL (or ELT) design and mappings."],
 ["Data warehouse architecture","Architecture","Select an architecture for scalability, performance and cost · identify components (databases, ETL tools, BI tools) · plan for growth.","Architecture blueprint and technology stack."],
 ["Design security and compliance","Security","Assess risks · implement authentication, authorisation, encryption · ensure compliance with regulations.","Security model and compliance plan."],
 ["Develop a prototype","Prototype","Build a small-scale model on a data subset, isolated from production · validate the design · refine.","Validated, refined design."],
 ["Implementation and deployment","Implement","Build the full warehouse · test accuracy, performance, reliability · deploy and monitor.","Production warehouse."],
 ["Maintenance and optimisation","Maintain","Monitor performance · update and enhance as needs change.","Ongoing tuning and new features."]];
 stepper($("#pd-steps"),P.map((p,i)=>({n:i+1,t:p[0],short:p[1],c:AC[A[i]],g:"Act: "+A[i],b:`<p>${esc(p[2])}</p><p class="dm-out"><b>You produce:</b> ${esc(p[3])}</p>`})))});

lazy("pd-goalgame",()=>sortGame($("#pd-goalgame"),{buckets:[{k:"d",label:"Goal 1: Improve decision making"},{k:"c",label:"Goal 2: Consolidate data sources"}],items:[
 {t:"Provide timely access to key business metrics",k:"d"},{t:"Ensure accuracy and consistency of data to boost confidence in decision-making",k:"d"},{t:"Enable trend analysis by maintaining historical data",k:"d"},
 {t:"Implement self-service analytics tools for ad hoc reports",k:"d"},{t:"Integrate data from disparate systems (CRM, ERP) into a centralised DW",k:"c"},{t:"Reduce redundancy by maintaining a single version of truth",k:"c"},
 {t:"Implement data cleansing and transformation processes to ensure consistency",k:"c",why:"On the slide this sits under Goal 2, even though it also helps decisions."}]}));

lazy("pd-gantt",()=>{const el=$("#pd-gantt"),p=$("#pd-gantt-p");let mode="w",sel=0;
 const M=[["M1 Source identification & mapping",1,3],["M2 Architecture design, tech stack, initial setup",4,6],["M3 ETL design, tools, pilot testing",7,9],["M4 Cleansing & initial transformation, validation",10,12],["M5 Full integration & QA testing",13,18],["M6 Governance framework, DW launch, training",19,24]];
 const SP=[["Sprints 1–3","CRM source mapped and landed in staging","First sales report"],["Sprints 4–6","Cloud warehouse set up; star schema v1","Sales dashboard live"],["Sprints 7–9","ERP pipeline built and tested","Finance report"],["Sprints 10–12","Cleansing rules for customer data","Single customer view v1"],["Sprints 13–18","Remaining sources, QA automated","Self-service BI for managers"],["Sprints 19–24","Governance and training for all users","Full launch"]];
 const draw=()=>{const W=svgW(el),lw=Math.min(250,W*.42),H=6*34+50,x=m=>lw+(m-1)/24*(W-lw-14);let s="";
  for(let m=1;m<=25;m+=3){s+=`<line x1="${x(m)}" x2="${x(m)}" y1="20" y2="${H-18}" stroke="${COL.grid}"/>`;if(m<25)s+=T(x(m)+2,14,"M"+m,{c:COL.muted,s:10})}
  M.forEach((r,i)=>{const y=26+i*34,on=i===sel;s+=T(8,y+16,W<520?r[0].split(" ").slice(0,3).join(" "):r[0],{s:W<520?10:11,c:on?COL.fg:COL.muted,w:on?700:400});
   if(mode==="w")s+=`<rect x="${x(r[1])}" y="${y+4}" width="${x(r[2]+1)-x(r[1])-2}" height="20" rx="4" fill="${on?COL.blue:COL.blue+"88"}" data-i="${i}" style="cursor:pointer"/>`;
   else{for(let m=r[1];m<=r[2];m++){s+=`<rect x="${x(m)+1}" y="${y+4}" width="${x(m+1)-x(m)-3}" height="20" rx="3" fill="${on?COL.teal:COL.teal+"77"}" data-i="${i}" style="cursor:pointer"/>`}s+=`<circle cx="${x(r[2]+1)-6}" cy="${y+14}" r="5" fill="${COL.amber}"/>`}});
  s+=T(lw,H-4,mode==="w"?"Months 1–24 · each bar is one milestone, delivered at its end":"Each block is a 2–4 week sprint · amber dot = something users can already use",{c:COL.muted,s:10});
  el.innerHTML=svg(W,H,s,{aria:"Project plan"});
  const r=M[sel],q=SP[sel];p.innerHTML=mode==="w"?`<span class="kicker">Milestone ${sel+1} · months ${r[1]}–${r[2]}</span><h4>${esc(r[0].slice(3))}</h4><p>Value reaches users mostly at the <b>end</b> (milestone 6, month 24).</p>`:`<span class="kicker">${q[0]}</span><h4>${esc(q[1])}</h4><p><b>Users get:</b> ${esc(q[2])}</p><p class="sub">Each sprint ends with a review and retrospective, so priorities can change.</p>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;draw()}});
 const sg=seg("pd-planmode",m=>{mode=m;draw()});sg.set("w");onResize(el,draw)});

lazy("pd-dqmini",()=>cellHunt($("#pd-dqmini"),{cols:["Source","Cust_ID","Name","Phone","State","Last update"],
 rows:[["CRM","C001","Aina Rahman","012-3456789","Selangor","2026-10-30"],["ERP","C001","Aina Rahman","012-3456789","Selangor","2026-10-30"],["CRM","C002","Ben Lim","","Penang","2026-10-29"],["ERP","C003","Chandra Devi","013-7654321","Sel.","2026-10-28"],["CRM","C004","Dina Yusof","019-2223334","Johor","2019-03-02"]],
 dims:["Accuracy","Completeness","Consistency","Timeliness","Uniqueness"],
 issues:[{c:"1,1",a:"Uniqueness",hint:"C001 appears again from the ERP.",why:"The same customer is recorded twice."},{c:"2,3",a:"Completeness",hint:"Ben's phone is blank.",why:"A required field is missing."},{c:"3,4",a:"Consistency",hint:"\"Sel.\" vs \"Selangor\".",why:"The same value is written differently across systems."},{c:"4,5",a:"Timeliness",hint:"Last updated in 2019.",why:"The record is out of date."},{c:"3,2",a:"Accuracy",hint:"The ERP says Chandra Devi; she is really Chandra Devi Nair, and her ID card shows a different phone.",why:"The value doesn't match the real-world person."}]}));

lazy("pd-schemadraw",()=>{const el=$("#pd-schemadraw");let mode="star";
 const draw=()=>{const W=svgW(el),H=mode==="star"?330:380,cx=W/2,cy=H/2-(mode==="star"?0:20),bw=Math.min(150,W*.27),bh=78;
  const box=(x,y,t,cols,c,fact)=>`<g><rect x="${x-bw/2}" y="${y-bh/2}" width="${bw}" height="${bh}" rx="8" fill="${c}22" stroke="${c}" stroke-width="${fact?2.5:1.5}"/><text x="${x}" y="${y-bh/2+18}" fill="${c}" font-size="12.5" font-weight="700" text-anchor="middle">${esc(t)}</text>${cols.map((k,i)=>`<text x="${x-bw/2+10}" y="${y-bh/2+36+i*14}" fill="${COL.fg}" font-size="10.5" font-family="IBM Plex Mono,monospace">${esc(k)}</text>`).join("")}</g>`;
  const dx=Math.min(W*.33,230),dy=105;const D=[["Dim_Dealer",["Dealer_ID (PK)","Name, Region"],cx-dx,cy-dy],["Dim_Date",["Date_ID (PK)","Day, Month, Year"],cx+dx,cy-dy],["Dim_Branch",["Branch_ID (PK)","City, State"],cx-dx,cy+dy],["Dim_Product",mode==="star"?["Product_ID (PK)","Name, Category"]:["Product_ID (PK)","Name, Category_ID"],cx+dx,cy+dy]];
  let s="";D.forEach(d=>{s+=`<line x1="${cx}" y1="${cy}" x2="${d[2]}" y2="${d[3]}" stroke="${COL.muted}" stroke-dasharray="4 3"/>`});
  if(mode==="snow"){const sx=cx+dx,sy=cy+dy+bh+18;s+=`<line x1="${sx}" y1="${cy+dy}" x2="${sx}" y2="${sy}" stroke="${COL.purple}" stroke-dasharray="4 3"/>`+box(sx,sy,"Dim_Category",["Category_ID (PK)","Category name"],COL.purple)}
  D.forEach(d=>s+=box(d[2],d[3],d[0],d[1],COL.blue));s+=box(cx,cy,"Fact_Revenue",["Dealer_ID, Date_ID (FK)","Branch_ID, Product_ID (FK)","Revenue, Units sold"],COL.amber,1);
  el.innerHTML=svg(W,H,s,{aria:mode==="star"?"Star schema":"Snowflake schema"})+`<p class="dm-cap">${mode==="star"?"<b>Star:</b> 1 fact + 4 dimension tables. A query by category needs <b>1 join</b> (fact → product).":"<b>Snowflake:</b> Dim_Product is normalised; category moves to its own table. The same query now needs <b>2 joins</b> (fact → product → category), but the category name is stored once."}</p>`};
 seg("pd-schema",m=>{mode=m;draw()}).set("star");onResize(el,draw)});

lazy("pd-etlsvg",()=>{const el=$("#pd-etlsvg"),msg=$("#pd-etlmsg");let mode="etl",anim=null;
 const geo=W=>{const y=70;return mode==="etl"?{boxes:[["Sources",.1],["ETL server\n(transform)",.5],["Warehouse",.88]],tx:.5,y}:{boxes:[["Sources",.1],["Cloud warehouse / lake\nraw zone",.5],["Transformed tables\n(same platform)",.88]],tx:.88,y}};
 const draw=(t)=>{const W=svgW(el),H=150,g=geo(W);let s="";
  if(mode==="elt")s+=`<rect x="${W*.33}" y="18" width="${W*.66}" height="104" rx="10" fill="none" stroke="${COL.blue}" stroke-dasharray="5 4"/>`+T(W*.34+6,32,"Cloud warehouse (Snowflake, Redshift, BigQuery) or lake (S3, Azure Data Lake)",{c:COL.blue,s:10});
  g.boxes.forEach((b,i)=>{const x=W*b[1],busy=t!=null&&((mode==="etl"&&i===1)||(mode==="elt"&&i===2))&&t>.25&&t<.95;s+=`<rect x="${x-62}" y="${g.y-24}" width="124" height="48" rx="8" fill="${busy?COL.amber+"44":COL.surface}" stroke="${busy?COL.amber:COL.muted}" stroke-width="${busy?2:1}"/>`;b[0].split("\n").forEach((l,k,a)=>s+=T(x,g.y+4+(k-(a.length-1)/2)*13,l,{a:"middle",s:11,w:k?400:700}))});
  for(let i=0;i<2;i++)s+=`<line x1="${W*g.boxes[i][1]+62}" y1="${g.y}" x2="${W*g.boxes[i+1][1]-62}" y2="${g.y}" stroke="${COL.dim}" marker-end="url(#ar)"/>`;
  if(t!=null)for(let k=0;k<6;k++){const tt=clamp(t*1.25-k*.05,0,1),x=W*(.1+(.88-.1)*tt),y=g.y+((k%3)-1)*9,clean=x>=W*g.tx-4;s+=`<circle cx="${x}" cy="${y}" r="5" fill="${clean?COL.teal:COL.red}"/>`}
  s+=`<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${COL.dim}"/></marker></defs>`+T(10,H-8,"● red = raw   ● teal = transformed",{c:COL.muted,s:10});
  el.innerHTML=svg(W,H,s,{aria:mode.toUpperCase()+" pipeline"})};
 const say=()=>{msg.innerHTML=mode==="etl"?"<b>ETL:</b> records are cleaned and reshaped on a separate <b>ETL server</b> <i>before</i> loading. Good when the target has limited compute and storage (on-premise). The ETL server becomes the bottleneck as volume grows.":"<b>ELT:</b> raw records are <b>loaded first</b>, then transformed <i>inside</i> the cloud platform using its scalable compute. Faster to land data, keeps the raw copy, and no separate ETL server to overload."};
 const run=()=>{cancelAnimationFrame(anim);if(reduced){draw(1);return}const t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/2600);draw(t);if(t<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)};
 seg("pd-etlmode",m=>{mode=m;say();draw()}).set("etl");$("#pd-etlrun").onclick=run;onResize(el,()=>draw())});

lazy("pd-scale",()=>{const el=$("#pd-scale"),p=$("#pd-scale-p");const D=[];for(let h=0;h<24;h++)D.push(Math.round(18+12*Math.sin((h-3)/24*Math.PI*2-Math.PI/2)+ (h>=9&&h<=11?42:0)+(h>=14&&h<=16?30:0)+(h===20?18:0)+14));
 const draw=()=>{const cap=num("pd-cap");$("#pd-cap-v").textContent=cap;const W=svgW(el),H=260,L=36,R=10,top=14,B=30,x=h=>L+h/23*(W-L-R),y=v=>top+(1-v/110)*(H-top-B);
  const auto=D.map(d=>Math.min(110,d*1.1));let waste=0,short=0,aw=0;D.forEach((d,i)=>{if(cap>d)waste+=cap-d;else short+=d-cap;aw+=auto[i]-d});
  let s="";[0,25,50,75,100].forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,v,{a:"end",c:COL.muted,s:10})});
  [0,6,12,18,23].forEach(h=>s+=T(x(h),H-12,(h<10?"0":"")+h+":00",{a:"middle",c:COL.muted,s:10}));
  const pts=D.map((d,i)=>[x(i),y(d)]);
  s+=`<path d="M${x(0)},${y(cap)} ${pts.map(q=>`L${q[0]},${Math.min(q[1],y(cap))}`).join(" ")} L${x(23)},${y(cap)}Z" fill="${COL.red}44"/>`;
  s+=`<path d="M${x(0)},${y(cap)} ${pts.map(q=>`L${q[0]},${Math.max(q[1],y(cap))}`).join(" ")} L${x(23)},${y(cap)}Z" fill="${COL.amber}33"/>`;
  s+=`<polyline points="${auto.map((a,i)=>x(i)+","+y(a)).join(" ")}" fill="none" stroke="${COL.teal}" stroke-width="2" stroke-dasharray="5 3"/>`;
  s+=`<polyline points="${pts.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${COL.fg}" stroke-width="2.2"/>`;
  s+=`<line x1="${L}" x2="${W-R}" y1="${y(cap)}" y2="${y(cap)}" stroke="${COL.blue}" stroke-width="2"/>`+T(W-R-4,y(cap)-5,"Fixed capacity "+cap,{a:"end",c:COL.blue,s:10.5,w:700});
  el.innerHTML=svg(W,H,s,{aria:"Demand and capacity over a day"});
  p.innerHTML=`<span class="kicker">Over 24 hours (capacity-hours)</span><div class="dm-kv"><span style="color:${COL.amber}">Paid for but idle</span><b>${f0(waste)}</b><span style="color:${COL.red}">Demand not served</span><b>${f0(short)}</b><span style="color:${COL.teal}">Auto-scaling headroom</span><b>${f0(aw)}</b></div><p>${short>0?"Queries queue or fail at the peaks.":"No shortfall, but you pay for idle capacity most of the day."} Auto-scaling (dashed) follows demand with a 10% buffer: almost no waste and no shortfall. DevOps makes this possible with <b>Infrastructure as Code, automation, monitoring and CI/CD</b>.</p>`};
 $("#pd-cap").addEventListener("input",draw);draw();onResize(el,draw)});

lazy("pd-meshfab",()=>sortGame($("#pd-meshfab"),{buckets:[{k:"m",label:"Data mesh",sub:"decentralised"},{k:"f",label:"Data fabric",sub:"centralised access"}],items:[
 {t:"Each domain team owns its data as a product",k:"m"},{t:"Federated governance",k:"m"},{t:"Mainly a cultural and organisational shift",k:"m"},{t:"Suits large organisations with complex domain needs",k:"m"},
 {t:"Uses metadata to give one access layer over distributed data",k:"f"},{t:"Automated, metadata-driven governance",k:"f"},{t:"Mainly an architectural, technical approach",k:"f"},{t:"Suits hybrid or multi-cloud estates with disparate sources",k:"f"}]}));

lazy("pd-token",()=>{const L=["Client app","Auth server","Data API"];const S=[
 [0,1,"POST /login  {username, password}","The user's credentials are sent <b>once</b>, over HTTPS."],
 [1,0,"200 OK  {token: \"eyJhbGc…\", expires_in: 3600}","The server verifies the credentials and issues a signed, time-limited <b>token</b>."],
 [0,2,"GET /customers/360   Authorization: Bearer eyJhbGc…","Each API call carries the token, <b>not</b> the password."],
 [2,0,"200 OK  {customer portfolio}","The API checks the token's signature and expiry, then returns data. It needn't look up the password."],
 [0,2,"GET /agents/leads   Authorization: Bearer eyJhbGc…","The same token is reused for more calls until it expires. The call is logged (the slide's \"logging process\")."],
 [2,0,"401 Unauthorized  (token expired)","After expiry the client must log in again or use a refresh token. A stolen token is only useful for a short time."]];
 const el=$("#pd-token");let i=0;
 const draw=()=>{const W=svgW(el),H=70+S.length*40,xs=L.map((_,k)=>W*(.14+k*.36));let s="";
  L.forEach((l,k)=>{s+=`<rect x="${xs[k]-58}" y="8" width="116" height="30" rx="6" fill="${COL.surface}" stroke="${COL.blue}"/>`+T(xs[k],28,l,{a:"middle",w:700,s:11.5})+`<line x1="${xs[k]}" x2="${xs[k]}" y1="38" y2="${H-6}" stroke="${COL.grid}" stroke-dasharray="3 3"/>`});
  S.forEach((m,k)=>{if(k>i)return;const y=62+k*40,a=xs[m[0]],b=xs[m[1]],on=k===i,c=m[2].startsWith("401")?COL.red:m[2].includes("token")||m[2].includes("Bearer")?COL.amber:COL.teal;
   s+=`<line x1="${a}" x2="${b+(b>a?-6:6)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${on?2.4:1.4}" marker-end="url(#tk)" opacity="${on?1:.55}"/>`+T((a+b)/2,y-6,W<560&&m[2].length>34?m[2].slice(0,32)+"…":m[2],{a:"middle",s:W<560?9:10,c:on?COL.fg:COL.muted,f:"IBM Plex Mono,monospace"})});
  s+=`<defs><marker id="tk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${COL.muted}"/></marker></defs>`;
  el.innerHTML=svg(W,H,s,{aria:"Token-based authentication sequence"})+`<div class="dm-scard"><span class="kicker">Step ${i+1} of ${S.length}</span><p>${S[i][3]}</p></div><div class="controls"><button class="btn" type="button" data-a="p" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="n" ${i<S.length-1?"":"disabled"}>Next →</button></div>`};
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(a){i=clamp(i+(a.dataset.a==="n"?1:-1),0,S.length-1);draw()}});draw();onResize(el,draw)});

lazy("pd-why3",()=>flipCards($("#pd-why3"),[
 {k:"Slide 32",f:"Requirements gathering",s:"without it you go off track",b:["Without a clear understanding of what the business needs, it's easy to go off track.","Misaligned or unclear requirements → an expensive system that doesn't meet the real analytical needs."],c:COL.blue},
 {k:"Slide 33",f:"Data modelling",s:"structure decides access",b:["The way data is structured determines how it's accessed and used.","Poor models hinder performance, complicate queries, and make future scalability a challenge."],c:COL.amber},
 {k:"Slide 34",f:"ETL design",s:"where the rubber meets the road",b:["Even with clear requirements and a perfect model, if data isn't correctly extracted, transformed and loaded…","…the entire warehouse can be rendered useless or misleading."],c:COL.teal}],{cols:3}));

lazy("pd-apimap",()=>{const W=[["standard API",[0,3,8]],["User Registration (Token)",[4]],["360 Customer Portfolio",[2,6]],["Agents associated leads & sales",[2,1]],["API Token & Logging Process",[4,5,7]]];
 const I=[["Data integration","Standard APIs give a consistent way to extract data: the first step of ETL."],["Real-time or near-real-time data","If APIs serve live data, the DW may need real-time ingestion."],["Granularity of data","\"360 Customer Portfolio\" and \"leads & sales\" hint at the grain of facts and dimensions."],["Data quality & consistency","Standard formats simplify validation and cleansing in the transform stage."],["Security & authorisation","\"Token\" means token-based authentication: extraction must be authenticated and authorised."],["Audit & logging","Logs of every API call help audit loads, track source changes and troubleshoot ETL."],["Historical data","Is the portfolio a current snapshot, or does it include history? That decides how history is kept."],["API rate limits","Limits on calls decide how often and how the extraction runs."],["Metadata","API metadata documents the data: data dictionary, source-to-target mapping."],["Feedback loop","Quality issues found in the DW can be fixed back in the sources through the APIs."]];
 const el=$("#pd-apimap");let cur=-1;
 const draw=()=>{const on=cur<0?[]:W[cur][1],w=i=>`<button type="button" class="dm-word${i===cur?" on":""}" data-i="${i}">${esc(W[i][0])}</button>`;el.innerHTML=`<p class="dm-title">"Develop a set of ${w(0)} of ${w(1)}, ${w(2)}, ${w(3)} and others with ${w(4)}"</p>
  <div class="dm-impl">${I.map((x,i)=>`<div class="${on.includes(i)?"on":""}"><b>${i+1}. ${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div>${cur<0?'<p class="sub">Tap a highlighted phrase.</p>':""}`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i===cur?-1:+b.dataset.i;draw()}});draw()});

/* =============================== CHAPTER 3: 2D =============================== */
lazy("ar-why5",()=>flipCards($("#ar-why5"),[
 {k:"O",f:"Organisation & management",s:"modularity",b:["Classic: each layer has one job, so it's easier to enhance and maintain.","Modern: microservices in Docker/Kubernetes; serverless functions."],c:COL.teal},
 {k:"P",f:"Processing & transformation",s:"dedicated ETL layer",b:["Classic: a staging area is a checkpoint for assessing and improving quality.","Modern: serverless ETL/ELT (AWS Glue, Talend Cloud, Fivetran); streaming (Kafka, Kinesis)."],c:COL.blue},
 {k:"S",f:"Scalability & performance",s:"scale layers separately",b:["Classic: optimise and scale each layer independently.","Modern: Snowflake's elastic scaling; BigQuery on-demand or capacity pricing."],c:COL.amber},
 {k:"S",f:"Security & access control",s:"different rules per layer",b:["Classic: encrypt data at rest in the storage layer; control access in the presentation layer.","Modern: AWS IAM, Azure Active Directory."],c:COL.red},
 {k:"F",f:"Flexibility & adaptability",s:"swap a layer",b:["Classic: use the best tool per layer and replace layers as needs evolve.","Modern: multi-cloud/hybrid with AWS Outposts, Google Anthos, Azure Arc."],c:COL.purple}],{cols:5}));

lazy("ar-price",()=>{const el=$("#ar-price"),p=$("#ar-price-p");
 const draw=()=>{const tb=num("ar-tb"),od=num("ar-od"),cap=num("ar-cap");$("#ar-tb-v").textContent=tb;const W=svgW(el),H=240,L=56,R=12,top=12,B=34,mx=400,maxY=nice(Math.max(cap*1.3,od*mx)),x=v=>L+v/mx*(W-L-R),y=v=>top+(1-v/maxY)*(H-top-B);
  let s="";for(let k=0;k<=4;k++){const v=maxY*k/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,"$"+f0(v),{a:"end",c:COL.muted,s:10})}
  [0,100,200,300,400].forEach(v=>s+=T(x(v),H-16,v+" TB",{a:"middle",c:COL.muted,s:10}));
  s+=`<line x1="${x(0)}" y1="${y(0)}" x2="${x(mx)}" y2="${y(od*mx)}" stroke="${COL.blue}" stroke-width="2.2"/>`+`<line x1="${x(0)}" y1="${y(cap)}" x2="${x(mx)}" y2="${y(cap)}" stroke="${COL.amber}" stroke-width="2.2"/>`;
  const be=od>0?cap/od:Infinity;if(be<=mx)s+=`<line x1="${x(be)}" x2="${x(be)}" y1="${top}" y2="${H-B}" stroke="${COL.muted}" stroke-dasharray="4 3"/>`+T(x(be)+4,top+12,"break-even "+f0(be)+" TB",{c:COL.muted,s:10});
  s+=`<circle cx="${x(tb)}" cy="${y(od*tb)}" r="6" fill="${COL.blue}"/><circle cx="${x(tb)}" cy="${y(cap)}" r="6" fill="${COL.amber}"/>`+T(W-R,H-2,"per month",{a:"end",c:COL.dim,s:9.5});
  el.innerHTML=svg(W,H,s,{aria:"On-demand vs capacity cost"});const a=od*tb,b=cap;
  p.innerHTML=`<span class="kicker">At ${tb} TB a month</span><div class="dm-kv"><span style="color:${COL.blue}">On-demand</span><b>$${f2(a)}</b><span style="color:${COL.amber}">Capacity</span><b>$${f2(b)}</b></div><p><b>${a<b?"On-demand":"Capacity-based"} is cheaper here.</b> ${isFinite(be)?`Below about ${f0(be)} TB, pay per query; above it, reserved capacity wins.`:""} Light or spiky use → on-demand. Steady heavy use → capacity.</p>`};
 ["ar-tb","ar-od","ar-cap"].forEach(id=>$("#"+id).addEventListener("input",draw));draw();onResize(el,draw)});

lazy("ar-flowlab",()=>{const S=[
 ["Source","POS system, file or API",{order:"A-1043",customer:"  aina RAHMAN ",date:"03/11/2026",amount:"RM 1,250.00",state:"selangor"},"A connector reads the order from the source and extracts it to staging.","Lineage: POS.orders → staging.orders_raw"],
 ["Staging","temporary raw storage",{order:"A-1043",customer:"  aina RAHMAN ",date:"03/11/2026",amount:"RM 1,250.00",state:"selangor",_checks:"✓ not a duplicate · ✓ amount present · ✓ date parseable"},"Raw data lands unchanged. First quality checks run here; bad rows are held back.","Lineage: staging.orders_raw · loaded 02:00 by job extract_pos"],
 ["ETL","extract · transform · load",{order:"A-1043",customer_key:1042,date_key:20261103,amount:1250.00,state:"Selangor"},"Cleaned and conformed: name trimmed and matched to customer key 1042, date to ISO key 20261103, amount to a number, state standardised.","Lineage: tMap job transform_orders v3"],
 ["Storage","RDBMS · columnar · cloud",{table:"Fact_Sales",customer_key:1042,date_key:20261103,store_key:7,amount:1250.00},"Loaded into the fact table. CDC (change data capture) means only new or changed rows are loaded next time.","Lineage: Fact_Sales · CDC watermark 2026-11-03 02:05"],
 ["Presentation","semantic layer · data marts",{mart:"Sales mart",state:"Selangor",month:"Nov 2026",revenue:"+1,250.00"},"The semantic layer gives friendly names (\"Revenue\") and the sales data mart pre-aggregates by state and month.","Lineage: Sales mart.revenue_by_state_month"],
 ["Access","APIs · web services · BI tools",{request:"GET /api/sales?state=Selangor&month=2026-11",dashboard:"Selangor revenue tile updated"},"Users and apps read it through BI tools (Tableau, Power BI) or APIs.","Lineage: dashboard Regional Sales ← Sales mart"]];
 const el=$("#ar-flowlab");let i=0;
 const draw=()=>{const s=S[i];el.innerHTML=`<div class="dm-flowwrap"><div class="dm-stack">${S.slice().reverse().map((x,k)=>{const j=S.length-1-k;return`<button type="button" class="${j===i?"on":j<i?"done":""}" data-k="${j}"><b>${x[0]}</b><small>${x[1]}</small></button>`}).join("")}</div><div class="dm-meta-l"><b>Metadata & management</b><small>runs alongside every layer</small><p>${esc(s[4])}</p></div></div>
  <div class="dm-rec"><span class="kicker">The order at the ${s[0]} layer</span><pre class="dm-sql">${Object.entries(s[2]).map(([k,v])=>k==="_checks"?`\n# ${v}`:`${k.padEnd(13)} ${typeof v==="string"?JSON.stringify(v):v}`).join("\n")}</pre><p>${esc(s[3])}</p></div>
  <div class="controls"><button class="btn" type="button" data-a="p" ${i?"":"disabled"}>← Down</button><button class="btn primary" type="button" data-a="n" ${i<S.length-1?"":"disabled"}>Next layer ↑</button></div>`};
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){i=+k.dataset.k;draw();return}const a=e.target.closest("[data-a]");if(a){i=clamp(i+(a.dataset.a==="n"?1:-1),0,S.length-1);draw()}});draw()});

lazy("ar-infra6",()=>flipCards($("#ar-infra6"),[
 {k:"S",f:"Scalability",s:"grow with the data",b:"Use cloud platforms (AWS, Azure, Google Cloud) with scalable storage and compute.",c:COL.teal},
 {k:"P",f:"Performance",s:"fast queries",b:"Optimised storage, suitable hardware and caching keep queries fast.",c:COL.blue},
 {k:"S",f:"Security",s:"protect the data",b:"Firewalls, encryption and access controls.",c:COL.red},
 {k:"C",f:"Cost",s:"pay for what you need",b:"Avoid over-provisioning; monitor usage and right-size resources.",c:COL.amber},
 {k:"H",f:"High availability & disaster recovery",s:"stay up, recover fast",b:"Redundancy, backups and recovery plans.",c:COL.purple},
 {k:"T",f:"Technology choices",s:"pick the stack",b:"Choose the database, ETL tools, BI tools and platforms that fit the needs and budget.",c:COL.green}],{cols:3}));

const BOOKS=(()=>{const r=rng(31),G=["Fiction","Children","Business","Comics"],S=["Selangor","Penang","Johor"],M=["Jan","Feb","Mar"],rows=[];G.forEach((g,gi)=>S.forEach((s,si)=>M.forEach((m,mi)=>{const q=Math.round([40,28,18,22][gi]*[1.4,1,1.15][si]*[1,.9,1.2][mi]*(0.8+r()*.4));rows.push({Genre:g,State:s,Month:m,Quantity:q,Sales:q*[42,28,65,19][gi]})})));return rows})();
lazy("ar-starbuild",()=>sortGame($("#ar-starbuild"),{buckets:[{k:"f",label:"Fact_Sales",sub:"measures + foreign keys"},{k:"d",label:"Dim_Date"},{k:"b",label:"Dim_Book"},{k:"s",label:"Dim_Store"}],items:[
 {t:"Quantity sold",k:"f",why:"A measure you add up."},{t:"Sales amount (RM)",k:"f",why:"A measure you add up."},{t:"Date_ID, Book_ID, Store_ID (foreign keys)",k:"f",why:"The fact table holds the foreign keys."},
 {t:"Date_ID (PK)",k:"d"},{t:"Month",k:"d"},{t:"Year",k:"d"},{t:"Book_ID (PK)",k:"b"},{t:"Title",k:"b"},{t:"Genre",k:"b",why:"Genre describes a book, so it belongs in the book dimension."},{t:"Author",k:"b"},
 {t:"Store_ID (PK)",k:"s"},{t:"City",k:"s"},{t:"State",k:"s",why:"State describes where the store is."}],done:"Genre (Dim_Book), State (Dim_Store) and Month (Dim_Date) answer the question; quantity and sales are summed from the fact."}));

lazy("ar-starq",()=>{const el=$("#ar-starq");el.innerHTML=`<div class="controls"><label class="inl">Group by <select data-g><option>Genre</option><option>State</option><option>Month</option></select></label><label class="inl">then by <select data-g2><option value="">(nothing)</option><option>Genre</option><option>State</option><option>Month</option></select></label><label class="inl">Measure <select data-m><option value="Sales">SUM(sales amount)</option><option value="Quantity">SUM(quantity)</option></select></label></div><pre class="dm-sql" data-q></pre><div class="vz" data-c style="min-height:260px"></div>`;
 const tbl={Genre:"b.genre",State:"s.state",Month:"d.month"},jn={Genre:"JOIN Dim_Book b ON f.book_id = b.book_id",State:"JOIN Dim_Store s ON f.store_id = s.store_id",Month:"JOIN Dim_Date d ON f.date_id = d.date_id"};
 const draw=()=>{const g=el.querySelector("[data-g]").value,g2=el.querySelector("[data-g2]").value,m=el.querySelector("[data-m]").value,g2v=g2&&g2!==g?g2:"";
  const cats=[...new Set(BOOKS.map(r=>r[g]))],ser=g2v?[...new Set(BOOKS.map(r=>r[g2v]))]:[null];
  const series=ser.map(sv=>({name:sv||(m==="Sales"?"Sales (RM)":"Quantity"),values:cats.map(c=>BOOKS.filter(r=>r[g]===c&&(!sv||r[g2v]===sv)).reduce((a,r)=>a+r[m],0))}));
  el.querySelector("[data-q]").textContent=`SELECT ${tbl[g]}${g2v?", "+tbl[g2v]:""}, SUM(f.${m==="Sales"?"sales_amount":"quantity"})\nFROM Fact_Sales f\n${jn[g]}${g2v?"\n"+jn[g2v]:""}\nGROUP BY ${tbl[g]}${g2v?", "+tbl[g2v]:""};`;
  chart(el.querySelector("[data-c]"),{type:g2v?"column":"column",cats,series,colors:g2v?SEGC:[COL.amber],legend:g2v?"bottom":"none",h:260,title:`${m==="Sales"?"Sales (RM)":"Quantity"} by ${g}${g2v?" and "+g2v:""}`,sub:`${BOOKS.length} fact rows, one join per dimension`})};
 el.addEventListener("change",draw);draw();onResize(el.querySelector("[data-c]"),draw)});

lazy("ar-lh",()=>{const W=[["BI dashboard on sales",[2,1,2]],["Train an ML model on product images",[0,2,2]],["Store years of raw clickstream cheaply",[0,2,2]],["Official monthly finance report",[2,0,2]],["Data science on raw + clean data together",[0,1,2]]],H=["Data warehouse","Data lake","Lakehouse"],C=[COL.red,COL.amber,COL.teal],I=["✕","~","✓"];
 const el=$("#ar-lh");let cur=0;
 const draw=()=>{const w=W[cur];el.innerHTML=`<div class="dm-lhs"><div class="dm-lhl"><span class="kicker">Lakehouse, bottom to top</span><div style="--c:${COL.teal}"><b>Analytics</b><small>SQL / BI and ML on the same data</small></div><div style="--c:${COL.purple}"><b>Management layer</b><small>table format with transactions and schema (e.g. Delta Lake)</small></div><div style="--c:${COL.blue}"><b>Storage</b><small>low-cost files, structured and unstructured (lake-style)</small></div></div>
  <div><span class="kicker">Pick a workload</span><div class="chips">${W.map((x,i)=>`<button type="button" class="chip${i===cur?" on":""}" data-i="${i}">${esc(x[0])}</button>`).join("")}</div><div class="dm-lakes">${H.map((h,k)=>`<div class="dm-lakec" style="--c:${C[w[1][k]]}"><span class="kicker">${h}</span><b>${I[w[1][k]]}</b></div>`).join("")}</div></div></div>
  <p class="note extra">The slide gives the one-line definition. The three-part picture (storage, management, analytics) is the usual way the lakehouse is drawn by Databricks and others.</p>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("ar-tal",()=>{const CUS=[["CustomerID","Name","Email","Country"],["1","Aina","aina@mail.com","Malaysia"],["2","Ben","","Singapore"],["3","Chandra","chan@mail.com","India"],["4","Dina","dina@mail.com",""],["5","Eli","eli@mail.com","Japan"],["6","Farid","farid@mail.com","Malaysia"]];
 const REG=[["Country","CountryRegion"],["Malaysia","Southeast Asia"],["Singapore","Southeast Asia"],["India","South Asia"]];
 const el=$("#ar-tal");let task="1",hdr=1,cE=true,cC=false,link="filter",join="inner";
 const comp=(n,c)=>`<span class="dm-tc" style="--c:${c}">${n}</span>`,arrow=t=>`<span class="dm-tarr">${t}</span>`;
 const tab=(rows,head)=>`<div class="tbl-wrap"><table class="tbl dm-ttbl"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v===""?'<em class="dm-null">""</em>':esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const draw=()=>{let h="";
  if(task==="1"){const head=hdr?CUS[0]:["Column0","Column1","Column2","Column3"],rows=hdr?CUS.slice(1):CUS;
   h=`<div class="dm-job">${comp("tFileInputDelimited",COL.blue)}${arrow("Row › Main")}${comp("tLogRow",COL.green)}</div><div class="controls"><label class="inl">Header <select data-h><option value="1" ${hdr?"selected":""}>1</option><option value="0" ${hdr?"":"selected"}>0</option></select></label><span class="sub">Row separator "\\n" · Field separator ","</span></div>
   <pre class="dm-sql dm-console">Starting job Task1 at 10:02 …\n${rows.map(r=>"|"+r.join("|")+"|").join("\n")}\nJob Task1 ended at 10:02. [exit code=0]</pre><p class="dm-cap">${hdr?"Header = 1: the first line is used as column names, so 6 data rows print.":"<b>Header = 0:</b> the column names are read as a data row (7 rows), a common lab mistake."}</p>`}
  else if(task==="2"){const pass=r=>(!cE||r[2]!=="")&&(!cC||r[3]!==""),rows=CUS.slice(1),out=rows.filter(r=>link==="filter"?pass(r):!pass(r));
   h=`<div class="dm-job">${comp("tFileInputDelimited",COL.blue)}${arrow("Row › Main")}${comp("tFilterRow",COL.amber)}${arrow(link==="filter"?"Row › Filter":"Row › Reject")}${comp("tFileOutputDelimited",COL.purple)}</div>
   <div class="controls"><label class="chk"><input type="checkbox" data-ce ${cE?"checked":""}> Email != ""</label><label class="chk"><input type="checkbox" data-cc ${cC?"checked":""}> Country != ""</label><label class="inl">Link <select data-l><option value="filter" ${link==="filter"?"selected":""}>Row › Filter (passing rows)</option><option value="reject" ${link==="reject"?"selected":""}>Row › Reject (failing rows)</option></select></label></div>
   <p class="dm-cap">Logical operator AND · ${out.length} of ${rows.length} rows written to the output file</p>${tab(out,CUS[0])}`}
  else{const map=Object.fromEntries(REG.slice(1)),rows=CUS.slice(1).filter(r=>join==="left"||map[r[3]]).map(r=>[...r,map[r[3]]||""]);
   h=`<div class="dm-job"><span class="dm-tcol">${comp("tFileInputDelimited<br><small>task1_customers.csv (main)</small>",COL.blue)}${comp("tFileInputDelimited<br><small>country_regions.csv (lookup)</small>",COL.blue)}</span>${arrow("Row › Main")}${comp("tMap<br><small>join on Country</small>",COL.amber)}${arrow("output")}${comp("tFileOutputDelimited<br><small>joined_data.csv</small>",COL.purple)}</div>
   <div class="controls"><label class="inl">Join model <select data-j><option value="inner" ${join==="inner"?"selected":""}>Inner join</option><option value="left" ${join==="left"?"selected":""}>Left outer join</option></select></label></div>
   <div class="dm-two">${tab(REG.slice(1),REG[0])}<div>${tab(rows,[...CUS[0],"CountryRegion"])}</div></div><p class="dm-cap">${join==="inner"?"Inner join keeps only customers whose Country is found in the lookup (Japan and blank are dropped).":"Left outer join keeps every customer; unmatched ones get an empty CountryRegion."} The slide's output: all customer columns + CountryRegion.</p>`}
  el.innerHTML=h};
 el.addEventListener("change",e=>{const t=e.target;if(t.matches("[data-h]"))hdr=+t.value;if(t.matches("[data-ce]"))cE=t.checked;if(t.matches("[data-cc]"))cC=t.checked;if(t.matches("[data-l]"))link=t.value;if(t.matches("[data-j]"))join=t.value;draw()});
 seg("ar-tal-task",m=>{task=m;draw()}).set("1")});

/* =============================== CHAPTER 3: 3D =============================== */
function buildLayers(){const el=$("#st-layers"),panel=$("#ar-layer-p");
 const L=[["Source",0x7C98FF,"Where data starts: operational databases, files, cloud apps, ERP and CRM. Connectors extract it.",["Connectors for databases, files, cloud, ERP, CRM","Extraction into staging"]],
  ["Staging",0x97A3BA,"Temporary storage for raw extracted data. First quality checks run here.",["Holds raw data before transformation","Initial quality checks (a checkpoint)"]],
  ["ETL",0xF5B83D,"Extraction, transformation and loading.",["Tools: Informatica, Apache NiFi, Talend","Clean, conform, look up keys"]],
  ["Storage",0x4FD1C5,"The warehouse itself: RDBMS, columnar or cloud storage.",["Load into the warehouse","CDC (change data capture) for incremental loads","Encrypt data at rest here"]],
  ["Presentation",0xB79CFF,"A semantic layer and data marts that shape data for users.",["Semantic layer (business names)","Data marts per department","Control access here"]],
  ["Access",0x8FD694,"How people and systems reach the data.",["APIs and web services","BI tool integration (Tableau, Power BI)"]]];
 const MOD=[["Streaming",0xF2727F,"Real-time ingestion alongside batch loads.",["Apache Kafka","Amazon Kinesis"],.8],["Data lake",0x5EC4C9,"Raw and unstructured data in cheap object storage.",["Amazon S3","Google Cloud Storage"],1.6],["Cloud storage & compute",0x6C8EDB,"Elastic warehouse storage and compute.",["Amazon Redshift","Google BigQuery","Snowflake"],2.4],["Lakehouse",0xE0A3C8,"Lake flexibility with warehouse performance.",["Delta Lake","Apache Hudi"],3.2]];
 const items=L.map((l,i)=>({label:l[0],title:l[0]+" layer",kicker:"Layer "+(i+1)+" of 6 (Talend view)",color:l[1],size:[6.4,.56,2.6],pos:[0,.3+i*.8,0],desc:l[2],list:l[3],ls:.3}));
 items.push({label:"Metadata,\nmonitoring",title:"Metadata, monitoring & management",kicker:"Alongside every layer",color:0xE7EBF3,size:[1.2,4.6,2.6],pos:[4.1,2.3,0],desc:"Runs next to the stack, not on top of it.",list:["Data lineage and definitions","Job monitoring","Talend Administration Center (TAC) for central management"],ls:.2,lp:[4.1,2.3,1.32],liftBy:0});
 MOD.forEach(m=>items.push({label:m[0],title:m[0],kicker:"Modern cloud layer",color:m[1],size:[2.6,.56,2.6],pos:[-5,m[4]+.3,0],desc:m[2],list:m[3],ls:.22,modern:1}));
 const flat=`<div class="dm-fl"><div class="dm-flm">${items.map((it,i)=>it.modern?`<button type="button" class="ft" data-i="${i}" style="background:#${it.color.toString(16).padStart(6,"0")}">${esc(it.label)}</button>`:"").join("")}</div><div class="dm-fls">${items.slice(0,6).map((it,i)=>`<button type="button" class="ft" data-i="${i}" style="background:#${it.color.toString(16).padStart(6,"0")}">${esc(it.label)}</button>`).reverse().join("")}</div><button type="button" class="ft dm-flmeta" data-i="6" style="background:#E7EBF3">Metadata, monitoring & management</button></div>`;
 const st=blocksScene(el,panel,items,{cam:[1.5,6,15.5],look:[-.4,2.3,0],aspectRef:1.8,yaw:1,flat:()=>flat,flatDefault:"3d"});if(!st)return;
 const setMod=on=>{st.meshes.forEach(m=>{if(!m.userData.it.modern)return;m.visible=on;if(m.userData.spr)m.userData.spr.visible=on;const k=st.pick.indexOf(m);if(on&&k<0)st.pick.push(m);if(!on&&k>=0)st.pick.splice(k,1)});
  el.querySelectorAll(".dm-flm").forEach(x=>x.hidden=!on);if(!on){const cur=st.meshes.find(m=>m.material.emissiveIntensity>.3);if(cur&&cur.userData.it.modern)st.select(st.meshes[3])}st.dirty=true};
 const cb=$("#ar-modern");cb.onchange=()=>setMod(cb.checked);setMod(cb.checked)}

function buildStar(){const el=$("#st-star"),panel=$("#ar-star-p");
 const D=[["Dim_Date",0x7C98FF,[-4.2,0,-2.4],["Date_ID (PK)","Day, Month, Quarter, Year"],"Hierarchy: year › quarter › month › day."],["Dim_Product",0xB79CFF,[4.2,0,-2.4],["Product_ID (PK)","Name, Category, Brand"],"Descriptive, textual context."],["Dim_Store",0x8FD694,[-4.2,0,2.6],["Store_ID (PK)","City, State, Region"],"Hierarchy: region › state › city."],["Dim_Customer",0xF2727F,[4.2,0,2.6],["Customer_ID (PK)","Name, Segment, Age group"],"Whether to keep the name depends on need, storage and source (slides 30–31)."]];
 const items=[{label:"Fact_Sales",title:"Fact_Sales (fact table)",kicker:"Centre of the star",color:0xF5B83D,size:[3,1.1,2],pos:[0,.55,0],desc:"Quantitative data with a foreign key to every dimension. One row per sale (or per day, if aggregated).",list:["Date_ID, Product_ID, Store_ID, Customer_ID (foreign keys)","Quantity, Revenue (measures)"],ls:.36}];
 D.forEach(d=>items.push({label:d[0],title:d[0]+" (dimension)",kicker:"Point of the star",color:d[1],size:[2.6,.8,1.6],pos:[d[2][0],.4,d[2][2]],desc:d[4],list:d[3],ls:.3}));
 const flat=`<div class="dm-starflat">${[1,null,2,null,0,null,3,null,4].map((k,i)=>k==null?"<span></span>":`<button type="button" class="ft${k===0?" dm-fact":""}" data-i="${k}" style="background:#${items[k].color.toString(16).padStart(6,"0")}">${esc(items[k].label)}</button>`).join("")}</div>`;
 const st=blocksScene(el,panel,items,{cam:[0,7.5,11.5],look:[0,.3,0],aspectRef:1.6,yaw:1.4,flat:()=>flat,flatDefault:"3d"});if(!st)return;
 D.forEach(d=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.55,0),new THREE.Vector3(d[2][0],.4,d[2][2])]);st.root.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0x97A3BA,transparent:true,opacity:.7})))});
 [["FK",-2.1,-1.2],["FK",2.1,-1.2],["FK",-2.1,1.3],["FK",2.1,1.3]].forEach(f=>{const t=facePlane(f[0],.24,{color:"#97A3BA"});t.position.set(f[1],.75,f[2]);t.rotation.x=-Math.PI/2;st.root.add(t)})}

/* OLAP cube: product × region × quarter */
const CUBE=(()=>{const P=["Laptop","Phone","Tablet","Watch"],R=["North","Central","South"],Q=["Q1","Q2","Q3","Q4"],MO=[["Jan","Feb","Mar"],["Apr","May","Jun"],["Jul","Aug","Sep"],["Oct","Nov","Dec"]];const r=rng(7),v={};
 P.forEach((p,pi)=>R.forEach((g,ri)=>Q.forEach((q,qi)=>{v[pi+","+ri+","+qi]=Math.round([120,150,70,40][pi]*[.8,1.3,1][ri]*[.9,1,1.05,1.35][qi]*(.85+r()*.3))})));
 return{P,R,Q,MO,v,get:(p,g,q)=>v[p+","+g+","+q]}})();
function buildCube(){const el=$("#st-cube"),panel=$("#ar-cube-p");const st=makeStage(el,{cam:[9,7.5,11],look:[0,1.4,0],aspectRef:1.6,yaw:1.3});if(!st)return;
 const grp=new THREE.Group();st.root.add(grp);const C=CUBE,sz=1.05,gap=.1,u=sz+gap;let mode="all",q=0,sel=null;const mx=Math.max(...Object.values(C.v));
 const colOf=(v,m)=>new THREE.Color(0x24406E).lerp(new THREE.Color(0xF5B83D),Math.min(1,v/m));
 const labels=[];const clearL=()=>{labels.forEach(l=>{st.root.remove(l);l.geometry.dispose();l.material.map&&l.material.map.dispose();l.material.dispose()});labels.length=0};
 const lab=(t,p,ry,c)=>{const s=facePlane(t,.28,{color:c||"#97A3BA"});s.position.set(...p);if(ry)s.rotation.y=ry;st.root.add(s);labels.push(s)};
 const X=i=>(i-1.5)*u,Z=i=>(i-1)*u,Y=i=>.55+i*u;
 const build=()=>{while(grp.children.length){const c=grp.children.pop();c.geometry.dispose();c.material.dispose()}st.pick.length=0;clearL();sel=null;
  const cells=[];
  if(mode==="roll"){const m=Math.max(...C.P.flatMap((_,p)=>C.Q.map((_,k)=>C.R.reduce((a,_,g)=>a+C.get(p,g,k),0))));C.P.forEach((p,pi)=>C.Q.forEach((qq,qi)=>{const v=C.R.reduce((a,_,g)=>a+C.get(pi,g,qi),0);cells.push({pos:[X(pi),Y(qi),0],size:[sz,sz,u*3-gap],v,m,t:`${p} · all regions · ${qq}`})}));
   C.Q.forEach((t,i)=>lab(t,[X(-.95),Y(i),u*1.6]));C.P.forEach((t,i)=>lab(t,[X(i),-.15,u*1.9]));lab("All regions",[X(4)-.2,.2,0],Math.PI/2,"#F5B83D")}
  else if(mode==="drill"){const m=Math.max(...Object.values(C.v))*.42;C.P.forEach((p,pi)=>C.R.forEach((g,gi)=>[.3,.33,.37].forEach((f,mi)=>{const v=Math.round(C.get(pi,gi,q)*f);cells.push({pos:[X(pi),Y(mi),Z(gi)],size:[sz,sz,sz],v,m,t:`${p} · ${g} · ${C.MO[q][mi]}`})})));
   C.MO[q].forEach((t,i)=>lab(t,[X(-.95),Y(i),u*1.6]));C.P.forEach((t,i)=>lab(t,[X(i),-.15,u*1.9]));C.R.forEach((t,i)=>lab(t,[X(4)-.25,.15,Z(i)],Math.PI/2))}
  else{C.P.forEach((p,pi)=>C.R.forEach((g,gi)=>C.Q.forEach((qq,qi)=>{const inS=mode==="slice"?qi===q:mode==="dice"?pi<2&&gi>0&&qi>=2:true;cells.push({pos:[X(pi),Y(qi),Z(gi)],size:[sz,sz,sz],v:C.get(pi,gi,qi),m:mx,t:`${p} · ${g} · ${qq}`,dim:!inS})})));
   C.Q.forEach((t,i)=>lab(t,[X(-.95),Y(i),u*1.6],0,mode==="slice"&&i===q?"#F5B83D":null));C.P.forEach((t,i)=>lab(t,[X(i),-.15,u*1.9],0,mode==="dice"&&i<2?"#F5B83D":null));C.R.forEach((t,i)=>lab(t,[X(4)-.25,.15,Z(i)],Math.PI/2,mode==="dice"&&i>0?"#F5B83D":null))}
  const at=(t,p,ry)=>lab(t,p,ry,"#E7EBF3");at(mode==="drill"?"Month":"Quarter",[X(-1.15),Y(mode==="drill"?2:3)+u*.85,u*1.6]);at("Product",[X(1.5),-.75,u*1.9]);if(mode!=="roll")at("Region",[X(4)+.35,-.45,0],Math.PI/2);
  cells.forEach(c=>{const g=new THREE.BoxGeometry(...c.size),col=colOf(c.v,c.m);const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.08,transparent:true,opacity:c.dim?.08:.95,roughness:.55,depthWrite:!c.dim}));mm.position.set(...c.pos);mm.userData=c;
   if(!c.dim){const ed=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.18}));mm.add(ed);st.pick.push(mm)}grp.add(mm)});
  st.dirty=true;info();if(st.mode==="2d")flat()};
 const D={all:["Whole cube","4 products × 3 regions × 4 quarters = 48 cells. Each cell is SUM(sales) for one combination.","SELECT product, region, quarter, SUM(sales) … GROUP BY product, region, quarter"],
  slice:["Slice","Fix <b>one</b> dimension to one value: here quarter = "+"{q}"+". You get a 2D table of product × region.","… WHERE quarter = '{q}' GROUP BY product, region"],
  dice:["Dice","Pick a <b>sub-cube</b> with conditions on two or more dimensions: products Laptop, Phone · regions Central, South · quarters Q3, Q4.","… WHERE product IN ('Laptop','Phone') AND region IN ('Central','South') AND quarter IN ('Q3','Q4')"],
  roll:["Roll-up","<b>Aggregate up</b> a hierarchy or drop a dimension: regions are summed into \"All regions\", leaving product × quarter.","… GROUP BY product, quarter   -- region removed"],
  drill:["Drill-down","<b>Go to finer detail</b>: quarter {q} is split into its three months.","… WHERE quarter = '{q}' GROUP BY product, region, month"]};
 const info=()=>{const d=D[mode],qq=C.Q[q];panel.innerHTML=`<span class="kicker">OLAP · ${d[0]}</span><p>${d[1].replace(/\{q\}/g,qq)}</p><pre class="dm-sql">${esc(d[2].replace(/\{q\}/g,qq))}</pre>${sel?`<p class="dm-cell"><b>${esc(sel.t)}</b>: ${f0(sel.v)} units</p>`:'<p class="sub">Tap a cell for its value.</p>'}`};
 st.onPick=o=>{if(!o.userData||o.userData.v==null)return;grp.children.forEach(c=>c.material.emissiveIntensity=c===o?.55:.08);sel=o.userData;info();st.dirty=true};
 flatView(st,'<div class="dm-cubeflat" id="ar-cube-flat"></div>');
 const flat=()=>{const f=$("#ar-cube-flat");if(!f)return;let h="";const cell=(v,m)=>`<td style="background:${"#"+colOf(v,m).getHexString()}55">${f0(v)}</td>`;
  if(mode==="roll"){const m=Math.max(...C.P.flatMap((_,p)=>C.Q.map((_,k)=>C.R.reduce((a,_,g)=>a+C.get(p,g,k),0))));h=`<table class="tbl"><thead><tr><th>All regions</th>${C.Q.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${C.P.map((p,pi)=>`<tr><th>${p}</th>${C.Q.map((_,qi)=>cell(C.R.reduce((a,_,g)=>a+C.get(pi,g,qi),0),m)).join("")}</tr>`).join("")}</tbody></table>`}
  else if(mode==="drill")h=C.R.map((g,gi)=>`<table class="tbl"><thead><tr><th>${g}</th>${C.MO[q].map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${C.P.map((p,pi)=>`<tr><th>${p}</th>${[.3,.33,.37].map(fr=>cell(Math.round(C.get(pi,gi,q)*fr),mx*.42)).join("")}</tr>`).join("")}</tbody></table>`).join("");
  else{const qs=mode==="slice"?[q]:mode==="dice"?[2,3]:[0,1,2,3],ps=mode==="dice"?[0,1]:[0,1,2,3],rs=mode==="dice"?[1,2]:[0,1,2];h=qs.map(qi=>`<table class="tbl"><thead><tr><th>${C.Q[qi]}</th>${rs.map(g=>`<th>${C.R[g]}</th>`).join("")}</tr></thead><tbody>${ps.map(pi=>`<tr><th>${C.P[pi]}</th>${rs.map(g=>cell(C.get(pi,g,qi),mx)).join("")}</tr>`).join("")}</tbody></table>`).join("")}
  f.innerHTML=`<div class="dm-cubetabs">${h}</div>`};
 st.onFlatShow=flat;modeSwitch(st,"dmcube","3d");
 const sl=$("#ar-slice-l"),sq=$("#ar-slice-q");sq.onchange=()=>{q=+sq.value;build()};
 seg("ar-olap",m=>{mode=m;sl.hidden=!(m==="slice"||m==="drill");build()}).set("all")}

window.DM.build3D=[["#st-layers",buildLayers],["#st-star",buildStar],["#st-cube",buildCube]];
})();
