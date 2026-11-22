/* WIE3007 Data Mining and Data Warehousing: Chapter 4–7 labs, the patient 3D scatter, and NL.start for every 3D stage. Runs after labs.js. */
(function(){
"use strict";
const {$,esc,store,K,reduced,makeStage,facePlane,flatView,modeSwitch}=NL;
const {chart}=DVZ;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt}=DM;
const axes=(W,H,o)=>{let s="";const {L,R,top,B,x,y,xt,yt,xl,yl}=o;yt.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,o.yf?o.yf(v):v,{a:"end",c:COL.muted,s:10})});xt.forEach(v=>s+=T(x(v),H-B+16,o.xf?o.xf(v):v,{a:"middle",c:COL.muted,s:10}));if(xl)s+=T((L+W-R)/2,H-4,xl,{a:"middle",c:COL.muted,s:10.5});if(yl)s+=`<text transform="translate(12,${(top+H-B)/2}) rotate(-90)" fill="${COL.muted}" font-size="10.5" text-anchor="middle">${esc(yl)}</text>`;return s};
const svgPt=(svgEl,e)=>{const r=svgEl.getBoundingClientRect(),vb=svgEl.viewBox.baseVal;return[(e.clientX-r.left)/r.width*vb.width,(e.clientY-r.top)/r.height*vb.height]};

/* =============================== CHAPTER 4 =============================== */
lazy("dm-terms",()=>{const el=$("#dm-terms");const H=["Age","Income (RM k)","Visits / month","Churned?"],R=[[24,3.2,2,"Yes"],[37,6.8,9,"No"],[45,9.1,6,"No"],[29,4.0,1,"Yes"],[52,7.5,11,"No"]];let sel={t:"row",i:1};
 const draw=()=>{const s=sel;el.innerHTML=`<div class="dm-two"><div class="tbl-wrap"><table class="tbl dm-terms-t"><thead><tr><th></th>${H.map((h,c)=>`<th><button type="button" data-c="${c}" class="${s.t==="col"&&s.i===c?"on":""}">${esc(h)}</button></th>`).join("")}</tr></thead><tbody>${R.map((r,i)=>`<tr class="${s.t==="row"&&s.i===i?"on":""}"><th><button type="button" data-r="${i}">#${i+1}</button></th>${r.map((v,c)=>`<td class="${s.t==="col"&&s.i===c?"on":""}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="dm-tdef">${s.t==="row"?`<span class="kicker">Sample (record, instance, row)</span><p>One <b>customer</b>: a single observation the algorithm learns from. Customer #${s.i+1} is ${R[s.i][0]} years old and ${R[s.i][3]==="Yes"?"churned":"stayed"}.</p>`:s.t==="col"?`<span class="kicker">Feature (attribute, variable, column)</span><p><b>${esc(H[s.i])}</b> is measured for every sample. ${s.i===3?"This one is the <b>target</b> (label) a predictive model learns to predict.":"Features are the inputs a model uses."}</p>`:`<span class="kicker">Model</span><p>A rule or function <b>learned from the samples</b> that maps features to an output, e.g.<br><code>IF visits &lt; 3 THEN churn = Yes</code>. It fits all 5 rows here.</p>`}<button class="btn primary" type="button" data-m>Build a model</button></div></div>`};
 el.addEventListener("click",e=>{const r=e.target.closest("[data-r]"),c=e.target.closest("[data-c]"),m=e.target.closest("[data-m]");if(r)sel={t:"row",i:+r.dataset.r};else if(c)sel={t:"col",i:+c.dataset.c};else if(m)sel={t:"model"};else return;draw()});draw()});

lazy("dm-typegame",()=>sortGame($("#dm-typegame"),{buckets:[{k:"s",label:"Structured",sub:"rows & columns"},{k:"m",label:"Semi-structured",sub:"tags / metadata"},{k:"u",label:"Unstructured",sub:"no fixed model"}],items:[
 {t:"Bank transactions table in MySQL",k:"s"},{t:"Student records in an RDBMS",k:"s"},{t:"Spreadsheet of monthly sales",k:"s"},{t:"JSON from a REST API",k:"m"},{t:"XML product feed",k:"m"},{t:"Email (headers + body)",k:"m",why:"Headers give it some structure."},{t:"Web server log files",k:"m"},{t:"Customer review text",k:"u"},{t:"CCTV video",k:"u"},{t:"X-ray images",k:"u"},{t:"Call-centre audio",k:"u"}]}));

lazy("dm-pdgame",()=>sortGame($("#dm-pdgame"),{buckets:[{k:"p",label:"Predictive",sub:"labelled · supervised"},{k:"d",label:"Descriptive",sub:"no labels · unsupervised"}],items:[
 {t:"Predict whether a loan will default",k:"p",why:"Classification on labelled history."},{t:"Forecast next month's demand",k:"p",why:"Time-series prediction."},{t:"Estimate a house price",k:"p",why:"Regression."},{t:"Flag spam email",k:"p"},
 {t:"Group customers into segments",k:"d",why:"Clustering needs no labels."},{t:"Find products bought together",k:"d",why:"Association rules."},{t:"Find common click sequences on a website",k:"d",why:"Sequential patterns."},{t:"Summarise typical shopping behaviour",k:"d"}]}));

lazy("dm-timeline",()=>{const E=[
 ["Pre-1960s","Manual patterns","Farmers, merchants and statisticians spot patterns by hand; Shannon's information theory (1948)."],
 ["1960s–70s","Digital databases","Data moves to computers; Codd's relational model (1970) makes it queryable."],
 ["1980s","Birth of data mining","OLAP; Quinlan's ID3 decision tree (1986); the term KDD at AAAI workshops (late 1980s)."],
 ["1990s","Rise","First KDD conference (1995); SAS Enterprise Miner, IBM Intelligent Miner, Clementine (SPSS); the \"diapers and beer\" association story."],
 ["2000s","Big data","Hadoop (2006); open tools: Weka, R, scikit-learn."],
 ["2010s–20s","AI era","Deep learning, transformers, AutoML, federated learning; GDPR (2018) brings privacy into mining."]];
 const el=$("#dm-timeline");let cur=0;const draw=()=>{const e=E[cur];el.innerHTML=`<div class="dm-tl">${E.map((x,i)=>`<button type="button" class="${i===cur?"on":i<cur?"done":""}" data-i="${i}"><b>${x[0]}</b><span>${esc(x[1])}</span></button>`).join("")}</div><div class="dm-tlcard"><span class="kicker">${e[0]}</span><h4>${esc(e[1])}</h4><p>${esc(e[2])}</p></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("dm-vsgrid",()=>vsGrid($("#dm-vsgrid"),[{t:"Data mining",c:COL.red},{t:"Database processing",c:COL.blue}],[
 ["Overview","Goal: <b>discover hidden patterns</b> and knowledge. Process: KDD. Data: structured, semi-structured, unstructured. Users: data scientists, ML engineers, analysts. Output: models, patterns, predictions, rules.","Goal: <b>store, retrieve and manage</b> data efficiently. Process: OLTP / OLAP. Data: mainly structured (relational). Users: DBAs, developers, end-users. Output: query results, reports, records."],
 ["Objectives","Discover patterns and correlations · build predictive and descriptive models that generalise · generate actionable insights · uncover relationships impossible to find manually · forecast. <i>E.g. predict 30-day hospital readmission.</i>","Store, retrieve, update, manage · data integrity · security · concurrent access · backup and recovery. <i>E.g. a bank RDBMS processing thousands of ATM transactions a second.</i>"],
 ["Techniques","Classification · clustering · association rules (Apriori) · regression · anomaly detection · sequential patterns · deep learning · NLP (GPT, BERT).","Normalisation · indexing (B-tree, hash) · query optimisation · ACID transactions · concurrency control · backup and recovery · partitioning."],
 ["Data","Large historical · multi-source (CRM, ERP, social, sensors) · all structures · noisy and incomplete · high-dimensional. A \"gold mine\".","Current, operational · highly structured · detailed, granular · consistent and validated · frequently updated. The foundation mining draws from."],
 ["Tools","Python (scikit-learn, TensorFlow, PyTorch, Pandas) · R · Weka, Orange, KNIME · SAS Enterprise Miner · IBM SPSS Modeler · H2O.ai, DataRobot · SageMaker, Vertex AI.","MySQL, PostgreSQL · Oracle, IBM DB2 · SQL Server · MongoDB, Cassandra · Kafka · Hadoop, Spark · Tableau, Power BI."],
 ["Challenges","Scalability · high dimensionality · data quality · privacy and ethics (GDPR) · interpretability (black box) · heterogeneous data · concept drift.","Concurrency control · performance tuning · security (SQL injection) · scalability · redundancy · schema evolution · disaster recovery."],
 ["Outcomes","Predictive and descriptive models · association rules for placement and recommendations · real-time fraud alerts · forecasting dashboards. <b>Focus: knowledge and intelligence.</b>","Accurate, consistent storage · fast retrieval · high availability · reliable backup · compliant, auditable data. <b>Focus: storage, management, integrity.</b>"]]));

lazy("dm-kddlab",()=>{const el=$("#dm-kddlab"),det=$("#dm-kddd");
 const A=[["A1","Aina Rahman","03/11/2024","1,250"],["A2","ben lim","2025-01-15",""],["A3","Chandra","2025-02-02","980"],["A3","Chandra","2025-02-02","980"],["A4","Dina Yusof","2019-06-30","15"],["A5","Eli Tan","2025-03-09","45,000"],["A6","Farid","2025-04-21","2,100"]];
 const B=[["A1","Aina R.",12],["A2","Ben Lim",3],["A3","Chandra D.",9],["A5","Eli Tan",2],["A6","Farid A.",14],["A4","Dina Y.",1]];
 const ST=[["Raw data","Two systems: e-commerce (orders) and loyalty (visits). Look for the problems before you start."],
  ["1. Data cleaning","Remove the duplicate A3 · standardise dates to ISO · fill Ben's missing spend with the median (1,250) · fix 45,000 → 4,500 after checking the source (a typing error)."],
  ["2. Data integration","Join the two systems on ID. \"Aina Rahman\" and \"Aina R.\" are the same person: entity resolution."],
  ["3. Data selection","Keep active customers (joined since 2024) and the columns the question needs. Dina (2019, no activity) and the name column are dropped."],
  ["4. Data transformation","Scale spend with min-max to 0–1; create a new feature Frequent = visits ≥ 8."],
  ["5. Data mining","Apply an algorithm. A one-level decision tree finds: IF Frequent THEN \"Loyal\" ELSE \"At risk\"."],
  ["6. Pattern evaluation","Compare with what really happened (renewed membership). 4 of 5 correct: accuracy 0.80. Is the pattern useful, novel and valid?"],
  ["7. Knowledge presentation","Turn it into a business message and a chart."]];
 const D=[["Spot issues","Duplicates, mixed date formats, blanks, outliers, two IDs for one person."],["Techniques","Missing values (deletion, imputation), noise (binning, smoothing), outliers (IQR, Z-score), duplicates. 60–80% of a data scientist's time. Tools: Pandas, OpenRefine, Trifacta."],["Techniques","Schema integration, entity resolution (\"Airbnb Inc\" = \"AirBnB\"), conflict resolution. Tools: Talend, Informatica, Apache NiFi."],["Techniques","Choose relevant records and attributes: filter methods, feature selection, sampling. E.g. last 12 months, top 15 features."],["Techniques","Normalisation/scaling, encoding, discretisation (binning), feature creation, aggregation, PCA."],["Techniques","Classification, clustering, association, regression, anomaly detection. Tools: scikit-learn, Weka, RapidMiner."],["Techniques","Interestingness, accuracy, precision, recall, F1, AUC-ROC, confusion matrix, k-fold cross-validation (avoid overfitting)."],["Techniques","Dashboards (Tableau, Power BI), reports, rules in business language, e.g. a fraud dashboard."]];
 let i=0;
 const cell=(v,c)=>`<td class="${c||""}">${v===""?'<em class="dm-null">blank</em>':esc(String(v))}</td>`;
 const tbl=(h,rows)=>`<div class="tbl-wrap"><table class="tbl dm-kt"><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
 const clean=[["A1","Aina Rahman","2024-11-03",1250],["A2","Ben Lim","2025-01-15",1250],["A3","Chandra","2025-02-02",980],["A4","Dina Yusof","2019-06-30",15],["A5","Eli Tan","2025-03-09",4500],["A6","Farid","2025-04-21",2100]];
 const vis={A1:12,A2:3,A3:9,A4:1,A5:2,A6:14},act=clean.filter(r=>r[2]>="2024"),mn=Math.min(...act.map(r=>r[3])),mxx=Math.max(...act.map(r=>r[3]));
 const real={A1:"Renewed",A2:"Left",A3:"Renewed",A5:"Renewed",A6:"Renewed"};
 const view=()=>{if(i===0)return`<div class="dm-two">${tbl(["ID","Name","Joined","Spend RM"],A.map((r,k)=>`<tr class="${k===3?"warn":""}">${cell(r[0])}${cell(r[1],r[1]==="ben lim"?"warn":"")}${cell(r[2],r[2].includes("/")?"warn":"")}${cell(r[3],r[3]===""||r[3]==="45,000"?"warn":"")}</tr>`))}${tbl(["ID","Name","Visits"],B.map(r=>`<tr>${r.map(v=>cell(v)).join("")}</tr>`))}</div>`;
  if(i===1)return`<div class="dm-two">${tbl(["ID","Name","Joined","Spend RM"],clean.map(r=>`<tr>${cell(r[0])}${cell(r[1],r[0]==="A2"?"fix":"")}${cell(r[2],r[0]==="A1"?"fix":"")}${cell(f0(r[3]),r[0]==="A2"||r[0]==="A5"?"fix":"")}</tr>`))}${tbl(["ID","Name","Visits"],B.map(r=>`<tr>${r.map(v=>cell(v)).join("")}</tr>`))}</div>`;
  if(i===2)return tbl(["ID","Name","Joined","Spend RM","Visits"],clean.map(r=>`<tr>${cell(r[0],"fix")}${cell(r[1])}${cell(r[2])}${cell(f0(r[3]))}${cell(vis[r[0]],"fix")}</tr>`));
  if(i===3)return tbl(["ID","Joined","Spend RM","Visits"],clean.map(r=>`<tr class="${r[2]<"2024"?"gone":""}">${cell(r[0])}${cell(r[2])}${cell(f0(r[3]))}${cell(vis[r[0]])}</tr>`));
  if(i===4)return tbl(["ID","Spend (0–1)","Visits","Frequent"],act.map(r=>`<tr>${cell(r[0])}${cell(fx((r[3]-mn)/(mxx-mn)),"fix")}${cell(vis[r[0]])}${cell(vis[r[0]]>=8?"True":"False","fix")}</tr>`));
  if(i===5)return tbl(["ID","Frequent","Prediction"],act.map(r=>`<tr>${cell(r[0])}${cell(vis[r[0]]>=8?"True":"False")}${cell(vis[r[0]]>=8?"Loyal":"At risk","fix")}</tr>`))+`<pre class="dm-sql">IF Frequent = True THEN Loyal ELSE At risk</pre>`;
  if(i===6)return tbl(["ID","Prediction","What happened","OK?"],act.map(r=>{const p=vis[r[0]]>=8?"Loyal":"At risk",ok=(p==="Loyal")===(real[r[0]]==="Renewed");return`<tr>${cell(r[0])}${cell(p)}${cell(real[r[0]])}${cell(ok?"✓":"✕",ok?"fix":"warn")}</tr>`}))+`<p class="dm-cap">Accuracy = 4 ÷ 5 = <b>0.80</b>. Eli (2 visits) renewed anyway: the pattern isn't perfect.</p>`;
  return`<div class="dm-present"><p><b>"Members who visit 8 or more times a month almost always renew. Target the 'At risk' group (fewer than 8 visits) with a retention offer."</b></p>${[["Frequent (≥ 8 visits)",3,3],["Not frequent",2,1]].map(r=>`<div class="dm-pbar"><span>${r[0]}</span><i style="--w:${r[2]/r[1]*100}%"></i><b>${r[2]} of ${r[1]} renewed</b></div>`).join("")}</div>`};
 const draw=()=>{el.innerHTML=`<div class="dm-kddsteps">${ST.map((s,k)=>`<button type="button" class="${k===i?"on":k<i?"done":""}" data-k="${k}">${k?k:"Raw"}</button>`).join("")}</div><div class="dm-scard"><h4>${ST[i][0]}</h4><p>${ST[i][1]}</p></div>${view()}<div class="controls"><button class="btn" type="button" data-a="p" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="n" ${i<7?"":"disabled"}>${i?"Next step →":"Start KDD →"}</button></div>`;
  det.innerHTML=`<span class="kicker">${ST[i][0]}</span><p><b>${D[i][0]}:</b> ${D[i][1]}</p>`};
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){i=+k.dataset.k;draw();return}const a=e.target.closest("[data-a]");if(a){i=clamp(i+(a.dataset.a==="n"?1:-1),0,7);draw()}});draw()});

/* KNN */
lazy("dm-knn",()=>{const el=$("#dm-knn"),p=$("#dm-knn-p"),r=rng(11),P=[];
 for(let k=0;k<16;k++)P.push({x:2+r()*3.5,y:5+r()*4,c:0});for(let k=0;k<16;k++)P.push({x:5.2+r()*4,y:1+r()*4.2,c:1});for(let k=0;k<5;k++)P.push({x:4+r()*2,y:3.5+r()*2.5,c:r()<.5?0:1});
 const NM=["Stays","Churns"],CC=[COL.teal,COL.red];let Q=[{x:5,y:4.6}],sel=0;
 const knn=(q,k)=>P.map(pt=>({pt,d:Math.hypot(pt.x-q.x,pt.y-q.y)})).sort((a,b)=>a.d-b.d).slice(0,k);
 const draw=()=>{const k=num("dm-k");$("#dm-k-v").textContent=k;const W=svgW(el),H=300,L=40,R=10,top=10,B=34,x=v=>L+v/10*(W-L-R),y=v=>top+(1-v/10)*(H-top-B);
  let s=axes(W,H,{L,R,top,B,x,y,xt:[0,2,4,6,8,10],yt:[0,2,4,6,8,10],xl:"Support calls per month",yl:"Years as customer"});
  const qq=Q[sel],nb=qq?knn(qq,k):[];nb.forEach(n=>s+=`<line x1="${x(qq.x)}" y1="${y(qq.y)}" x2="${x(n.pt.x)}" y2="${y(n.pt.y)}" stroke="${CC[n.pt.c]}" stroke-width="1.4" opacity=".8"/>`);
  if(qq){const rr=nb.length?nb[nb.length-1].d:0;s+=`<ellipse cx="${x(qq.x)}" cy="${y(qq.y)}" rx="${x(rr)-x(0)}" ry="${y(0)-y(rr)}" fill="none" stroke="${COL.muted}" stroke-dasharray="4 3"/>`}
  P.forEach(pt=>s+=`<circle cx="${x(pt.x)}" cy="${y(pt.y)}" r="5" fill="${CC[pt.c]}" opacity=".9"/>`);
  Q.forEach((q,i)=>{const v=knn(q,k).reduce((a,n)=>(a[n.pt.c]++,a),[0,0]),c=v[1]>v[0]?1:0;s+=`<rect x="${x(q.x)-7}" y="${y(q.y)-7}" width="14" height="14" transform="rotate(45 ${x(q.x)} ${y(q.y)})" fill="${CC[c]}" stroke="${i===sel?COL.fg:COL.bg}" stroke-width="2" data-q="${i}" style="cursor:pointer"/>`});
  s+=`<rect x="${L}" y="${top}" width="${W-L-R}" height="${H-top-B}" fill="transparent" data-bg="1" style="cursor:crosshair"/>`;
  el.innerHTML=svg(W,H,s,{aria:"KNN classifier"});const sv=el.querySelector("svg");$$("[data-q]",sv).forEach(n=>sv.appendChild(n));
  sv.onclick=e=>{const t=e.target;if(t.dataset.q!=null){sel=+t.dataset.q;draw();return}const [px,py]=svgPt(sv,e);const vx=(px-L)/(W-L-R)*10,vy=(1-(py-top)/(H-top-B))*10;if(vx<0||vx>10||vy<0||vy>10)return;Q.push({x:vx,y:vy});sel=Q.length-1;draw()};
  if(!qq){p.innerHTML=`<span class="kicker">KNN</span><p>Tap the chart to add a customer.</p>`;return}
  const v=nb.reduce((a,n)=>(a[n.pt.c]++,a),[0,0]),c=v[1]>v[0]?1:0;
  p.innerHTML=`<span class="kicker">New customer (diamond)</span><p>${fx(qq.x,1)} calls, ${fx(qq.y,1)} years as customer</p><div class="dm-kv"><span style="color:${COL.teal}">Stays votes</span><b>${v[0]}</b><span style="color:${COL.red}">Churns votes</span><b>${v[1]}</b></div><p><b style="color:${CC[c]}">Predicted: ${NM[c]}</b> (majority of K = ${k}). Change K and the answer near the border can flip. Use odd K to avoid ties.</p><p class="sub">KNN stores all the data and compares at prediction time: simple, but slow on big data. Scale features first, because distance is used.</p>`};
 $("#dm-k").addEventListener("input",draw);$("#dm-knn-clear").onclick=()=>{Q=[];sel=0;draw()};draw();onResize(el,draw)});

/* Regression with draggable points */
lazy("dm-reg",()=>{const el=$("#dm-reg"),p=$("#dm-reg-p");let P=[[1,52],[2,55],[3,61],[4,60],[5,68],[6,70],[7,73],[8,79]];let drag=-1;
 const fit=()=>{const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),mx=mean(xs),my=mean(ys);let a=0,b=0;P.forEach(q=>{a+=(q[0]-mx)*(q[1]-my);b+=(q[0]-mx)**2});const m=a/b,c=my-m*mx;const pr=xs.map(v=>m*v+c),res=ys.map((v,i)=>v-pr[i]);const ssr=res.reduce((s,v)=>s+v*v,0),sst=ys.reduce((s,v)=>s+(v-my)**2,0);return{m,c,mae:mean(res.map(Math.abs)),rmse:Math.sqrt(ssr/P.length),r2:1-ssr/sst,res}};
 const W0=()=>svgW(el),H=280,L=40,R=10,top=10,B=34;let W=W0();const x=v=>L+v/9*(W-L-R),y=v=>top+(1-(v-40)/50)*(H-top-B);
 const draw=()=>{W=W0();const f=fit();let s=axes(W,H,{L,R,top,B,x,y,xt:[0,1,2,3,4,5,6,7,8,9],yt:[40,50,60,70,80,90],xl:"Hours studied",yl:"Exam score"});
  P.forEach((q,i)=>{const pv=f.m*q[0]+f.c;s+=`<line x1="${x(q[0])}" x2="${x(q[0])}" y1="${y(q[1])}" y2="${y(pv)}" stroke="${COL.red}" stroke-dasharray="3 2"/>`});
  s+=`<line x1="${x(0)}" y1="${y(f.c)}" x2="${x(9)}" y2="${y(f.m*9+f.c)}" stroke="${COL.amber}" stroke-width="2.4"/>`;
  P.forEach((q,i)=>s+=`<circle cx="${x(q[0])}" cy="${y(q[1])}" r="8" fill="${COL.teal}" stroke="${COL.bg}" stroke-width="2" data-i="${i}" style="cursor:ns-resize;touch-action:none"/>`);
  el.innerHTML=svg(W,H,s,{aria:"Linear regression"});
  p.innerHTML=`<span class="kicker">Least-squares line</span><pre class="dm-sql">y = ${fx(f.m)}x + ${fx(f.c)}</pre><div class="dm-kv"><span>MAE</span><b>${fx(f.mae)}</b><span>RMSE</span><b>${fx(f.rmse)}</b><span>R²</span><b>${fx(f.r2,3)}</b></div><p>Drag a point up or down. Red dashes are the <b>errors</b> (residuals). RMSE squares them, so one far point raises RMSE more than MAE. R² = share of the variation the line explains.</p><button class="btn ghost" type="button" data-a="reset">Reset points</button>`};
 el.addEventListener("pointerdown",e=>{const c=e.target.closest("[data-i]");if(!c)return;drag=+c.dataset.i;c.setPointerCapture&&c.setPointerCapture(e.pointerId);e.preventDefault()});
 el.addEventListener("pointermove",e=>{if(drag<0)return;const sv=el.querySelector("svg"),[,py]=svgPt(sv,e);P[drag][1]=clamp(Math.round((40+(1-(py-top)/(H-top-B))*50)*2)/2,40,90);draw()});
 const up=()=>{drag=-1};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 p.addEventListener("click",e=>{if(e.target.closest("[data-a=reset]")){P=[[1,52],[2,55],[3,61],[4,60],[5,68],[6,70],[7,73],[8,79]];draw()}});draw();onResize(el,draw)});

/* K-means */
lazy("dm-km",()=>{const el=$("#dm-km"),p=$("#dm-km-p");let seed=5,pts=[],cen=[],asg=[],it=0,phase="assign",done=false,timer=null;
 const gen=()=>{const r=rng(seed),C=[[2.5,7.5],[7.5,7.5],[5,2.5],[8,3],[2,3]];pts=[];C.forEach(c=>{for(let k=0;k<14;k++)pts.push([clamp(c[0]+gauss(r)*.9,.2,9.8),clamp(c[1]+gauss(r)*.9,.2,9.8)])});const k=num("dm-km-k");cen=shuffle(pts).slice(0,k).map(q=>q.slice());asg=pts.map(()=>-1);it=0;phase="assign";done=false};
 const sse=()=>pts.reduce((s,q,i)=>asg[i]<0?s:s+(q[0]-cen[asg[i]][0])**2+(q[1]-cen[asg[i]][1])**2,0);
 const step=()=>{if(done)return;if(phase==="assign"){const old=asg.slice();asg=pts.map(q=>{let b=0,bd=1e9;cen.forEach((c,j)=>{const d=(q[0]-c[0])**2+(q[1]-c[1])**2;if(d<bd){bd=d;b=j}});return b});if(it>0&&old.every((v,i)=>v===asg[i]))done=true;phase="update";it++}
  else{cen=cen.map((c,j)=>{const m=pts.filter((_,i)=>asg[i]===j);return m.length?[mean(m.map(q=>q[0])),mean(m.map(q=>q[1]))]:c});phase="assign"}draw()};
 const draw=()=>{const k=num("dm-km-k");$("#dm-km-k-v").textContent=k;const W=svgW(el),H=300,L=30,R=10,top=10,B=26,x=v=>L+v/10*(W-L-R),y=v=>top+(1-v/10)*(H-top-B);
  let s=axes(W,H,{L,R,top,B,x,y,xt:[0,5,10],yt:[0,5,10]});pts.forEach((q,i)=>s+=`<circle cx="${x(q[0])}" cy="${y(q[1])}" r="4.5" fill="${asg[i]<0?COL.muted:SEGC[asg[i]]}" opacity=".85"/>`);
  cen.forEach((c,j)=>s+=`<g transform="translate(${x(c[0])},${y(c[1])})"><path d="M-9,0H9M0,-9V9" stroke="${COL.bg}" stroke-width="6"/><path d="M-9,0H9M0,-9V9" stroke="${SEGC[j]}" stroke-width="3"/></g>`);
  el.innerHTML=svg(W,H,s,{aria:"K-means clustering"});
  p.innerHTML=`<span class="kicker">Iteration ${it}</span><p><b>Next move:</b> ${done?"none. Assignments stopped changing: <b>converged</b>.":phase==="assign"?"assign each point to its nearest centroid (+).":"move each centroid to the mean of its points."}</p><div class="dm-kv"><span>k</span><b>${k}</b><span>Within-cluster SSE</span><b>${asg[0]<0?"–":fx(sse(),1)}</b></div><p class="sub">The data has 5 natural groups. Try k = 2 to 5. K-means needs k in advance, assumes round clusters, and the start points change the result (press New data).</p>`};
 $("#dm-km-step").onclick=step;$("#dm-km-run").onclick=()=>{clearInterval(timer);if(reduced){let g=0;while(!done&&g++<60)step();return}timer=setInterval(()=>{if(done)return clearInterval(timer);step()},380)};
 $("#dm-km-new").onclick=()=>{clearInterval(timer);seed++;gen();draw()};$("#dm-km-k").addEventListener("input",()=>{clearInterval(timer);gen();draw()});gen();draw();onResize(el,draw)});

/* Association rules */
lazy("dm-assoclab",()=>{const el=$("#dm-assoclab"),IT=["bread","butter","milk","eggs","jam","coffee"];
 let BK=[["bread","butter","milk"],["bread","butter"],["bread","jam"],["bread","eggs"],["butter","milk"],["milk","eggs"],["coffee","milk"],["eggs","coffee"],["jam","coffee"],["milk"]];
 let a="bread",b="butter",sel=-1;
 const draw=()=>{const n=BK.length,hA=BK.filter(x=>x.includes(a)).length,hB=BK.filter(x=>x.includes(b)).length,hAB=BK.filter(x=>x.includes(a)&&x.includes(b)).length;
  const sup=hAB/n,supA=hA/n,supB=hB/n,conf=hA?hAB/hA:0,lift=supB?conf/supB:0;
  el.innerHTML=`<div class="controls"><label class="inl">IF <select data-a>${IT.map(t=>`<option ${t===a?"selected":""}>${t}</option>`).join("")}</select></label><label class="inl">THEN <select data-b>${IT.map(t=>`<option ${t===b?"selected":""}>${t}</option>`).join("")}</select></label></div>
  <div class="dm-baskets">${BK.map((x,i)=>{const ia=x.includes(a),ib=x.includes(b);return`<button type="button" class="dm-bk${ia&&ib?" both":ia?" a":ib?" b":""}${i===sel?" sel":""}" data-k="${i}"><small>T${i+1}</small>${x.map(t=>`<span class="${t===a?"ia":t===b?"ib":""}">${t}</span>`).join("")||"<em>empty</em>"}</button>`}).join("")}</div>
  ${sel>=0?`<div class="dm-bkedit"><span class="kicker">Edit basket T${sel+1}</span><div class="chips">${IT.map(t=>`<button type="button" class="chip${BK[sel].includes(t)?" on":""}" data-t="${t}">${t}</button>`).join("")}</div></div>`:""}
  <div class="dm-metrics">${a===b?'<p class="bad">Pick two different items.</p>':`
   <div><span class="kicker">Support</span><b>${fx(sup)}</b><small>baskets with ${a} and ${b} ÷ all = ${hAB} ÷ ${n}</small><i style="--w:${sup*100}%"></i></div>
   <div><span class="kicker">Confidence</span><b>${fx(conf)}</b><small>support(${a} & ${b}) ÷ support(${a}) = ${fx(sup)} ÷ ${fx(supA)}</small><i style="--w:${conf*100}%"></i></div>
   <div><span class="kicker">Lift</span><b>${fx(lift)}</b><small>confidence ÷ support(${b}) = ${fx(conf)} ÷ ${fx(supB)}</small><i style="--w:${Math.min(100,lift/3*100)}%;--c:${lift>1?COL.teal:lift<1?COL.red:COL.muted}"></i></div>
   <p class="dm-verdict">${lift>1.0001?`<b style="color:${COL.teal}">Lift &gt; 1: positive association.</b> Shoppers who buy ${a} are ${fx(lift)}× as likely to buy ${b} as the average shopper.`:lift<.9999?`<b style="color:${COL.red}">Lift &lt; 1: negative association.</b> ${a} buyers are less likely than average to buy ${b}.`:`<b>Lift = 1: independent.</b> ${a} tells you nothing about ${b}.`}</p>`}</div>
  <p class="sub">Legend: <span class="dm-lg a">contains ${a}</span> <span class="dm-lg b">contains ${b}</span> <span class="dm-lg both">both</span>. Tap a basket to edit it.</p>`};
 el.addEventListener("change",e=>{if(e.target.matches("[data-a]"))a=e.target.value;if(e.target.matches("[data-b]"))b=e.target.value;draw()});
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){sel=+k.dataset.k===sel?-1:+k.dataset.k;draw();return}const t=e.target.closest("[data-t]");if(t&&sel>=0){const x=BK[sel],v=t.dataset.t;BK[sel]=x.includes(v)?x.filter(z=>z!==v):[...x,v];draw()}});draw()});

lazy("dm-anomgame",()=>sortGame($("#dm-anomgame"),{buckets:[{k:"p",label:"Point anomaly",sub:"one value is odd"},{k:"c",label:"Contextual anomaly",sub:"odd in this context"},{k:"l",label:"Collective anomaly",sub:"a group is odd together"}],items:[
 {t:"A MYR 50,000 card payment from a customer who usually spends MYR 200",k:"p"},{t:"A sensor reads 9,999 °C once",k:"p"},
 {t:"30 °C in Kuala Lumpur is normal, but 30 °C in London in January is not",k:"c"},{t:"Heavy spending on 25 December is normal; the same spending in a quiet month is suspicious",k:"c"},
 {t:"Twenty small logins from different countries within one minute",k:"l",why:"Each login looks normal alone; together they are an attack."},{t:"A flat ECG trace for several seconds",k:"l"}]}));

lazy("dm-nlp",()=>{const S="The customers weren't happy with the late deliveries in Kuala Lumpur!";const STOP=["the","with","in","were","not","n't"];
 const tok=["The","customers","were","n't","happy","with","the","late","deliveries","in","Kuala","Lumpur","!"];
 const steps=[["Raw text",[S],""],["Tokenise","Split into tokens (words and punctuation).",tok],["Lowercase","Make case consistent.",tok.map(t=>t.toLowerCase())],
  ["Remove stop words & punctuation","Drop very common words. Careful: removing \"n't\" flips the meaning, so keep negations for sentiment.",["customers","n't","happy","late","deliveries","kuala","lumpur"]],
  ["Stem / lemmatise","Reduce words to a base form: deliveries → delivery (lemma), customers → customer.",["customer","not","happy","late","delivery","kuala","lumpur"]],
  ["POS tagging","Label each word's part of speech.",["customer/NOUN","not/PART","happy/ADJ","late/ADJ","delivery/NOUN","kuala lumpur/PROPN"]],
  ["Named entity recognition","Find names of places, people, organisations.",["Kuala Lumpur → LOCATION"]],
  ["Sentiment","Score the opinion: \"not happy\" + \"late\" → negative.",["Sentiment: NEGATIVE (−0.72)","Topic: delivery"]]];
 const el=$("#dm-nlp");let i=0;const draw=()=>{const s=steps[i];el.innerHTML=`<div class="dm-kddsteps">${steps.map((x,k)=>`<button type="button" class="${k===i?"on":k<i?"done":""}" data-k="${k}">${k||"Text"}</button>`).join("")}</div><div class="dm-scard"><h4>${i?i+". ":""}${s[0]}</h4>${i?`<p>${esc(s[1])}</p>`:""}<div class="dm-toks">${(i?s[2]:s[1]).map(t=>`<span>${esc(t)}</span>`).join("")}</div></div><div class="controls"><button class="btn" type="button" data-a="p" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="n" ${i<steps.length-1?"":"disabled"}>Next →</button></div>`};
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){i=+k.dataset.k;draw();return}const a=e.target.closest("[data-a]");if(a){i=clamp(i+(a.dataset.a==="n"?1:-1),0,steps.length-1);draw()}});draw()});

lazy("dm-dblab",()=>{const el=$("#dm-dblab");let mode="acid",tx=true,state=null,rows=6,nf=0;
 const acid=()=>{const s=state||{a:1000,b:500,log:[]};const tot=s.a+s.b;return`<div class="controls"><label class="chk"><input type="checkbox" data-tx ${tx?"checked":""}> Run inside a transaction (BEGIN … COMMIT)</label></div>
  <div class="dm-acct"><div><span class="kicker">Account A</span><b>RM${f0(s.a)}</b></div><div><span class="kicker">Account B</span><b>RM${f0(s.b)}</b></div><div class="${tot!==1500?"bad":""}"><span class="kicker">Total</span><b>RM${f0(tot)}</b></div></div>
  <div class="controls"><button class="btn primary" type="button" data-x="ok">Transfer RM200 A → B</button><button class="btn" type="button" data-x="crash">Transfer, but crash after the debit</button><button class="btn ghost" type="button" data-x="reset">Reset</button></div>
  <pre class="dm-sql">${s.log.join("\n")||"BEGIN;\nUPDATE acct SET bal = bal - 200 WHERE id = 'A';\nUPDATE acct SET bal = bal + 200 WHERE id = 'B';\nCOMMIT;"}</pre>
  <div class="dm-acid">${[["A","Atomicity","All steps or none: a crash rolls back the debit."],["C","Consistency","Valid state to valid state: the total stays RM1,500."],["I","Isolation","Others can't see the half-done transfer."],["D","Durability","Once committed, it survives a crash."]].map(x=>`<div><b>${x[0]}</b><span><b>${x[1]}</b> ${x[2]}</span></div>`).join("")}</div>`};
 const index=()=>{const n=Math.pow(10,rows),scan=n/2,bt=Math.ceil(Math.log2(n));return`<div class="controls"><label class="inl">Table size 10^<input type="range" min="3" max="9" value="${rows}" data-r> <b class="mono">${f0(n)} rows</b></label></div>
  <pre class="dm-sql">SELECT * FROM customers WHERE customer_id = 48213;</pre>
  <div class="dm-bars2"><div><span>Full table scan (no index)</span><i style="--w:100%;--c:${COL.red}"></i><b>~${f0(scan)} rows checked on average</b></div><div><span>B-tree index</span><i style="--w:${Math.max(1.5,bt/scan*100)}%;--c:${COL.teal}"></i><b>~${bt} comparisons (log₂ n)</b></div></div>
  <p class="sub"><b>B-tree</b>: equality and range (BETWEEN, &lt;, &gt;) · <b>hash</b>: exact match only · <b>bitmap</b>: low-cardinality columns (gender, status) · <b>composite</b>: several columns. Indexes speed up reads but slow down inserts and updates, because the index must be updated too.</p>`};
 const NF=[["Unnormalised",[["Order","Customer","City","Items"],["O1","Aina","Shah Alam","Pen, Book"],["O2","Ben","Penang","Book"]],"Repeating group: several items in one cell."],
  ["1NF",[["Order","Customer","City","Item","Price"],["O1","Aina","Shah Alam","Pen","2"],["O1","Aina","Shah Alam","Book","30"],["O2","Ben","Penang","Book","30"]],"Atomic values, no repeating groups. Key: (Order, Item). But Price depends only on Item: a <b>partial dependency</b>."],
  ["2NF",[["Order","Item"],["O1","Pen"],["O1","Book"],["O2","Book"]],"Split so every non-key column depends on the whole key. Items(Item, Price) and Orders(Order, Customer, City). But City depends on Customer, not on Order: a <b>transitive dependency</b>.",[["Item","Price"],["Pen","2"],["Book","30"]],[["Order","Customer","City"],["O1","Aina","Shah Alam"],["O2","Ben","Penang"]]],
  ["3NF",[["Order","Customer"],["O1","Aina"],["O2","Ben"]],"Customers(Customer, City) split out. No transitive dependencies: every fact is stored once.",[["Customer","City"],["Aina","Shah Alam"],["Ben","Penang"]],[["Item","Price"],["Pen","2"],["Book","30"]]]];
 const t=r=>`<table class="tbl"><thead><tr>${r[0].map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${r.slice(1).map(x=>`<tr>${x.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
 const norm=()=>{const s=NF[nf];return`<div class="dm-kddsteps">${NF.map((x,k)=>`<button type="button" class="${k===nf?"on":k<nf?"done":""}" data-n="${k}">${x[0]}</button>`).join("")}</div><p>${s[2]}</p><div class="dm-nfs">${t(s[1])}${s[3]?t(s[3]):""}${s[4]?t(s[4]):""}</div>`};
 const draw=()=>{el.innerHTML=mode==="acid"?acid():mode==="index"?index():norm()};
 el.addEventListener("click",e=>{const x=e.target.closest("[data-x]");if(x){const s=state||{a:1000,b:500,log:[]};if(x.dataset.x==="reset")state=null;else if(x.dataset.x==="ok")state={a:s.a-200,b:s.b+200,log:["BEGIN;","UPDATE … A − 200;  ✓","UPDATE … B + 200;  ✓","COMMIT;  ✓ both changes saved"]};
   else state=tx?{a:s.a,b:s.b,log:["BEGIN;","UPDATE … A − 200;  ✓","✕ CRASH before crediting B","ROLLBACK;  the debit is undone (atomicity)"]}:{a:s.a-200,b:s.b,log:["UPDATE … A − 200;  ✓ (autocommit)","✕ CRASH before crediting B","RM200 has vanished: the total is wrong"]};draw();return}
  const n=e.target.closest("[data-n]");if(n){nf=+n.dataset.n;draw()}});
 el.addEventListener("input",e=>{if(e.target.matches("[data-r]")){rows=+e.target.value;draw();el.querySelector("[data-r]").focus()}});
 el.addEventListener("change",e=>{if(e.target.matches("[data-tx]")){tx=e.target.checked;state=null;draw()}});
 seg("dm-dbdemo",m=>{mode=m;draw()}).set("acid")});

lazy("dm-appgame",()=>sortGame($("#dm-appgame"),{buckets:[{k:"c",label:"Classification"},{k:"k",label:"Clustering"},{k:"a",label:"Association"},{k:"n",label:"Anomaly detection"},{k:"r",label:"Regression / prediction"},{k:"t",label:"Text mining"}],items:[
 {t:"Predict whether a patient is high-risk for readmission",k:"c"},{t:"Approve or reject a loan application",k:"c"},{t:"Segment shoppers for marketing",k:"k"},{t:"Place jam next to bread on the shelf",k:"a"},
 {t:"Flag a fraudulent card transaction",k:"n"},{t:"Detect a failing machine from sensor readings",k:"n"},{t:"Forecast electricity demand next week",k:"r"},{t:"Estimate a used car's price",k:"r"},{t:"Classify the sentiment of tweets about a brand",k:"t"}]}));

lazy("dm-chal",()=>flipCards($("#dm-chal"),[
 {k:"1",f:"Data quality",s:"the most common failure point",b:"Fix: profiling, cleaning and validation before mining (Chapter 6).",c:COL.red},
 {k:"2",f:"Scalability",s:"petabyte-scale data",b:"Fix: distributed computing (Hadoop, Spark), sampling, efficient algorithms.",c:COL.amber},
 {k:"3",f:"High dimensionality",s:"the \"curse\"",b:"Fix: feature selection and dimensionality reduction (PCA).",c:COL.blue},
 {k:"4",f:"Privacy & ethics",s:"GDPR, HIPAA, PDPA",b:"Fix: anonymisation, consent, federated learning, privacy by design.",c:COL.purple},
 {k:"5",f:"Bias & fairness",s:"models learn our biases",b:"Fix: audit training data and outcomes by group; fairness metrics.",c:COL.teal},
 {k:"6",f:"Interpretability",s:"the \"black box\"",b:"Fix: explainable AI (SHAP, LIME), simpler models where rules demand explanations.",c:COL.green}],{cols:3}));

/* =============================== CHAPTER 5 =============================== */
lazy("se-strip",()=>stepper($("#se-strip"),[
 {t:"Sample",c:COL.teal,b:"<p>Take a <b>representative subset</b> that is faster and cheaper to work with, with the same statistical properties.</p><p class='dm-out'><b>Methods:</b> random, stratified, systematic, cluster, reservoir, distributed (Hadoop, Kafka).</p>"},
 {t:"Explore",c:COL.blue,b:"<p><b>EDA</b>: summary statistics and charts to understand shape, missing values, outliers, relationships and class balance.</p><p class='dm-out'><b>Tools:</b> ydata-profiling, Sweetviz, D-Tale, Tableau, Power BI.</p>"},
 {t:"Modify",c:COL.amber,b:"<p>Prepare the data: <b>cleaning, feature engineering, scaling and encoding, dimensionality reduction</b>.</p><p class='dm-out'><b>Output:</b> a model-ready dataset, ideally built inside a scikit-learn Pipeline.</p>"},
 {t:"Model",c:COL.red,b:"<p>Train algorithms: supervised, unsupervised, semi-supervised, deep learning, reinforcement learning, AutoML.</p><p class='dm-out'><b>Choose by:</b> problem type, data size, interpretability, training speed, feature types.</p>"},
 {t:"Assess",c:COL.purple,b:"<p>Measure how good the model is: confusion matrix, precision, recall, F1, ROC/AUC, cross-validation; then monitor it in production (MLOps).</p><p class='dm-out'><b>Iterative:</b> a weak result sends you back to Sample, Explore or Modify.</p>"}]));

lazy("se-cmp",()=>vsGrid($("#se-cmp"),[{t:"SEMMA",c:COL.green},{t:"CRISP-DM",c:COL.blue},{t:"KDD",c:COL.red}],[
 ["Origin","SAS Institute (1996)","Industry consortium: SPSS, Daimler, NCR (slide: 1999)","Fayyad et al. (1996), academic research"],
 ["Steps","5: Sample, Explore, Modify, Model, Assess","6: Business understanding, Data understanding, Data preparation, Modelling, Evaluation, Deployment","7 (as on this slide): Selection, Preprocessing, Transformation, Data mining, Interpretation, Evaluation, Knowledge"],
 ["Focus","Technical data mining workflow","Full project lifecycle including business context","Knowledge discovery from databases (theoretical)"],
 ["Business context","Minimal: assumes goals are defined","Strong: starts with business understanding","Low: mainly research-oriented"],
 ["Tools","SAS Enterprise Miner, Python, R","Tool-agnostic, widely used in industry","Academic: Python, R, SQL"],
 ["Best for","Rapid technical prototyping","End-to-end enterprise projects","Academic research and knowledge systems"]]));

/* sampling lab */
lazy("se-spop",()=>{const el=$("#se-spop"),p=$("#se-sp"),NS=["Students","Workers","Retirees","Business"],r0=rng(3);
 const POP=[];for(let row=0;row<10;row++){const dom=row%4;for(let c=0;c<20;c++){const u=r0();const sg=u<.55?dom:Math.floor(r0()*4);POP.push({row,c,sg})}}
 const share=a=>[0,1,2,3].map(s=>a.filter(x=>x.sg===s).length/a.length);const P=share(POP);let m="rand",S=[],extra="";
 const draw1=()=>{const r=Math.random;extra="";
  if(m==="rand")S=shuffle(POP).slice(0,20);
  else if(m==="strat"){const al=P.map(x=>x*20),fl=al.map(Math.floor);let left=20-fl.reduce((a,b)=>a+b,0);al.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(x=>fl[x[1]]++);S=[];fl.forEach((k,s)=>S.push(...shuffle(POP.filter(x=>x.sg===s)).slice(0,k)));extra=`Allocation (20 × share): ${fl.map((k,i)=>NS[i]+" "+k).join(", ")}.`}
  else if(m==="sys"){const k=10,st=Math.floor(r()*k);S=POP.filter((_,i)=>i%k===st);extra=`k = N / n = 200 / 20 = 10. Random start ${st+1}, then every 10th record.`}
  else if(m==="clus"){const rows=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,1);S=POP.filter(x=>rows.includes(x.row));extra=`Picked neighbourhood ${rows[0]+1} and kept all 20 people in it. Neighbourhoods aren't alike, so the mix is skewed: higher sampling error.`}
  else{const res=POP.slice(0,20);for(let i=20;i<POP.length;i++){const j=Math.floor(r()*(i+1));if(j<20)res[j]=POP[i]}S=res;extra="Read the 200 records as a stream, kept a reservoir of 20; record i replaces a random slot with probability 20 / i. Every record ends with an equal 20 / 200 chance."}
  draw()};
 const draw=()=>{const W=svgW(el),cw=(W-20)/20,ch=Math.min(cw,26),H=10*ch+76,inS=new Set(S);let s="";
  POP.forEach(x=>{const on=inS.has(x);s+=`<rect x="${10+x.c*cw+1.5}" y="${8+x.row*ch+1.5}" width="${cw-3}" height="${ch-3}" rx="3" fill="${SEGC[x.sg]}" opacity="${on?1:.22}" stroke="${on?COL.fg:"none"}" stroke-width="${on?1.5:0}"/>`});
  const Sh=share(S),y0=10*ch+18,bw=W-20;[["Population",P],["Sample",Sh]].forEach(([l,v],k)=>{let xx=10;s+=T(10,y0+k*26+9,l,{c:COL.muted,s:10});v.forEach((f,i)=>{s+=`<rect x="${70+ (xx-10)}" y="${y0+k*26}" width="${Math.max(0,f*(bw-60))}" height="16" fill="${SEGC[i]}"/>`;xx+=f*(bw-60)})});
  el.innerHTML=svg(W,H,s,{aria:"Population and sample"});const err=Sh.reduce((a,v,i)=>a+Math.abs(v-P[i]),0)/2;
  p.innerHTML=`<span class="kicker">Sample of ${S.length}</span><div class="dm-legend">${NS.map((n,i)=>`<span><i style="background:${SEGC[i]}"></i>${n}: ${pct(P[i],0)} → <b>${pct(Sh[i],0)}</b></span>`).join("")}</div><p>${extra}</p><div class="dm-kv"><span>Mix error</span><b>${pct(err,0)}</b></div><p class="sub">Mix error = share of the sample you'd have to move to match the population. Draw again a few times: stratified stays near 0; cluster swings widely.</p>`};
 seg("se-smeth",x=>{m=x;draw1()}).set("rand");$("#se-sdraw").onclick=draw1;onResize(el,draw)});

lazy("se-ncalc",()=>{const el=$("#se-ncalc");el.innerHTML=`<div class="controls"><label class="inl">Confidence <select data-z><option value="1.645">90% (Z = 1.645)</option><option value="1.96" selected>95% (Z = 1.96)</option><option value="2.576">99% (Z = 2.576)</option></select></label><label class="inl">p (expected proportion) <input type="number" data-p value="0.5" min="0.01" max="0.99" step="0.05"></label><label class="inl">e (margin of error) <input type="number" data-e value="0.05" min="0.005" max="0.3" step="0.005"></label></div><div class="pf-formula" data-o></div>`;
 const draw=()=>{const z=+el.querySelector("[data-z]").value,pp=clamp(+el.querySelector("[data-p]").value||.5,.01,.99),e=clamp(+el.querySelector("[data-e]").value||.05,.001,.5),n=z*z*pp*(1-pp)/(e*e);
  el.querySelector("[data-o]").innerHTML=`<b>n = Z² × p(1 − p) ÷ e²</b><br>= ${z}² × ${pp} × ${fx(1-pp,2)} ÷ ${e}²<br>= ${fx(z*z,4)} × ${fx(pp*(1-pp),4)} ÷ ${fx(e*e,6)} = ${fx(n,2)}<br><b>Round up: n = ${Math.ceil(n-1e-9)}</b><p class="sub">p = 0.5 gives the largest (safest) n when you don't know p. Halving e quadruples n.</p>`};
 el.addEventListener("input",draw);el.addEventListener("change",draw);draw()});

lazy("se-strat",()=>{const el=$("#se-strat"),G=[["Year 1 (Foundation)",1200],["Year 2",1000],["Year 3",900],["Year 4",900]];
 el.innerHTML=`<div class="controls"><label class="inl">Sample size n <input type="number" data-n value="400" min="4" max="4000" step="10"></label></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Stratum</th><th>Population</th><th>Share</th><th>Sample</th></tr></thead><tbody data-b></tbody></table></div><p class="sub">Sample per stratum = n × (stratum size ÷ total). Rounded with the largest-remainder rule so the total is exactly n.</p>`;
 const draw=()=>{const ins=$$("[data-g]",el);const pop=ins.length?ins.map(i=>Math.max(0,+i.value||0)):G.map(g=>g[1]),N=pop.reduce((a,b)=>a+b,0)||1,n=Math.max(0,Math.round(+el.querySelector("[data-n]").value||0));
  const al=pop.map(v=>v/N*n),fl=al.map(Math.floor);let left=n-fl.reduce((a,b)=>a+b,0);al.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(x=>fl[x[1]]++);
  const fresh=!ins.length;const body=el.querySelector("[data-b]");
  if(fresh)body.innerHTML=G.map((g,i)=>`<tr><td>${g[0]}</td><td><input type="number" data-g value="${g[1]}" min="0" step="50" class="pf-num"></td><td data-s></td><td data-a></td></tr>`).join("")+`<tr class="tot"><th>Total</th><th data-N></th><th>100%</th><th data-n2></th></tr>`;
  $$("[data-s]",el).forEach((c,i)=>c.textContent=pct(pop[i]/N,1));$$("[data-a]",el).forEach((c,i)=>c.innerHTML=`<b>${fl[i]}</b> <small>(${fx(al[i],1)})</small>`);el.querySelector("[data-N]").textContent=f0(N);el.querySelector("[data-n2]").textContent=n};
 el.addEventListener("input",draw);draw()});

lazy("se-stats",()=>{const el=$("#se-stats"),D0="52, 61, 64, 68, 70, 71, 73, 75, 78, 84, 88";
 el.innerHTML=`<div class="controls"><label class="inl dm-wide">Scores <input type="text" data-v value="${D0}" aria-label="Scores, comma separated"></label><button class="btn" type="button" data-a="add">Add 140</button><button class="btn ghost" type="button" data-a="reset">Reset</button></div><div class="lab2"><div class="vz" data-c style="min-height:200px"></div><aside class="panel" data-p></aside></div>`;
 const draw=()=>{const v=el.querySelector("[data-v]").value.split(/[,\s]+/).map(Number).filter(isFinite);const c=el.querySelector("[data-c]"),p=el.querySelector("[data-p]");if(v.length<2){p.innerHTML='<p class="bad">Enter at least two numbers.</p>';c.innerHTML="";return}
  const m=mean(v),md=median(v),s=sd(v),q1=quant(v,.25),q3=quant(v,.75),iqr=q3-q1,lo=q1-1.5*iqr,hi=q3+1.5*iqr,out=v.filter(x=>x<lo||x>hi),cnt={};v.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mc=Math.max(...Object.values(cnt)),mode=mc>1?Object.keys(cnt).filter(k=>cnt[k]===mc).join(", "):"none (all unique)";
  const sk=v.reduce((a,x)=>a+((x-m)/s)**3,0)/v.length,inl=v.filter(x=>x>=lo&&x<=hi);
  const W=svgW(c),H=200,L=20,R=20,mn=Math.min(...v,lo),mx=Math.max(...v,hi),pad=(mx-mn)*.05||1,x=t=>L+(t-mn+pad)/(mx-mn+2*pad)*(W-L-R),yb=80;let g="";
  [lo,hi].forEach((f,k)=>g+=`<line x1="${x(f)}" x2="${x(f)}" y1="30" y2="${H-40}" stroke="${COL.red}" stroke-dasharray="4 3"/>`+T(x(f),24,k?"upper fence "+fx(f,1):"lower fence "+fx(f,1),{a:"middle",c:COL.red,s:10}));
  g+=`<line x1="${x(Math.min(...inl))}" x2="${x(q1)}" y1="${yb}" y2="${yb}" stroke="${COL.fg}"/><line x1="${x(q3)}" x2="${x(Math.max(...inl))}" y1="${yb}" y2="${yb}" stroke="${COL.fg}"/><rect x="${x(q1)}" y="${yb-22}" width="${x(q3)-x(q1)}" height="44" fill="${COL.green}33" stroke="${COL.green}"/><line x1="${x(md)}" x2="${x(md)}" y1="${yb-22}" y2="${yb+22}" stroke="${COL.green}" stroke-width="3"/>`;
  [Math.min(...inl),Math.max(...inl)].forEach(t=>g+=`<line x1="${x(t)}" x2="${x(t)}" y1="${yb-10}" y2="${yb+10}" stroke="${COL.fg}"/>`);
  g+=`<polygon points="${x(m)},${yb+30} ${x(m)-6},${yb+40} ${x(m)+6},${yb+40}" fill="${COL.amber}"/>`+T(x(m),yb+54,"mean",{a:"middle",c:COL.amber,s:10});
  v.forEach((t,i)=>g+=`<circle cx="${x(t)}" cy="${H-22-(i%3)*6}" r="4" fill="${out.includes(t)?COL.red:COL.blue}"/>`);
  c.innerHTML=svg(W,H,g,{aria:"Box plot"});
  p.innerHTML=`<div class="dm-kv"><span>n</span><b>${v.length}</b><span>Mean</span><b>${fx(m)}</b><span>Median</span><b>${fx(md)}</b><span>Mode</span><b>${mode}</b><span>Range</span><b>${fx(Math.max(...v)-Math.min(...v))}</b><span>SD (sample)</span><b>${fx(s)}</b><span>Variance</span><b>${fx(s*s)}</b><span>Q1 · Q3</span><b>${fx(q1)} · ${fx(q3)}</b><span>IQR</span><b>${fx(iqr)}</b><span>Skewness</span><b>${fx(sk)}</b></div><p>${out.length?`<b style="color:${COL.red}">Outliers:</b> ${out.join(", ")} (outside ${fx(lo,1)} to ${fx(hi,1)}).`:"No IQR outliers."} ${Math.abs(m-md)>2?`Mean and median differ by ${fx(Math.abs(m-md))}: the data is skewed, so the median is the safer centre.`:""}</p><p class="sub">Quartiles use linear interpolation (NumPy/pandas default); hand methods can differ slightly.</p>`};
 el.addEventListener("input",draw);el.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;const inp=el.querySelector("[data-v]");inp.value=a.dataset.a==="add"?inp.value+", 140":D0;draw()});draw();onResize(el.querySelector("[data-c]"),draw)});

lazy("se-corr",()=>{const el=$("#se-corr"),p=$("#se-corr-p"),r0=rng(21),Z1=[],Z2=[];for(let i=0;i<60;i++){Z1.push(gauss(r0));Z2.push(gauss(r0))}
 const rank=a=>{const s=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=[];s.forEach((x,k)=>r[x[1]]=k);return r};
 const draw=()=>{const rho=num("se-rho")/100;$("#se-rho-v").textContent=fx(rho);const out=$("#se-rho-out").checked;let X=Z1.map(z=>50+z*10),Y=Z1.map((z,i)=>50+(rho*z+Math.sqrt(1-rho*rho)*Z2[i])*10);if(out){X=X.concat([95]);Y=Y.concat([rho>=0?5:95])}
  const r=pearson(X,Y),rs=pearson(rank(X),rank(Y));const W=svgW(el),H=280,L=34,R=10,top=10,B=30,x=v=>L+clamp(v,0,100)/100*(W-L-R),y=v=>top+(1-clamp(v,0,100)/100)*(H-top-B);
  let s=axes(W,H,{L,R,top,B,x,y,xt:[0,25,50,75,100],yt:[0,25,50,75,100],xl:"Variable X",yl:"Variable Y"});X.forEach((v,i)=>s+=`<circle cx="${x(v)}" cy="${y(Y[i])}" r="${out&&i===X.length-1?7:4}" fill="${out&&i===X.length-1?COL.red:COL.green}" opacity=".85"/>`);
  el.innerHTML=svg(W,H,s,{aria:"Scatter plot"});const st=Math.abs(r)>=.7?"strong":Math.abs(r)>=.4?"moderate":Math.abs(r)>=.2?"weak":"no clear";
  p.innerHTML=`<div class="dm-kv"><span>Pearson r</span><b>${fx(r)}</b><span>Spearman ρ</span><b>${fx(rs)}</b></div><p><b>${st[0].toUpperCase()+st.slice(1)} ${Math.abs(r)<.2?"linear relationship":r>0?"positive":"negative"}.</b> Pearson measures <b>linear</b> association and is sensitive to outliers; Spearman uses <b>ranks</b>, so it suits ordinal or skewed data and resists one extreme point.</p><p class="sub">Tick "Add one outlier" and watch r move more than ρ. Correlation is not causation.</p>`};
 ["se-rho","se-rho-out"].forEach(id=>$("#"+id).addEventListener("input",draw));$("#se-rho-out").addEventListener("change",draw);draw();onResize(el,draw)});

lazy("se-scale",()=>{const el=$("#se-scale");let withOut=true;const BASE=[20,35,40,45,50,55,60],OUT=200;
 const draw=()=>{const v=withOut?BASE.concat([OUT]):BASE,mn=Math.min(...v),mx=Math.max(...v),m=mean(v),s=sd(v,true),md=median(v),iqr=quant(v,.75)-quant(v,.25);
  const C=[["Min-max",x=>(x-mn)/(mx-mn),`(X − ${mn}) ÷ (${mx} − ${mn})`,COL.teal],["Z-score",x=>(x-m)/s,`(X − ${fx(m,1)}) ÷ ${fx(s,1)}`,COL.blue],["Robust",x=>(x-md)/iqr,`(X − ${fx(md,1)}) ÷ ${fx(iqr,1)}`,COL.amber]];
  const W=svgW(el),H=150,L=86,R=16;let g="";C.forEach((c,k)=>{const vals=v.map(c[1]),lo=Math.min(...vals),hi=Math.max(...vals),x=t=>L+(t-lo)/((hi-lo)||1)*(W-L-R),yy=26+k*44;g+=T(8,yy+4,c[0],{c:c[3],w:700,s:11})+`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="${COL.grid}"/>`;vals.forEach((t,i)=>g+=`<circle cx="${x(t)}" cy="${yy}" r="5" fill="${v[i]===OUT?COL.red:c[3]}" opacity=".9"/>`);g+=T(L,yy+18,fx(lo),{c:COL.muted,s:9.5})+T(W-R,yy+18,fx(hi),{c:COL.muted,s:9.5,a:"end"})});
  el.innerHTML=`<div class="controls"><label class="chk"><input type="checkbox" data-o ${withOut?"checked":""}> Include the outlier (200)</label></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>X</th>${C.map(c=>`<th style="color:${c[3]}">${c[0]}<br><small class="mono">${c[2]}</small></th>`).join("")}</tr></thead><tbody>${v.map(x=>`<tr class="${x===OUT?"warn":""}"><td>${x}</td>${C.map(c=>`<td class="mono">${fx(c[1](x))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${svg(W,H,g,{aria:"Scaled values"})}<p class="dm-cap">${withOut?"With the outlier, min-max squeezes the seven normal values into 0–0.22; robust scaling keeps them spread out.":"Without the outlier, all three give a similar spread."} Z-score here uses the population SD (as StandardScaler does).</p>`};
 el.addEventListener("change",e=>{if(e.target.matches("[data-o]")){withOut=e.target.checked;draw()}});draw();onResize(el,draw)});

lazy("se-enclab",()=>{const el=$("#se-enclab"),R=[["Red","S","Kuala Lumpur",1],["Green","M","Penang",0],["Blue","L","Kuala Lumpur",1],["Green","S","Johor Bahru",0],["Red","L","Penang",1],["Blue","M","Kuala Lumpur",0]];let m="label",drop=false;
 const t=(h,rows)=>`<div class="tbl-wrap"><table class="tbl"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 const draw=()=>{let h="",note="";
  if(m==="label"){const map={Blue:0,Green:1,Red:2};h=t(["Colour","→ Colour_code"],R.map(r=>[r[0],`<b>${map[r[0]]}</b>`]));note="LabelEncoder assigns integers alphabetically: Blue 0, Green 1, Red 2. A linear model now thinks Red &gt; Green &gt; Blue, an order that doesn't exist. Fine for tree models and for the target label."}
  else if(m==="onehot"){const cols=drop?["Green","Red"]:["Blue","Green","Red"];h=`<div class="controls"><label class="chk"><input type="checkbox" data-d ${drop?"checked":""}> drop_first=True</label></div>`+t(["Colour",...cols.map(c=>"is_"+c)],R.map(r=>[r[0],...cols.map(c=>`<b>${+(r[0]===c)}</b>`)]));note=`One binary column per category, so no false order. ${drop?"Dropping the first column (Blue = all zeros) avoids the dummy-variable trap (perfect multicollinearity) in linear models.":"With many categories this creates many columns."}`}
  else if(m==="ordinal"){const map={S:0,M:1,L:2};h=t(["Size","→ Size_code"],R.map(r=>[r[1],`<b>${map[r[1]]}</b>`]));note="OrdinalEncoder with categories=[['S','M','L']]: the order is real, so S &lt; M &lt; L is meaningful."}
  else{const g={};R.forEach(r=>{g[r[2]]=g[r[2]]||[];g[r[2]].push(r[3])});h=t(["City","Churned","→ City_encoded (mean churn)"],R.map(r=>[r[2],r[3],`<b>${fx(mean(g[r[2]]))}</b>`]));note="Each city becomes the mean of the target for that city: KL 2/3 = 0.67, Penang 1/2 = 0.50, JB 0/1 = 0.00. One column even with thousands of cities, but compute it on training folds only (with smoothing), or the target leaks into the feature."}
  el.innerHTML=h+`<p class="dm-cap">${note}</p>`};
 el.addEventListener("change",e=>{if(e.target.matches("[data-d]")){drop=e.target.checked;draw()}});seg("se-enc",x=>{m=x;draw()}).set("label")});

lazy("se-gini",()=>{const el=$("#se-gini"),p=$("#se-gini-p"),D=[[0,0],[1,0],[1,0],[2,0],[2,0],[2,1],[3,0],[3,0],[4,0],[4,1],[5,0],[5,1],[6,1],[6,0],[7,1],[7,1],[8,1],[9,1],[9,1],[10,1]];let t=4.5;
 const gini=a=>{if(!a.length)return 0;const q=a.filter(x=>x[1]).length/a.length;return 1-q*q-(1-q)*(1-q)};
 const wg=th=>{const l=D.filter(d=>d[0]<=th),r=D.filter(d=>d[0]>th);return(l.length*gini(l)+r.length*gini(r))/D.length};
 const TH=[];for(let k=.5;k<10;k+=1)TH.push(k);const best=TH.reduce((b,k)=>wg(k)<wg(b)?k:b,TH[0]);
 const draw=()=>{const W=svgW(el),H=280,L=40,R=10,x=v=>L+v/10*(W-L-R);let s="";const cnt={};
  D.forEach(d=>{const k=d[0];cnt[k]=(cnt[k]||0)+1;s+=`<circle cx="${x(d[0])}" cy="${120-cnt[k]*13}" r="5.5" fill="${d[1]?COL.red:COL.teal}"/>`});
  s+=`<line x1="${L}" x2="${W-R}" y1="124" y2="124" stroke="${COL.grid}"/>`;[0,2,4,6,8,10].forEach(v=>s+=T(x(v),138,v,{a:"middle",c:COL.muted,s:10}));s+=T((L+W-R)/2,152,"Monthly calls to support",{a:"middle",c:COL.muted,s:10.5});
  const y=v=>170+(1-v/.5)*(H-196);s+=`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="${COL.grid}"/><line x1="${L}" x2="${W-R}" y1="${y(.5)}" y2="${y(.5)}" stroke="${COL.grid}"/>`+T(L-6,y(0)+4,"0",{a:"end",c:COL.muted,s:10})+T(L-6,y(.5)+4,"0.5",{a:"end",c:COL.muted,s:10});
  s+=`<polyline points="${TH.map(k=>x(k)+","+y(wg(k))).join(" ")}" fill="none" stroke="${COL.amber}" stroke-width="2"/>`+TH.map(k=>`<circle cx="${x(k)}" cy="${y(wg(k))}" r="${k===best?5:3}" fill="${k===best?COL.green:COL.amber}"/>`).join("")+T(W-R,y(.5)-4,"weighted Gini",{a:"end",c:COL.amber,s:10});
  s+=`<line x1="${x(t)}" x2="${x(t)}" y1="14" y2="${H-20}" stroke="${COL.fg}" stroke-width="2"/>`+T(x(t)+4,22,"split ≤ "+fx(t,1),{c:COL.fg,s:10.5,w:700});
  el.innerHTML=svg(W,H,s,{aria:"Gini impurity by split threshold"});const l=D.filter(d=>d[0]<=t),r=D.filter(d=>d[0]>t),lc=l.filter(d=>d[1]).length,rc=r.filter(d=>d[1]).length;
  p.innerHTML=`<div class="controls"><label class="inl">Threshold <input type="range" min="0.5" max="9.5" step="1" value="${t}" data-t aria-label="Split threshold"><b class="mono">${fx(t,1)}</b></label></div>
  <div class="dm-kv"><span>Left (≤ ${fx(t,1)})</span><b>${l.length} · ${lc} churn</b><span>Gini left</span><b>${fx(gini(l),3)}</b><span>Right (&gt; ${fx(t,1)})</span><b>${r.length} · ${rc} churn</b><span>Gini right</span><b>${fx(gini(r),3)}</b><span>Weighted Gini</span><b>${fx(wg(t),3)}</b></div>
  <p>Gini = 1 − p₁² − p₂² (0 = pure). Weighted = (n<sub>L</sub>·G<sub>L</sub> + n<sub>R</sub>·G<sub>R</sub>) ÷ n. ${t===best?`<b style="color:${COL.green}">This is the best split</b> the tree would choose.`:`The best split is at ${fx(best,1)} (green).`}</p>`;
  p.querySelector("[data-t]").oninput=e=>{t=+e.target.value;draw();p.querySelector("[data-t]").focus()}};draw();onResize(el,draw)});

lazy("se-pick",()=>{const el=$("#se-pick");const M=[["Logistic regression","c","sm","High","Fast, probabilistic output, regulatory compliance"],["Decision tree","cr","sm","Very high","Visual rules, no scaling needed"],["Random forest","cr","ml","Medium","High accuracy, robust to noise and outliers"],["XGBoost / LightGBM","cr","ml","Medium","State of the art on tabular data"],["SVM","c","sm","Low","High-dimensional sparse data (text, genomics)"],["Neural network (DNN)","a","l","Low","Complex non-linear patterns"],["CNN","i","vl","Low","Image, video, spatial patterns"],["LSTM / Transformer","s","l","Low","Sequences, time series, language"]];
 let pt="c",size="sm",interp=false;
 const fitP=m=>({c:["c","cr","a"],r:["cr","a"],i:["i","a"],s:["s","a"]})[pt].includes(m[1]);
 const fitS=m=>({sm:["sm"],ml:["ml"],l:["l","vl"]})[size].includes(m[2]);
 const draw=()=>{el.innerHTML=`<div class="controls"><label class="inl">Problem <select data-p><option value="c" ${pt==="c"?"selected":""}>Classification (tabular)</option><option value="r" ${pt==="r"?"selected":""}>Regression (tabular)</option><option value="i" ${pt==="i"?"selected":""}>Images / video</option><option value="s" ${pt==="s"?"selected":""}>Sequences, text, time series</option></select></label><label class="inl">Data size <select data-s><option value="sm" ${size==="sm"?"selected":""}>Small–medium</option><option value="ml" ${size==="ml"?"selected":""}>Medium–large</option><option value="l" ${size==="l"?"selected":""}>Large / very large</option></select></label><label class="chk"><input type="checkbox" data-i ${interp?"checked":""}> Must be explainable (regulator)</label></div>
  <div class="tbl-wrap"><table class="tbl dm-pick"><thead><tr><th>Model</th><th>Data size</th><th>Interpretability</th><th>Key strength</th></tr></thead><tbody>${M.map(m=>{const ok=fitP(m)&&fitS(m)&&(!interp||/High/.test(m[3]));return`<tr class="${ok?"hit":"dim"}"><td><b>${m[0]}</b></td><td>${{sm:"Small–medium",ml:"Medium–large",l:"Large",vl:"Very large"}[m[2]]}</td><td>${m[3]}</td><td>${m[4]}</td></tr>`}).join("")}</tbody></table></div>${M.some(m=>fitP(m)&&fitS(m)&&(!interp||/High/.test(m[3])))?"":`<p class="bad">No model in the slide's table fits all three choices${interp?": the explainable models are only listed for small–medium tabular data":""}. Relax one condition.</p>`}<p class="sub">Highlighted rows fit your choices, from the slide's selection guide. Training speed and feature types also matter.</p>`};
 el.addEventListener("change",e=>{const t=e.target;if(t.matches("[data-p]"))pt=t.value;if(t.matches("[data-s]"))size=t.value;if(t.matches("[data-i]"))interp=t.checked;draw()});draw()});

lazy("se-roclab",()=>{const el=$("#se-roclab");let data=null;
 const gen=rate=>{const r=rng(Math.round(rate*1000)+9),n=200,np=Math.round(n*rate),d=[];for(let i=0;i<n;i++){const pos=i<np,z=gauss(r);d.push({y:pos?1:0,s:clamp(pos?.68+z*.17:.32+z*.17,0,1)})}return d};
 const cm=(d,t)=>{let tp=0,fp=0,fn=0,tn=0;d.forEach(o=>{const p=o.s>=t;if(p&&o.y)tp++;else if(p)fp++;else if(o.y)fn++;else tn++});return{tp,fp,fn,tn}};
 const draw=()=>{const rate=+$("#se-imb").value,t=num("se-thr")/100;$("#se-thr-v").textContent=fx(t);if(!data||data.rate!==rate)data={rate,d:gen(rate)};const d=data.d,c=cm(d,t),P=c.tp+c.fn,N=c.fp+c.tn;
  const acc=(c.tp+c.tn)/d.length,pre=c.tp+c.fp?c.tp/(c.tp+c.fp):0,rec=P?c.tp/P:0,f1=pre+rec?2*pre*rec/(pre+rec):0,fpr=N?c.fp/N:0;
  const pts=[];for(let k=0;k<=100;k++){const q=cm(d,k/100);pts.push([(q.fp)/N,q.tp/P])}pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let auc=0;for(let k=1;k<pts.length;k++)auc+=(pts[k][0]-pts[k-1][0])*(pts[k][1]+pts[k-1][1])/2;
  const W=Math.min(300,svgW(el)),H=W,L=34,B=30,R=8,top=8,x=v=>L+v*(W-L-R),y=v=>top+(1-v)*(H-top-B);let s=axes(W,H,{L,R,top,B,x,y,xt:[0,.5,1],yt:[0,.5,1],xl:"False positive rate",yl:"Recall (TPR)"});
  s+=`<line x1="${x(0)}" y1="${y(0)}" x2="${x(1)}" y2="${y(1)}" stroke="${COL.dim}" stroke-dasharray="4 3"/><polyline points="${pts.map(q=>x(q[0])+","+y(q[1])).join(" ")}" fill="none" stroke="${COL.purple}" stroke-width="2.2"/><circle cx="${x(fpr)}" cy="${y(rec)}" r="6" fill="${COL.amber}" stroke="${COL.bg}" stroke-width="2"/>`;
  const bar=(l,v,c)=>`<div><span>${l}</span><i style="--w:${v*100}%;--c:${c}"></i><b>${fx(v,3)}</b></div>`;
  el.innerHTML=`<div class="dm-rocg"><div class="dm-cm"><span></span><span class="h">Predicted fraud</span><span class="h">Predicted OK</span><span class="h">Actual fraud</span><b class="tp">TP ${c.tp}</b><b class="fn">FN ${c.fn}<small>Type II</small></b><span class="h">Actual OK</span><b class="fp">FP ${c.fp}<small>Type I</small></b><b class="tn">TN ${c.tn}</b></div>
   <div class="dm-bars2">${bar("Accuracy",acc,COL.muted)}${bar("Precision",pre,COL.teal)}${bar("Recall",rec,COL.red)}${bar("F1",f1,COL.amber)}</div><div>${svg(W,H,s,{aria:"ROC curve"})}<p class="dm-cap">AUC = <b>${fx(auc,3)}</b> (0.5 random, 1 perfect)</p></div></div>
   <p class="dm-cap">${rate<=.05?`<b>Imbalanced:</b> ${P} fraud vs ${N} OK. Predicting "OK" for everything would score ${fx(N/d.length,3)} accuracy and 0 recall. Watch recall and precision, not accuracy.`:"Lower the threshold: recall rises, but more false alarms (FP) cut precision. Raise it: the reverse."}</p>`};
 ["se-thr","se-imb"].forEach(id=>$("#"+id).addEventListener("input",draw));$("#se-imb").addEventListener("change",draw);draw();onResize(el,draw)});

lazy("se-cv",()=>{const el=$("#se-cv");let cur=-1,timer=null;const sc=k=>{const r=rng(k*7+3);return Array.from({length:k},()=>.84+gauss(r)*.025)};
 const draw=()=>{const k=num("se-k");$("#se-k-v").textContent=k;const s=sc(k);el.innerHTML=`<div class="dm-folds">${Array.from({length:k},(_,i)=>`<div class="${i===cur?"on":""}${cur>i?" done":""}"><span>Round ${i+1}</span><div>${Array.from({length:k},(_,j)=>`<i class="${i===j?"te":"tr"}"></i>`).join("")}</div><b>${cur>=i?fx(s[i],3):""}</b></div>`).join("")}</div>
  <div class="dm-legend"><span><i style="background:${COL.blue}"></i>train (k − 1 folds)</span><span><i style="background:${COL.amber}"></i>test (1 fold)</span></div>${cur>=k-1?`<p class="dm-cap">Mean score <b>${fx(mean(s),3)} ± ${fx(sd(s),3)}</b> (SD). Every row is tested exactly once, so the estimate doesn't depend on one lucky split.</p>`:'<p class="dm-cap">Press "Run the folds".</p>'}`};
 $("#se-cvplay").onclick=()=>{clearInterval(timer);cur=-1;const k=num("se-k");if(reduced){cur=k-1;draw();return}timer=setInterval(()=>{cur++;draw();if(cur>=k-1)clearInterval(timer)},450)};
 $("#se-k").addEventListener("input",()=>{clearInterval(timer);cur=-1;draw()});draw()});

/* patient 3D scatter: height, weight, blood pressure */
const PAT=(()=>{const r=rng(17),a=[];for(let i=0;i<40;i++){const h=150+r()*40,w=clamp(45+(h-150)*.7+gauss(r)*9,40,110),bp=clamp(95+(w-45)*.55+gauss(r)*7,90,165);a.push({h:Math.round(h),w:Math.round(w),bp:Math.round(bp)})}return a})();
function buildTri(){const el=$("#st-tri");const st=makeStage(el,{cam:[10,7.5,12.5],look:[0,1.8,0],aspectRef:1.6,yaw:1.4});if(!st)return;
 const X=h=>(h-170)/20*3.2,Z=w=>-(w-75)/35*3.2,Y=b=>(b-90)/75*4.5,info=document.createElement("div");info.className="dm-3dinfo";el.appendChild(info);
 const box=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4,4.5,6.4)),new THREE.LineBasicMaterial({color:0x2A3852}));box.position.y=2.25;st.root.add(box);
 const lab=(t,p,ry,c)=>{const s=facePlane(t,.32,{color:c||"#97A3BA",weight:700});s.position.set(...p);if(ry)s.rotation.y=ry;st.root.add(s)};
 lab("Height (cm)",[0,-.25,3.6]);lab("Weight (kg)",[3.7,-.25,0],Math.PI/2);lab("Blood pressure",[-3.6,4.8,3.2],0,"#F2727F");
 [150,170,190].forEach(v=>lab(v+"",[X(v),-.25,3.3]));[45,75,105].forEach(v=>lab(v+"",[3.5,-.25,Z(v)],Math.PI/2));
 const meshes=[];PAT.forEach(pt=>{const t=clamp((pt.bp-100)/40,0,1),c=t<.5?new THREE.Color(0x4FD1C5).lerp(new THREE.Color(0xF5B83D),t*2):new THREE.Color(0xF5B83D).lerp(new THREE.Color(0xF2727F),(t-.5)*2);const m=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3,roughness:.7}));m.position.set(X(pt.h),Y(pt.bp),Z(pt.w));m.userData=pt;st.root.add(m);st.pick.push(m);meshes.push(m);
  const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X(pt.h),0,Z(pt.w)),new THREE.Vector3(X(pt.h),Y(pt.bp),Z(pt.w))]);st.root.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0x46536B,transparent:true,opacity:.5})))});
 const show=pt=>{info.innerHTML=pt?`<b>Patient</b> ${pt.h} cm · ${pt.w} kg · BP ${pt.bp} mmHg`:"Tap a sphere. Height and colour (teal low → red high) both show blood pressure."};show(null);
 st.onPick=o=>{meshes.forEach(m=>m.scale.setScalar(m===o?1.7:1));show(o.userData);st.dirty=true};
 flatView(st,'<div class="vz" id="tri-flat" style="min-height:330px"></div>');
 st.onFlatShow=()=>{const f=$("#tri-flat");if(!f)return;const W=svgW(f),H=330,L=40,R=10,top=10,B=34,x=v=>L+(v-148)/44*(W-L-R),y=v=>top+(1-(v-38)/75)*(H-top-B);let s=axes(W,H,{L,R,top,B,x,y,xt:[150,160,170,180,190],yt:[40,60,80,100],xl:"Height (cm)",yl:"Weight (kg)"});
  PAT.forEach(pt=>s+=`<circle cx="${x(pt.h)}" cy="${y(pt.w)}" r="${3+(pt.bp-90)/75*12}" fill="${COL.red}" opacity=".35" stroke="${COL.red}"/>`);s+=T(W-R,top+12,"bubble size = blood pressure",{a:"end",c:COL.muted,s:10});f.innerHTML=svg(W,H,s,{aria:"Bubble chart"})};
 modeSwitch(st,"dmtri","3d")}

/* =============================== CHAPTER 6 =============================== */
lazy("dq-detect",()=>cellHunt($("#dq-detect"),{cols:["ID","Name","IC number","Email","Birthdate","State","Updated"],
 rows:[["101","Aina Rahman","990101-10-5566","aina@mail.com","1999-01-01","Selangor","2026-11-01"],["102","Ben Lim","980212-07-1234","ben@mail","1998-02-12","Penang","2026-10-30"],["103","Chandra Devi","","chandra@mail.com","2001-07-19","Johor","2026-11-02"],["104","Dina Yusof","000305-01-8899","","05/03/2000","Johor","2026-10-28"],
  ["105","Eli Tan","950630-14-7788","eli@mail.com","1895-06-30","Kuala Lumpur","2026-10-31"],["101","Aina Rahman","990101-10-5566","aina@mail.com","1999-01-01","Selangor","2026-11-01"],["106","Farid Ali","970814-10-3344","farid@mail.com","1997-08-14","Sel","2026-11-02"],["107","Grace Ong","930101-08-2211","grace@mail.com","1993-01-01","Perak","2021-02-14"]],
 dims:["Accuracy","Completeness","Consistency","Timeliness","Validity","Uniqueness"],ask:"dimension",
 issues:[{c:"1,3",a:"Validity",hint:"\"ben@mail\" has no domain ending.",why:"Breaks the email format rule."},{c:"2,2",a:"Completeness",hint:"Chandra's IC number is blank.",why:"A required field is missing."},{c:"3,4",a:"Validity",hint:"Date written 05/03/2000 instead of YYYY-MM-DD.",why:"Wrong format for the field (a standardisation problem too)."},{c:"4,4",a:"Accuracy",hint:"Born in 1895: 131 years old.",why:"A valid date, but it can't be true."},
  {c:"5,0",a:"Uniqueness",hint:"ID 101 again.",why:"The same customer is recorded twice."},{c:"6,5",a:"Consistency",hint:"\"Sel\" while other rows say \"Selangor\".",why:"The same value written differently."},{c:"7,6",a:"Timeliness",hint:"Last updated in 2021.",why:"Stale: may not reflect the current state."},{c:"3,3",a:"Completeness",hint:"Dina's email is blank.",why:"A required contact field is missing."}]}));

lazy("dq-cases",()=>flipCards($("#dq-cases"),[
 {k:"NASA · 1999",f:"Mars Climate Orbiter",s:"one team metric, the other imperial",b:["<b>Failure:</b> Newton-seconds vs pound-force seconds; no data standardisation.","<b>Impact:</b> USD 327.6 million spacecraft lost.","<b>Lesson:</b> standardise formats and validate units across teams."],c:COL.red},
 {k:"Barclays · 2014",f:"Customer records exported",s:"poor governance",b:["<b>Failure:</b> poor data governance allowed unauthorised export of 27,000 customer records.","<b>Impact (slide):</b> GBP 1.26 million FCA fine; reputational damage. <i>The fine couldn't be confirmed (see Slide gaps).</i>","<b>Lesson:</b> quality includes security: access controls and audit trails."],c:COL.amber},
 {k:"Malaysia",f:"E-government duplicate records",s:"one citizen, many records",b:["<b>Failure:</b> citizens registered several times with inconsistent IC numbers and addresses.","<b>Impact:</b> duplicated subsidy payments, wrong voter rolls, wasted public money.","<b>Lesson:</b> deduplication and master data management in public systems."],c:COL.purple}],{cols:3}));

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

lazy("dq-toolgame",()=>sortGame($("#dq-toolgame"),{buckets:[{k:"y",label:"ydata-profiling"},{k:"g",label:"Great Expectations"},{k:"p",label:"Pandera"},{k:"d",label:"Deepchecks"},{k:"q",label:"Deequ"}],items:[
 {t:"One-line HTML report to explore a new dataset",k:"y"},{t:"Validation gate in an Airflow pipeline with Data Docs",k:"g"},{t:"Enforce a DataFrame schema with type hints in Python code",k:"p"},{t:"Check train/test drift and label quality before training",k:"d"},{t:"Data quality checks on billions of rows in Apache Spark",k:"q"}]}));

lazy("dq-cycle",()=>{const S=[["Profile","Examine structure, content and anomalies: counts, nulls, distinct values, distributions."],["Clean","Fix errors, missing values and duplicates."],["Standardise","Unify formats, units and names (ISO 8601 dates, SI units, ISO 4217 currency)."],["Validate","Apply business rules and constraints; send failures to a reject queue."],["Enrich","Add attributes from internal, third-party or public data (geocoding, weather)."],["Monitor","Track quality metrics continuously: volume, freshness, schema, distribution."],["Feedback","Refine rules and processes from what monitoring finds, then go round again."]];
 const el=$("#dq-cycle");let cur=0;const draw=()=>{const W=Math.min(svgW(el),520),H=W*.78,cx=W/2,cy=H/2,R=Math.min(W,H)*.36;let s=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${COL.grid}" stroke-width="2"/>`;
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
 el.innerHTML=`<div class="dm-kpis">${K6.map((k,i)=>`<label class="dm-kpi" data-i="${i}"><span class="kicker">${k[0]}</span><small>${k[1]}</small><span class="dm-kin"><input type="number" step="0.1" value="${k[2]}" data-k="${i}" aria-label="${k[0]}"> ${k[5]}</span><em data-s></em></label>`).join("")}</div><div class="dm-kpisum" data-sum></div><p class="sub">Targets: the slide's (completeness &gt; 98%, accuracy &gt; 99%, duplicates &lt; 0.1%, consistency &gt; 99.5%). Timeliness is measured against an SLA (24 h here); the validity target (95%) is a placeholder because the slide doesn't give one.</p>`;
 const draw=()=>{let pass=0;K6.forEach((k,i)=>{const v=+el.querySelector(`[data-k="${i}"]`).value,ok=k[3]===">"?v>k[4]:v<k[4];if(ok)pass++;const c=el.querySelector(`.dm-kpi[data-i="${i}"]`);c.classList.toggle("ok",ok);c.classList.toggle("bad",!ok);c.querySelector("[data-s]").textContent=`${ok?"✓ meets":"✕ misses"} target ${k[3]} ${k[4]}${k[5]==="h"?" h":"%"}`});
  el.querySelector("[data-sum]").innerHTML=`<b>${pass} / 6</b> KPIs on target${pass<6?" · fix the red ones first, starting with the business-critical fields":" · publish the scorecard"}`};
 el.addEventListener("input",draw);draw()});

/* =============================== CHAPTER 7 =============================== */
lazy("md-disguise",()=>{const el=$("#md-disguise"),V=[{v:"34"},{v:"NaN",k:"NaN",naive:1},{v:"51"},{v:'""',k:"blank string"},{v:"28"},{v:"-999",k:"sentinel"},{v:"NULL",k:"NULL text"},{v:"45"},{v:"-999",k:"sentinel"},{v:"39"}];let on=false;
 const real=[34,51,28,45,39],naive=[34,51,28,-999,45,-999,39];
 const draw=()=>{el.innerHTML=`<div class="dm-disg">${V.map(x=>`<span class="${on&&x.k?(x.naive?"hit":"miss"):""}">${esc(x.v)}${on&&x.k?`<small>${x.naive?"isnull() ✓":"missed"} · ${x.k}</small>`:""}</span>`).join("")}</div>
  <div class="controls"><button class="btn primary" type="button" data-a>${on?"Hide":"Detect"}</button></div>
  ${on?`<div class="dm-kv"><span>isnull() finds</span><b>1 of 5</b><span>Mean, treating −999 as a number</span><b>${fx(mean(naive),1)}</b><span>Mean of the real values</span><b>${fx(mean(real),1)}</b></div><p class="dm-cap">The values arrived as text from an API, so only the real NaN counts as missing. Fix: <code>df.replace(["", "NULL", -999], np.nan)</code> before any analysis. (<code>pd.read_csv</code> turns "" and "NULL" into NaN by default, but never −999 unless you pass <code>na_values=[-999]</code>.)</p>`:""}`};
 el.addEventListener("click",e=>{if(e.target.closest("[data-a]")){on=!on;draw()}});draw()});

lazy("md-mechplot",()=>{const el=$("#md-mechplot"),p=$("#md-mech-p"),r0=rng(41),PE=[];for(let i=0;i<300;i++){const age=20+r0()*45,inc=clamp(1.5+(age-20)*.12+gauss(r0)*1.1,.8,10);PE.push({age,inc,u:r0()})}let m="mcar";
 const draw=()=>{const rate=num("md-rate")/100;$("#md-rate-v").textContent=Math.round(rate*100)+"%";
  const score=pt=>m==="mcar"?pt.u:m==="mar"?(pt.age-20)/45*.85+pt.u*.15:(pt.inc-.8)/9.2*.85+pt.u*.15;const ord=PE.map((pt,i)=>[score(pt),i]).sort((a,b)=>b[0]-a[0]),miss=new Set(ord.slice(0,Math.round(rate*300)).map(x=>x[1]));
  const all=PE.map(x=>x.inc),obs=PE.filter((_,i)=>!miss.has(i)).map(x=>x.inc),tm=mean(all),cc=mean(obs),imp=PE.map((x,i)=>miss.has(i)?cc:x.inc);
  const W=svgW(el),H=300,L=40,R=10,top=10,B=34,x=v=>L+(v-20)/45*(W-L-R),y=v=>top+(1-v/10)*(H-top-B);let s=axes(W,H,{L,R,top,B,x,y,xt:[20,30,40,50,60],yt:[0,2,4,6,8,10],xl:"Age",yl:"Income (RM k / month)"});
  PE.forEach((pt,i)=>{s+=miss.has(i)?`<circle cx="${x(pt.age)}" cy="${y(pt.inc)}" r="3.5" fill="none" stroke="${COL.red}" opacity=".7"/>`:`<circle cx="${x(pt.age)}" cy="${y(pt.inc)}" r="3.5" fill="${COL.sky}" opacity=".75"/>`});
  [[tm,COL.fg,"true mean"],[cc,COL.amber,"after deletion"]].forEach(q=>s+=`<line x1="${L}" x2="${W-R}" y1="${y(q[0])}" y2="${y(q[0])}" stroke="${q[1]}" stroke-width="1.6" stroke-dasharray="${q[1]===COL.fg?"":"5 3"}"/>`);
  el.innerHTML=svg(W,H,s,{aria:"Missing income by mechanism"});const bias=cc-tm;
  p.innerHTML=`<span class="kicker">${{mcar:"MCAR",mar:"MAR",mnar:"MNAR"}[m]} · ${miss.size} of 300 missing</span><p>${{mcar:"Missingness is pure chance: it depends on nothing.",mar:"Older people skip the income question more often. Missingness depends on <b>age</b>, which you can see.",mnar:"High earners don't disclose. Missingness depends on <b>income itself</b>, which you can't see."}[m]}</p>
  <div class="dm-kv"><span>True mean</span><b>${fx(tm)}</b><span style="color:${COL.amber}">Deletion (complete cases)</span><b>${fx(cc)} (${bias>=0?"+":""}${fx(bias)})</b><span>Mean imputation: mean</span><b>${fx(mean(imp))}</b><span>SD true → after mean imputation</span><b>${fx(sd(all))} → ${fx(sd(imp))}</b></div>
  <p class="sub">${m==="mcar"?"Deletion stays unbiased (only less power). Mean imputation keeps the mean but shrinks the SD.":m==="mar"?"Deletion is biased, because the people left are younger. Use MICE, KNN or regression on age to recover.":"Biased, and the data can't tell you so. Add a missing indicator and run a sensitivity analysis."} Hollow red = the true value you never get to see.</p>`};
 seg("md-mm",x=>{m=x;draw()}).set("mcar");$("#md-rate").addEventListener("input",draw);onResize(el,draw)});

lazy("md-nullity",()=>{const el=$("#md-nullity"),C=["temp","humidity","pressure","wind","rain","pm2.5"];let m="mcar";
 const build=()=>{const r=rng(m==="mcar"?5:6),M=[];for(let i=0;i<40;i++){M.push(C.map((c,j)=>m==="mcar"?r()<.12:(i>=14&&i<24&&j<4)||(j===5&&r()<.08)))}return M};
 const draw=()=>{const M=build(),W=svgW(el),cw=Math.min(64,(W-60)/6),H=40*7+60;let s="";C.forEach((c,j)=>s+=T(40+j*cw+cw/2,14,c,{a:"middle",s:10.5,c:COL.muted}));
  M.forEach((row,i)=>row.forEach((ms,j)=>s+=`<rect x="${40+j*cw+2}" y="${22+i*7}" width="${cw-4}" height="7" fill="${ms?"#F7F9FC":"#3A4A66"}"/>`));s+=T(34,26,"1",{a:"end",c:COL.muted,s:9})+T(34,22+40*7,"40",{a:"end",c:COL.muted,s:9});
  const cnt=C.map((_,j)=>M.filter(r=>!r[j]).length);cnt.forEach((n,j)=>{s+=`<rect x="${40+j*cw+6}" y="${H-28}" width="${(cw-12)*n/40}" height="10" fill="${COL.sky}"/>`+T(40+j*cw+cw/2,H-6,n+"/40",{a:"middle",s:9.5,c:COL.muted})});
  const nc=(a,b)=>pearson(M.map(r=>+r[a]),M.map(r=>+r[b]));
  el.innerHTML=svg(Math.min(W,40+6*cw+10),H,s,{aria:"Nullity matrix"})+`<p class="dm-cap">${m==="mcar"?`<b>Random gaps:</b> white cells are scattered with no pattern, typical of MCAR. Nullity correlation temp–humidity = ${fx(nc(0,1))} (near 0).`:`<b>Sensor outage block:</b> rows 15–24 lose four sensors together. Aligned white blocks suggest MAR (it depends on an observed event, the outage). Nullity correlation temp–humidity = ${fx(nc(0,1))} (near +1).`} The bars underneath are missingno's bar plot: non-null counts.</p>`};
 seg("md-pat",x=>{m=x;draw()}).set("mcar");onResize(el,draw)});

lazy("md-implab",()=>{const el=$("#md-implab"),P=[["Ali",1,90,38,0],["Bella",3,8,22,0],["Chen",2,26,30,1],["Devi",1,110,45,0],["Eric",3,7,19,1],["Fatimah",2,20,33,0],["Gopal",1,75,52,1],["Hana",3,9,26,0],["Ivan",2,30,41,1],["Jia",3,12,24,1]];
 let m="mean";const obs=P.filter(p=>!p[4]),miss=P.filter(p=>p[4]),ages=obs.map(p=>p[3]);
 const sc=(v,a)=>{const mn=Math.min(...a),mx=Math.max(...a);return(v-mn)/(mx-mn)},cls=P.map(p=>p[1]),far=P.map(p=>p[2]);
 const reg=(()=>{const X=obs.map(p=>[1,p[1],p[2]]),y=obs.map(p=>p[3]);const XtX=[[0,0,0],[0,0,0],[0,0,0]],Xty=[0,0,0];X.forEach((r,i)=>{for(let a=0;a<3;a++){Xty[a]+=r[a]*y[i];for(let b=0;b<3;b++)XtX[a][b]+=r[a]*r[b]}});
  const A=XtX.map((r,i)=>[...r,Xty[i]]);for(let i=0;i<3;i++){let mx=i;for(let k=i+1;k<3;k++)if(Math.abs(A[k][i])>Math.abs(A[mx][i]))mx=k;[A[i],A[mx]]=[A[mx],A[i]];for(let k=0;k<3;k++)if(k!==i){const f=A[k][i]/A[i][i];for(let j=i;j<4;j++)A[k][j]-=f*A[i][j]}}return A.map((r,i)=>r[3]/r[i])})();
 const fill=p=>m==="mean"?mean(ages):m==="median"?median(ages):m==="knn"?mean(obs.map(o=>[Math.hypot(sc(o[1],cls)-sc(p[1],cls),sc(o[2],far)-sc(p[2],far)),o[3]]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1])):reg[0]+reg[1]*p[1]+reg[2]*p[2];
 const draw=()=>{const errs=miss.map(p=>fill(p)-p[3]),rmse=Math.sqrt(mean(errs.map(e=>e*e))),mae=mean(errs.map(Math.abs)),sdTrue=sd(miss.map(p=>p[3]),true);
  el.innerHTML=`<div class="tbl-wrap"><table class="tbl dm-impt"><thead><tr><th>Passenger</th><th>Class</th><th>Fare</th><th>Age seen</th><th>Filled</th><th>True age</th><th>Error</th></tr></thead><tbody>${P.map(p=>{const f=p[4]?fill(p):null;return`<tr class="${p[4]?"warn":""}"><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td><td>${p[4]?'<em class="dm-null">NaN</em>':p[3]}</td><td>${p[4]?`<b>${fx(f,1)}</b>`:""}</td><td>${p[3]}</td><td>${p[4]?(f-p[3]>=0?"+":"")+fx(f-p[3],1):""}</td></tr>`}).join("")}</tbody></table></div>
  <div class="dm-kv"><span>RMSE</span><b>${fx(rmse)} yrs</b><span>MAE</span><b>${fx(mae)} yrs</b><span>NRMSE (RMSE ÷ SD of true ages)</span><b>${fx(rmse/sdTrue,3)}</b></div>
  <p class="dm-cap">${{mean:`Every gap gets the same value, the mean of the 6 known ages (${fx(mean(ages),1)}). It ignores that first-class passengers here are older.`,median:`Same idea with the median (${fx(median(ages),1)}): robust to skew, still one value for all.`,knn:"Each passenger gets the mean age of the 2 most similar known passengers by class and fare, both min-max scaled first (otherwise fare would dominate the distance).",reg:`Age ≈ ${fx(reg[0],1)} ${reg[1]<0?"−":"+"} ${fx(Math.abs(reg[1]),2)}×class ${reg[2]<0?"−":"+"} ${fx(Math.abs(reg[2]),3)}×fare, fitted on the 6 known rows. It uses the relationship, but every filled value sits exactly on the line (too little spread).`}[m]}</p>`};
 seg("md-imp",x=>{m=x;draw()}).set("mean")});

lazy("md-choose",()=>{const el=$("#md-choose");const R=[["< 5%","MCAR","Numeric","SimpleImputer(strategy='mean' or 'median')"],["< 5%","MCAR","Categorical","SimpleImputer(strategy='most_frequent')"],["5–30%","MAR","Mixed","KNNImputer (scaled) or IterativeImputer (MICE)"],["5–30%","MAR","Tabular non-linear","IterativeImputer with RandomForest or LightGBM (miceforest)"],["Any","MNAR","Any","Add MissingIndicator + MICE + sensitivity analysis"],["> 50%","Any","Any","Consider dropping the feature after domain expert review"],["Any","Any","Time series / IoT","Linear/spline interpolation or Seq2Seq LSTM/Transformer models"]];
 let rate="lt5",mech="MCAR",type="Numeric";
 const rOK=r=>r[0]==="Any"||(rate==="lt5"&&r[0]==="< 5%")||(rate==="5to30"&&r[0]==="5–30%")||(rate==="gt50"&&r[0]==="> 50%"),mOK=r=>r[1]==="Any"||r[1]===mech,tOK=r=>r[2]==="Any"||r[2]===type;
 const draw=()=>{const hits=R.filter(r=>rOK(r)&&mOK(r)&&tOK(r));
  el.innerHTML=`<div class="controls"><label class="inl">Missing rate <select data-r><option value="lt5" ${rate==="lt5"?"selected":""}>&lt; 5%</option><option value="5to30" ${rate==="5to30"?"selected":""}>5–30%</option><option value="30to50" ${rate==="30to50"?"selected":""}>30–50%</option><option value="gt50" ${rate==="gt50"?"selected":""}>&gt; 50%</option></select></label><label class="inl">Mechanism <select data-m>${["MCAR","MAR","MNAR"].map(x=>`<option ${x===mech?"selected":""}>${x}</option>`).join("")}</select></label><label class="inl">Data type <select data-t>${["Numeric","Categorical","Mixed","Tabular non-linear","Time series / IoT"].map(x=>`<option ${x===type?"selected":""}>${x}</option>`).join("")}</select></label></div>
  <div class="dm-rec2">${hits.length?hits.map(r=>`<p><b>${esc(r[3])}</b><small>row: ${r[0]} · ${r[1]} · ${r[2]}</small></p>`).join(""):`<p><b>No row of the slide's table matches exactly.</b><small>${rate==="30to50"?"The table jumps from 5–30% to above 50%. Treat 30–50% with care: multivariate imputation (MICE/KNN) if the feature matters, and check with an expert whether to drop it.":"Try a nearby combination; the closest rows are shown in the table below."}</small></p>`}</div>
  <div class="tbl-wrap"><table class="tbl dm-pick"><thead><tr><th>Missing rate</th><th>Mechanism</th><th>Data type</th><th>Recommended strategy</th></tr></thead><tbody>${R.map(r=>`<tr class="${hits.includes(r)?"hit":"dim"}">${r.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`};
 el.addEventListener("change",e=>{const t=e.target;if(t.matches("[data-r]"))rate=t.value;if(t.matches("[data-m]"))mech=t.value;if(t.matches("[data-t]"))type=t.value;draw()});draw()});

/* ---------- start every 3D stage ---------- */
NL.start([...DM.build3D,["#st-tri",buildTri]]);
})();
