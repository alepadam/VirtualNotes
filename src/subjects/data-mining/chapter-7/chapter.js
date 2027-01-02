/* Chapter 7: Missing data, what to do with the gaps */
{const {$,esc,K,store,reduced,sleep,start,C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener}=NL;
const {$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots}=DM;
NL2.page({subject:"mine",ch:7});
NL2.stage("#open","mine7");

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
 const draw=()=>{const M=build(),W=svgW(el),cw=Math.min(64,(W-60)/6),H=40*7+60;let s="";C.forEach((c,j)=>s+=T(40+j*cw+cw/2,14,cw<50?["temp","hum","press","wind","rain","pm"][j]:c,{a:"middle",s:10.5,c:COL.muted}));
  M.forEach((row,i)=>row.forEach((ms,j)=>s+=`<rect x="${40+j*cw+2}" y="${22+i*7}" width="${cw-4}" height="7" fill="${ms?"var(--sheet)":"var(--c-sky)"}" stroke="${ms?"var(--rule)":"none"}" stroke-width=".6"/>`));s+=T(34,26,"1",{a:"end",c:COL.muted,s:9})+T(34,22+40*7,"40",{a:"end",c:COL.muted,s:9});
  const cnt=C.map((_,j)=>M.filter(r=>!r[j]).length);cnt.forEach((n,j)=>{s+=`<rect x="${40+j*cw+6}" y="${H-28}" width="${(cw-12)*n/40}" height="10" fill="${COL.sky}"/>`+T(40+j*cw+cw/2,H-6,n+"/40",{a:"middle",s:9.5,c:COL.muted})});
  const nc=(a,b)=>pearson(M.map(r=>+r[a]),M.map(r=>+r[b]));
  el.innerHTML=svg(Math.min(W,40+6*cw+10),H,s,{aria:"Nullity matrix"})+`<p class="dm-cap">${m==="mcar"?`<b>Random gaps:</b> empty cells are scattered with no pattern, typical of MCAR. Nullity correlation temp–humidity = ${fx(nc(0,1))} (near 0).`:`<b>Sensor outage block:</b> rows 15–24 lose four sensors together. Aligned empty blocks suggest MAR (it depends on an observed event, the outage). Nullity correlation temp–humidity = ${fx(nc(0,1))} (near +1).`} The bars underneath are missingno's bar plot: non-null counts.</p>`};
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
  <div class="dm-rec2">${hits.length?hits.map(r=>`<p><b>${esc(r[3])}</b><small>row: ${r[0]} · ${r[1]} · ${r[2]}</small></p>`).join(""):`<p><b>No row of this table matches exactly.</b><small>${rate==="30to50"?"The table jumps from 5–30% to above 50%. Treat 30–50% with care: multivariate imputation (MICE/KNN) if the feature matters, and check with an expert whether to drop it.":"Try a nearby combination; the closest rows are shown in the table below."}</small></p>`}</div>
  <div class="tbl-wrap"><table class="tbl dm-pick"><thead><tr><th>Missing rate</th><th>Mechanism</th><th>Data type</th><th>Recommended strategy</th></tr></thead><tbody>${R.map(r=>`<tr class="${hits.includes(r)?"hit":"dim"}">${r.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`};
 el.addEventListener("change",e=>{const t=e.target;if(t.matches("[data-r]"))rate=t.value;if(t.matches("[data-m]"))mech=t.value;if(t.matches("[data-t]"))type=t.value;draw()});draw()});



/* ---------- pictures and games made for the new page ---------- */
lazy("g-mech",()=>stepQuiz($("#g-mech"),[["A laboratory drops a tray, and 12 random blood samples are lost.",0,"The accident does not depend on any value."],["Men answer the question about depression less often. Gender is known for everybody.",1,"The gap depends on gender, which you can see."],["People with severe depression do not return for the second interview, and nothing recorded before shows it.",2,"The gap depends on the value you wanted to measure."],["A river sensor stops sending during heavy rain. The rain is recorded by another station.",1,"The reason, rain, is in another column."],["A scale shows an error for everything above 150 kg.",2,"The value itself causes the gap."],["A battery is empty in one of 40 sensors, at a random moment.",0,"Nothing in the data explains it."]].map(([q,a,e])=>({q,o:["MCAR","MAR","MNAR"],a,e})),{label:"Case",end:()=>"What does the gap depend on: nothing, something you see, or the hidden value?"}));
lazy("g-drop",()=>guessGame("#g-drop",{q:"You delete every row with at least one gap. What share of the rows is left?",min:0,max:100,step:1,start:95,unit:"%",answer:60,shown:"about 60%",why:"A row survives only if all 10 values are there: 0.95 multiplied by itself 10 times is 0.60. You throw away 40% of the rows, although only 5% of the values are missing."}));
NL2.plot("#f-spike",w=>{const H=188,X=v=>14+(v-18)/30*(w-28),y=H-62;let g=`<line x1="10" x2="${w-10}" y1="${y+9}" y2="${y+9}" stroke="var(--rule)" stroke-width="1.5"/>`;[20,22,24,30,34,40,44,46].forEach(v=>g+=mark(X(v),y,6,0,"var(--accent)"));for(let i=0;i<4;i++)g+=mark(X(32.5),y-i*17-(i?0:0)-2,6,1,"var(--orange)");[20,30,40].forEach(v=>g+=`<text x="${X(v)}" y="${y+28}" text-anchor="middle">${v}</text>`);g+=`<text x="${w-10}" y="${H-1}" text-anchor="end">Income in hundred ringgit</text><text class="k" x="${X(32.5)+14}" y="${y-46}">4 filled with the mean</text><text x="${X(18)}" y="${y-18}">8 real</text>`;return NL2.svg(w,H,g,"Eight real incomes spread from 20 to 46, and four filled values in a pile at 32.5")});
boxes("#f-use1",[["2% missing","lost by accident"],["Fill the median","done",1]],"→");
boxes("#f-use2",[["Flag","was_missing = 1",1],["Fill the median","so the model runs"]],"→");
miniTable("#f-noscale",{head:["","Age","Salary","Distance"],rows:[["A","31","5,400","400"],["B","60","5,050","58"]],hi:[[1,3]],bad:[]});
miniTable("#f-scale",{head:["","Age","Salary","Distance"],rows:[["A","0.03","0.05","0.06"],["B","0.75","0.01","0.75"]],hi:[[0,3]],bad:[]});
lazy("g-mice",()=>{const el=$("#g-mice"),N=["Aina","Ben","Chen","Devi","Eli","Farah"],h0=[150,160,170,180,null,165],w0=[50,58,null,78,85,62];let h,w,r,log;
 const fit=(x,y)=>{const mx=mean(x),my=mean(y);let a=0,b=0;x.forEach((v,i)=>{a+=(v-mx)*(y[i]-my);b+=(v-mx)**2});return[my-a/b*mx,a/b]};
 const init=()=>{h=h0.map(v=>v??mean(h0.filter(q=>q!==null)));w=w0.map(v=>v??mean(w0.filter(q=>q!==null)));r=0;log=[[w[2],h[4]]];draw()};
 const step=()=>{let i=[0,1,3,4,5],f=fit(i.map(k=>h[k]),i.map(k=>w[k]));w[2]=f[0]+f[1]*h[2];i=[0,1,2,3,5];f=fit(i.map(k=>w[k]),i.map(k=>h[k]));h[4]=f[0]+f[1]*w[4];r++;log.push([w[2],h[4]]);draw()};
 const draw=()=>{const d=r?Math.max(Math.abs(log[r][0]-log[r-1][0]),Math.abs(log[r][1]-log[r-1][1])):99;el.innerHTML=`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Person</th><th>Height (cm)</th><th>Weight (kg)</th></tr></thead><tbody>${N.map((n,i)=>`<tr><td>${n}</td><td class="${i===4?"good":""}">${fx(h[i],i===4?1:0)}</td><td class="${i===2?"good":""}">${fx(w[i],i===2?1:0)}</td></tr>`).join("")}</tbody></table></div><div class="controls"><button class="btn primary" type="button" data-a="s"${d<.05?" disabled":""}>One more round</button><button class="btn ghost" type="button" data-a="r">Start again</button></div><div aria-live="polite"><p class="dm-cap">${r?`Round ${r}: Chen's weight ${fx(log[r-1][0],1)} → <b>${fx(log[r][0],1)}</b>, Eli's height ${fx(log[r-1][1],1)} → <b>${fx(log[r][1],1)}</b>. ${d<.05?"The numbers have settled. A full MICE adds a little randomness and repeats all of this 5 to 10 times.":"Each better value helps the other one."}`:"Round 0: both gaps hold the column mean. Eli weighs the most and has an average height. That does not fit."}</p></div>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const k=b.dataset.a;k==="s"?step():init();(el.querySelector(`[data-a=${k}]:not([disabled])`)||el.querySelector("[data-a=r]")).focus()});init()});
hbars("#f-tit",[["Mean",13.8,"13.8 years"],["KNN",11.2,"11.2 years"],["MICE",9.7,"9.7 years"]],2,{max:15,L:64,R:92});
lazy("g-six",()=>orderGame("#g-six",[["Profile","How many gaps, in which form?","You have to find the gaps first."],["Diagnose","MCAR, MAR or MNAR?","You found them. Ask why."],["Flag","Add an indicator column.","Mark the gaps before they disappear."],["Impute","Fill them, inside a pipeline.","Now they may be filled."],["Validate","Compare errors, spread and model.","Did it work?"],["Document","Write down what you did.",""]],"Flag before you impute, because afterwards nobody can see where the gaps were."));
miniTable("#f-null",{head:["Sale","Amount"],rows:[["1","100"],["2","200"],["3","NULL"],["AVG","150"]],hi:[[3,1]],bad:[]});
miniTable("#f-zero",{head:["Sale","Amount"],rows:[["1","100"],["2","200"],["3","0"],["AVG","100"]],hi:[],bad:[[2,1],[3,1]]});
lazy("g-dw",()=>stepQuiz($("#g-dw"),[{q:"A sale has no customer number, because the customer paid in cash.",o:["Point to the 'Unknown customer' row","Leave the foreign key empty","Delete the sale"],a:0,e:"The sale is real. With an Unknown row it stays in every total."},{q:"A sensor sent no temperature for one hour.",o:["Store NULL","Store 0","Store −999"],a:0,e:"0 °C is a real temperature, and −999 would ruin the average."},{q:"A payment arrives without a transaction number, which is the required key.",o:["Send it to the reject queue with a reason","Make up a number","Ignore it"],a:0,e:"Somebody must look at it. It is neither lost nor invented."},{q:"An analyst fills missing ages with KNN.",o:["Store them with a flag and the method","Overwrite the empty values silently","Store only the average"],a:0,e:"Later users must be able to see which ages were measured and which were calculated."}].map(x=>{const m=shuffle([0,1,2]);return{q:x.q,o:m.map(i=>x.o[i]),a:m.indexOf(0),e:x.e}}),{label:"Gap",end:()=>"The warehouse says honestly what it does not know."}));
lazy("g-mix",()=>matchGame("#g-mix",shuffle([["MCAR","The gap depends on nothing",""],["MAR","The gap depends on a column you can see",""],["MNAR","The gap depends on the hidden value",""],["Sentinel","A fake value such as −999",""],["Listwise deletion","Drops the entire row",""],["MICE","Predicts each column from the others in rounds",""],["NRMSE","An error without a unit",""],["Rubin's rules","Combine several filled versions",""]]).slice(0,5),"All pairs cleared."));


/* ---------- quick checks and the chapter quiz ---------- */
const ask=([q,o,a,why])=>{const m=shuffle(o.map((_,i)=>i));return{q,a:m.map(i=>o[i]),ok:m.indexOf(a),why}};
lazy("g-night",()=>{const el=$("#g-night"),V=[.8,.7,.6,.7,1,1.6,2.3,2.6,2.4,2,1.5,.8,.35,.3,.3,.3,.3,.4,.9,1.4,1.1,.7,.6,.6],N=[1.3,.9,.4,.3,.35,.3,.3,.4],M={none:["Leave it out",i=>0,"The sum is too small, but honest if you write: 8 hours are missing."],ff:["Forward fill",i=>2,"The evening value runs through the whole night."],li:["Interpolate",i=>2+(.9-2)*(i+1)/9,"Better, but a straight line does not know that people sleep."],nb:["Same hours last night",i=>N[i],"The house had almost the same night before. The daily pattern helps."]};let k="ff";const real=V.reduce((a,b)=>a+b,0);
 const draw=()=>{const W=svgW(el),H=220,w=(W-44)/24,y=v=>185-v/3*170,F=V.map((v,i)=>i>9&&i<18?M[k][1](i-10):v),s=F.reduce((a,b)=>a+b,0),d=s/real-1;el.innerHTML=`<div class="controls" role="group" aria-label="Repair">${Object.keys(M).map(q=>`<button type="button" class="btn${q===k?" on":""}" data-k="${q}" aria-pressed="${q===k}">${M[q][0]}</button>`).join("")}</div>`+svg(W,H,[0,1,2,3].map(v=>`<line x1="36" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/>`+T(30,y(v)+4,v,{a:"end",c:"var(--muted)"})).join("")+F.map((v,i)=>{const g=i>9&&i<18;return`<rect x="${36+i*w+1}" y="${y(v)}" width="${w-2}" height="${185-y(v)}" fill="${g?"var(--orange)":"var(--accent)"}"/>`+(g?`<line x1="${36+i*w}" x2="${36+(i+1)*w}" y1="${y(V[i])}" y2="${y(V[i])}" stroke="var(--ink)" stroke-width="2.5"/>`:"")}).join("")+[0,6,12,18].map(i=>T(36+i*w,204,String((12+i)%24).padStart(2,"0")+":00",{c:"var(--muted)"})).join(""),{aria:"Power of a house for 24 hours"})+`<p class="dm-cap" aria-live="polite">Height: kW. Orange: filled. Black lines: the truth, which the analyst cannot see.<br>Sum: <b>${fx(s,1)} kWh</b> instead of ${fx(real,1)}, an error of <b>${d>0?"+":""}${pct(d,0)}</b>. ${M[k][2]}</p>`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){k=b.dataset.k;draw();const x=el.querySelector(`[data-k="${k}"]`);x&&x.focus({preventScroll:true})}});onResize(el,draw);draw()});
lazy("g-iot",()=>stepQuiz($("#g-iot"),[{q:"Every evening from 19:00 to 22:00, about 15% of the values are missing.",o:["Crowded Wi-Fi","Empty battery","Wrong clock"],a:0,e:"The hour of the day explains it. So it is MAR."},{q:"The oven sensor is empty whenever the oven is hotter than 300 °C.",o:["Full buffer","The value is above its limit","New firmware"],a:1,e:"The hidden value is the reason: MNAR."},{q:"At 02:00 the field “hum” disappears for all devices at once.",o:["All batteries are empty","Weak radio","New firmware renamed the field"],a:2,e:"All at once and for ever: that is a change in the software."},{q:"After joining two tables, one has values at 10:00 and the other at 18:00.",o:["A time zone problem","Empty battery","Full buffer"],a:0,e:"Eight hours: one device writes UTC and the other Malaysian time."}],{label:"Pattern",end:()=>"The pattern of the gap tells you its cause."}));

const QC={
"md-iot":["A sensor was silent for 8 hours. Why is forward fill risky?",["It is slow","It repeats one old value for the whole time","It needs a neural network","It deletes rows"],1,"The last value may be an evening peak."],
"md-what": [
"Which missing form does df.isnull() NOT catch by default?",
[
"NaN",
"None",
"−999",
"pd.NA"
],
2,
"Sentinels must be replaced with NaN first."
],
"md-mech": [
"Under which mechanism is listwise deletion unbiased?",
[
"MCAR",
"MAR",
"MNAR",
"All"
],
0,
"Under MCAR the deleted rows are a random part of the data, so the rest is still a fair picture."
],
"md-viz": [
"Aligned horizontal blocks of white in a nullity matrix suggest…",
[
"MCAR",
"MAR (a shared cause)",
"No missing data",
"Duplicates"
],
1,
"Whole blocks missing together point to a shared cause, such as one form or one branch."
],
"md-impute": [
"Before KNN imputation you must…",
[
"Scale features",
"Delete rows",
"Use the test set",
"Encode the target"
],
0,
"KNN measures distance. Without scaling, the feature with the largest numbers decides everything."
]
};
for(const k in QC)NL2.quiz("#qc-"+k,[ask(QC[k])]);
const QZ=[
[
"Missingness that depends on nothing is…",
[
"MCAR",
"MAR",
"MNAR",
"NaN"
],
0,
"Completely at random: neither the known data nor the missing value explains the gap."
],
[
"Younger respondents skip a chronic-disease question (age is recorded). This is…",
[
"MCAR",
"MAR",
"MNAR",
"Not missing"
],
1,
"The gaps depend on age, which was recorded, so it is MAR."
],
[
"High earners refuse to report salary. This is…",
[
"MCAR",
"MAR",
"MNAR",
"Pairwise"
],
2,
"Depends on the missing value."
],
[
"Which mechanism can be tested with Little's test?",
[
"MCAR",
"MAR",
"MNAR",
"None"
],
0,
"Little's test checks whether the gaps look completely random. MAR and MNAR cannot be told apart from the data alone."
],
[
"Listwise deletion is unbiased only under…",
[
"MCAR",
"MAR",
"MNAR",
"All"
],
0,
"Only then are the remaining rows a fair sample of all rows."
],
[
"A sentinel value like −999…",
[
"Is detected by isnull()",
"Distorts the mean unless masked",
"Means zero",
"Is always valid"
],
1,
"The computer treats −999 as a real number until you replace it."
],
[
"Who formalised MCAR/MAR/MNAR in 1976?",
[
"Rubin",
"Codd",
"Inmon",
"Kimball"
],
0,
"Donald Rubin described the framework in Biometrika in 1976."
],
[
"The EM algorithm was published in 1977 by…",
[
"Dempster, Laird & Rubin",
"van Buuren & Oudshoorn",
"Yoon et al.",
"Fayyad et al."
],
0,
"Dempster, Laird and Rubin published it in 1977."
],
[
"MICE stands for…",
[
"Multiple Imputation by Chained Equations",
"Mean Imputation of Continuous Entries",
"Model Integration for Clean Estimates",
"Multi-Index Clustering"
],
0,
"Each column with gaps gets its own equation, and they are solved in a chain."
],
[
"Before KNN imputation you should…",
[
"Scale the features",
"Delete all rows",
"One-hot encode the target",
"Nothing"
],
0,
"Otherwise large-range features dominate."
],
[
"Mean imputation tends to…",
[
"Increase variance",
"Underestimate variance and weaken correlations",
"Fix MNAR",
"Be the gold standard"
],
1,
"Many identical values in the middle make the data look less spread out than it is."
],
[
"missingno's heatmap shows…",
[
"Nullity correlation between columns",
"Feature importance",
"ROC curve",
"Clusters"
],
0,
"It shows whether two columns tend to be empty in the same rows."
],
[
"Which imputer is called the gold standard for MAR tabular data?",
[
"Mean",
"MICE",
"Listwise deletion",
"Constant"
],
1,
"MICE uses the other columns and shows the uncertainty by making several filled data sets."
],
[
"NRMSE =",
[
"RMSE ÷ SD of the true values",
"MAE × 2",
"RMSE²",
"1 − R²"
],
0,
"Dividing by the standard deviation lets you compare columns with different units. Below 0.10 is excellent."
],
[
"GAIN uses…",
[
"A generator and a discriminator with a hint matrix",
"Listwise deletion",
"Hash indexes",
"OLAP cubes"
],
0,
"Yoon and colleagues published GAIN in 2018. The hint tells the discriminator part of the answer."
],
[
"For >50% missing in a column, the framework suggests…",
[
"Mean imputation",
"Consider dropping it after domain review",
"Always MICE",
"Ignore it"
],
1,
"More than half would be guesswork. Ask an expert first, because the gap itself may carry meaning."
],
[
"For time-series / IoT gaps, the framework suggests…",
[
"Interpolation or sequence models",
"Mode imputation",
"Listwise deletion",
"Target encoding"
],
0,
"Neighbouring readings in time are the best guide to a short gap."
],
[
"Deterministic regression imputation…",
[
"Adds random noise",
"Puts values exactly on the regression line, shrinking variance",
"Is the same as mean",
"Is MNAR-proof"
],
1,
"Stochastic adds a residual."
],
[
"Imputation must be fitted on…",
[
"The whole dataset including test",
"Training folds only, to avoid leakage",
"The test set",
"Nothing"
],
1,
"If the test data helps to fill the gaps, your score looks better than it really is."
],
[
"Pairwise deletion can produce…",
[
"Non-positive-definite covariance matrices",
"Perfect estimates always",
"More rows",
"Duplicates"
],
0,
"Each correlation comes from different rows, so together they may not fit one possible data set."
]
];
if($("#ch-quiz"))NL2.quiz("#ch-quiz",shuffle(QZ).map(ask));
}
