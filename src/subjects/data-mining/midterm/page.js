NL2.page({subject:"mine",ch:"midterm"});NL2.stage("#open","minemidterm");
const {$,esc,store,K,reduced}=NL;
const DR_C={};[...DR_MCQ,...DR_DESC].forEach(m=>DR_C[m.t]=m.c);const DR_CH=t=>DR_C[t];
/* ---------- state ---------- */
let drAns=store.get(K("ans"))||{};
DR_MCQ.forEach((m,i)=>{m.id=i;let seed=(i+1)*9301+49297;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;const ord=m.o.map((_,k)=>k);for(let k=ord.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[ord[k],ord[j]]=[ord[j],ord[k]]}m.o=ord.map(k=>m.o[k]);m.a=ord.indexOf(m.a)});
const drTopics=[...new Set(DR_MCQ.map(m=>m.t))];
let drPool=[],drIdx=0,drOnlyWrong=false,drRetry=null,drResetArmed=false,drVis=false;
const drFill=(sel,list)=>{sel.innerHTML='<option value="all">All topics</option>'+list.map(t=>`<option>${esc(t)}</option>`).join("")};
drFill($("#dr-topic"),drTopics);drFill($("#dr-dtopic"),[...new Set(DR_DESC.map(d=>d.t))]);
function drBuild(){const t=$("#dr-topic").value;drPool=DR_MCQ.filter(m=>t==="all"||m.t===t);if(drOnlyWrong&&drRetry)drPool=drPool.filter(m=>drRetry.has(m.id));
 if($("#dr-order").value==="rnd"){for(let i=drPool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[drPool[i],drPool[j]]=[drPool[j],drPool[i]]}}
 drIdx=0;const fo=drPool.findIndex(m=>!drAns[m.id]);if(fo>0&&!drOnlyWrong)drIdx=fo;drRender()}
/* right and wrong answers so far, for the card on the front page of the site */
const drSave=()=>{let c=0,w=0;DR_MCQ.forEach(m=>{const x=drAns[m.id];if(x&&x.pick!==-1)x.pick===m.a?c++:w++});store.set(K("drill"),{c,w,total:DR_MCQ.length})};
function drStats(){drSave();const neg=parseFloat($("#dr-neg").value);let c=0,w=0,sk=0;drPool.forEach(m=>{const a=drAns[m.id];if(!a)return;if(a.pick===-1)sk++;else if(a.pick===m.a)c++;else w++});
 $("#dr-s-c").textContent=c;$("#dr-s-w").textContent=w;$("#dr-s-s").textContent=sk;$("#dr-s-l").textContent=drPool.length-c-w-sk;$("#dr-s-score").textContent=(Math.round((c-w*neg)*100)/100)+" / "+drPool.length;
 const n=c+w,acc=$("#dr-s-acc");if(n){const pc=Math.round(c/n*100);acc.textContent=pc+"%";$("#dr-s-accn").textContent=`${c} of ${n} answered`}else{acc.textContent="–";acc.style.color="";$("#dr-s-accn").textContent="no answers yet"}}
function drRender(){const card=$("#dr-card");
 if(!drPool.length){card.innerHTML=`<div class="dr-done"><h3>Nothing here</h3><p class="sub">${drOnlyWrong?"No wrong answers in this topic. Nice.":"No questions match this filter."}</p><button class="btn primary" type="button" id="dr-all">Show all questions</button></div>`;$("#dr-all").onclick=()=>{drOnlyWrong=false;drRetry=null;$("#dr-wrong").textContent="Retry my wrong ones";$("#dr-topic").value="all";drBuild()};$("#dr-dots").innerHTML="";drStats();return}
 const m=drPool[drIdx],a=drAns[m.id],K="ABCD";
 card.innerHTML=`<div class="dr-meta"><span>Question ${drIdx+1} of ${drPool.length}${drOnlyWrong?" · wrong ones":""}</span><span class="dr-chip">Chapter ${DR_CH(m.t)} · ${esc(m.t)}</span></div>
 <div class="dr-q">${m.q}</div>
 <div class="dr-opts">${m.o.map((o,i)=>{let cl="";if(a){if(i===m.a)cl="right";else if(i===a.pick)cl="wrong"}return`<button type="button" class="dr-opt ${cl}" data-i="${i}" ${a?"disabled":""}><span class="k">${K[i]}</span><span>${o}</span></button>`}).join("")}</div>
 ${a?`<div class="dr-exp ${a.pick===-1?"skip":""}"><b>${a.pick===-1?"Skipped. Answer: "+K[m.a]:a.pick===m.a?"Correct":"Wrong. Answer: "+K[m.a]}</b>${m.e}</div>`:""}
 <div class="dr-nav"><div class="grp"><button class="btn" type="button" id="dr-prev">← Prev</button>${a?"":`<button class="btn" type="button" id="dr-skip">Skip (S)</button>`}</div><div class="grp">${a?`<button class="btn" type="button" id="dr-redo">Try again</button>`:""}<button class="btn primary" type="button" id="dr-next">Next →</button></div></div>`;
 card.querySelectorAll(".dr-opt").forEach(b=>b.onclick=()=>drPick(+b.dataset.i));
 $("#dr-prev").onclick=()=>drGo(-1);$("#dr-next").onclick=()=>drGo(1);
 if($("#dr-skip"))$("#dr-skip").onclick=()=>drPick(-1);
 if($("#dr-redo"))$("#dr-redo").onclick=()=>{delete drAns[m.id];store.set(K("ans"),drAns);drRender()};
 $("#dr-dots").innerHTML=drPool.map((q,i)=>{const x=drAns[q.id];let c="";if(x)c=x.pick===-1?"s":x.pick===q.a?"c":"w";return`<button type="button" class="${c} ${i===drIdx?"cur":""}" data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`}).join("");
 drStats()}
$("#dr-dots").addEventListener("click",e=>{const d=e.target.closest("[data-i]");if(d){drIdx=+d.dataset.i;drRender()}});
function drPick(i){const m=drPool[drIdx];if(!m||drAns[m.id])return;drAns[m.id]={pick:i};store.set(K("ans"),drAns);drRender()}
function drGo(d){drIdx=Math.max(0,Math.min(drPool.length-1,drIdx+d));drRender();const c=$("#dr-card"),r=c.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.5)window.scrollTo({top:scrollY+r.top-90,behavior:reduced?"auto":"smooth"})}
$("#dr-topic").onchange=drBuild;$("#dr-order").onchange=drBuild;$("#dr-neg").onchange=drStats;
$("#dr-wrong").onclick=()=>{if(!drOnlyWrong){const ids=DR_MCQ.filter(m=>drAns[m.id]&&drAns[m.id].pick!==-1&&drAns[m.id].pick!==m.a).map(m=>m.id);drRetry=new Set(ids);ids.forEach(id=>delete drAns[id]);store.set(K("ans"),drAns);drOnlyWrong=true}else{drOnlyWrong=false;drRetry=null}$("#dr-wrong").textContent=drOnlyWrong?"Show all questions":"Retry my wrong ones";drBuild()};
$("#dr-reset").onclick=()=>{if(!drResetArmed){drResetArmed=true;$("#dr-reset").textContent="Click again to reset";setTimeout(()=>{drResetArmed=false;$("#dr-reset").textContent="Reset"},3000);return}drAns={};store.set(K("ans"),drAns);drResetArmed=false;$("#dr-reset").textContent="Reset";drOnlyWrong=false;drRetry=null;$("#dr-wrong").textContent="Retry my wrong ones";drBuild()};
new IntersectionObserver(es=>{drVis=es.some(e=>e.isIntersecting)}).observe($("#dr-mcq"));
document.addEventListener("keydown",e=>{if(!drVis||false||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(tg))return;const k=e.key.toLowerCase();
 if(k.length===1&&"abcd".includes(k)){const i="abcd".indexOf(k);if(drPool[drIdx]&&i<drPool[drIdx].o.length)drPick(i)}
 else if(k==="s")drPick(-1);else if(k==="arrowright"||(k==="enter"&&tg!=="BUTTON")){e.preventDefault();drGo(1)}else if(k==="arrowleft"){e.preventDefault();drGo(-1)}});
let drGot=store.get(K("got"))||{};
function drRenderDesc(){const t=$("#dr-dtopic").value,list=DR_DESC.map((d,i)=>({...d,i})).filter(d=>t==="all"||d.t===t);
 $("#dr-list").innerHTML=list.map((d,n)=>`<details class="dq"><summary><span class="n">${String(n+1).padStart(2,"0")}</span><span>${d.q}</span><span class="mk">${esc(d.m)}</span></summary><div class="ans"><div class="marks">Chapter ${DR_CH(d.t)} · ${esc(d.t)} · likely ${esc(d.m)}</div>${d.a}<label class="got" for="dr-got-${d.i}"><input type="checkbox" id="dr-got-${d.i}" data-i="${d.i}" ${drGot[d.i]?"checked":""}> I can answer this without looking</label></div></details>`).join("");
 $("#dr-list").querySelectorAll("input[type=checkbox]").forEach(c=>c.onchange=()=>{drGot[c.dataset.i]=c.checked;store.set(K("got"),drGot);drCount()});drCount()}
function drCount(){const n=Object.values(drGot).filter(Boolean).length;$("#dr-count").textContent=`${n} of ${DR_DESC.length} mastered`}
$("#dr-dtopic").onchange=drRenderDesc;
$("#dr-open").onclick=()=>$("#dr-list").querySelectorAll("details.dq").forEach(d=>d.open=true);
$("#dr-close").onclick=()=>$("#dr-list").querySelectorAll("details.dq").forEach(d=>d.open=false);
$("#dr-factlist").innerHTML=DR_FACTS.map(f=>`<div class="fact"><h3>${f.h}</h3><ul>${f.l.map(x=>`<li>${x}</li>`).join("")}</ul></div>`).join("");

drBuild();drRenderDesc();
{const el=$("#g-odds");let pen=.25,out=0;const f=v=>(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(2);const draw=()=>{const p=1/(4-out),ev=p-(1-p)*pen,z=Math.abs(ev)<.005;el.innerHTML=`<p class="l-h">A wrong answer costs</p><div class="n-pick" role="group" aria-label="Penalty">${[0,.25,.33,.5,1].map(x=>`<button type="button" data-p="${x}" aria-pressed="${x===pen}">${x}</button>`).join("")}</div><p class="l-h">Answers you can rule out</p><div class="n-pick" role="group" aria-label="Answers ruled out">${[0,1,2].map(x=>`<button type="button" data-o="${x}" aria-pressed="${x===out}">${x}</button>`).join("")}</div><p class="odds" aria-live="polite"><b>${f(z?0:ev)}</b> marks on average. ${z?"It makes no difference.":ev>0?"Guess.":"Skip."}</p><p class="l-m">1/${4-out} − ${3-out}/${4-out} × ${pen} = ${f(z?0:ev)}</p>`};
el.onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.p!=null?"p":"o",v=b.dataset[k];k==="p"?pen=+v:out=+v;draw();el.querySelector(`[data-${k}="${v}"]`).focus()};draw()}
