/* Chapter 4: Introduction to data mining */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots}=DM;
NL2.page({subject:"mine",ch:4});
NL2.stage("#open","mine4");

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
 ["1980s","Birth of data mining","OLAP; Quinlan's ID3 decision tree (1986); the term KDD appears at a workshop in 1989."],
 ["1990s","Rise","First KDD conference (1995); SAS Enterprise Miner, IBM Intelligent Miner, Clementine (SPSS); the \"diapers and beer\" association story."],
 ["2000s","Big data","Hadoop (2006); open tools: Weka, R, scikit-learn."],
 ["2010s–20s","AI era","Deep learning, transformers, AutoML, federated learning; GDPR (2018) brings privacy into mining."]];
 const el=$("#dm-timeline");let cur=0;const draw=()=>{const e=E[cur];el.innerHTML=`<div class="dm-tl">${E.map((x,i)=>`<button type="button" class="${i===cur?"on":i<cur?"done":""}" data-i="${i}"><b>${x[0]}</b><span>${esc(x[1])}</span></button>`).join("")}</div><div class="dm-tlcard"><span class="kicker">${e[0]}</span><h4>${esc(e[1])}</h4><p>${esc(e[2])}</p></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;draw()}});draw()});

lazy("dm-vsgrid",()=>vsGrid($("#dm-vsgrid"),[{t:"Data mining",c:COL.teal},{t:"Database processing",c:COL.blue}],[
 ["Overview","<b>Goal:</b> <b>discover hidden patterns</b> and knowledge. Process: KDD. Data: structured, semi-structured, unstructured. Users: data scientists, ML engineers, analysts. Output: models, patterns, predictions, rules.","<b>Goal:</b> <b>store, retrieve and manage</b> data efficiently. Process: OLTP / OLAP. Data: mainly structured (relational). Users: DBAs, developers, end-users. Output: query results, reports, records."],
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
  P.forEach(pt=>s+=mark(x(pt.x),y(pt.y),5,pt.c,CC[pt.c]));
  Q.forEach((q,i)=>{const v=knn(q,k).reduce((a,n)=>(a[n.pt.c]++,a),[0,0]),c=v[1]>v[0]?1:0;s+=`<rect x="${x(q.x)-7}" y="${y(q.y)-7}" width="14" height="14" transform="rotate(45 ${x(q.x)} ${y(q.y)})" fill="${CC[c]}" stroke="${i===sel?COL.fg:COL.bg}" stroke-width="2" data-q="${i}" style="cursor:pointer"/>`});
  s+=`<rect x="${L}" y="${top}" width="${W-L-R}" height="${H-top-B}" fill="transparent" data-bg="1" style="cursor:crosshair"/>`;
  el.innerHTML=svg(W,H,s,{aria:"KNN classifier"});const sv=el.querySelector("svg");$$("[data-q]",sv).forEach(n=>sv.appendChild(n));
  sv.onclick=e=>{const t=e.target;if(t.dataset.q!=null){sel=+t.dataset.q;draw();return}const [px,py]=svgPt(sv,e);const vx=(px-L)/(W-L-R)*10,vy=(1-(py-top)/(H-top-B))*10;if(vx<0||vx>10||vy<0||vy>10)return;Q.push({x:vx,y:vy});sel=Q.length-1;draw()};
  if(!qq){p.innerHTML=`<span class="kicker">KNN</span><p>Tap the chart to add a customer.</p>`;return}
  const v=nb.reduce((a,n)=>(a[n.pt.c]++,a),[0,0]),c=v[1]>v[0]?1:0;
  p.innerHTML=`<span class="kicker">New customer (diamond)</span><p>${fx(qq.x,1)} calls, ${fx(qq.y,1)} years as customer</p><div class="dm-kv"><span style="color:${COL.teal}">Stays votes (circles)</span><b>${v[0]}</b><span style="color:${COL.red}">Churns votes (squares)</span><b>${v[1]}</b></div><p><b style="color:${CC[c]}">Predicted: ${NM[c]}</b> (majority of K = ${k}). Change K and the answer near the border can flip. Use odd K to avoid ties.</p><p class="sub">KNN stores all the data and compares at prediction time: simple, but slow on big data. Scale features first, because distance is used.</p>`};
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
  let s=axes(W,H,{L,R,top,B,x,y,xt:[0,5,10],yt:[0,5,10]});pts.forEach((q,i)=>s+=mark(x(q[0]),y(q[1]),4.6,Math.max(0,asg[i]),asg[i]<0?COL.muted:SEGC[asg[i]]));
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
  ["Sentiment","Score the opinion: \"not happy\" + \"late\" → negative.",["Sentiment: NEGATIVE (for example −0.7 on a scale from −1 to 1)","Topic: delivery"]]];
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



/* ---------- pictures and games made for the new page ---------- */
flowPic("#f-trad",[["Idea","\u201cFridays are busy\u201d"],["Test","one query"],["Yes or no",""]],0,"A person has an idea, tests it, and gets yes or no");
flowPic("#f-mine",[["All data",""],["Algorithm","explores by itself"],["Patterns","a person checks them"]],1,"An algorithm explores all data and returns patterns for a person to check");
lazy("g-unstr",()=>guessGame("#g-unstr",{q:"What share of all data is usually said to be unstructured?",min:0,max:100,start:30,unit:"%",answer:80,shown:"about 80%",why:"Text, photos, sound and video make up most of it. The 80% is a common estimate and not an exact measurement."}));
lazy("g-clean",()=>guessGame("#g-clean",{q:"What share of a data scientist's time goes into cleaning and preparing data?",min:0,max:100,start:25,unit:"%",answer:70,shown:"60 to 80%",why:"The usual estimate is <b>60 to 80%</b>. That is why Chapters 6 and 7 are about nothing else."}));
lazy("g-lift",()=>guessGame("#g-lift",{q:"100 baskets. Tea is in 40, biscuits are in 50, both are in 30. What is the lift of tea \u2192 biscuits, times 100?",min:0,max:300,step:5,start:100,answer:150,shown:"150, so the lift is 1.50",why:"Confidence = 30 \u00f7 40 = 0.75. Support of biscuits = 50 \u00f7 100 = 0.50. Lift = 0.75 \u00f7 0.50 = <b>1.50</b>. Tea buyers are one and a half times as likely to take biscuits as the average customer."}));
lazy("g-hist",()=>orderGame("#g-hist",[["Shannon's information theory","1948.","Before any database there was a theory of information."],["Codd's relational model","1970.","Data had to be in tables before it could be queried."],["ID3 decision tree","1986, by Quinlan.","The first well-known tree learner comes from the 1980s."],["First KDD conference","1995.","The field needed its own meeting before big data arrived."],["Hadoop","2006.","Then data became too big for one machine."],["GDPR applies","2018.","The law came after the big data years."]],"70, 86, 95, 06, 18."));
lazy("g-qm",()=>sortGame($("#g-qm"),{buckets:[{k:"q",label:"A query is enough",sub:"the answer is stored"},{k:"m",label:"Needs data mining",sub:"the answer must be discovered"}],items:[{t:"Total sales in Johor in May",k:"q"},{t:"Which customers will leave next month",k:"m"},{t:"The balance of account 1042",k:"q"},{t:"Which products are often bought together",k:"m"},{t:"All orders above RM500",k:"q"},{t:"Natural groups among our members",k:"m"},{t:"The ten newest customers",k:"q"},{t:"Payments that look like fraud",k:"m"}]}));
lazy("g-kdd",()=>orderGame("#g-kdd",[["Clean","Errors, gaps and duplicates are repaired.","Dirty data spoils everything after it."],["Integrate","Several sources become one.","The sources are clean. Now bring them together."],["Select","Only what the question needs stays.","You have everything. Keep only what you need."],["Transform","The data gets the form the algorithm wants.","Algorithms want numbers on a common scale."],["Mine","The algorithm looks for patterns.","Everything is ready for the algorithm."],["Evaluate","Weak patterns are thrown out.","Not every pattern is worth showing."],["Present","People can act on it.",""]],"Can I See The Mine Entrance, Please?"));
{const r=rng(21),a=[];for(let i=0;i<14;i++)a.push([1+r()*3.8,4.6+r()*4.6,0]);for(let i=0;i<14;i++)a.push([5.2+r()*4,.8+r()*4.4,1]);
 dots("#f-class",{pts:a,c:["var(--blue)","var(--orange)"],lines:[[2.2,.6,8.2,9.6,"var(--ink)",1]],text:[[2.2,9.7,"stays"],[8.6,.1,"leaves"]],label:"Circles in the upper left and squares in the lower right, separated by a dashed line"});
 const b=[];for(let i=0;i<16;i++){const x=.7+i*.58;b.push([x,1.4+x*.72+(r()-.5)*1.5,0])}dots("#f-regr",{pts:b,c:["var(--grey)"],lines:[[.3,1.62,9.8,8.45,"var(--accent)"]],xl:"distance",yl:"price",label:"Points that rise from left to right with a straight line through them"});
 const M=[],q=rng(4);for(let i=0;i<22;i++){const t=Math.PI*i/21;M.push([3.7+3*Math.cos(t)+(q()-.5)*.4,4.6+3.7*Math.sin(t)+(q()-.5)*.4,0]);M.push([6.3-3*Math.cos(t)+(q()-.5)*.4,5.6-3.7*Math.sin(t)+(q()-.5)*.4,1])}
 dots("#f-moonk",{pts:M.map(p=>[p[0],p[1],p[0]+(p[1]-5.1)*-.15>5?1:0]),c:["var(--blue)","var(--orange)"],lines:[[4.35,.6,5.75,9.6,"var(--ink)",1]],label:"Two moons, each cut into two colours by a straight border"});
 dots("#f-moond",{pts:M,c:["var(--blue)","var(--orange)"],label:"Two moons, each in one colour and shape"})}
lazy("g-deep",()=>matchGame("#g-deep",[["CNN","Find a tumour in an MRI picture","Images."],["LSTM","Forecast tomorrow's demand from the last 200 days","A sequence of numbers."],["Transformer","Summarise a long contract","Language, with attention."]]));
NL2.plot("#f-rpo",w=>{const y=70,X=h=>10+(h-8)/8*(w-20),lab=(x,t,yy,a)=>`<text class="k" x="${x}" y="${yy}" text-anchor="${a||"middle"}">${t}</text>`;return NL2.svg(w,150,`<line x1="10" x2="${w-10}" y1="${y}" y2="${y}" stroke="var(--muted)" stroke-width="2"/><rect x="${X(9)}" y="${y-9}" width="${X(12)-X(9)}" height="18" fill="var(--orange)"/><rect x="${X(12)}" y="${y-9}" width="${X(14)-X(12)}" height="18" fill="var(--blue)"/><path d="M${X(12)} ${y-26}v52" stroke="var(--ink)" stroke-width="3"/>${lab(X(12),"Disaster, 12:00",30)}${lab(X(10.5),"RPO: 3 h lost",y+30)}${lab(X(13)+8,"RTO: 2 h",y+30,"start")}<text x="${Math.max(62,X(9))}" y="${y+54}" text-anchor="middle">last backup, 9:00</text><text x="${X(14)}" y="${y+54}" text-anchor="middle">back, 14:00</text>`,"Last backup at 9, disaster at 12, back at 14: RPO is three hours and RTO is two hours")});
lazy("g-acid",()=>stepQuiz($("#g-acid"),[["Money left account A. The system crashed, and it never reached account B.",0,"Only half of the transaction happened. All or nothing was broken."],["The shop confirmed your order. After a power cut the order was gone.",3,"A confirmed change must survive a crash."],["You saw a balance that another person was still changing, and they cancelled it.",2,"You saw a transaction that was only half done."],["After an update, an order points to a customer who does not exist.",1,"The rules of the database no longer hold."]].map(([q,a,e])=>({q,o:["Atomicity","Consistency","Isolation","Durability"],a,e})),{label:"Accident",end:()=>"All or nothing, rules hold, no peeking, safe for good."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["KNN","Similar examples vote for a class",""],["K-means","Centres move until the groups are stable",""],["Lift","Compares a rule with chance",""],["RTO","How long you may be offline",""],["RPO","How much data you may lose",""],["Lemmatising","Finds the dictionary form of a word",""],["Supervised","Learns from known answers",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
const QC={
"dm-what": [
"In a customer table, 'Age' is a…",
[
"Sample",
"Feature",
"Model",
"Label encoder"
],
1,
"Age is a property of each customer, so it is a column: a feature."
],
"dm-types": [
"Grouping hospital patients by symptoms without known diagnoses is…",
[
"Predictive",
"Descriptive",
"Regression",
"Classification"
],
1,
"There are no labels to learn from, so the model can only describe the groups."
],
"dm-hist": [
"Hadoop arrived in…",
[
"1986",
"1995",
"2006",
"2018"
],
2,
"Hadoop was released in 2006. 1986 is ID3 and 1995 is the first KDD conference."
],
"dm-vsdb": [
"Typical output of data mining (not database processing)?",
[
"Query results",
"Predictive models and rules",
"Backup files",
"Indexes"
],
1,
"A database returns what is stored. Data mining produces models and rules that were not stored anywhere."
],
"dm-kdd": [
"Choosing the last 12 months and the 15 best features is which KDD step?",
[
"Cleaning",
"Selection",
"Transformation",
"Evaluation"
],
1,
"Choosing which rows and columns to use is data selection."
],
"dm-class": [
"Predicting a house's price is…",
[
"Classification",
"Regression",
"Clustering",
"Association"
],
1,
"A price is a number on a continuous scale, so this is regression."
],
"dm-cluster": [
"Which method needs k chosen in advance?",
[
"DBSCAN",
"K-means",
"Hierarchical",
"EM"
],
1,
"K-means needs the number of clusters before it starts. DBSCAN finds the number by itself."
],
"dm-assoc": [
"Confidence 0.8, Support(B) 0.8. Lift?",
[
"0.64",
"1.0",
"1.6",
"0.8"
],
1,
"0.8 ÷ 0.8 = 1: independent."
],
"dm-more": [
"A DDoS pattern made of many normal-looking requests together is a…",
[
"Point anomaly",
"Contextual anomaly",
"Collective anomaly",
"Sequential pattern"
],
2,
"Each request looks normal alone. Only the group is unusual, so it is a collective anomaly."
],
"dm-dbtech": [
"Which ACID property says a committed transaction survives a crash?",
[
"Atomicity",
"Consistency",
"Isolation",
"Durability"
],
3,
"Durability means that a committed change is safe, even after a crash."
],
"dm-apps": [
"The most common reason data mining projects fail is…",
[
"Scalability",
"Data quality",
"Too many tools",
"Too much privacy"
],
1,
"Poor data gives poor models. It is the reason named most often."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"Data mining is the core step of…",
[
"OLTP",
"KDD (Knowledge Discovery in Databases)",
"Normalisation",
"ETL"
],
1,
"KDD is the whole process. Data mining is the step that finds the patterns."
],
[
"In data mining terminology, a row is a…",
[
"Feature",
"Sample (observation/record)",
"Model",
"Label encoder"
],
1,
"Rows are samples and columns are features."
],
[
"About what share of all data is unstructured?",
[
"10%",
"50%",
"80%",
"100%"
],
2,
"Most data is text, images, sound and video. About 80% is the usual estimate."
],
[
"JSON and XML files are…",
[
"Structured",
"Semi-structured",
"Unstructured",
"Not data"
],
1,
"They have tags that show structure, but no fixed rows and columns."
],
[
"Predictive models require…",
[
"No labels",
"Labelled data (supervised learning)",
"Only images",
"Only association rules"
],
1,
"The model learns from examples where the answer is already known."
],
[
"Clustering and association rule mining produce…",
[
"Predictive models",
"Descriptive models",
"ACID transactions",
"Indexes"
],
1,
"They describe patterns without a known answer to predict, so they are unsupervised."
],
[
"The first KDD conference was held in…",
[
"1970",
"1986",
"1995",
"2006"
],
2,
"The first international KDD conference took place in 1995."
],
[
"ID3, an early decision tree algorithm, was introduced by Quinlan in…",
[
"1986",
"1995",
"2006",
"2018"
],
0,
"Quinlan described ID3 in 1986. Later came C4.5."
],
[
"Order of KDD steps:",
[
"Selection, cleaning, mining, integration…",
"Cleaning, integration, selection, transformation, mining, evaluation, presentation",
"Mining, cleaning, presentation…",
"Transformation, cleaning, mining…"
],
1,
"Clean first, then combine, choose and reshape. Mine, judge the patterns, and present them."
],
[
"Which KDD step takes 60–80% of a data scientist's time?",
[
"Data cleaning",
"Data mining",
"Knowledge presentation",
"Pattern evaluation"
],
0,
"Cleaning is slow, detailed work. 60 to 80% is the usual estimate."
],
[
"Combining CRM, loyalty and helpdesk data into one customer profile is…",
[
"Data integration",
"Data selection",
"Pattern evaluation",
"Data transformation"
],
0,
"Several sources become one profile, so this is integration."
],
[
"Min-max normalisation and one-hot encoding happen in…",
[
"Data transformation",
"Data cleaning",
"Knowledge presentation",
"Data integration"
],
0,
"Both change the form of the data so that an algorithm can use it."
],
[
"Which technique predicts a continuous number?",
[
"Classification",
"Regression",
"Clustering",
"Association"
],
1,
"Regression predicts a number. Classification predicts a category."
],
[
"Support(A→B) =",
[
"Transactions with A and B ÷ total transactions",
"Support(A and B) ÷ Support(A)",
"Confidence ÷ Support(B)",
"1 − Support(A)"
],
0,
"Support is the share of all transactions that contain both items."
],
[
"Lift(A→B) = 1 means…",
[
"Strong positive association",
"No relationship (independent)",
"Negative association",
"100% confidence"
],
1,
"Lift 1 means that buying A does not change the chance of buying B."
],
[
"Which algorithm mines frequent itemsets without candidate generation?",
[
"Apriori",
"FP-Growth",
"K-means",
"ID3"
],
1,
"FP-Growth stores the transactions in a compact FP-tree and mines that tree."
],
[
"30°C is normal in summer but unusual in winter. This is a…",
[
"Point anomaly",
"Contextual anomaly",
"Collective anomaly",
"Missing value"
],
1,
"The value is only strange in its context, here the season."
],
[
"Unlike association rules, sequential pattern mining…",
[
"Ignores order",
"Captures the order of events",
"Needs labels",
"Is only for images"
],
1,
"Association rules ask what goes together. Sequences ask what comes next."
],
[
"Which ACID property guarantees a bank transfer is all-or-nothing?",
[
"Atomicity",
"Consistency",
"Isolation",
"Durability"
],
0,
"Atomic means all or nothing: no money can leave one account without reaching the other."
],
[
"Which index is best for low-cardinality columns like gender?",
[
"Hash index",
"Bitmap index",
"B-tree only",
"No index"
],
1,
"A bitmap keeps one row of bits for each value, which is small and fast when there are few values."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
