/* Chapter 2: Planning and design in the cloud era */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig}=DM;
NL2.page({subject:"mine",ch:2});
NL2.stage("#open","mine2");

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
 {t:"Implement data cleansing and transformation processes to ensure consistency",k:"c",why:"It supports Goal 2 first, even though clean data also helps decisions."}]}));

lazy("pd-gantt",()=>{const el=$("#pd-gantt"),p=$("#pd-gantt-p");let mode="w",sel=0;
 const M=[["M1 Source identification & mapping",1,3],["M2 Architecture design, tech stack, initial setup",4,6],["M3 ETL design, tools, pilot testing",7,9],["M4 Cleansing & initial transformation, validation",10,12],["M5 Full integration & QA testing",13,18],["M6 Governance framework, DW launch, training",19,24]];
 const SP=[["Sprints 1–3","CRM source mapped and landed in staging","First sales report"],["Sprints 4–6","Cloud warehouse set up; star schema v1","Sales dashboard live"],["Sprints 7–9","ERP pipeline built and tested","Finance report"],["Sprints 10–12","Cleansing rules for customer data","Single customer view v1"],["Sprints 13–18","Remaining sources, QA automated","Self-service BI for managers"],["Sprints 19–24","Governance and training for all users","Full launch"]];
 const draw=()=>{const W=svgW(el),lw=W<560?112:290,H=6*34+50,x=m=>lw+(m-1)/24*(W-lw-14);let s="";
  for(let m=1;m<=25;m+=3){s+=`<line x1="${x(m)}" x2="${x(m)}" y1="20" y2="${H-18}" stroke="${COL.grid}"/>`;if(m<25)s+=T(x(m)+2,14,"M"+m,{c:COL.muted,s:10})}
  M.forEach((r,i)=>{const y=26+i*34,on=i===sel;s+=T(8,y+16,W<560?["1 Sources","2 Architecture","3 ETL design","4 Cleansing","5 Integration","6 Launch"][i]:r[0],{s:W<520?10:11,c:on?COL.fg:COL.muted,w:on?700:400});
   if(mode==="w")s+=`<rect x="${x(r[1])}" y="${y+4}" width="${x(r[2]+1)-x(r[1])-2}" height="20" rx="4" fill="${on?COL.blue:al(COL.blue,"88")}" data-i="${i}" style="cursor:pointer"/>`;
   else{for(let m=r[1];m<=r[2];m++){s+=`<rect x="${x(m)+1}" y="${y+4}" width="${x(m+1)-x(m)-3}" height="20" rx="3" fill="${on?COL.teal:al(COL.teal,"77")}" data-i="${i}" style="cursor:pointer"/>`}s+=`<circle cx="${x(r[2]+1)-6}" cy="${y+14}" r="5" fill="${COL.amber}"/>`}});
  el.innerHTML=svg(W,H-20,s,{aria:"Project plan"})+`<p class="sub">${mode==="w"?"Months 1 to 24. Each bar is one milestone, delivered at its end.":"Each block is a month of sprints. A dot marks something users can already use."}</p>`;
  const r=M[sel],q=SP[sel];p.innerHTML=mode==="w"?`<span class="kicker">Milestone ${sel+1} · months ${r[1]}–${r[2]}</span><h4>${esc(r[0].slice(3))}</h4><p>Value reaches users mostly at the <b>end</b> (milestone 6, month 24).</p>`:`<span class="kicker">${q[0]}</span><h4>${esc(q[1])}</h4><p><b>Users get:</b> ${esc(q[2])}</p><p class="sub">Each sprint ends with a review and retrospective, so priorities can change.</p>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){sel=+b.dataset.i;draw()}});
 const sg=seg("pd-planmode",m=>{mode=m;draw()});sg.set("w");onResize(el,draw)});

lazy("pd-dqmini",()=>cellHunt($("#pd-dqmini"),{cols:["Source","Cust_ID","Name","Phone","State","Last update"],
 rows:[["CRM","C001","Aina Rahman","012-3456789","Selangor","2026-10-30"],["ERP","C001","Aina Rahman","012-3456789","Selangor","2026-10-30"],["CRM","C002","Ben Lim","","Penang","2026-10-29"],["ERP","C003","Chandra Devi","013-7654321","Sel.","2026-10-28"],["CRM","C004","Dina Yusof","019-2223334","Johor","2019-03-02"]],
 dims:["Accuracy","Completeness","Consistency","Timeliness","Uniqueness"],
 issues:[{c:"1,1",a:"Uniqueness",hint:"C001 appears again from the ERP.",why:"The same customer is recorded twice."},{c:"2,3",a:"Completeness",hint:"Ben's phone is blank.",why:"A required field is missing."},{c:"3,4",a:"Consistency",hint:"\"Sel.\" vs \"Selangor\".",why:"The same value is written differently across systems."},{c:"4,5",a:"Timeliness",hint:"Last updated in 2019.",why:"The record is out of date."},{c:"3,2",a:"Accuracy",hint:"The ERP says Chandra Devi; she is really Chandra Devi Nair, and her ID card shows a different phone.",why:"The value doesn't match the real-world person."}]}));

lazy("pd-schemadraw",()=>{const el=$("#pd-schemadraw");let mode="star";
 const draw=()=>{const W=svgW(el);if(W<560){const b=(t,c,on)=>`<div class="${on?"on":""}"><b>${t}</b><small>${c}</small></div>`;el.innerHTML=`<div class="m-schema">${b("Fact_Revenue","Dealer_ID, Date_ID, Branch_ID, Product_ID (FK)<br>Revenue, Units sold",1)}${b("Dim_Dealer","Dealer_ID (PK)<br>Name, Region")}${b("Dim_Date","Date_ID (PK)<br>Day, Month, Year")}${b("Dim_Branch","Branch_ID (PK)<br>City, State")}${b("Dim_Product",mode==="star"?"Product_ID (PK)<br>Name, Category":"Product_ID (PK)<br>Name, Category_ID")}${mode==="snow"?b("Dim_Category","Category_ID (PK)<br>Category name. Linked to Dim_Product",1):""}</div><p class="dm-cap">${mode==="star"?"<b>Star:</b> one fact table and four dimensions. A query by category needs <b>1 join</b>.":"<b>Snowflake:</b> the category moved to its own table. The same query needs <b>2 joins</b>, but each name is stored once."}</p>`;return}const H=mode==="star"?330:380,cx=W/2,cy=H/2-(mode==="star"?0:20),bw=Math.min(192,W*.3),bh=78;
  const box=(x,y,t,cols,c,fact)=>`<g><rect x="${x-bw/2}" y="${y-bh/2}" width="${bw}" height="${bh}" rx="8" fill="${al(c,"22")}" stroke="${c}" stroke-width="${fact?2.5:1.5}"/><text x="${x}" y="${y-bh/2+18}" fill="${c}" font-size="12.5" font-weight="700" text-anchor="middle">${esc(t)}</text>${cols.map((k,i)=>`<text x="${x-bw/2+10}" y="${y-bh/2+36+i*14}" fill="${COL.fg}" font-size="12">${esc(k)}</text>`).join("")}</g>`;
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
  g.boxes.forEach((b,i)=>{const x=W*b[1],busy=t!=null&&((mode==="etl"&&i===1)||(mode==="elt"&&i===2))&&t>.25&&t<.95;s+=`<rect x="${x-62}" y="${g.y-24}" width="124" height="48" rx="8" fill="${busy?al(COL.amber,"44"):COL.surface}" stroke="${busy?COL.amber:COL.muted}" stroke-width="${busy?2:1}"/>`;b[0].split("\n").forEach((l,k,a)=>s+=T(x,g.y+4+(k-(a.length-1)/2)*13,l,{a:"middle",s:11,w:k?400:700}))});
  for(let i=0;i<2;i++)s+=`<line x1="${W*g.boxes[i][1]+62}" y1="${g.y}" x2="${W*g.boxes[i+1][1]-62}" y2="${g.y}" stroke="${COL.dim}" marker-end="url(#ar)"/>`;
  if(t!=null)for(let k=0;k<6;k++){const tt=clamp(t*1.25-k*.05,0,1),x=W*(.1+(.88-.1)*tt),y=g.y+((k%3)-1)*9,clean=x>=W*g.tx-4;s+=`<circle cx="${x}" cy="${y}" r="5" fill="${clean?COL.teal:COL.red}"/>`}
  s+=`<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${COL.dim}"/></marker></defs>`+T(10,H-8,"Red = raw, green = transformed",{c:COL.muted,s:12});
  el.innerHTML=svg(W,H,s,{aria:mode.toUpperCase()+" pipeline"})};
 const say=()=>{msg.innerHTML=mode==="etl"?"<b>ETL:</b> records are cleaned and reshaped on a separate <b>ETL server</b> <i>before</i> loading. Good when the target has limited compute and storage (on-premise). The ETL server becomes the bottleneck as volume grows.":"<b>ELT:</b> raw records are <b>loaded first</b>, then transformed <i>inside</i> the cloud platform using its scalable compute. Faster to land data, keeps the raw copy, and no separate ETL server to overload."};
 const run=()=>{cancelAnimationFrame(anim);if(reduced){draw(1);return}const t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/2600);draw(t);if(t<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)};
 seg("pd-etlmode",m=>{mode=m;say();draw()}).set("etl");$("#pd-etlrun").onclick=run;onResize(el,()=>draw())});

lazy("pd-scale",()=>{const el=$("#pd-scale"),p=$("#pd-scale-p");const D=[];for(let h=0;h<24;h++)D.push(Math.round(18+12*Math.sin((h-3)/24*Math.PI*2-Math.PI/2)+ (h>=9&&h<=11?42:0)+(h>=14&&h<=16?30:0)+(h===20?18:0)+14));
 const draw=()=>{const cap=num("pd-cap");$("#pd-cap-v").textContent=cap;const W=svgW(el),H=260,L=36,R=24,top=14,B=30,x=h=>L+h/23*(W-L-R),y=v=>top+(1-v/110)*(H-top-B);
  const auto=D.map(d=>Math.min(110,d*1.1));let waste=0,short=0,aw=0;D.forEach((d,i)=>{if(cap>d)waste+=cap-d;else short+=d-cap;aw+=auto[i]-d});
  let s="";[0,25,50,75,100].forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,v,{a:"end",c:COL.muted,s:10})});
  [0,6,12,18,23].forEach(h=>s+=T(x(h),H-12,(h<10?"0":"")+h+":00",{a:"middle",c:COL.muted,s:10}));
  const pts=D.map((d,i)=>[x(i),y(d)]);
  s+=`<path d="M${x(0)},${y(cap)} ${pts.map(q=>`L${q[0]},${Math.min(q[1],y(cap))}`).join(" ")} L${x(23)},${y(cap)}Z" fill="${al(COL.red,"44")}"/>`;
  s+=`<path d="M${x(0)},${y(cap)} ${pts.map(q=>`L${q[0]},${Math.max(q[1],y(cap))}`).join(" ")} L${x(23)},${y(cap)}Z" fill="${al(COL.amber,"33")}"/>`;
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
 [0,2,"GET /agents/leads   Authorization: Bearer eyJhbGc…","The same token is reused for more calls until it expires. The call is logged (this is the logging process)."],
 [2,0,"401 Unauthorized  (token expired)","After expiry the client must log in again or use a refresh token. A stolen token is only useful for a short time."]];
 const el=$("#pd-token");let i=0;
 const draw=()=>{const W=svgW(el),H=70+S.length*40,xs=L.map((_,k)=>W*(.14+k*.36));let s="";
  L.forEach((l,k)=>{s+=`<rect x="${xs[k]-58}" y="8" width="116" height="30" rx="6" fill="${COL.surface}" stroke="${COL.blue}"/>`+T(xs[k],28,l,{a:"middle",w:700,s:11.5})+`<line x1="${xs[k]}" x2="${xs[k]}" y1="38" y2="${H-6}" stroke="${COL.grid}" stroke-dasharray="3 3"/>`});
  S.forEach((m,k)=>{if(k>i)return;const y=62+k*40,a=xs[m[0]],b=xs[m[1]],on=k===i,c=m[2].startsWith("401")?COL.red:m[2].includes("token")||m[2].includes("Bearer")?COL.amber:COL.teal;
   s+=`<line x1="${a}" x2="${b+(b>a?-6:6)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${on?2.4:1.4}" marker-end="url(#tk)" opacity="${on?1:.55}"/>`+T(W<560?8:(a+b)/2,y-6,W<560&&m[2].length>34?m[2].slice(0,32)+"…":m[2],{a:W<560?"start":"middle",s:W<560?11:12,c:on?COL.fg:COL.muted,f:"IBM Plex Mono,monospace"})});
  s+=`<defs><marker id="tk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="${COL.muted}"/></marker></defs>`;
  el.innerHTML=svg(W,H,s,{aria:"Token-based authentication sequence"})+`<div class="dm-scard"><span class="kicker">Step ${i+1} of ${S.length}</span><p>${S[i][3]}</p></div><div class="controls"><button class="btn" type="button" data-a="p" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="n" ${i<S.length-1?"":"disabled"}>Next →</button></div>`};
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(a){i=clamp(i+(a.dataset.a==="n"?1:-1),0,S.length-1);draw()}});draw();onResize(el,draw)});

lazy("pd-why3",()=>flipCards($("#pd-why3"),[
 {k:"Phase 1",f:"Requirements gathering",s:"without it you go off track",b:["Without a clear understanding of what the business needs, it's easy to go off track.","Misaligned or unclear requirements → an expensive system that doesn't meet the real analytical needs."],c:COL.blue},
 {k:"Phase 4",f:"Data modelling",s:"structure decides access",b:["The way data is structured determines how it's accessed and used.","Poor models hinder performance, complicate queries, and make future scalability a challenge."],c:COL.amber},
 {k:"Phase 5",f:"ETL design",s:"where the rubber meets the road",b:["Even with clear requirements and a perfect model, if data isn't correctly extracted, transformed and loaded…","…the entire warehouse can be rendered useless or misleading."],c:COL.teal}],{cols:3}));

lazy("pd-apimap",()=>{const W=[["standard API",[0,3,8]],["User Registration (Token)",[4]],["360 Customer Portfolio",[2,6]],["Agents associated leads & sales",[2,1]],["API Token & Logging Process",[4,5,7]]];
 const I=[["Data integration","Standard APIs give a consistent way to extract data: the first step of ETL."],["Real-time or near-real-time data","If APIs serve live data, the DW may need real-time ingestion."],["Granularity of data","\"360 Customer Portfolio\" and \"leads & sales\" hint at the grain of facts and dimensions."],["Data quality & consistency","Standard formats simplify validation and cleansing in the transform stage."],["Security & authorisation","\"Token\" means token-based authentication: extraction must be authenticated and authorised."],["Audit & logging","Logs of every API call help audit loads, track source changes and troubleshoot ETL."],["Historical data","Is the portfolio a current snapshot, or does it include history? That decides how history is kept."],["API rate limits","Limits on calls decide how often and how the extraction runs."],["Metadata","API metadata documents the data: data dictionary, source-to-target mapping."],["Feedback loop","Quality issues found in the DW can be fixed back in the sources through the APIs."]];
 const el=$("#pd-apimap");let cur=-1;
 const draw=()=>{const on=cur<0?[]:W[cur][1],w=i=>`<button type="button" class="dm-word${i===cur?" on":""}" data-i="${i}">${esc(W[i][0])}</button>`;el.innerHTML=`<p class="dm-title">"Develop a set of ${w(0)} of ${w(1)}, ${w(2)}, ${w(3)} and others with ${w(4)}"</p>
  <div class="dm-impl">${I.map((x,i)=>`<div class="${on.includes(i)?"on":""}"><b>${i+1}. ${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div>${cur<0?'<p class="sub">Tap a highlighted phrase.</p>':""}`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i===cur?-1:+b.dataset.i;draw()}});draw()});



/* ---------- pictures and games made for the new page ---------- */
{const g=s=>{};NL2.plot("#f-kimball",w=>{const n=w<560,bx=(x,y,bw,t,on,bh)=>{bh=bh||44;return`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9" fill="${on?"var(--accent)":"var(--soft)"}"/><foreignObject x="${x}" y="${y}" width="${bw}" height="${bh}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:${bh}px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13.5px;line-height:1.2;font-weight:600;padding:0 5px;color:${on?"var(--sheet)":"var(--ink)"}">${t}</div></foreignObject>`},dn=(x,y)=>`<path d="M${x} ${y}v12m-5-5 5 6 5-6" fill="none" stroke="var(--muted)" stroke-width="2"/>`;
 const L=["Technology","Data","BI applications"],A=["Design the architecture","Dimensional model","Design the reports"],B=["Choose products","Physical design, then ETL","Build the reports"],cw=(w-20)/3;let s=bx(0,0,w,"Planning, then business requirements",1)+dn(w/2,48);
 L.forEach((t,i)=>{const x=i*(cw+10);s+=`<text class="k" x="${x+cw/2}" y="82" text-anchor="middle">${t}</text>`+bx(x,92,cw,A[i],0,56)+dn(x+cw/2,151)+bx(x,170,cw,B[i],0,56)+dn(x+cw/2,229)});
 return NL2.svg(w,360,s+bx(0,248,w,"Deployment",1)+dn(w/2,296)+bx(0,314,w,"Maintenance and growth, which leads to new planning"),"Planning and requirements split into three parallel tracks, technology, data and BI applications, which meet at deployment, followed by maintenance and growth")})}
boxes("#f-vague",[["\u201cBetter reports for managers\u201d","Better how? Which managers? By when?"]]);
boxes("#f-clear",[["\u201cDaily sales by branch, for all 12 branch managers, before 8 a.m., from March\u201d","Everything here can be checked.",1]]);
lineFig("#f-value",{h:230,R:104,yt:"Value to users",x:[[0,"Start"],[12,"Month 12"],[24,"24"]],label:"Agile rises in small steps from the first months, the traditional plan stays at zero until month 24",max:10.5,s:[{n:"Agile",c:"var(--accent)",v:[0,0,.8,.8,1.7,1.7,2.6,2.6,3.5,3.5,4.4,4.4,5.2,5.2,6,6,6.8,6.8,7.5,7.5,8.2,8.2,8.8,8.8,9.4]},{n:"Traditional",c:"var(--orange)",dash:1,dy:14,v:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9]}]});
flowPic("#f-kafka",[["Producers","tills, apps, sensors"],["Topic","events in order, kept for a while"],["Consumers","warehouse, alerts, dashboards"]],1,"Producers send events to a topic, and consumers read them from the topic");
flowPic("#f-proto",[["Prototype","subset, sandbox"],["Feedback","refine the design"],["Implement","build, test, deploy"],["Maintain","monitor, improve"]],1,"Prototype, feedback, implementation and maintenance");
boxes("#f-pw",[["Request 1","password"],["Request 2","password"],["Request 100","password"]]);
boxes("#f-tok",[["Login","password, once",1],["Request 1","token"],["Request 100","token"]]);
lazy("g-phases",()=>orderGame("#g-phases",[["Business requirements","You know what the business wants to ask.","Nothing can be planned before you know what people need."],["Scope and plan","You know what is in, what is out and when.","You know the needs. Now decide what is included and by when."],["Source systems","You know where the data is and how good it is.","Before designing tables, find out what data exists."],["Data model","Facts and dimensions are fixed.","Now give the data a shape."],["ETL process","You know how data gets into the model.","The tables are designed. How are they filled?"],["Architecture","You know the parts and how they grow.","Choose the platform and the tools."],["Security and compliance","The design is protected.","The last design step protects everything."],["Prototype","The design works on a small scale.","Try it small before you build it."],["Implementation","The real warehouse is live.","Now build the real thing."],["Maintenance","It keeps working and improving.",""]],"Decide 3, design 4, deliver 3."));
lazy("g-fact",()=>sortGame($("#g-fact"),{buckets:[{k:"f",label:"Fact",sub:"a number you measure"},{k:"d",label:"Dimension",sub:"describes the number"}],items:[{t:"Units sold",k:"f"},{t:"Revenue",k:"f"},{t:"Discount in RM",k:"f"},{t:"Dealer name",k:"d"},{t:"Month",k:"d"},{t:"Branch city",k:"d"},{t:"Product category",k:"d"},{t:"Customer age group",k:"d",why:"You group by it. You do not add it up."}]}));
lazy("g-etl",()=>stepQuiz($("#g-etl"),[{q:"A bank's own server room has little spare capacity. Only clean data may be stored.",o:["ETL","ELT"],a:0,e:"The target is small and strict, so clean the data first on a separate server."},{q:"A start-up uses BigQuery and does not yet know which questions it will ask next year.",o:["ETL","ELT"],a:1,e:"Load the raw data now, and transform it as questions come up."},{q:"Names must be masked before the data leaves the building.",o:["ETL","ELT"],a:0,e:"The masking has to happen before loading."},{q:"Two terabytes of logs arrive every day, and the ETL server cannot keep up.",o:["ETL","ELT"],a:1,e:"Load them straight into the platform, which can scale its computing power."}],{label:"Case",end:()=>"Ask two things: how strong is the target, and may raw data be stored there?"}));
lazy("g-rate",()=>guessGame("#g-rate",{q:"An API allows 100 calls a minute, and each call returns one customer. How many hours does it take to load 60,000 customers?",min:1,max:24,start:4,unit:" h",answer:10,why:"60,000 customers \u00f7 100 a minute = 600 minutes, which is <b>10 hours</b>. A nightly load would not finish in time. Ask for a call that returns many customers at once, or load only the customers that changed."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["Data mesh","Each department owns its data as a product",""],["Data fabric","One access layer built on metadata",""],["Authorisation","Decides what you may see",""],["Authentication","Checks who you are",""],["ELT","Raw data goes in first",""],["Objective","A step you can tick off",""],["Snowflake schema","Dimensions split into smaller tables",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
const QC={
"pd-phases": [
"Which phase comes right before 'Define ETL process'?",
[
"Design data model",
"Develop a prototype",
"Security",
"Scope and plan"
],
0,
"Phase 4 model, phase 5 ETL."
],
"pd-req": [
"'Implement self-service analytics tools for ad hoc reports' is an objective under…",
[
"Consolidate data sources",
"Improve decision making",
"Security",
"Prototype"
],
1,
"Self-service tools let managers answer their own questions, which directly improves decision making."
],
"pd-plan": [
"In the 2-year plan, when does full integration and QA testing happen?",
[
"Months 1–3",
"Months 7–9",
"Months 13–18",
"Months 19–24"
],
2,
"Milestone 5 covers months 13 to 18: everything is connected and tested before the launch in milestone 6."
],
"pd-source": [
"Two rows for the same customer with different IDs breaks…",
[
"Timeliness",
"Uniqueness",
"Accuracy",
"Completeness"
],
1,
"Each customer should be recorded only once. Two rows for one person break uniqueness."
],
"pd-model": [
"In the car-dealer star schema, Units_Sold and Revenue live in…",
[
"The dealer dimension",
"The fact table",
"The date dimension",
"A data lake"
],
1,
"They are numbers you measure and add up, so they belong in the fact table."
],
"pd-etl": [
"Why does ELT suit Snowflake or BigQuery?",
[
"They have no compute",
"They have scalable compute to transform data in place",
"They forbid raw data",
"They need an ETL server"
],
1,
"ELT needs a target that is strong enough to do the transforming, and cloud platforms can scale up for it."
],
"pd-arch": [
"Domain teams own their data as products with federated governance. That's…",
[
"Data fabric",
"Data mesh",
"Data mart",
"Data lake"
],
1,
"Ownership by domain, data as a product and federated governance are the marks of a data mesh."
],
"pd-sec": [
"In token-based authentication, what is sent with each API request?",
[
"Username and password",
"A token",
"Nothing",
"The database schema"
],
1,
"The password is sent once, at login. After that, each request carries only the token."
],
"pd-proto": [
"Why build the prototype on a subset of data in a sandbox?",
[
"To impress management",
"To validate the design and get feedback without touching production",
"To skip testing",
"To replace requirements"
],
1,
"A small, isolated model lets you test the design and collect feedback without risk to real users."
],
"pd-api": [
"'API rate limits' mainly affect…",
[
"The star schema",
"The frequency and strategy of extraction routines",
"Data Docs",
"Token format"
],
1,
"If only a limited number of calls is allowed, you must plan how often and how much you extract."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"What is the FIRST phase of DW planning and design in Chapter 2?",
[
"Design data model",
"Define business requirements",
"Develop a prototype",
"Define ETL process"
],
1,
"You need to know what the business wants before you design, load or build anything."
],
[
"Which phase comes right after 'Analyse and assess source systems'?",
[
"Define ETL process",
"Design data model",
"Scope and plan",
"Maintenance"
],
1,
"1 requirements, 2 scope, 3 sources, 4 model, 5 ETL…"
],
[
"Which is a requirements-gathering method?",
[
"Data profiling tools",
"Gantt charts",
"SCD Type 2",
"Star joins"
],
0,
"Profiling tools show what the source data really looks like. Interviews and questionnaires are the other methods."
],
[
"'Integrate data from CRM and ERP into a centralised DW' is an objective of which goal?",
[
"Improve decision making",
"Consolidate data sources",
"Reduce cloud cost",
"Implement token authentication"
],
1,
"Bringing CRM and ERP data into one warehouse is what consolidating sources means."
],
[
"'Enable trend analysis by maintaining historical data' serves which goal?",
[
"Improve decision making",
"Consolidate data sources",
"Scope creep",
"Prototype"
],
0,
"Trends help managers to decide, so this objective serves better decision making."
],
[
"In the 2-year plan, Milestone 3 (months 7–9) is…",
[
"Data source identification",
"Architecture design",
"ETL process design and implementation",
"DW launch"
],
2,
"Months 7 to 9 are for ETL design, tools and a pilot test."
],
[
"The final milestone (months 19–24) is…",
[
"Pilot ETL testing",
"Data governance framework implementation and DW launch",
"Data cleansing",
"Source mapping"
],
1,
"The launch comes last, together with the governance framework and training."
],
[
"In the agile approach, sprints last…",
[
"1 day",
"2–4 weeks",
"6 months",
"2 years"
],
1,
"Each ends with review and retrospective."
],
[
"Which is NOT a data quality dimension listed in Chapter 2?",
[
"Accuracy",
"Completeness",
"Timeliness",
"Profitability"
],
3,
"Accuracy, completeness, consistency, timeliness, uniqueness."
],
[
"Airbyte is named as a modern…",
[
"ELT tool for automated real-time ingestion",
"BI dashboard",
"Data model",
"Security protocol"
],
0,
"Airbyte loads data from many sources with ready-made connectors, in the ELT order."
],
[
"Which tool aids data modelling by revealing entities, relationships and variable types?",
[
"Featuretools",
"Docker",
"Prometheus",
"Kafka"
],
0,
"Featuretools reads your tables and shows entities, relationships and variable types."
],
[
"In ELT, data is…",
[
"Transformed on a separate ETL server before loading",
"Loaded raw and transformed inside the cloud warehouse or lake",
"Never transformed",
"Only loaded at night"
],
1,
"Uses scalable cloud compute."
],
[
"Why did traditional ETL transform before loading?",
[
"Cloud was cheap",
"On-premise targets had limited compute and storage",
"Laws required it",
"Data lakes required it"
],
1,
"The target machine was small, so only clean, useful data was allowed in."
],
[
"Auto-scaling means…",
[
"Fixed servers",
"Dynamically adjusting computing resources to demand",
"Manual backups",
"Normalising tables"
],
1,
"Capacity goes up when demand is high and down when it is low, without anyone changing it by hand."
],
[
"Data mesh emphasises…",
[
"Centralised metadata-driven access",
"Decentralised, domain-oriented data ownership with federated governance",
"A single central team",
"No governance"
],
1,
"Fabric is the centralised, metadata-driven one."
],
[
"Data fabric is ideal for…",
[
"Hybrid or multi-cloud environments with disparate sources",
"Only small single-database firms",
"Replacing governance",
"Manual data entry"
],
0,
"A fabric connects scattered sources through metadata, which suits hybrid and multi-cloud set-ups."
],
[
"Token-based authentication…",
[
"Sends username and password with every request",
"Exchanges a token representing credentials instead",
"Removes the need for authorisation",
"Is only for databases"
],
1,
"You prove who you are once and then use a token that expires."
],
[
"A prototype should run in…",
[
"Production",
"An isolated development environment or cloud sandbox",
"The CEO's laptop",
"The data lake only"
],
1,
"e.g. AWS Sandbox, Azure DevTest Labs, Docker."
],
[
"'Rubber meets the road' describes which phase?",
[
"Requirements gathering",
"Data modelling",
"ETL design",
"Maintenance"
],
2,
"A good plan and a good model are worth nothing if the data is not extracted, transformed and loaded correctly."
],
[
"In the API project, 'Logging Process' implies the DW can use logs for…",
[
"Auditing data loads and troubleshooting ETL",
"Encrypting data",
"Designing the star schema",
"Scope creep"
],
0,
"Logs of each call help you to audit loads and find errors."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
