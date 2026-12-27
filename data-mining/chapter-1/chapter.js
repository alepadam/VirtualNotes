/* Chapter 1: Introduction to data warehousing */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig}=DM;
NL2.page({subject:"mine",ch:1});
NL2.stage("#open","mine1");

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

lazy("dw-benefits",()=>{const B=[["Real-time decision making",40,"Streaming and near-real-time loads let teams act on what is happening now, not last week."],["Cost efficiency",30,"Cloud-native platforms charge for what you use and scale down when idle."],["Advanced analytics",20,"AI and ML run directly on warehouse data for predictive and prescriptive insight."],["Scalability",10,"Storage and compute grow with the data without buying new hardware."]];
 let cur=0;const p=$("#dw-benefits-p");
 const redraw=NL2.plot("#dw-benefits",w=>{const rh=58,k=(w-44)/40;return NL2.svg(w,B.length*rh,B.map((b,i)=>`<text x="0" y="${i*rh+16}"${i===cur?' class="k"':""}>${esc(b[0])}</text><rect x="0" y="${i*rh+23}" width="${b[1]*k}" height="24" fill="${i===cur?"var(--accent)":"var(--grey)"}"/><text class="k" x="${b[1]*k+8}" y="${i*rh+41}">${b[1]}</text>`).join(""),"Relative weight of four benefits: "+B.map(b=>b[0]+" "+b[1]).join(", "))});
 const draw=()=>{p.innerHTML=`<div class="n-pick" role="group" aria-label="Benefit">${B.map((b,i)=>`<button type="button" aria-pressed="${i===cur}" data-i="${i}">${esc(b[0])}</button>`).join("")}</div><p aria-live="polite" style="margin-top:12px">${esc(B[cur][2])}</p>`;redraw()};
 p.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw();p.querySelector(`[data-i="${cur}"]`).focus({preventScroll:true})}});draw()});

lazy("dw-failq",()=>{const R=["Lack of clear objectives & requirements","Poor planning & project management","Inadequate resources","Data quality issues","Complexity & technical challenges","User resistance & no stakeholder buy-in","Insufficient training & support","Scope creep"];
 const S=[["Six months in, nobody can say which business questions the warehouse must answer. Each department asks for different reports.",0,"Without written objectives and requirements, the team builds the wrong thing."],
  ["The project has no milestones; tasks slip and nobody notices until the launch date has passed.",1,"No plan or tracking: poor project management."],
  ["Halfway through, the budget is cut and two of the three ETL developers are moved to another project.",2,"Not enough money, people or skills: inadequate resources."],
  ["The first dashboard shows a customer aged 212 and sales totals that don't match finance's books.",3,"Garbage in, garbage out: data quality issues erode trust."],
  ["Integrating 14 legacy systems with different formats turns out far harder than the vendor promised.",4,"Complexity and technical challenges."],
  ["Sales managers keep using their own spreadsheets because \"the warehouse numbers are IT's numbers\".",5,"Users were never involved, so they resist: no buy-in."],
  ["The warehouse launches, but users don't know how to build a report, and there is no help desk.",6,"Insufficient training and support."],
  ["Every meeting adds \"just one more\" source and dashboard; the original 6-month project is now in year two.",7,"Uncontrolled additions: scope creep."]];
 stepQuiz($("#dw-failq"),S.map(([q,a,e])=>{const wrong=shuffle(R.map((_,i)=>i).filter(i=>i!==a)).slice(0,3),o=shuffle([a,...wrong]);return{q,o:o.map(i=>R[i]),a:o.indexOf(a),e}}),{label:"Story",shuffle:true,end:s=>s>=7?"You can name all eight. In an essay, add a mitigation for each.":"Read the eight reasons again, then have another go."})});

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



/* ---------- pictures and games made for the new page ---------- */
miniTable("#f-before",{head:["System","Customer","Gender","Joined"],rows:[["Till","Aina","F","03/09/2025"],["App","Aina","Female","2025-09-03"],["Till","Ben","M","15/09/2025"]],bad:[[0,2],[1,2],[0,3],[1,3]]});
miniTable("#f-after",{head:["Customer","Gender","Joined","Source"],rows:[["Aina","F","2025-09-03","Till, app"],["Ben","M","2025-09-15","Till"]],hi:[[0,1],[1,1],[0,2],[1,2]]});
boxes("#f-multi",[["AWS","Heavy computing",1],["Google BigQuery","Advanced analytics",1]],"+");
boxes("#f-hybrid",[["Own servers","Patient records"],["Cloud platform","Real-time analytics",1]],"+");
const jobs=(list,c,label)=>w=>NL2.svg(w,96,`<line x1="0" x2="${w}" y1="66" y2="66" stroke="var(--rule)" stroke-width="1.5"/>${list.map(([x,b,h])=>`<rect x="${x*w}" y="${66-h}" width="${b*w}" height="${h}" fill="${c}"/>`).join("")}<text x="0" y="88">0 s</text><text x="${w}" y="88" text-anchor="end">60 s</text>`,label);
const q1=rng(7);NL2.plot("#f-oltp",jobs(Array.from({length:46},(_,i)=>[(i+.2+q1()*.6)/46*.985,.0065,10+q1()*14]),"var(--orange)","About forty-six very short jobs spread over one minute"));
NL2.plot("#f-olap",jobs([[.03,.3,46],[.39,.2,38],[.65,.33,52]],"var(--accent)","Three long jobs in one minute"));
boxes("#f-write",[["1. Decide columns","Before anything is stored",1],["2. Clean","Reject what does not fit"],["3. Load","Ready to query"]],"→");
boxes("#f-read",[["1. Load","Keep the raw file"],["2. Wait","Months may pass"],["3. Decide columns","Each time someone reads it",1]],"→");
boxes("#f-noedge",[["Camera","Records video"],["Network","All the video",1],["Warehouse","Counts people"]],"→");
boxes("#f-edge",[["Camera","Counts people",1],["Network","One number"],["Warehouse","Stores the count"]],"→");
lazy("g-hist",()=>orderGame("#g-hist",[["Codd's relational model","1970: tables that can be queried.","Start with the idea of tables."],["Executive Information Systems","1980s: dashboards for managers.","Managers wanted dashboards before anyone built one shared store."],["Business data warehouse","1988: Devlin and Murphy at IBM.","The dashboards disagreed. What fixed that?"],["ETL and OLAP mature","1990s: better loading and many-sided analysis.","The new store needed good tools to fill it and to explore it."],["Hadoop joins the warehouse","2010s: big data platforms.","Data became too big for one machine."],["Cloud warehouses everywhere","Today: Redshift, BigQuery, Snowflake.",""]],"Now say aloud what each step left unsolved."));
lazy("g-bi",()=>matchGame("#g-bi",[["Descriptive","How many units did we sell in March?","It reports what happened."],["Diagnostic","Why did sales fall in Penang?","It looks for the cause."],["Predictive","How many units will we sell next month?","It looks ahead."],["Prescriptive","How many should we order, and for which branch?","It recommends an action."]],"The first two look back, and the last two look ahead."));
lazy("g-trend",()=>matchGame("#g-trend",[["Edge computing","Sensors far away send more data than the line can carry","Process near the source."],["Blockchain","An auditor needs proof that records were not changed","Changes would be noticed."],["Self-healing","Loads fail at 3 a.m. and nobody is awake","AI repairs the load."],["Quantum computing","A calculation is too large for any classical machine","More computing power."]]));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["OLTP","Thousands of tiny reads and writes",""],["OLAP","A few queries that read years of data",""],["Hybrid","Part at home, part in the cloud",""],["Multi-cloud","Two providers, nothing at home",""],["Schema on read","Store first, decide the columns later",""],["Non-volatile","Loaded data is not edited",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
const QC={
"dw-def": [
"A warehouse keeps last year's sales unchanged and adds this year's beside them. Which characteristic is that mainly showing?",
[
"Subject-oriented",
"Non-volatile and time-variant",
"Normalised",
"Volatile"
],
1,
"Data isn't overwritten (non-volatile) and history is kept with time (time-variant)."
],
"dw-hist": [
"Which came first?",
[
"Cloud warehouses",
"Devlin & Murphy's business data warehouse",
"Codd's relational model",
"Hadoop"
],
2,
"1970, then 1988, then 2010s Hadoop, then cloud."
],
"dw-why": [
"Keeping patient records on-premise but running analytics in the cloud is…",
[
"Multi-cloud",
"Hybrid",
"Edge",
"Lakehouse"
],
1,
"On-premise + cloud = hybrid."
],
"dw-fail": [
"Staff keep using their old spreadsheets and ignore the new warehouse. Main reason?",
[
"Scope creep",
"User resistance / lack of buy-in",
"Inadequate resources",
"Data quality"
],
1,
"A people problem; training and support (reason 7) also help."
],
"dw-bi": [
"The warehouse lets heavy analytics run without slowing the order system. Which role?",
[
"Centralised repository",
"Improves operational efficiency",
"Data security",
"Self-service"
],
1,
"Analytical and transactional workloads are separated."
],
"dw-vs": [
"Which belongs to a data WAREHOUSE?",
[
"Normalised to remove redundancy",
"Frequent updates and deletes",
"Integrates many heterogeneous sources",
"Optimised for ACID transactions"
],
2,
"The other three describe a database."
],
"dw-lake": [
"You need to analyse both sales tables and customer photos in one platform. Best fit?",
[
"OLTP database",
"Data warehouse only",
"Data lakehouse",
"Spreadsheet"
],
2,
"Structured + unstructured."
],
"dw-future": [
"Which trend reduces latency by processing data near the sensor?",
[
"Quantum",
"Edge computing",
"Blockchain",
"Self-healing"
],
1,
"Edge computing processes data close to where it is created, so less data has to travel and the answer comes sooner."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"A data warehouse is best described as…",
[
"A database for day-to-day transactions",
"A central repository of integrated data from disparate sources for analysis, reporting and decision-making",
"A backup of the production database",
"A collection of unstructured files"
],
1,
"It is central, integrated, and built for analysis. A transaction database and a backup serve other purposes."
],
[
"Which set lists the four characteristics of warehouse data?",
[
"Subject-oriented, time-variant, non-volatile, integrated",
"Normalised, current, volatile, distributed",
"Structured, unstructured, semi-structured, streaming",
"Atomic, consistent, isolated, durable"
],
0,
"SITN. The last option is ACID (databases)."
],
[
"'Non-volatile' means warehouse data…",
[
"Is deleted after each query",
"Is not changed once loaded; it is read and appended to",
"Is stored only in RAM",
"Changes every second"
],
1,
"Mostly read-only, refreshed periodically by ETL."
],
[
"'Time-variant' means…",
[
"Data is only current",
"Data is kept as history with a time element so you can analyse change over time",
"Queries run at fixed times",
"The warehouse is rebuilt every day"
],
1,
"Historical data for trends."
],
[
"Who introduced the relational database concept in 1970?",
[
"Bill Inmon",
"Edgar F. Codd",
"Barry Devlin",
"Ralph Kimball"
],
1,
"Codd published the relational model in 1970, while he worked at IBM."
],
[
"Who introduced the 'business data warehouse' concept in 1988?",
[
"Codd and Date",
"Devlin and Murphy (IBM)",
"Fayyad and Smyth",
"Larose and Larose"
],
1,
"The first formal definition."
],
[
"Executive Information Systems (EIS) appeared in the…",
[
"1960s",
"1980s",
"2000s",
"2010s"
],
1,
"Dashboards for top executives."
],
[
"What drove the 2010s change in data warehousing?",
[
"Punch cards",
"Big data volume, variety and velocity, leading to Hadoop",
"Relational databases",
"EIS"
],
1,
"Warehouses integrated with big data platforms."
],
[
"Which is NOT a cloud-native data warehouse named in Chapter 1?",
[
"Amazon Redshift",
"Google BigQuery",
"Snowflake",
"Microsoft Excel"
],
3,
"Excel is a spreadsheet program. Redshift, BigQuery and Snowflake are cloud warehouses."
],
[
"A company uses AWS for compute-heavy work and BigQuery for analytics. This is…",
[
"A data lake",
"A multi-cloud strategy",
"Edge computing",
"Scope creep"
],
1,
"Two cloud providers, each used for what it does best, is multi-cloud."
],
[
"Which is NOT one of the eight reasons DW projects fail?",
[
"Scope creep",
"Data quality issues",
"Using a star schema",
"User resistance and lack of stakeholder buy-in"
],
2,
"A star schema is a good design for a warehouse. The other three are among the eight reasons for failure."
],
[
"Requirements keep growing mid-project until the deadline slips. This is…",
[
"Scope creep",
"Inadequate resources",
"Data quality issues",
"Insufficient training"
],
0,
"Requirements that keep growing after the start are called scope creep."
],
[
"In BI, the data warehouse acts as…",
[
"A replacement for BI tools",
"The foundation and centralised repository BI is built on",
"An OLTP system",
"A backup server"
],
1,
"BI tools show the data. The warehouse gives them one clean, integrated store to read from."
],
[
"Separating analytical and transactional workloads mainly improves…",
[
"Operational efficiency",
"Scope creep",
"Normalisation",
"Data volatility"
],
0,
"Keeping analytical queries away from the transactional systems is the operational efficiency role."
],
[
"Descriptive analytics answers ___; diagnostic analytics answers ___.",
[
"why it happened; what happened",
"what happened; why it happened",
"what will happen; what to do",
"who; where"
],
1,
"Diagnostic analytics asks why something happened. Descriptive analytics asks what happened."
],
[
"A database is optimised for ___; a warehouse for ___.",
[
"OLAP; OLTP",
"OLTP; OLAP",
"ETL; ELT",
"Lakes; marts"
],
1,
"Transaction vs analytical processing."
],
[
"Which structure does a data warehouse typically use?",
[
"Highly normalised (3NF) for every table",
"Denormalised, such as star or snowflake schema",
"Key-value only",
"No structure"
],
1,
"Optimised for read access."
],
[
"Which is TRUE of a database compared with a warehouse?",
[
"Integrates many heterogeneous sources",
"Stores extensive history",
"Handles frequent inserts, updates and deletes",
"Is mostly read-only"
],
2,
"A database is built for many inserts, updates and deletes. A warehouse is mostly read."
],
[
"A data lakehouse…",
[
"Stores only structured data",
"Combines lake and warehouse benefits, supporting structured and unstructured analytics",
"Is an on-premise OLTP system",
"Replaces ETL with spreadsheets"
],
1,
"A lakehouse handles structured and unstructured data on one platform. Databricks and Delta Lake are examples."
],
[
"Processing data close to its source to cut latency and bandwidth is…",
[
"Quantum computing",
"Edge computing",
"Blockchain",
"Self-healing warehousing"
],
1,
"A self-healing warehouse uses AI to find and repair its own problems."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
