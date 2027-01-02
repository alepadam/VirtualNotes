/* Chapter 5: SEMMA, a path through a data mining project */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots}=DM;
NL2.page({subject:"mine",ch:5});
NL2.stage("#open","mine5");

/* =============================== CHAPTER 5 =============================== */
lazy("se-strip",()=>stepper($("#se-strip"),[
 {t:"Sample",c:COL.teal,b:"<p>Take a <b>representative subset</b> that is faster and cheaper to work with, with the same statistical properties.</p><p class='dm-out'><b>Methods:</b> random, stratified, systematic, cluster, reservoir, distributed (Hadoop, Kafka).</p>"},
 {t:"Explore",c:COL.blue,b:"<p><b>EDA</b>: summary statistics and charts to understand shape, missing values, outliers, relationships and class balance.</p><p class='dm-out'><b>Tools:</b> ydata-profiling, Sweetviz, D-Tale, Tableau, Power BI.</p>"},
 {t:"Modify",c:COL.amber,b:"<p>Prepare the data: <b>cleaning, feature engineering, scaling and encoding, dimensionality reduction</b>.</p><p class='dm-out'><b>Output:</b> a model-ready dataset, ideally built inside a scikit-learn Pipeline.</p>"},
 {t:"Model",c:COL.red,b:"<p>Train algorithms: supervised, unsupervised, semi-supervised, deep learning, reinforcement learning, AutoML.</p><p class='dm-out'><b>Choose by:</b> problem type, data size, interpretability, training speed, feature types.</p>"},
 {t:"Assess",c:COL.purple,b:"<p>Measure how good the model is: confusion matrix, precision, recall, F1, ROC/AUC, cross-validation; then monitor it in production (MLOps).</p><p class='dm-out'><b>Iterative:</b> a weak result sends you back to Sample, Explore or Modify.</p>"}]));

lazy("se-cmp",()=>vsGrid($("#se-cmp"),[{t:"SEMMA",c:COL.teal},{t:"CRISP-DM",c:COL.blue},{t:"KDD",c:COL.amber}],[
 ["Origin","SAS Institute (1996)","Industry consortium: SPSS, Daimler, NCR (work began 1996, version 1.0 in 2000)","Fayyad et al. (1996), academic research"],
 ["Steps","5: Sample, Explore, Modify, Model, Assess","6: Business understanding, Data understanding, Data preparation, Modelling, Evaluation, Deployment","7 in this version: Selection, Preprocessing, Transformation, Data mining, Interpretation, Evaluation, Knowledge"],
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
  [lo,hi].forEach((f,k)=>g+=`<line x1="${x(f)}" x2="${x(f)}" y1="30" y2="${H-40}" stroke="${COL.red}" stroke-dasharray="4 3"/>`+T(k?Math.min(x(f)+4,W-3):Math.max(x(f)-4,3),k?24:12,k?"upper fence "+fx(f,1):"lower fence "+fx(f,1),{a:k?"end":"start",c:COL.red,s:12}));
  g+=`<line x1="${x(Math.min(...inl))}" x2="${x(q1)}" y1="${yb}" y2="${yb}" stroke="${COL.fg}"/><line x1="${x(q3)}" x2="${x(Math.max(...inl))}" y1="${yb}" y2="${yb}" stroke="${COL.fg}"/><rect x="${x(q1)}" y="${yb-22}" width="${x(q3)-x(q1)}" height="44" fill="${al(COL.green,"33")}" stroke="${COL.green}"/><line x1="${x(md)}" x2="${x(md)}" y1="${yb-22}" y2="${yb+22}" stroke="${COL.green}" stroke-width="3"/>`;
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
  p.innerHTML=`<div class="dm-kv"><span>Pearson r</span><b>${fx(r)}</b><span>Spearman ρ</span><b>${fx(rs)}</b></div><p><b>${st[0].toUpperCase()+st.slice(1)} ${Math.abs(r)<.2?"linear relationship":r>0?"positive":"negative"}.</b> Pearson measures <b>linear</b> association and is sensitive to outliers; Spearman uses <b>ranks</b>, so it suits ordinal or skewed data and resists one extreme point.</p><p class="sub">Tick "Add one outlier" and compare how far r and ρ move. Correlation is not causation.</p>`};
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
  D.forEach(d=>{const k=d[0];cnt[k]=(cnt[k]||0)+1;s+=mark(x(d[0]),120-cnt[k]*14,5.2,d[1],d[1]?COL.red:COL.teal)});
  s+=`<line x1="${L}" x2="${W-R}" y1="124" y2="124" stroke="${COL.grid}"/>`;[0,2,4,6,8,10].forEach(v=>s+=T(x(v),138,v,{a:"middle",c:COL.muted,s:10}));s+=T((L+W-R)/2,152,"Monthly calls to support",{a:"middle",c:COL.muted,s:10.5});
  const y=v=>170+(1-v/.5)*(H-196);s+=`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="${COL.grid}"/><line x1="${L}" x2="${W-R}" y1="${y(.5)}" y2="${y(.5)}" stroke="${COL.grid}"/>`+T(L-6,y(0)+4,"0",{a:"end",c:COL.muted,s:10})+T(L-6,y(.5)+4,"0.5",{a:"end",c:COL.muted,s:10});
  s+=`<polyline points="${TH.map(k=>x(k)+","+y(wg(k))).join(" ")}" fill="none" stroke="${COL.amber}" stroke-width="2"/>`+TH.map(k=>`<circle cx="${x(k)}" cy="${y(wg(k))}" r="${k===best?5:3}" fill="${k===best?COL.green:COL.amber}"/>`).join("")+T(W-R,y(.5)-4,"weighted Gini",{a:"end",c:COL.amber,s:10});
  s+=`<line x1="${x(t)}" x2="${x(t)}" y1="14" y2="${H-20}" stroke="${COL.fg}" stroke-width="2"/>`+T(x(t)+(t>6?-5:5),12,"split ≤ "+fx(t,1),{a:t>6?"end":"start",c:COL.fg,s:12,w:700});
  el.innerHTML=svg(W,H,s,{aria:"Gini impurity by split threshold"});const l=D.filter(d=>d[0]<=t),r=D.filter(d=>d[0]>t),lc=l.filter(d=>d[1]).length,rc=r.filter(d=>d[1]).length;
  p.innerHTML=`<div class="controls"><label class="inl">Threshold <input type="range" min="0.5" max="9.5" step="1" value="${t}" data-t aria-label="Split threshold"><b class="mono">${fx(t,1)}</b></label></div>
  <div class="dm-kv"><span>Left (≤ ${fx(t,1)})</span><b>${l.length} · ${lc} churn</b><span>Gini left</span><b>${fx(gini(l),3)}</b><span>Right (&gt; ${fx(t,1)})</span><b>${r.length} · ${rc} churn</b><span>Gini right</span><b>${fx(gini(r),3)}</b><span>Weighted Gini</span><b>${fx(wg(t),3)}</b></div>
  <p>Gini = 1 − p₁² − p₂² (0 = pure). Weighted = (n<sub>L</sub>·G<sub>L</sub> + n<sub>R</sub>·G<sub>R</sub>) ÷ n. ${t===best?`<b style="color:${COL.green}">This is the best split</b> the tree would choose.`:`The best split is at ${fx(best,1)} (the larger dot).`}</p>`;
  p.querySelector("[data-t]").oninput=e=>{t=+e.target.value;draw();p.querySelector("[data-t]").focus()}};draw();onResize(el,draw)});

lazy("se-pick",()=>{const el=$("#se-pick");const M=[["Logistic regression","c","sm","High","Fast, probabilistic output, regulatory compliance"],["Decision tree","cr","sm","Very high","Visual rules, no scaling needed"],["Random forest","cr","ml","Medium","High accuracy, robust to noise and outliers"],["XGBoost / LightGBM","cr","ml","Medium","State of the art on tabular data"],["SVM","c","sm","Low","High-dimensional sparse data (text, genomics)"],["Neural network (DNN)","a","l","Low","Complex non-linear patterns"],["CNN","i","vl","Low","Image, video, spatial patterns"],["LSTM / Transformer","s","l","Low","Sequences, time series, language"]];
 let pt="c",size="sm",interp=false;
 const fitP=m=>({c:["c","cr","a"],r:["cr","a"],i:["i","a"],s:["s","a"]})[pt].includes(m[1]);
 const fitS=m=>({sm:["sm"],ml:["ml"],l:["l","vl"]})[size].includes(m[2]);
 const draw=()=>{el.innerHTML=`<div class="controls"><label class="inl">Problem <select data-p><option value="c" ${pt==="c"?"selected":""}>Classification (tabular)</option><option value="r" ${pt==="r"?"selected":""}>Regression (tabular)</option><option value="i" ${pt==="i"?"selected":""}>Images / video</option><option value="s" ${pt==="s"?"selected":""}>Sequences, text, time series</option></select></label><label class="inl">Data size <select data-s><option value="sm" ${size==="sm"?"selected":""}>Small–medium</option><option value="ml" ${size==="ml"?"selected":""}>Medium–large</option><option value="l" ${size==="l"?"selected":""}>Large / very large</option></select></label><label class="chk"><input type="checkbox" data-i ${interp?"checked":""}> Must be explainable (regulator)</label></div>
  <div class="tbl-wrap"><table class="tbl dm-pick"><thead><tr><th>Model</th><th>Data size</th><th>Interpretability</th><th>Key strength</th></tr></thead><tbody>${M.map(m=>{const ok=fitP(m)&&fitS(m)&&(!interp||/High/.test(m[3]));return`<tr class="${ok?"hit":"dim"}"><td><b>${m[0]}</b></td><td>${{sm:"Small–medium",ml:"Medium–large",l:"Large",vl:"Very large"}[m[2]]}</td><td>${m[3]}</td><td>${m[4]}</td></tr>`}).join("")}</tbody></table></div>${M.some(m=>fitP(m)&&fitS(m)&&(!interp||/High/.test(m[3])))?"":`<p class="bad">No model in this table fits all three choices${interp?": the explainable models are only listed for small–medium tabular data":""}. Relax one condition.</p>`}<p class="sub">Highlighted rows fit your choices. Training speed and feature types also matter.</p>`};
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
 const show=pt=>{info.innerHTML=pt?`<b>Patient</b> ${pt.h} cm · ${pt.w} kg · BP ${pt.bp} mmHg`:"Tap a sphere. Height and colour both show blood pressure."};show(null);
 st.onPick=o=>{meshes.forEach(m=>m.scale.setScalar(m===o?1.7:1));show(o.userData);st.dirty=true};
 flatView(st,'<div class="vz" id="tri-flat" style="min-height:330px"></div>');
 st.onFlatShow=()=>{const f=$("#tri-flat");if(!f)return;const W=svgW(f),H=330,L=40,R=10,top=10,B=34,x=v=>L+(v-148)/44*(W-L-R),y=v=>top+(1-(v-38)/75)*(H-top-B);let s=axes(W,H,{L,R,top,B,x,y,xt:[150,160,170,180,190],yt:[40,60,80,100],xl:"Height (cm)",yl:"Weight (kg)"});
  PAT.forEach(pt=>s+=`<circle cx="${x(pt.h)}" cy="${y(pt.w)}" r="${3+(pt.bp-90)/75*12}" fill="${COL.red}" opacity=".35" stroke="${COL.red}"/>`);s+=T(W-R,top+12,"bubble size = blood pressure",{a:"end",c:COL.muted,s:10});f.innerHTML=svg(W,H,s,{aria:"Bubble chart"})};
 modeSwitch(st,"dmtri","3d")}


NL.start([["#st-tri",buildTri]]);


/* ---------- pictures and games made for the new page ---------- */
$("#f-three").innerHTML=`<div class="tbl-wrap"><table class="tbl m-three"><thead><tr><th></th><th>Goal</th><th>Get and look at data</th><th>Prepare</th><th>Model</th><th>Judge</th><th>Use</th></tr></thead><tbody><tr><td>SEMMA</td><td class="none">not covered</td><td class="on">Sample, Explore</td><td class="on">Modify</td><td class="on">Model</td><td class="on">Assess</td><td class="none">not covered</td></tr><tr><td>CRISP-DM</td><td class="on">Business understanding</td><td class="on">Data understanding</td><td class="on">Data preparation</td><td class="on">Modelling</td><td class="on">Evaluation</td><td class="on">Deployment</td></tr><tr><td>KDD</td><td class="none">partly</td><td class="on">Integration, selection</td><td class="on">Cleaning, transformation</td><td class="on">Data mining</td><td class="on">Pattern evaluation</td><td class="on">Presentation</td></tr></tbody></table></div>`;
boxes("#f-leak",[["All data","100 rows"],["Mean of all","test included",1],["Split","too late"]],"→");
boxes("#f-safe",[["All data","100 rows"],["Split","80 and 20",1],["Mean of the 80","used on both"]],"→");
{const real=[1,0,1,1,0,0,1,0],tr=[[1,0,1,0,0,1,1,0],[1,1,1,1,0,0,0,0],[0,0,1,1,0,0,1,1]],rows=[["Truth",real],...tr.map((t,i)=>["Tree "+(i+1),t]),["Vote",real.map((_,j)=>tr.reduce((s,t)=>s+t[j],0)>1?1:0)]];
 $("#f-forest").innerHTML=`<div class="tbl-wrap m-mini"><table class="tbl"><thead><tr><th>Customer</th>${real.map((_,i)=>`<th>${i+1}</th>`).join("")}<th>Right</th></tr></thead><tbody>${rows.map(([n,r],k)=>`<tr><td>${n}</td>${r.map((v,j)=>`<td class="${k&&v!==real[j]?"poor":k===4?"good":""}">${v?"leaves":"stays"}</td>`).join("")}<td>${k?r.filter((v,j)=>v===real[j]).length+" of 8":""}</td></tr>`).join("")}</tbody></table></div>`}
lazy("g-crisp",()=>orderGame("#g-crisp",[["Business understanding","What does the business want to know?","Begin with the goal."],["Data understanding","What data is there, and how good is it?","You know the goal. Look at the data."],["Data preparation","Clean it and reshape it.","The data is not ready for a model yet."],["Modelling","Train and compare models.","Now the data is ready."],["Evaluation","Does it answer the business question?","A model must be judged before it is used."],["Deployment","People start to use it.",""]],"SEMMA covers the middle four."));
lazy("g-scale",()=>stepQuiz($("#g-scale"),[{q:"Income, with three millionaires among 500 students.",o:["Robust scaling","Min-max scaling","One-hot encoding"],a:0,e:"The median and the IQR ignore the three extreme values."},{q:"T-shirt size: S, M, L, XL.",o:["Ordinal encoding","One-hot encoding","Z-score"],a:0,e:"The order is real, so use it."},{q:"Blood group: A, B, AB, O.",o:["One-hot encoding","Ordinal encoding","Min-max scaling"],a:0,e:"There are few groups and no order."},{q:"Postcode, with 2,800 different values.",o:["Target encoding","One-hot encoding","Robust scaling"],a:0,e:"One-hot would create 2,800 columns. Calculate the target average on the training data only."},{q:"Pixel brightness from 0 to 255, for a neural network.",o:["Min-max scaling","Target encoding","Winsorising"],a:0,e:"The limits are fixed and there are no outliers, so 0 to 1 is ideal."}].map(x=>{const m=shuffle([0,1,2]);return{q:x.q,o:m.map(i=>x.o[i]),a:m.indexOf(0),e:x.e}}),{label:"Column",end:()=>"Ask: number or category? Outliers? A real order? How many categories?"}));
lazy("g-worse",()=>sortGame($("#g-worse"),{buckets:[{k:"r",label:"Recall matters more",sub:"a miss is worse"},{k:"p",label:"Precision matters more",sub:"a false alarm is worse"}],items:[{t:"Screening for cancer",k:"r"},{t:"Spam filter for a law firm",k:"p"},{t:"Finding cracks in aircraft parts",k:"r"},{t:"Blocking a customer's account automatically",k:"p"},{t:"Warning of a flood",k:"r"},{t:"Accusing a student of cheating",k:"p"}],done:"The answer depends on the price of each mistake."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["Stratified sample","Some from every group",""],["Cluster sample","Everyone from a few groups",""],["Type I error","A false alarm",""],["Type II error","A real case was missed",""],["Data leakage","The training has seen the test",""],["Bagging","Each tree gets a different random sample",""],["Concept drift","The meaning of the data has changed",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
lazy("g-anova",()=>{const el=$("#g-anova"),Z=[-1.5,-1,-.7,-.4,-.15,.1,.35,.65,1.05,1.6],z0=mean(Z),Q=Z.map(v=>v-z0);el.innerHTML=`<div class="controls"><label class="inl">Difference of the averages <input type="range" min="0" max="4" step="0.2" value="1"><b class="mono"></b></label><label class="inl">Width of each group <input type="range" min="0.4" max="2" step="0.1" value="1.2"><b class="mono"></b></label></div><div data-p></div><p class="dm-cap" aria-live="polite"></p>`;const[a,b]=$$("input",el);
 const draw=()=>{const d=+a.value,w=+b.value,G=[Q.map(v=>5-d/2+v*w),Q.map(v=>5+d/2+v*w)],m=G.map(mean),M=mean(m),W=svgW(el),x=v=>20+v/10*(W-40);a.nextElementSibling.textContent="RM "+f0(d*1000);b.nextElementSibling.textContent=fx(w,1);const sb=10*m.reduce((s,v)=>s+(v-M)**2,0),sw=G.reduce((s,g,i)=>s+g.reduce((t,v)=>t+(v-m[i])**2,0),0)/18,F=sb/sw;el.querySelector("[data-p]").innerHTML=svg(W,150,G.map((g,i)=>g.map(v=>mark(x(v),42+i*56,6,i,i?"var(--orange)":"var(--accent)")).join("")+`<line x1="${x(m[i])}" x2="${x(m[i])}" y1="${24+i*56}" y2="${60+i*56}" stroke="var(--ink)" stroke-width="3"/>`+T(20,18+i*56,i?"Paid back":"Did not pay",{c:"var(--muted)"})).join("")+[0,2,4,6,8,10].map(v=>T(x(v),144,v+"k",{a:"middle",c:"var(--muted)"})).join(""),{aria:"Two groups of incomes"});el.querySelector("p").innerHTML=`<b>F = between the groups ÷ inside the groups = ${fx(sb)} ÷ ${fx(sw)} = ${fx(F,1)}.</b> ${F>4.41?"Above 4.41: with 20 customers in two groups, chance alone gives this in less than 5% of cases. Keep the feature.":"Below 4.41: this could easily be chance. Income helps little here."}`};a.oninput=b.oninput=draw;onResize(el,draw);draw()});
lazy("g-filter",()=>stepQuiz($("#g-filter"),[{q:"Income in RM, and loan paid back or not.",o:["ANOVA F-test","Chi-square test","Correlation"],a:0,e:"A number and a category."},{q:"Type of job, and loan paid back or not.",o:["Correlation","Chi-square test","ANOVA F-test"],a:1,e:"Two categories, so use a cross table."},{q:"House size, and price.",o:["Chi-square test","ANOVA F-test","Correlation"],a:2,e:"Two numbers."},{q:"Temperature and power use: high when it is cold and when it is hot.",o:["Correlation","Mutual information","Chi-square test"],a:1,e:"The link is a curve. The correlation can be near 0."}],{label:"Pair",end:()=>"First the types, then the test."}));

const QC={
"se-intro": [
"Which framework has the strongest business context?",
[
"SEMMA",
"CRISP-DM",
"KDD",
"All equal"
],
1,
"CRISP-DM begins with business understanding. SEMMA starts at the sample, and KDD at the data."
],
"se-sample": [
"From 10,000 records you want 500 by systematic sampling. k =",
[
"5",
"20",
"50",
"500"
],
1,
"k = N ÷ n = 10,000 ÷ 500 = 20, so you take every 20th record."
],
"se-explore": [
"Q1 = 20, Q3 = 40. Upper outlier fence?",
[
"60",
"70",
"80",
"50"
],
1,
"IQR = 40 − 20 = 20. Upper fence = 40 + 1.5 × 20 = 70."
],
"se-modify": [
"Which scaling is least affected by extreme outliers?",
[
"Min-max",
"Z-score",
"Robust",
"None"
],
2,
"Robust scaling uses the median and the IQR, which a few extreme values hardly move."
],
"se-model": [
"Random forest reduces overfitting mainly through…",
[
"Pruning only",
"Bagging and random feature subsets",
"Normalisation",
"One-hot encoding"
],
1,
"Many trees on different samples and features make different mistakes, and voting cancels many of them."
],
"se-assess": [
"Lowering the threshold usually…",
[
"Raises recall and false positives",
"Lowers recall",
"Changes nothing",
"Raises precision always"
],
0,
"A lower threshold calls more cases positive. You catch more real ones, and raise more false alarms."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"SEMMA stands for…",
[
"Sample, Explore, Modify, Model, Assess",
"Select, Extract, Merge, Mine, Analyse",
"Sort, Evaluate, Map, Mine, Act",
"Sample, Estimate, Measure, Model, Act"
],
0,
"Sample, Explore, Modify, Model, Assess."
],
[
"SEMMA was developed by…",
[
"IBM",
"SAS Institute",
"SPSS consortium",
"Google"
],
1,
"For SAS Enterprise Miner."
],
[
"Which framework starts with business understanding and ends with deployment?",
[
"SEMMA",
"CRISP-DM",
"KDD",
"Kimball"
],
1,
"CRISP-DM has six phases, from business understanding to deployment."
],
[
"Every element has an equal, independent chance of selection in…",
[
"Stratified sampling",
"Random sampling",
"Cluster sampling",
"Systematic sampling"
],
1,
"In simple random sampling every element has the same chance, whatever the others do."
],
[
"To keep each year group in proportion, use…",
[
"Stratified sampling",
"Convenience sampling",
"Reservoir sampling",
"Systematic sampling"
],
0,
"Strata are groups. Sampling from each one keeps the proportions."
],
[
"Systematic sampling interval k =",
[
"N × n",
"N ÷ n",
"n ÷ N",
"√N"
],
1,
"Population ÷ sample size."
],
[
"A risk of systematic sampling is…",
[
"Periodicity",
"Too much memory",
"Needs labels",
"Cannot be distributed"
],
0,
"If the list has a repeating pattern that matches k, you always pick the same kind of record."
],
[
"Fixed-size random sampling from a stream of unknown length is…",
[
"Reservoir sampling",
"Cluster sampling",
"Stratified sampling",
"Bootstrap"
],
0,
"Reservoir sampling (Algorithm R) keeps k records and replaces them with falling probability."
],
[
"Sample size n = Z²p(1−p)/e² with Z = 1.96, p = 0.5, e = 0.05 is about…",
[
"196",
"385",
"1,000",
"96"
],
1,
"0.9604/0.0025 = 384.16 → 385."
],
[
"Which measure of centre is robust to outliers?",
[
"Mean",
"Median",
"Range",
"Variance"
],
1,
"The median depends on position and not on size, so one huge value hardly moves it."
],
[
"IQR outlier fences are…",
[
"Mean ± 3 SD",
"Q1 − 1.5·IQR and Q3 + 1.5·IQR",
"Min and max",
"Q2 ± IQR"
],
1,
"The fences lie 1.5 times the IQR below Q1 and above Q3."
],
[
"A scatter plot is a ___ visualisation.",
[
"Univariate",
"Bivariate",
"Trivariate",
"Nullity"
],
1,
"A scatter plot shows two variables, one on each axis."
],
[
"A bubble chart can show ___ variables.",
[
"One",
"Two",
"Three",
"None"
],
2,
"It uses the x position, the y position and the size of the bubble."
],
[
"Min-max normalisation maps values to…",
[
"Mean 0, SD 1",
"[0, 1]",
"Median 0",
"Ranks"
],
1,
"The smallest value becomes 0 and the largest becomes 1."
],
[
"Which scaler uses the median and IQR, resisting outliers?",
[
"Min-max",
"Z-score",
"Robust scaler",
"One-hot"
],
2,
"The median and the IQR are not moved by a few extreme values."
],
[
"One-hot encoding a feature with 1,000 categories risks…",
[
"The curse of dimensionality",
"Implied order",
"Data leakage only",
"Nothing"
],
0,
"It would create 1,000 mostly empty columns. Target encoding is one alternative."
],
[
"LASSO and random forest importance are ___ feature selection.",
[
"Filter",
"Wrapper",
"Embedded",
"Manual"
],
2,
"The selection happens inside the training of the model itself."
],
[
"Recall =",
[
"TP ÷ (TP + FP)",
"TP ÷ (TP + FN)",
"(TP + TN) ÷ total",
"2PR ÷ (P + R)"
],
1,
"Of all real positives, how many did we find? The bottom line is TP + FN."
],
[
"A false negative is a…",
[
"Type I error",
"Type II error",
"True alarm",
"Correct rejection"
],
1,
"The model missed something real. A false positive is a Type I error."
],
[
"AUC = 0.5 means…",
[
"A perfect classifier",
"No better than random",
"Excellent",
"Overfitting"
],
1,
"0.5 is what tossing a coin gives. 1.0 is perfect."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
