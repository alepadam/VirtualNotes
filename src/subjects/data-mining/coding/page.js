NL2.page({subject:"mine",ch:"coding"});NL2.stage("#open","minecoding");

/* WIE3007: Colab coding page. Set-up, step-through demo notebooks (outputs were captured by running the code on the
   Titanic CSV), fill-in-the-blank coding practice, and an exam checklist. Data comes from code-data.js (generated). */
(function(){
"use strict";
if(typeof CODE==="undefined")return;
const {$,esc,store,K}=NL;
const root=$("#code-app");if(!root)return;
const KW=new Set("import from as def return for in if elif else while and or not is None True False lambda with print class try except pass break continue".split(" "));
/* tiny Python highlighter: comments, strings, numbers, keywords, function calls */
const hl=src=>{let out="",i=0;const n=src.length;
 while(i<n){const c=src[i];
  if(c==="#"){let j=src.indexOf("\n",i);if(j<0)j=n;out+=`<span class="pc">${esc(src.slice(i,j))}</span>`;i=j;continue}
  if(c==='"'||c==="'"){let q=src.startsWith(c.repeat(3),i)?c.repeat(3):c,j=i+q.length;while(j<n&&!src.startsWith(q,j)){if(src[j]==="\\")j++;j++}j=Math.min(n,j+q.length);out+=`<span class="ps">${esc(src.slice(i,j))}</span>`;i=j;continue}
  if(/[0-9]/.test(c)&&!/[A-Za-z_]/.test(src[i-1]||"")){const m=/^[0-9][0-9._e]*/.exec(src.slice(i));out+=`<span class="pn">${m[0]}</span>`;i+=m[0].length;continue}
  if(/[A-Za-z_]/.test(c)){const m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))[0];const call=src[i+m.length]==="(";out+=KW.has(m)?`<span class="pk">${m}</span>`:call?`<span class="pf">${m}</span>`:esc(m);i+=m.length;continue}
  out+=esc(c);i++}
 return out};
const copy=(text,btn)=>{const done=ok=>{if(!btn)return;const t=btn.textContent;btn.textContent=ok?"Copied":"Select and copy";setTimeout(()=>btn.textContent=t,1400)};
 try{navigator.clipboard.writeText(text).then(()=>done(true),()=>fallback())}catch(e){fallback()}
 function fallback(){const ta=document.createElement("textarea");ta.value=text;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;left:-9999px";document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}ta.remove();done(ok)}};
const TEXT={};let tid=0;const reg=t=>{const k="c"+(tid++);TEXT[k]=t;return k};
const cellHTML=(code,o)=>{o=o||{};const k=reg(code);return`<div class="cb-cell${o.cls?" "+o.cls:""}"><div class="cb-gut">${o.run?`<button type="button" class="cb-run" data-run aria-label="Run this cell">▶</button>`:`<span>[ ]</span>`}</div><div class="cb-main"><div class="cb-bar"><span>${o.label||"Code"}</span><button type="button" class="cb-copy" data-copy="${k}">Copy</button></div><pre class="cb-code">${hl(code)}</pre>${o.out!=null?`<div class="cb-out"${o.hide?" hidden":""}>${o.out?`<pre>${esc(o.out)}</pre>`:""}${(o.img||[]).map(s=>`<img src="${s}" alt="Plot produced by this cell" loading="lazy">`).join("")}</div>`:""}</div></div>`};

const ST=store.get(K("code"))||{t:{},e:{}};const save=()=>store.set(K("code"),ST);
const EXAM="";

/* ---------- tab 1: set-up ---------- */
const setupHTML=()=>`<div class="cb-steps">
 <ol>
  <li><b>Open Colab:</b> go to colab.research.google.com and sign in with your Google account (do this before the day of the test).</li>
  <li><b>New notebook:</b> File › New notebook. Rename it (click the title), for example with your matric number if you must hand it in.</li>
  <li><b>Run the set-up cell below:</b> paste it in the first cell and press <kbd>Shift</kbd>+<kbd>Enter</kbd>. It loads every library used in the tutorials and the Titanic data.</li>
  <li><b>Add a cell per question:</b> <kbd>Ctrl</kbd>+<kbd>M</kbd> <kbd>B</kbd> adds a code cell below; a Text cell (+ Text) is good for written explanations.</li>
  <li><b>If something breaks:</b> Runtime › Restart session, then Runtime › Run all. A <code>NameError</code> usually means an earlier cell wasn't run.</li>
  <li><b>Save:</b> File › Save a copy in Drive, or File › Download › .ipynb if the lecturer wants the file.</li>
 </ol></div>
 ${cellHTML(CODE.setup,{label:"Set-up cell",out:CODE.setupOut})}
 <p class="note extra">If <code>missingno</code> is missing, run <code>!pip install missingno</code> in its own cell first. Output numbers on this page came from pandas 2.2 and scikit-learn 1.6; the demos for Chapters 8 to 12 came from scikit-learn 1.10. Other versions can print slightly different decimals or layouts.</p>`;

/* ---------- tab 2: tutorials ---------- */
let curT=null;
const tutList=()=>`<p class="sub">Each demo is a short notebook. Press ▶ on a cell to see what Colab prints, read the note under it, then copy the cell into your own notebook and run it there.</p><div class="cb-tlist">${CODE.tutorials.map((t,i)=>{const d=ST.t[t.id]||0,n=t.cells.filter(c=>c.code).length;return`<button type="button" class="cb-tcard" data-t="${i}"><span class="kicker">Chapter ${t.ch}</span><b>${esc(t.title)}</b><small>${esc(t.goal)}</small><span class="cb-tprog"><i style="width:${Math.round(d/n*100)}%"></i></span><em>${d}/${n} cells run</em></button>`}).join("")}</div>`;
const tutView=i=>{const t=CODE.tutorials[i],all=t.cells.filter(c=>c.code).map(c=>c.code).join("\n\n");const ka=reg(all);let k=0;
 return`<div class="cb-thead"><button type="button" class="btn" data-a="back">← All demos</button><div><span class="kicker">Chapter ${t.ch}, demo notebook</span><h3>${esc(t.title)}</h3><p>${esc(t.goal)}</p></div><div class="controls"><button type="button" class="btn" data-a="runall">Run all</button><button type="button" class="btn ghost" data-copy="${ka}">Copy whole notebook</button></div></div>
 <div class="cb-nb">${t.cells.map(c=>c.md?`<div class="cb-md">${c.md}</div>`:cellHTML(c.code,{run:true,out:c.out,img:c.img,hide:true,label:"In ["+(++k)+"]"})).join("")}</div>
 <div class="controls"><button type="button" class="btn" data-a="back">← All demos</button>${i<CODE.tutorials.length-1?`<button type="button" class="btn primary" data-t="${i+1}">Next demo: ${esc(CODE.tutorials[i+1].title)} →</button>`:`<button type="button" class="btn primary" data-tab="2">Now practise →</button>`}</div>`};

/* ---------- tab 3: practice ---------- */
let filt="all",curE=0;
const exList=()=>CODE.exercises.filter(e=>filt==="all"||e.ch===+filt);
const norm=s=>s.replace(/\s+/g,"").replace(/'/g,'"');
const exHTML=()=>{const L=exList();if(!L.length)return"<p>No exercises.</p>";curE=Math.min(curE,L.length-1);const e=L[curE],st=ST.e[e.id];let bi=0;
 const code=esc(e.code).replace(/⟦(.+?)⟧/g,(m,a)=>{const first=a.split("||")[0].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");const w=Math.max(4,first.length+1);return`<input class="cb-blank" data-b="${bi++}" style="width:${w}ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Blank ${bi}">`});
 const ks=reg((e.setup?e.setup+"\n\n":"")+e.sol);
 return`<div class="cb-exnav"><span class="kicker">Exercise ${curE+1} of ${L.length}, Chapter ${e.ch}</span><div class="controls"><button type="button" class="btn" data-a="prev" ${curE?"":"disabled"}>← Previous</button><button type="button" class="btn" data-a="next" ${curE<L.length-1?"":"disabled"}>Next →</button></div></div>
 <h3 class="cb-ext">${esc(e.title)}${st===1||st===2?` <span class="cb-badge${st===1?" ok":""}">${st===1?"solved first try":"done"}</span>`:""}</h3><p class="cb-task">${esc(e.task)}</p>
 ${e.setup?`<details class="dm-more"><summary>Given code (already run before your cell)</summary>${cellHTML(e.setup,{label:"Given"})}</details>`:""}
 <div class="cb-cell cb-ex"><div class="cb-gut"><span>[ ]</span></div><div class="cb-main"><div class="cb-bar"><span>Your cell: fill in the ${e.blanks.length} blank${e.blanks.length>1?"s":""}</span></div><pre class="cb-code cb-fill">${code}</pre></div></div>
 <div class="controls"><button type="button" class="btn primary" data-a="check">Check</button><button type="button" class="btn" data-a="hint">Hint</button><button type="button" class="btn" data-a="sol">Show solution</button><button type="button" class="btn ghost" data-copy="${ks}">Copy full solution for Colab</button></div>
 <div class="cb-fb" aria-live="polite"></div><div class="cb-res" hidden><span class="kicker">Expected output in Colab</span><pre>${esc(e.out)}</pre></div>`};
const practiceHTML=()=>{const done=Object.values(ST.e).filter(v=>v===1||v===2).length,first=Object.values(ST.e).filter(v=>v===1).length;
 return`<div class="cb-filter">${[["all","All"],["4","Chapter 4"],["5","Chapter 5"],["6","Chapter 6"],["7","Chapter 7"],["8","Chapter 8"],["9","Chapter 9"],["10","Chapter 10"],["11","Chapter 11"],["12","Chapter 12"]].map(([v,l])=>`<button type="button" class="btn${v===filt?" on":""}" data-f="${v}">${l}: ${CODE.exercises.filter(e=>v==="all"||e.ch===+v).length}</button>`).join("")}</div><p class="sub">Done <b>${done}</b> of ${CODE.exercises.length}, right on the first try <b>${first}</b>. Type the missing code into each box; spaces don't matter, and ' and " are treated the same.</p><div class="cb-exbox">${exHTML()}</div>`};

/* ---------- tab 4: checklist ---------- */
const CHECK=[["Imports in the wrong order","<code>from sklearn.experimental import enable_iterative_imputer</code> must run <b>before</b> <code>from sklearn.impute import IterativeImputer</code>."],
 ["1D instead of 2D","Imputers and scalers need a DataFrame: <code>df[[\"Age\"]]</code>, not <code>df[\"Age\"]</code>. Use <code>.ravel()</code> to put the result back in one column."],
 ["Data leakage","Split first, then <code>fit</code> on the training set only. Put imputers, scalers and encoders in a <code>Pipeline</code> so <code>cross_val_score</code> refits them in every fold."],
 ["KNN without scaling","Always <code>StandardScaler</code> before <code>KNNImputer</code>, <code>KNeighborsClassifier</code> or <code>KMeans</code>; inverse-transform if you need original units."],
 ["Imputing the target","Drop rows where <i>y</i> is missing; never impute the label."],
 ["Lost information","Create <code>_missing</code> flags (or <code>add_indicator=True</code>) <b>before</b> imputing."],
 ["Accuracy on imbalanced data","Report precision, recall, F1 and ROC AUC; <code>confusion_matrix(...).ravel()</code> gives <code>tn, fp, fn, tp</code>."],
 ["Unseeded results","Pass <code>random_state=42</code> to <code>sample</code>, <code>train_test_split</code>, models and imputers so your numbers repeat."],
 ["Two plots overwrite","Put each <code>msno</code> / matplotlib plot in its own cell or end it with <code>plt.show()</code>."],
 ["Cell order","If you get <code>NameError</code>, run the earlier cells (Runtime › Run before)."]];
const ANS=["State the <b>missing-data mechanism</b> you think applies and the evidence (e.g. Age missing 27.7% in 3rd class vs 6% in 2nd: MAR).","Name the <b>method and why</b> (median for skew, mode for categories, KNN/MICE for MAR, flag + MICE for MNAR, drop &gt; 50% after review).","Show the <b>code</b>, run it, and keep the <b>output</b> visible.","<b>Interpret</b> the output in one or two sentences (which method had the lowest RMSE, what the AUC means).","Mention <b>leakage control</b> (Pipeline, fit on train only) and <b>evaluation</b> (RMSE/MAE/NRMSE or downstream AUC with CV)."];
const checkHTML=()=>`<div class="cb-two"><div><span class="kicker">Common errors and the fix</span><div class="cb-err">${CHECK.map(c=>`<div><b>${c[0]}</b><p>${c[1]}</p></div>`).join("")}</div></div><div><span class="kicker">Writing an answer with code</span><ol class="cb-ans">${ANS.map(a=>`<li>${a}</li>`).join("")}</ol><span class="kicker">Code tasks to be ready for</span><ul class="cb-ans"><li>Missing-value audit table and missingno plots (Ch 7 Titanic lab)</li><li>SimpleImputer / KNNImputer / IterativeImputer + RMSE benchmark (Ch 7)</li><li>Leak-free Pipeline + <code>cross_val_score</code> (Ch 5, Ch 7)</li><li><code>df.sample</code>, <code>describe</code>, IQR outliers, <code>get_dummies</code>, scalers (Ch 5)</li><li>Confusion matrix, precision, recall, F1, ROC AUC (Ch 5)</li><li>Tree with a limit, pruning, random forest and feature importance (Ch 8 lab)</li><li><code>TransactionEncoder</code>, <code>apriori</code> and <code>association_rules</code> (Ch 9)</li><li><code>DBSCAN</code> with a k-distance graph, and a score without the noise (Ch 12)</li></ul><p class="note extra">This list is a study guide, not a prediction of the actual paper.</p></div></div>`;

/* ---------- shell ---------- */
const TABS=["1. Set up Colab","2. Demo notebooks","3. Practice coding","4. Checklist"];let tab=+(store.get(K("codetab"))||0);
const draw=()=>{root.innerHTML=`${EXAM}<div class="cb-tabs" role="tablist">${TABS.map((t,i)=>`<button type="button" role="tab" aria-selected="${i===tab}" class="${i===tab?"on":""}" data-tab="${i}">${t}</button>`).join("")}</div><div class="cb-pane">${tab===0?setupHTML():tab===1?(curT==null?tutList():tutView(curT)):tab===2?practiceHTML():checkHTML()}</div>`};
const markRun=(cellEl)=>{const out=cellEl.querySelector(".cb-out");if(out&&out.hidden){out.hidden=false;cellEl.classList.add("ran");const t=CODE.tutorials[curT];if(t){const n=root.querySelectorAll(".cb-nb .cb-cell.ran").length;ST.t[t.id]=Math.max(ST.t[t.id]||0,n);save()}}};
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.copy){copy(TEXT[b.dataset.copy],b);return}
 if(b.dataset.tab!=null){tab=+b.dataset.tab;store.set(K("codetab"),tab);curT=null;draw();root.scrollIntoView({block:"start"});return}
 if(b.dataset.t!=null){curT=+b.dataset.t;draw();root.scrollIntoView({block:"start"});return}
 if(b.dataset.f!=null){filt=b.dataset.f;curE=0;draw();return}
 if(b.hasAttribute("data-run")){markRun(b.closest(".cb-cell"));b.textContent="✓";return}
 const a=b.dataset.a;if(!a)return;
 if(a==="back"){curT=null;draw();return}
 if(a==="runall"){root.querySelectorAll(".cb-nb .cb-cell").forEach(c=>{markRun(c);const r=c.querySelector("[data-run]");if(r)r.textContent="✓"});return}
 if(a==="prev"||a==="next"){curE+=a==="next"?1:-1;draw();root.querySelector(".cb-exbox").scrollIntoView({block:"start"});return}
 const L=exList(),ex=L[curE];if(!ex)return;const ins=[...root.querySelectorAll(".cb-blank")],fb=root.querySelector(".cb-fb"),res=root.querySelector(".cb-res");
 if(a==="hint"){fb.innerHTML=`<p><b>Hint:</b> ${esc(ex.hint)}</p>`;return}
 if(a==="sol"){ins.forEach((x,i)=>{x.value=ex.blanks[i][0];x.classList.remove("bad");x.classList.add("shown")});res.hidden=false;fb.innerHTML=`<p>Solution filled in. ${esc(ex.hint)}</p>`;if(ST.e[ex.id]==null){ST.e[ex.id]=2;save()}return}
 if(a==="check"){let ok=0;ins.forEach((x,i)=>{const g=norm(x.value),good=ex.blanks[i].some(v=>norm(v)===g)&&g!=="";x.classList.toggle("ok",good);x.classList.toggle("bad",!good);if(good)ok++});
  const all=ok===ins.length;if(all){res.hidden=false;if(ST.e[ex.id]==null||ST.e[ex.id]===3)ST.e[ex.id]=ST.e[ex.id]===3?2:1;save()}else if(ST.e[ex.id]==null){ST.e[ex.id]=3}
  fb.innerHTML=all?`<p class="good"><b>All ${ins.length} correct.</b> Copy the full solution into Colab and check the output matches.</p>`:`<p class="bad"><b>${ok} of ${ins.length} correct.</b> The boxes marked ✕ need another look${ins.length-ok>0?"; try the hint":""}.</p>`}});
root.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("cb-blank")){e.preventDefault();const c=root.querySelector("[data-a=check]");c&&c.click()}});
draw();
})();

DM.lazy("g-err",()=>DM.matchGame("#g-err",DM.shuffle([["NameError","An earlier cell was not run",""],["KeyError: 'age'","The column name is spelled differently",""],["Expected 2D array, got 1D","You wrote df[\"Age\"] instead of df[[\"Age\"]]",""],["Input X contains NaN","The model met a missing value",""],["ModuleNotFoundError","The library must be installed first",""],["could not convert string to float","A text column was not encoded",""]]).slice(0,5),"You can read them all now."));
