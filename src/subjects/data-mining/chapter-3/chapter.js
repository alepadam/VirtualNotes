/* Chapter 3: Architecture and infrastructure */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots}=DM;
NL2.page({subject:"mine",ch:3});
NL2.stage("#open","mine3");

/* =============================== CHAPTER 3: 2D =============================== */
lazy("ar-why5",()=>flipCards($("#ar-why5"),[
 {k:"O",f:"Organisation & management",s:"modularity",b:["Classic: each layer has one job, so it's easier to enhance and maintain.","Modern: microservices in Docker/Kubernetes; serverless functions."],c:COL.teal},
 {k:"P",f:"Processing & transformation",s:"dedicated ETL layer",b:["Classic: a staging area is a checkpoint for assessing and improving quality.","Modern: serverless ETL/ELT (AWS Glue, Talend Cloud, Fivetran); streaming (Kafka, Kinesis)."],c:COL.blue},
 {k:"S",f:"Scalability & performance",s:"scale layers separately",b:["Classic: optimise and scale each layer independently.","Modern: Snowflake's elastic scaling; BigQuery on-demand or capacity pricing."],c:COL.amber},
 {k:"S",f:"Security & access control",s:"different rules per layer",b:["Classic: encrypt data at rest in the storage layer; control access in the presentation layer.","Modern: AWS IAM, Microsoft Entra ID (formerly Azure Active Directory)."],c:COL.red},
 {k:"F",f:"Flexibility & adaptability",s:"swap a layer",b:["Classic: use the best tool per layer and replace layers as needs evolve.","Modern: multi-cloud/hybrid with AWS Outposts, Google Anthos, Azure Arc."],c:COL.purple}],{cols:5}));

lazy("ar-price",()=>{const el=$("#ar-price"),p=$("#ar-price-p");
 const draw=()=>{const tb=num("ar-tb"),od=num("ar-od"),cap=num("ar-cap");$("#ar-tb-v").textContent=tb;const W=svgW(el),H=240,L=56,R=26,top=12,B=34,mx=400,maxY=nice(Math.max(cap*1.3,od*mx)),x=v=>L+v/mx*(W-L-R),y=v=>top+(1-v/maxY)*(H-top-B);
  let s="";for(let k=0;k<=4;k++){const v=maxY*k/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,"$"+f0(v),{a:"end",c:COL.muted,s:10})}
  [0,100,200,300,400].forEach(v=>s+=T(x(v),H-16,v+" TB",{a:"middle",c:COL.muted,s:10}));
  s+=`<line x1="${x(0)}" y1="${y(0)}" x2="${x(mx)}" y2="${y(od*mx)}" stroke="${COL.blue}" stroke-width="2.2"/>`+`<line x1="${x(0)}" y1="${y(cap)}" x2="${x(mx)}" y2="${y(cap)}" stroke="${COL.amber}" stroke-width="2.2"/>`;
  const be=od>0?cap/od:Infinity;if(be<=mx)s+=`<line x1="${x(be)}" x2="${x(be)}" y1="${top}" y2="${H-B}" stroke="${COL.muted}" stroke-dasharray="4 3"/>`+T(x(be)+(be>mx*.55?-4:4),top+12,"break-even "+f0(be)+" TB",{a:be>mx*.55?"end":"start",c:COL.muted,s:10});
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
  const C=[COL.teal,COL.amber,COL.blue,COL.purple,COL.green];columns(el.querySelector("[data-c]"),cats,series.map((s,i)=>({...s,c:g2v?C[i%5]:COL.teal})),`${m==="Sales"?"Sales in RM":"Quantity"} by ${g}${g2v?" and "+g2v:""}: `+series.map(s=>(g2v?s.name+": ":"")+cats.map((c,i)=>c+" "+s.values[i]).join(", ")).join("; "))};
 el.addEventListener("change",draw);draw()});

lazy("ar-lh",()=>{const W=[["BI dashboard on sales",[2,1,2]],["Train an ML model on product images",[0,2,2]],["Store years of raw clickstream cheaply",[0,2,2]],["Official monthly finance report",[2,0,2]],["Data science on raw + clean data together",[0,1,2]]],H=["Data warehouse","Data lake","Lakehouse"],C=[COL.red,COL.amber,COL.teal],I=["✕ poor fit","~ possible","✓ good fit"];
 const el=$("#ar-lh");let cur=0;
 const draw=()=>{const w=W[cur];el.innerHTML=`<div class="dm-lhs"><div class="dm-lhl"><span class="kicker">Lakehouse, bottom to top</span><div style="--c:${COL.teal}"><b>Analytics</b><small>SQL / BI and ML on the same data</small></div><div style="--c:${COL.purple}"><b>Management layer</b><small>table format with transactions and schema (e.g. Delta Lake)</small></div><div style="--c:${COL.blue}"><b>Storage</b><small>low-cost files, structured and unstructured (lake-style)</small></div></div>
  <div><span class="kicker">Pick a workload</span><div class="chips">${W.map((x,i)=>`<button type="button" class="chip${i===cur?" on":""}" data-i="${i}">${esc(x[0])}</button>`).join("")}</div><div class="dm-lakes">${H.map((h,k)=>`<div class="dm-lakec" style="--c:${C[w[1][k]]}"><span class="kicker">${h}</span><b>${I[w[1][k]]}</b></div>`).join("")}</div></div></div>
  <p class="note extra">This three-part picture (storage, management, analytics) is the usual way to draw a lakehouse.</p>`};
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
   <div class="dm-two">${tab(REG.slice(1),REG[0])}<div>${tab(rows,[...CUS[0],"CountryRegion"])}</div></div><p class="dm-cap">${join==="inner"?"Inner join keeps only customers whose Country is found in the lookup (Japan and blank are dropped).":"Left outer join keeps every customer; unmatched ones get an empty CountryRegion."} The output has all customer columns plus CountryRegion.</p>`}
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
 const D=[["Dim_Date",0x7C98FF,[-4.2,0,-2.4],["Date_ID (PK)","Day, Month, Quarter, Year"],"Hierarchy: year › quarter › month › day."],["Dim_Product",0xB79CFF,[4.2,0,-2.4],["Product_ID (PK)","Name, Category, Brand"],"Descriptive, textual context."],["Dim_Store",0x8FD694,[-4.2,0,2.6],["Store_ID (PK)","City, State, Region"],"Hierarchy: region › state › city."],["Dim_Customer",0xF2727F,[4.2,0,2.6],["Customer_ID (PK)","Name, Segment, Age group"],"Whether to keep the name depends on need, storage and source."]];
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


NL.start([["#st-layers",buildLayers],["#st-star",buildStar],["#st-cube",buildCube]]);


/* ---------- pictures and games made for the new page ---------- */
hbars("#f-full",[["Rows copied",1000000,"1,000,000"]],0,{max:1000000,c:"var(--orange)",L:96,R:96});
hbars("#f-cdc",[["Rows copied",2000,"2,000"]],0,{max:1000000,L:96,R:96});
boxes("#f-twocopies",[["Data lake","raw files, ML"],["Warehouse","reports"]],"→");
boxes("#f-onecopy",[["Lakehouse","raw files, tables, ML and reports",1]]);
{const b=(t,c,on)=>`<div class="${on?"on":""}"><b>${t}</b><small>${c}</small></div>`;$("#f-star").innerHTML=`<div class="m-star">${b("Dim_Date","Date_ID (PK)<br>Day, Month, Quarter, Year")}${b("Fact_Sales","Date_ID, Book_ID, Store_ID (FK)<br><b>Quantity, Sales amount</b><br>Grain: one book on one receipt",1)}${b("Dim_Store","Store_ID (PK)<br>City, State")}${b("Dim_Book","Book_ID (PK)<br>Title, Author, Genre")}</div>`}
lazy("g-layers",()=>orderGame("#g-layers",[["Source","Data is read where it is created.","Where does data start?"],["Staging","Raw data waits and gets its first checks.","Raw data needs a waiting room first."],["ETL","It is cleaned, joined and reshaped.","It has arrived. Now it must be cleaned."],["Storage","The clean history is kept.","Clean data needs a permanent home."],["Presentation","It gets business names and data marts.","Users need friendly names before they can read it."],["Access","People see it in BI tools and APIs.",""]],"Metadata and monitoring stand beside the whole stack."));
lazy("g-infra",()=>matchGame("#g-infra",[["Scalability","Data doubles every year"],["Performance","A report takes four minutes, and users give up"],["Security","A contractor can open the salary table"],["Cost","Half of the reserved capacity is never used"],["High availability","A server fails, and the dashboard must stay up"],["Technology choices","The BI tool cannot connect to the new database"]]));
lazy("g-olap",()=>stepQuiz($("#g-olap"),[["Show me only the third quarter.","Slice","One dimension, time, is fixed at one value."],["Laptops and phones, in Penang and Johor, for Q1 and Q2.","Dice","Several dimensions are limited, so a smaller cube remains."],["I do not need states. Give me the whole country.","Roll-up","From states to country is a higher level."],["Q4 looks strange. Show me October, November and December.","Drill-down","From quarter to months is more detail."],["Show daily sales, not monthly.","Drill-down","Days are more detailed than months."]].map(([q,a,e])=>{const o=["Slice","Dice","Roll-up","Drill-down"];return{q,o,a:o.indexOf(a),e}}),{label:"Request",end:()=>"Fix one value: slice. Limit several: dice. Fewer rows: roll-up. More rows: drill-down."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["Staging","Raw data, kept for a short time",""],["Data mart","A small warehouse for one department",""],["Galaxy","Several fact tables that share dimensions",""],["Grain","What one row of the fact table means",""],["Lineage","The path from source to report",""],["CDC","Loads only the rows that changed",""],["Semantic layer","Everyday names for technical columns",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
const QC={
"ar-layers": [
"Which layer holds raw data temporarily and runs the first quality checks?",
[
"Presentation",
"Staging",
"Access",
"Storage"
],
1,
"Staging is the waiting room: raw data lands there and gets its first checks."
],
"ar-why": [
"Auto-scaling in Snowflake or BigQuery belongs to which reason for layering?",
[
"Organisation & management",
"Scalability & performance",
"Security",
"Flexibility"
],
1,
"Auto-scaling adds capacity when it is needed, which is about scalability and performance."
],
"ar-flow": [
"Where does CDC (change data capture) help?",
[
"Source layer only",
"Storage layer: incremental loads",
"Presentation layer",
"Access layer"
],
1,
"CDC finds only the rows that changed, so the storage layer can be loaded in small steps."
],
"ar-infra": [
"Redundancy, backups and recovery mechanisms address…",
[
"Cost",
"High availability & disaster recovery",
"Technology choice",
"Performance"
],
1,
"Backups, redundancy and recovery keep the warehouse available when something breaks."
],
"ar-star": [
"Showing only Q2 of the sales cube is a…",
[
"Roll-up",
"Slice",
"Drill-down",
"Join"
],
1,
"Fix one dimension at one value."
],
"ar-draw": [
"In the bookshop star, 'Genre' belongs in…",
[
"The fact table",
"The book (product) dimension",
"The date dimension",
"The store dimension"
],
1,
"Genre describes a book. It is not a number you add up, so it goes in the book dimension."
],
"ar-lakehouse": [
"A lakehouse unifies…",
[
"Only backups",
"Storage, management and analytics with lake flexibility and warehouse performance",
"OLTP and spreadsheets",
"Tokens and APIs"
],
1,
"A lakehouse puts storage, management and analytics on one platform."
],
"ar-talend": [
"Which Talend component keeps only rows where Email is not empty?",
[
"tLogRow",
"tFilterRow",
"tMap",
"tFileInputDelimited"
],
1,
"tFilterRow tests each row against a condition and passes on only the rows that meet it."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"Why divide a DW architecture into layers?",
[
"To manage complexity, scalability, maintenance and performance",
"To increase cost",
"To avoid ETL",
"To store less data"
],
0,
"Each layer can be managed, scaled and secured by itself."
],
[
"Which is a modern streaming data layer tool?",
[
"Kafka",
"Excel",
"Docker",
"Tableau"
],
0,
"Kafka and Amazon Kinesis both move events as a live stream."
],
[
"Delta Lake and Apache Hudi belong to the…",
[
"Lakehouse layer",
"Presentation layer",
"Source layer",
"Access layer"
],
0,
"Delta Lake and Apache Hudi add tables and transactions on top of lake files."
],
[
"Microservices for modular DW management are deployed via…",
[
"Containers (Docker, Kubernetes)",
"Punch cards",
"Star schemas",
"Data marts"
],
0,
"Organisation & management."
],
[
"Serverless architecture means…",
[
"Users manage all servers",
"The cloud provider manages resources and you pay for actual consumption",
"No data is stored",
"Only on-premise"
],
1,
"Servers still exist, but the provider runs them, and you pay only for use."
],
[
"Which layer temporarily holds raw extracted data for transformation and first quality checks?",
[
"Staging layer",
"Presentation layer",
"Access layer",
"Metadata layer"
],
0,
"The staging layer is temporary storage for raw data before it is transformed."
],
[
"Change Data Capture (CDC) enables…",
[
"Efficient incremental loads by capturing changes",
"Full reloads only",
"Encryption",
"Dashboard design"
],
0,
"CDC finds only the rows that changed, so a load does not have to copy everything."
],
[
"A semantic layer and data marts belong to the…",
[
"Presentation layer",
"Source layer",
"Staging layer",
"ETL layer"
],
0,
"Both make data easy to use for business people, which is the job of the presentation layer."
],
[
"Talend Administration Center (TAC) provides…",
[
"Centralised management and monitoring of integration tasks",
"Data mining models",
"A star schema",
"Cloud storage"
],
0,
"TAC is the control room for Talend jobs: one place to manage and watch them."
],
[
"Fine-grained role-based access control uses tools like…",
[
"AWS IAM, Microsoft Entra ID (once Azure AD)",
"Kafka, Kinesis",
"Hudi, Delta",
"tMap, tLogRow"
],
0,
"Security & access control."
],
[
"Which is NOT one of the six infrastructure considerations?",
[
"Scalability",
"High availability and disaster recovery",
"Cost",
"Scope creep"
],
3,
"Scope creep is a project risk. The six considerations are scalability, performance, security, cost, high availability with recovery, and technology."
],
[
"A star schema's fact table contains…",
[
"Descriptive text like product names",
"Quantitative data and foreign keys to dimensions",
"Only primary keys",
"Unstructured data"
],
1,
"The fact table holds the numbers and the keys that point to the dimensions."
],
[
"Star schemas are fast because they are…",
[
"Highly normalised",
"Denormalised with fewer joins",
"Stored as text files",
"Unindexed"
],
1,
"Fewer joins mean less work for each query."
],
[
"A subset of a warehouse for one business area is a…",
[
"Data mart",
"Data lake",
"Fact table",
"Staging area"
],
0,
"A data mart serves one area, such as marketing. It is usually a star schema."
],
[
"Several star schemas sharing dimensions form a…",
[
"Galaxy (fact constellation)",
"Data swamp",
"Single table",
"Lakehouse"
],
0,
"Several fact tables that share dimensions form a galaxy, also called a fact constellation."
],
[
"A time dimension hierarchy might be…",
[
"Year > quarter > month > day",
"Fact > key > row",
"Source > staging > ETL",
"Min > max"
],
0,
"Each level sits inside the one before it, so you can roll up or drill down."
],
[
"The fact table links to dimensions through…",
[
"Foreign keys",
"Comments",
"Indexes only",
"Views"
],
0,
"Each foreign key in the fact table points to a primary key in a dimension."
],
[
"A lakehouse aims to provide…",
[
"The flexibility of lakes and the performance of warehouses",
"Only cheap storage",
"Only OLTP",
"No analytics"
],
0,
"It keeps the lake's cheap, flexible storage and adds the warehouse's speed and order."
],
[
"In Talend, which component reads a CSV file?",
[
"tFileInputDelimited",
"tLogRow",
"tMap",
"tFilterRow"
],
0,
"A CSV is a delimited file, so tFileInputDelimited reads it."
],
[
"To join customers with country regions in Talend you use…",
[
"tMap",
"tLogRow",
"tFileOutputDelimited",
"tFilterRow"
],
0,
"tMap joins a main input with a lookup input and maps the columns to the output."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
