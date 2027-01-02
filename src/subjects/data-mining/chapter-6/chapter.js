/* Chapter 6: Data quality, can you trust the numbers? */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots}=DM;
NL2.page({subject:"mine",ch:6});
NL2.stage("#open","mine6");

/* =============================== CHAPTER 6 =============================== */
lazy("dq-detect",()=>cellHunt($("#dq-detect"),{cols:["ID","Name","IC number","Email","Birthdate","State","Updated"],
 rows:[["101","Aina Rahman","990101-10-5566","aina@mail.com","1999-01-01","Selangor","2026-11-01"],["102","Ben Lim","980212-07-1234","ben@mail","1998-02-12","Penang","2026-10-30"],["103","Chandra Devi","","chandra@mail.com","2001-07-19","Johor","2026-11-02"],["104","Dina Yusof","000305-01-8899","","05/03/2000","Johor","2026-10-28"],
  ["105","Eli Tan","950630-14-7788","eli@mail.com","1895-06-30","Kuala Lumpur","2026-10-31"],["101","Aina Rahman","990101-10-5566","aina@mail.com","1999-01-01","Selangor","2026-11-01"],["106","Farid Ali","970814-10-3344","farid@mail.com","1997-08-14","Sel","2026-11-02"],["107","Grace Ong","930101-08-2211","grace@mail.com","1993-01-01","Perak","2021-02-14"]],
 dims:["Accuracy","Completeness","Consistency","Timeliness","Validity","Uniqueness"],ask:"dimension",
 issues:[{c:"1,3",a:"Validity",hint:"\"ben@mail\" has no domain ending.",why:"Breaks the email format rule."},{c:"2,2",a:"Completeness",hint:"Chandra's IC number is blank.",why:"A required field is missing."},{c:"3,4",a:"Validity",hint:"Date written 05/03/2000 instead of YYYY-MM-DD.",why:"Wrong format for the field (a standardisation problem too)."},{c:"4,4",a:"Accuracy",hint:"Born in 1895, which would make Eli over 130 years old.",why:"A valid date, but it can't be true."},
  {c:"5,0",a:"Uniqueness",hint:"ID 101 again.",why:"The same customer is recorded twice."},{c:"6,5",a:"Consistency",hint:"\"Sel\" while other rows say \"Selangor\".",why:"The same value written differently."},{c:"7,6",a:"Timeliness",hint:"Last updated in 2021.",why:"Stale: may not reflect the current state."},{c:"3,3",a:"Completeness",hint:"Dina's email is blank.",why:"A required contact field is missing."}]}));

lazy("dq-cases",()=>flipCards($("#dq-cases"),[
 {k:"NASA · 1999",f:"Mars Climate Orbiter",s:"one team metric, the other imperial",b:["<b>Failure:</b> Newton-seconds vs pound-force seconds; no data standardisation.","<b>Impact:</b> the spacecraft was lost, on a mission that cost USD 327.6 million.","<b>Lesson:</b> standardise formats and validate units across teams."],c:COL.red},
 {k:"Barclays · 2014",f:"Customer records exported",s:"poor governance",b:["<b>Failure:</b> poor data governance allowed unauthorised export of 27,000 customer records.","<b>Impact:</b> reputational damage and an investigation. A fine of GBP 1.26 million is sometimes quoted, but it could not be confirmed.","<b>Lesson:</b> quality includes security: access controls and audit trails."],c:COL.amber},
 {k:"Malaysia",f:"E-government duplicate records",s:"one citizen, many records",b:["<b>Failure:</b> citizens registered several times with inconsistent IC numbers and addresses.","<b>Impact:</b> duplicated subsidy payments, wrong voter rolls, wasted public money.","<b>Lesson:</b> deduplication and master data management in public systems."],c:COL.purple},
 {k:"British Airways · 2020",f:"A fine of GBP 20 million",s:"weak protection of customer data",b:["<b>Failure:</b> in 2018 attackers reached personal and card data of more than 400,000 customers, and the company did not notice for over two months.","<b>Impact:</b> the British data protection authority fined it GBP 20 million under the GDPR.","<b>Lesson:</b> bad data handling costs more than repairs. Governance must include protection and monitoring."],c:COL.blue}],{cols:2}));

lazy("dq-chalgame",()=>sortGame($("#dq-chalgame"),{intro:"Place each fix under the challenge it solves.",buckets:[{k:"v",label:"Volume & velocity"},{k:"s",label:"Data silos"},{k:"d",label:"Diverse sources"},{k:"n",label:"No standardisation"},{k:"h",label:"Human error"},{k:"e",label:"Evolving data"},{k:"i",label:"Inadequate tools"}],items:[
 {t:"Automated, scalable validation; Kafka with rules built into the stream",k:"v"},{t:"Master data management + an enterprise warehouse",k:"s"},{t:"Harmonise schemas, encodings and formats in ETL",k:"d"},{t:"A central data dictionary with enforced conventions",k:"n"},
 {t:"Input validation at capture, dropdown menus",k:"h"},{t:"Scheduled refresh cycles, CDC, freshness monitoring",k:"e"},{t:"Profiling (ydata, GX), monitoring (Monte Carlo, dbt tests), orchestration (Airflow)",k:"i"}]}));

lazy("dq-gxlab",()=>{const el=$("#dq-gxlab"),ROWS=[["L001","990101-10-5566",25000,4.5,"aina@mail.com","approved"],["L002","",18000,5.1,"ben@mail.com","pending"],["L003","000305-01-8899",-500,3.9,"chan@mail","approved"],["L003","950630-14-7788",42000,27,"eli@mail.com","aproved"],["L005","930101-08-2211",15000,6.2,"grace@mail.com","rejected"]],H=["loan_id","applicant_ic","amount","interest_rate","email","status"];
 const E=[["expect_column_values_to_not_be_null","applicant_ic",r=>r[1]!==""],["expect_column_values_to_be_unique","loan_id",null],["expect_column_values_to_be_between","amount (min 1000, max 500000)",r=>r[2]>=1000&&r[2]<=500000],["expect_column_values_to_be_between","interest_rate (min 0, max 20)",r=>r[3]>=0&&r[3]<=20],["expect_column_values_to_match_regex","email, r\"^[^@]+@[^@]+\\.[a-z]{2,}$\"",r=>/^[^@]+@[^@]+\.[a-z]{2,}$/.test(r[4])],["expect_column_values_to_be_in_set","status in {approved, pending, rejected}",r=>["approved","pending","rejected"].includes(r[5])],["expect_table_row_count_to_be_between","1 to 10,000 rows",null]];
 const on=E.map((_,i)=>i<3);let ran=false;
 const res=i=>{if(i===1){const c={};ROWS.forEach(r=>c[r[0]]=(c[r[0]]||0)+1);return ROWS.filter(r=>c[r[0]]>1).map(r=>r[0])}if(i===6)return[];return ROWS.filter(r=>!E[i][2](r)).map(r=>i===0?r[0]+" (blank)":String(r[[0,0,2,3,4,5][i]]))};
 const draw=()=>{const act=E.map((e,i)=>i).filter(i=>on[i]),fails=act.filter(i=>res(i).length);
  el.innerHTML=`<div class="tbl-wrap"><table class="tbl dm-ttbl"><thead><tr>${H.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${ROWS.map(r=>`<tr>${r.map(v=>`<td>${v===""?'<em class="dm-null">null</em>':esc(String(v))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <span class="kicker">1 · Expectation Suite "loan_suite" (tick to add)</span><div class="dm-gxl">${E.map((e,i)=>`<label class="chk"><input type="checkbox" data-e="${i}" ${on[i]?"checked":""}><code>${e[0]}</code><small>${esc(e[1])}</small></label>`).join("")}</div>
  <div class="controls"><button class="btn primary" type="button" data-a="run">2 · Run checkpoint</button><span class="sub">${act.length} expectations in the suite</span></div>
  ${ran?`<div class="dm-docs"><div class="dm-docsh ${fails.length?"bad":"ok"}"><b>Data Docs · loan_suite</b><span>${fails.length?"✕ Validation failed":"✓ Validation succeeded"} · ${act.length-fails.length} of ${act.length} passed</span></div>${act.map(i=>{const r=res(i);return`<div class="dm-docr ${r.length?"bad":"ok"}"><span>${r.length?"✕":"✓"}</span><code>${E[i][0]}</code><small>${esc(E[i][1])}</small><em>${r.length?`${r.length} unexpected: ${esc(r.join(", "))}`:"all rows pass"}</em></div>`}).join("")}<p class="dm-cap">${fails.length?"The checkpoint <b>fails the Airflow task</b>, so bad loans never reach the warehouse, and an alert goes to Slack or PagerDuty.":"The pipeline continues to load the warehouse."} ${act.length<7?"Some problems are still hidden: add more expectations.":""}</p></div>`:""}`};
 el.addEventListener("change",e=>{const c=e.target.closest("[data-e]");if(c){on[+c.dataset.e]=c.checked;draw()}});el.addEventListener("click",e=>{if(e.target.closest("[data-a=run]")){ran=true;draw()}});draw()});

lazy("dq-toolgame",()=>sortGame($("#dq-toolgame"),{buckets:[{k:"y",label:"ydata-profiling"},{k:"g",label:"Great Expectations"},{k:"p",label:"Pandera"},{k:"d",label:"Deepchecks"},{k:"q",label:"Deequ"},{k:"m",label:"Pydantic"}],items:[
 {t:"Check one loan request when it arrives through a web API",k:"m"},
 {t:"One-line HTML report to explore a new dataset",k:"y"},{t:"Validation gate in an Airflow pipeline with Data Docs",k:"g"},{t:"Enforce a DataFrame schema with type hints in Python code",k:"p"},{t:"Check train/test drift and label quality before training",k:"d"},{t:"Data quality checks on billions of rows in Apache Spark",k:"q"}]}));

lazy("dq-cycle",()=>{const S=[["Profile","Examine structure, content and anomalies: counts, nulls, distinct values, distributions."],["Clean","Fix errors, missing values and duplicates."],["Standardise","Unify formats, units and names (ISO 8601 dates, SI units, ISO 4217 currency)."],["Validate","Apply business rules and constraints; send failures to a reject queue."],["Enrich","Add attributes from internal, third-party or public data (geocoding, weather)."],["Monitor","Track quality metrics continuously: volume, freshness, schema, distribution."],["Feedback","Refine rules and processes from what monitoring finds, then go round again."]];
 const el=$("#dq-cycle");let cur=0;const draw=()=>{const W=Math.min(svgW(el),520),H=W<400?W*1.02:W*.78,cx=W/2,cy=H/2,R=Math.min(W,H)*(W<400?.31:.36);let s=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${COL.grid}" stroke-width="2"/>`;
  S.forEach((x,i)=>{const a=-Math.PI/2+i/7*Math.PI*2,px=cx+R*Math.cos(a),py=cy+R*Math.sin(a),on=i===cur;s+=`<g data-i="${i}" style="cursor:pointer"><circle cx="${px}" cy="${py}" r="${on?30:25}" fill="${on?COL.purple:COL.surface}" stroke="${COL.purple}" stroke-width="2"/>${T(px,py+4,(i+1)+"",{a:"middle",w:700,s:13,c:on?COL.bg:COL.fg})}${T(px,py+(Math.sin(a)>.3?46:-36),x[0],{a:"middle",s:11.5,w:on?700:400,c:on?COL.fg:COL.muted})}</g>`});
  s+=T(cx,cy-4,S[cur][0],{a:"middle",s:16,w:700,c:COL.purple})+T(cx,cy+16,"step "+(cur+1)+" of 7",{a:"middle",c:COL.muted,s:11});
  el.innerHTML=`<div class="dm-cyclew">${svg(W,H,s,{aria:"Data quality lifecycle"})}<div class="dm-scard"><span class="kicker">Step ${cur+1}</span><h4>${S[cur][0]}</h4><p>${S[cur][1]}</p><div class="controls"><button class="btn primary" type="button" data-a="n">Next step →</button></div></div></div>`};
 el.addEventListener("click",e=>{const g=e.target.closest("[data-i]");if(g){cur=+g.dataset.i;draw();return}if(e.target.closest("[data-a=n]")){cur=(cur+1)%7;draw()}});draw();onResize(el,draw)});

lazy("dq-profile",()=>{const el=$("#dq-profile"),C={age:[34,41,"",29,51,-1,38,45,"",233,36,41],state:["Selangor","selangor","Penang","Johor","Sel.","Selangor","Penang","","Johor","JOHOR","Selangor","Penang"],email:["a@mail.com","b@mail.com","c@mail","d@mail.com","","e@mail.com","f@mail.com","g@mail.com","a@mail.com","h@mail.com","i@mail.com","j@mail.com"]};let col="age";
 const draw=()=>{const v=C[col],n=v.length,miss=v.filter(x=>x==="").length,nn=v.filter(x=>x!==""),dist=new Set(nn).size,cnt={};nn.forEach(x=>cnt[x]=(cnt[x]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4);const W=[];let stats="";
  if(col==="age"){const a=nn.map(Number);stats=`<span>Min</span><b>${Math.min(...a)}</b><span>Max</span><b>${Math.max(...a)}</b><span>Mean</span><b>${fx(mean(a),1)}</b><span>Median</span><b>${fx(median(a),1)}</b>`;W.push("Negative value (−1): likely a sentinel for 'unknown'.","233 is impossible for a human age: an outlier or typing error.")}
  if(col==="state"){const low=new Set(nn.map(x=>x.toLowerCase().replace(".","")));W.push(`${dist} distinct spellings but only ${new Set([...low].map(x=>x.startsWith("sel")?"selangor":x)).size} real states: inconsistent case and abbreviations.`)}
  if(col==="email"){const bad=nn.filter(x=>!/^[^@]+@[^@]+\.[a-z]{2,}$/.test(x));const dup=Object.entries(cnt).filter(x=>x[1]>1);if(bad.length)W.push(`${bad.length} value fails the email pattern: ${bad.join(", ")}.`);if(dup.length)W.push(`Duplicate: ${dup.map(d=>d[0]).join(", ")} appears ${dup[0][1]} times.`)}
  if(miss)W.unshift(`${miss} missing (${pct(miss/n,0)}).`);
  el.innerHTML=`<div class="seg" role="group" aria-label="Column">${Object.keys(C).map(k=>`<button type="button" data-c="${k}" aria-pressed="${k===col}">${k}</button>`).join("")}</div>
  <div class="dm-prof"><div class="dm-kv"><span>Rows</span><b>${n}</b><span>Missing</span><b>${miss} (${pct(miss/n,0)})</b><span>Distinct</span><b>${dist}</b>${stats}</div><div><span class="kicker">Most frequent</span>${top.map(t=>`<div class="dm-pbar"><span>${esc(t[0])}</span><i style="--w:${t[1]/n*100}%"></i><b>${t[1]}</b></div>`).join("")}</div><div><span class="kicker">Warnings</span><ul class="dm-warn">${W.map(w=>`<li>${esc(w)}</li>`).join("")}</ul></div></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(b){col=b.dataset.c;draw()}});draw()});

lazy("dq-lev",()=>{const el=$("#dq-lev");el.innerHTML=`<div class="controls"><label class="inl">Record A <input type="text" data-a value="Siti Aminah" maxlength="30"></label><label class="inl">Record B <input type="text" data-b value="Siti Aminnah" maxlength="30"></label><button class="btn ghost" type="button" data-x>Try kitten / sitting</button></div><div data-o></div>`;
 const draw=()=>{const a=el.querySelector("[data-a]").value,b=el.querySelector("[data-b]").value,m=[];for(let i=0;i<=a.length;i++){m[i]=[i];for(let j=1;j<=b.length;j++)m[i][j]=i?Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}const d=m[a.length][b.length];
  const small=a.length<=14&&b.length<=14;el.querySelector("[data-o]").innerHTML=`<div class="dm-levr ${d<=2?"ok":"bad"}"><b>Distance = ${d}</b><span>${d===0?"Identical.":d<=2?"Within the 1–2 threshold: likely the same entity. Flag for merge or review.":"Above the threshold: probably different records."}</span></div><p class="sub">Levenshtein distance = the fewest single-character insertions, deletions or substitutions to turn A into B.</p>${small?`<div class="tbl-wrap"><table class="tbl dm-levm"><thead><tr><th></th><th>ε</th>${[...b].map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${m.map((row,i)=>`<tr><th>${i?esc(a[i-1]):"ε"}</th>${row.map((v,j)=>`<td class="${i===a.length&&j===b.length?"end":""}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}`};
 el.addEventListener("input",draw);el.querySelector("[data-x]").onclick=()=>{el.querySelector("[data-a]").value="kitten";el.querySelector("[data-b]").value="sitting";draw()};draw()});

lazy("dq-valgame",()=>sortGame($("#dq-valgame"),{buckets:[{k:"y",label:"Syntax"},{k:"s",label:"Semantic"},{k:"r",label:"Referential integrity"},{k:"c",label:"Cross-field"},{k:"t",label:"Statistical"}],items:[
 {t:"Email must match name@domain.tld",k:"y"},{t:"Phone number has 10–11 digits",k:"y"},{t:"Age must be between 0 and 120",k:"s"},{t:"Delivery date can't be before order date",k:"c"},{t:"If payment_method = cash, card_number must be empty",k:"c"},{t:"Every order's customer_id exists in the customer table",k:"r"},{t:"Today's row count is within 3 SD of the 30-day average",k:"t"}]}));

lazy("dq-scd",()=>{const el=$("#dq-scd");let m="1";const H=["cust_key","cust_id","name","city"];
 const t=(h,rows)=>`<div class="tbl-wrap"><table class="tbl dm-scdt"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.c||""}">${r.v.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const draw=()=>{let h="",note="";const before=t(H,[{v:[1,"C042","Aina","Kuala Lumpur"]}]);
  if(m==="1"){h=t(H,[{v:[1,"C042","Aina","<b>Penang</b>"],c:"fix"}]);note="<b>SCD Type 1 (upsert):</b> the row is overwritten. Simple and no extra rows, but history is lost: old sales now look as if they happened in Penang."}
  else if(m==="2"){h=t([...H,"valid_from","valid_to","is_current"],[{v:[1,"C042","Aina","Kuala Lumpur","2020-03-01","2026-11-14","N"],c:"gone"},{v:[2,"C042","Aina","<b>Penang</b>","2026-11-15","9999-12-31","Y"],c:"fix"}]);note="<b>SCD Type 2:</b> the old row is closed and a new row with a new surrogate key is added. History is preserved: old sales still join to key 1 (Kuala Lumpur)."}
  else{h=t([...H,"loaded_at"],[{v:[1,"C042","Aina","Kuala Lumpur","2020-03-01"]},{v:[2,"C042","Aina","<b>Penang</b>","2026-11-15"],c:"fix"}]);note="<b>Append-only:</b> every load adds rows and nothing is updated. Good for logs and events; queries must pick the latest row themselves, and re-runs can create duplicates."}
  el.innerHTML=`<div class="dm-two"><div><span class="kicker">Before</span>${before}</div><div><span class="kicker">After the load</span>${h}</div></div><p class="dm-cap">${note}</p>`};
 seg("dq-scdm",x=>{m=x;draw()}).set("1")});

lazy("dq-opsvs",()=>flipCards($("#dq-opsvs"),[
 {k:"Releases",f:"Monthly / quarterly",s:"traditional",b:"<b>DataOps:</b> continuous delivery.",c:COL.purple},
 {k:"Testing",f:"Manual QA",s:"traditional",b:"<b>DataOps:</b> automated in CI/CD.",c:COL.purple},
 {k:"Monitoring",f:"Reactive",s:"traditional",b:"<b>DataOps:</b> proactive observability.",c:COL.purple},
 {k:"Collaboration",f:"Siloed teams",s:"traditional",b:"<b>DataOps:</b> shared responsibility.",c:COL.purple},
 {k:"Documentation",f:"Manual, stale",s:"traditional",b:"<b>DataOps:</b> auto-generated catalog.",c:COL.purple}],{cols:5}));

lazy("dq-rolegame",()=>sortGame($("#dq-rolegame"),{buckets:[{k:"o",label:"Chief Data Officer"},{k:"s",label:"Data Steward"},{k:"c",label:"Data Custodian"},{k:"u",label:"Data Consumer"}],items:[
 {t:"Accountable at executive level for the data strategy",k:"o"},{t:"Defines what \"active customer\" means and owns its quality",k:"s",why:"The steward is the business owner of definitions and quality."},{t:"Approves quality rules for the sales domain",k:"s"},
 {t:"Manages storage, backups and encryption of the warehouse",k:"c",why:"The custodian is the technical owner."},{t:"Grants database access to approved users",k:"c"},{t:"A marketing analyst using customer data under a data-sharing agreement",k:"u"}]}));

lazy("dq-kpi",()=>{const el=$("#dq-kpi"),K6=[["Completeness","% non-null critical fields",96.5,">",98,"%"],["Accuracy","% correct vs a reference sample",99.3,">",99,"%"],["Uniqueness","Duplicate rate on primary keys",0.4,"<",0.1,"%"],["Consistency","% CRM–ERP–DWH match",99.7,">",99.5,"%"],["Timeliness","Hours since last update (SLA 24 h)",30,"<",24,"h"],["Validity","% records passing all rules",97.8,">",95,"%"]];
 el.innerHTML=`<div class="dm-kpis">${K6.map((k,i)=>`<label class="dm-kpi" data-i="${i}"><span class="kicker">${k[0]}</span><small>${k[1]}</small><span class="dm-kin"><input type="number" step="0.1" value="${k[2]}" data-k="${i}" aria-label="${k[0]}"> ${k[5]}</span><em data-s></em></label>`).join("")}</div><div class="dm-kpisum" data-sum></div><p class="sub">Common targets: (completeness &gt; 98%, accuracy &gt; 99%, duplicates &lt; 0.1%, consistency &gt; 99.5%). Timeliness is measured against an SLA (24 h here); the validity target (95%) is a placeholder because no common target is given.</p>`;
 const draw=()=>{let pass=0;K6.forEach((k,i)=>{const v=+el.querySelector(`[data-k="${i}"]`).value,ok=k[3]===">"?v>k[4]:v<k[4];if(ok)pass++;const c=el.querySelector(`.dm-kpi[data-i="${i}"]`);c.classList.toggle("ok",ok);c.classList.toggle("bad",!ok);c.querySelector("[data-s]").textContent=`${ok?"✓ meets":"✕ misses"} target ${k[3]} ${k[4]}${k[5]==="h"?" h":"%"}`});
  el.querySelector("[data-sum]").innerHTML=`<b>${pass} / 6</b> KPIs on target${pass<6?" · fix the missed ones first, starting with the business-critical fields":" · publish the scorecard"}`};
 el.addEventListener("input",draw);draw()});



/* ---------- pictures and games made for the new page ---------- */
[["#f-ok","012-345 6789","✓ this is the right number"],["#f-inacc","012-345 6798","✕ two digits changed places"],["#f-inval","012","✕ too short"],["#f-incom","(empty)","✕ missing"]].forEach(([i,t,s])=>boxes(i,[[t,s,s[0]==="✓"?1:0]],""));
hbars("#f-cost",[["Prevent it at entry",1,"1"],["Correct it later",10,"10"],["Live with the mistake",100,"100"]],2,{max:110,L:170,R:50});
miniTable("#f-silo",{head:["System","Name","City","Phone"],rows:[["Sales","Aina Rahman","Kuala Lumpur","012-345 6789"],["Billing","A. Rahman","Penang","012-345 6789"],["Support","Aina bt Rahman","(empty)","019-222 1100"]],hi:[],bad:[[0,2],[1,2],[2,2]]});
flowPic("#f-gx",[["Data source","where the data is"],["Expectation suite","the rules"],["Batch request","which part today"],["Checkpoint","run the rules"],["Data Docs","read the report"]],3,"Great Expectations workflow");
flowPic("#f-etl",[["Extract","10,000 rows in"],["Transform","every row is checked"],["Load","9,880 rows"],["Reconcile","9,880 + 120 rejected = 10,000"]],3,"Row counts in an ETL load");
lineFig("#f-mon",{x:[[0,"Day 1"],[4,"5"],[8,"9"]],s:[{n:"rows",v:[10.1,9.8,10.3,10,9.9,10.2,10.1,10,5,10.1,9.9],c:"var(--accent)"}],h:210,min:0,max:12,R:50,yt:"Thousand rows loaded",label:"Rows loaded on eleven days, with a drop to 5,000 on day 9"});
lineFig("#f-rule",{x:[[0,"Mon"],[6,"Sun"],[13,"Sun"]],s:[{n:"orders",v:[1300,1250,1320,1290,1400,820,700,1280,1310,1300,1270,1420,850,720],c:"var(--accent)",dy:-12},{n:"fixed rule",v:Array(14).fill(1000),c:"var(--orange)",dash:1,dy:-6},{n:"learned",v:[1100,1100,1120,1130,1150,650,550,1080,1100,1110,1120,1150,650,550],c:"var(--blue)",dash:1,dy:10}],h:230,min:0,max:1600,R:84,yt:"Orders a day",label:"Orders for two weeks. Weekends fall below the fixed rule of 1,000 but stay above the learned lower limit."});
miniTable("#f-gold",{head:["Field","Sales","Billing","Support","Golden record","Rule"],rows:[["Name","Aina Rahman","A. Rahman","Aina bt Rahman","Aina bt Rahman","Most complete"],["City","Kuala Lumpur","Penang","(empty)","Penang","Newest"],["Phone","012-345 6789","012-345 6789","019-222 1100","012-345 6789","Most sources agree"]],hi:[[0,4],[1,4],[2,4]],bad:[]});
lazy("g-life",()=>orderGame("#g-life",[["Profile","See what is there.","You cannot repair what you have not seen."],["Clean","Repair errors, gaps and duplicates.","You have seen the errors. What now?"],["Standardise","Write it in one way.","It is correct, but written in many ways."],["Validate","Test against the rules.","Now it is ready for a test."],["Enrich","Add information.","The data passed. Make it more useful."],["Monitor","Watch it every day.","New data comes tomorrow."],["Feedback","Improve the rules.",""]],"And then you profile again. It is a circle."));
lazy("g-block",()=>guessGame("#g-block",{q:"How many comparisons do you need to compare every record with every other, for 10,000 records?",min:0,max:100,step:1,start:10,unit:" million",answer:50,shown:"about 50 million (49,995,000)",why:"10,000 × 9,999 ÷ 2. If you first sort the records into 100 equal postcode groups and compare only inside each group, 495,000 are enough. That is blocking: one hundredth of the work. A typing error in the postcode can hide a duplicate, so people often use two different blocks."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["Valid","It follows the rules",""],["Accurate","It matches reality",""],["Consistent","Two systems say the same",""],["Checkpoint","Runs the rules on a new batch",""],["Steward","Decides what a term means",""],["Custodian","Looks after storage and access",""],["Reject queue","Keeps failed rows with a reason",""],["Golden record","The one trusted version",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
lazy("g-icd",()=>stepQuiz($("#g-icd"),[{q:"Code 250.00 in a column of ICD-10 codes. It is the code for diabetes in the older list, ICD-9.",o:["Translate it with the official table","Delete the patient","Keep it, the meaning is clear"],a:0,e:"E11.9 is the match. Without it, this patient is missing from every diabetes report."},{q:"“Siti binti Ahmad” and “Siti bt. Ahmad”, same date of birth, same IC number.",o:["Keep both","Merge them into one record","Delete both"],a:1,e:"The IC number and the date agree. Only the spelling is different."},{q:"Two people named Tan Wei Ming, different IC numbers and dates of birth.",o:["Merge them","Keep the older record only","Keep both"],a:2,e:"A wrong merge mixes two medical histories. That is dangerous."},{q:"Arrived on 12 March, left on 2 March.",o:["Change the order of the dates","Put it in quarantine and ask the hospital","Ignore it"],a:1,e:"Perhaps 21 March was meant. You cannot know, so do not guess."}],{label:"Row",end:()=>"In medicine, a wrong repair can be worse than a gap."}));

const QC={
"dq-dims": [
"Gender stored as M/F in one table and 0/1 in another is a problem of…",
[
"Consistency",
"Timeliness",
"Uniqueness",
"Completeness"
],
0,
"The same fact is written in two ways. Standardising the codes fixes it."
],
"dq-why": [
"Which failure came from mixing metric and imperial units?",
[
"Barclays",
"NASA Mars Climate Orbiter",
"Malaysian e-government",
"Netflix"
],
1,
"One team used pound-force seconds and the other expected newton seconds."
],
"dq-chal": [
"Fix for data silos?",
[
"MDM plus an enterprise warehouse",
"More spreadsheets",
"Dropdown menus",
"Change data capture"
],
0,
"Master data management gives one trusted record, and an enterprise warehouse brings the silos together."
],
"dq-gx": [
"Which GX piece produces a report a compliance officer can read?",
[
"Checkpoint",
"Data Docs",
"Batch Request",
"Profiler"
],
1,
"Data Docs are readable web pages that show which checks passed and which failed."
],
"dq-life": [
"Which lifecycle step comes after validation?",
[
"Profiling",
"Enrichment",
"Cleaning",
"Standardisation"
],
1,
"Profile, clean, standardise, validate, enrich, monitor, feedback."
],
"dq-clean": [
"Levenshtein distance 'kitten' → 'sitting'?",
[
"1",
"2",
"3",
"4"
],
2,
"Three changes: k becomes s, e becomes i, and a g is added."
],
"dq-etl": [
"Which keeps the customer's old address as history?",
[
"SCD Type 1",
"SCD Type 2",
"Full overwrite",
"Partition replace"
],
1,
"Type 2 adds a new row with dates, so the old address stays. Type 1 overwrites it."
],
"dq-ops": [
"'Shift quality left' means…",
[
"Validate as early as possible (at ingestion)",
"Test only in production",
"Delete bad data quietly",
"Move servers"
],
0,
"On a timeline, left is early. The sooner a check runs, the cheaper the repair."
],
"dq-gov": [
"Who owns storage, security and access technically?",
[
"Data Steward",
"Data Custodian",
"Data Consumer",
"CDO"
],
1,
"The custodian looks after the technology. The steward looks after the meaning and the quality."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"Data quality is defined as…",
[
"The size of the data",
"The degree to which data is fit for its intended use",
"The speed of queries",
"The number of columns"
],
1,
"The same data can be good enough for one use and too poor for another."
],
[
"A birthdate that differs between CRM and billing violates…",
[
"Consistency",
"Timeliness",
"Uniqueness",
"Validity"
],
0,
"Two systems disagree about the same fact, so consistency is broken."
],
[
"A date field containing 'next week' violates…",
[
"Validity",
"Uniqueness",
"Completeness",
"Timeliness"
],
0,
"The value does not follow the format of a date."
],
[
"The same customer recorded twice violates…",
[
"Uniqueness",
"Accuracy",
"Timeliness",
"Validity"
],
0,
"One real customer must have one record."
],
[
"According to IBM, poor data quality costs the US economy about…",
[
"USD 3.1 million",
"USD 3.1 billion",
"USD 3.1 trillion",
"USD 31 trillion"
],
2,
"IBM's often-quoted 2016 estimate is USD 3.1 trillion a year."
],
[
"The NASA Mars Climate Orbiter was lost because of…",
[
"Duplicate records",
"Metric vs imperial units mismatch",
"A data breach",
"Missing values"
],
1,
"One team sent values in imperial units and the other read them as metric."
],
[
"Departments keeping separate disconnected stores is the challenge of…",
[
"Data silos",
"Velocity",
"Human error",
"Evolving data"
],
0,
"Fix: MDM + enterprise DW."
],
[
"Great Expectations is…",
[
"A BI dashboard",
"An open-source Python framework for data validation and documentation",
"A cloud warehouse",
"An ETL server"
],
1,
"GX checks data against rules called expectations, and writes the documentation."
],
[
"In GX, auto-generated HTML pass/fail reports are called…",
[
"Checkpoints",
"Data Docs",
"Expectation suites",
"Batches"
],
1,
"Data Docs are web pages that anyone can read."
],
[
"A GX component that runs a suite on new data and can halt the pipeline is a…",
[
"Checkpoint",
"Data Doc",
"Profiler",
"Data Source"
],
0,
"A checkpoint runs the suite on a batch, and can stop the pipeline when it fails."
],
[
"Which tool enforces DataFrame schemas at function boundaries?",
[
"Pandera",
"Deequ",
"Sweetviz",
"Monte Carlo"
],
0,
"Pandera describes the columns a DataFrame must have, and checks them in the code."
],
[
"Order of the DQ lifecycle:",
[
"Profile, clean, standardise, validate, enrich, monitor, feedback",
"Clean, profile, enrich, validate…",
"Validate, clean, monitor…",
"Monitor, profile, clean…"
],
0,
"Look first, then clean, standardise and validate. Enrich, monitor, and learn from it."
],
[
"'John Smith' vs 'Jon Smith' is a…",
[
"Exact duplicate",
"Near-duplicate",
"Partial duplicate",
"Not a duplicate"
],
1,
"The two names differ by one letter, so an exact match misses them. Fuzzy matching finds them."
],
[
"Levenshtein distance between 'Maleysia' and 'Malaysia' is…",
[
"0",
"1",
"2",
"3"
],
1,
"Change the e to an a. That is one substitution."
],
[
"ISO 8601 standardises…",
[
"Currency",
"Dates (YYYY-MM-DD)",
"Countries",
"Units"
],
1,
"ISO 8601 writes dates as year, month, day."
],
[
"'End date must be after start date' is ___ validation.",
[
"Syntax",
"Semantic / cross-field",
"Referential integrity",
"Statistical"
],
1,
"It compares the meaning of two fields, so it is semantic, or cross-field, validation."
],
[
"'Every order must reference an existing customer ID' is…",
[
"Referential integrity",
"Syntax validation",
"Enrichment",
"Monitoring"
],
0,
"The foreign key in the order must exist in the customer table."
],
[
"Which load strategy preserves history by adding a new row with effective dates?",
[
"Full overwrite",
"SCD Type 1",
"SCD Type 2",
"Partition replace"
],
2,
"Type 2 keeps the old row and adds a new one with dates."
],
[
"Who is the business owner of a domain's definitions and quality?",
[
"Data Steward",
"Data Custodian",
"Data Consumer",
"DBA"
],
0,
"Custodian is the technical owner."
],
[
"DataOps applies the principles of…",
[
"Waterfall",
"DevOps, Agile and Lean to data",
"Normalisation",
"OLTP"
],
1,
"DataOps, a term from 2014, brings DevOps, Agile and Lean to data pipelines."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
