/* Personal Finance: quiz, flashcards, glossary, timed exam, test drill and the three questions at the end of each chapter.
   Loads after data.js and compat.js. Every part runs only if its box is on the page. */
(function(){
"use strict";
const S=SUBJ,{$,store,K,reduced}=NL,esc=t=>NL.esc(t).replace(/&lt;(\/?su[bp])&gt;/g,'<$1>'),words=t=>String(t).replace(/r<sub>f<\/sub>/g,'risk-free rate').replace(/r<sub>m<\/sub>/g,'market return').replace(/<[^>]+>/g,'');
const CH=["Planning", "Financial health", "Time value", "Tax", "Stocks & bonds", "Unit trusts", "Life & health insurance", "Property insurance", "Consumer credit", "Retirement", "Estate planning"].map((name,i)=>({n:i+1,name}));
const chName=n=>(CH.find(x=>String(x.n)===String(n))||{}).name||"";
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
if($("#quiz-box")){
let qi=0,score=0,answered=false,order=[],missed=[],qf=0;
function startQuiz(){[...$("#quiz-f").children].forEach(b=>b.classList.toggle("on",+b.dataset.v===qf));order=shuffle(QZ.map((q,i)=>i).filter(i=>!qf||QCH[i]===qf)).slice(0,20).map(i=>{const q=QZ[i];const opts=shuffle(q[1].map((o,j)=>[o,j===q[2]]));return[q[0],opts.map(o=>o[0]),opts.findIndex(o=>o[1]),q[3]]});qi=0;score=0;missed=[];drawQ()}
function drawQ(){const box=$("#quiz-box");const QZS=order;
 if(qi>=QZS.length){box.innerHTML=`<div class="q-text">You scored ${score} / ${QZS.length}</div><p class="q-exp">${score>=QZS.length*.85?"Strong. Revisit any you missed below.":score>=QZS.length*.6?(S.quizTip||"Good base. Revisit the labs and exam tips, then try again."):"Go back to the chapter summaries and the labs, then try again."}</p>${missed.length?`<span class="kicker">Review what you missed</span><ul class="q-review">${missed.map(m=>`<li><b>${esc(m[0])}</b><br>Answer: ${esc(m[1])}. ${esc(m[2])}</li>`).join("")}</ul>`:""}<div class="controls"><button class="btn primary" id="q-restart">New attempt</button></div>`;$("#q-restart").onclick=startQuiz;return}
 const q=QZS[qi];answered=false;
 box.innerHTML=`<div class="q-meta"><span>Question ${qi+1} of ${QZS.length}</span><span>Score ${score}</span></div><div class="q-prog"><i style="width:${qi/QZS.length*100}%"></i></div><div class="q-text">${esc(q[0])}</div><div class="q-opts">${q[1].map((o,i)=>`<button type="button" data-i="${i}">${esc(o)}</button>`).join("")}</div><p class="q-exp" id="q-exp"></p><div class="controls"><button class="btn primary" id="q-next" disabled>Next question</button></div>`;
 box.querySelectorAll(".q-opts button").forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const i=+b.dataset.i;if(i===q[2])score++;else missed.push([q[0],q[1][q[2]],q[3]]);box.querySelectorAll(".q-opts button").forEach((x,j)=>{if(j===q[2])x.classList.add("right");else if(j===i)x.classList.add("wrong")});$("#q-exp").textContent=(i===q[2]?"Correct. ":"Not quite. ")+q[3];$("#q-next").disabled=false;$("#q-next").focus({preventScroll:true})});
 $("#q-next").onclick=()=>{qi++;drawQ()}}
[["All chapters",0],...CH.map(c=>["Chapter "+c.n,c.n])].forEach(([t,v])=>{const n=QZ.filter((q,i)=>!v||QCH[i]===v).length;const b=document.createElement("button");b.className="btn";b.type="button";b.textContent=`${t} · ${n} in bank`;b.dataset.v=v;b.onclick=()=>{qf=v;startQuiz()};$("#quiz-f").appendChild(b)});
startQuiz();


}
if($("#gloss")){
let gf=0,gview="list",fcPool=[],fcQueue=[],fcCur=null;const gfEl=$("#gloss-f");
[["All",0],...CH.map(c=>["Chapter "+c.n,c.n])].forEach(([t,v])=>{const b=document.createElement("button");b.className="btn";b.type="button";b.textContent=t;b.dataset.v=v;b.onclick=()=>{gf=v;drawGloss()};gfEl.appendChild(b)});
function glossRows(){const q=$("#gloss-q").value.trim().toLowerCase();return GL.filter(g=>(!gf||g[1]===gf)&&(!q||g[0].toLowerCase().includes(q)||g[2].toLowerCase().includes(q))).sort((a,b)=>a[0].localeCompare(b[0]))}
/* spaced repetition (Leitner boxes 1-5): right answers move a card up a box and push its next review further away */
const BOX_DAYS=[0,0,1,3,7,16],DAY=864e5;
let srs=store.get(K("srs"))||{};const saveSrs=()=>store.set(K("srs"),srs);
function buildQueue(rows){const now=Date.now(),all=$("#fc-all").checked,due=[],fresh=[],later=[];
 rows.forEach(g=>{const r=srs[g[0]];if(!r)fresh.push(g);else if(r.due<=now)due.push(g);else later.push(g)});
 due.sort((a,b)=>srs[a[0]].box-srs[b[0]].box||srs[a[0]].due-srs[b[0]].due);
 return[...due,...shuffle(fresh),...(all?later.sort((a,b)=>srs[a[0]].due-srs[b[0]].due):[])]}
function drawGloss(){[...gfEl.children].forEach(b=>b.classList.toggle("on",+b.dataset.v===gf));const rows=glossRows();
 $("#gloss").innerHTML=rows.map(g=>`<div><dt>${esc(g[0])}<span>Chapter ${g[1]}</span></dt><dd>${esc(g[2])}</dd></div>`).join("");
 $("#gloss").hidden=gview!=="list";$("#fc").hidden=gview!=="cards";$("#gloss-empty").hidden=rows.length>0;
 fcPool=rows;fcQueue=buildQueue(rows);drawCard()}
const fmtDue=t=>{const d=Math.ceil((t-Date.now())/DAY);return d<=1?"tomorrow":`in ${d} days`};
function drawStats(){const now=Date.now();let due=0,fresh=0,m=0;const bx=[0,0,0,0,0];
 fcPool.forEach(g=>{const r=srs[g[0]];if(!r)fresh++;else{if(r.due<=now)due++;bx[r.box-1]++;if(r.box>=5)m++}});const mx=Math.max(1,...bx);
 $("#fc-stats").innerHTML=`<span><b>${due}</b> due</span><span><b>${fresh}</b> new</span><span><b>${m}</b> mastered</span><span class="fc-boxes" title="Cards in boxes 1 to 5 (box 5 = mastered)">${bx.map((n,i)=>`<i style="height:${Math.max(2,n/mx*28)}px" title="Box ${i+1}: ${n}"></i>`).join("")}</span>`}
function drawCard(){const c=$("#fc-card");c.classList.remove("flip");drawStats();fcCur=fcQueue[0]||null;
 $("#fc-again").disabled=$("#fc-good").disabled=true;const done=!fcCur;c.hidden=done;$("#fc-rate").hidden=done;$("#fc-done").hidden=!done;
 if(done){const now=Date.now(),nx=fcPool.map(g=>srs[g[0]]).filter(r=>r&&r.due>now).map(r=>r.due).sort((a,b)=>a-b)[0];
  $("#fc-done").innerHTML=fcPool.length?`<b style="font-family:var(--f-display);font-size:var(--s2);color:var(--fg)">All caught up</b><span>${nx?`Your next card is due ${fmtDue(nx)}. `:""}Tick "Include cards that aren't due yet" to keep practising.</span>`:"<span>No cards match this filter.</span>";return}
 const r=srs[fcCur[0]];$("#fc-term").textContent=fcCur[0];$("#fc-ch").textContent=`Chapter ${fcCur[1]} · ${r?"Box "+r.box:"New card"}`;$("#fc-def").textContent=fcCur[2];$("#fc-pos").textContent=`${fcQueue.length} in this session · did you remember it?`}
function rate(ok){if(!fcCur)return;const t=fcCur[0],r=srs[t],now=Date.now();fcQueue.shift();
 if(ok){const box=Math.min(5,(r?r.box:1)+1);srs[t]={box,due:now+BOX_DAYS[box]*DAY}}
 else{srs[t]={box:1,due:now};fcQueue.splice(Math.min(3,fcQueue.length),0,fcCur)}
 saveSrs();drawCard()}
$("#fc-card").onclick=()=>{const f=$("#fc-card").classList.toggle("flip");if(f){$("#fc-again").disabled=$("#fc-good").disabled=false}};
$("#fc-again").onclick=()=>rate(false);$("#fc-good").onclick=()=>rate(true);
$("#fc-skip").onclick=()=>{if(fcQueue.length>1){fcQueue.push(fcQueue.shift());drawCard()}};
$("#fc-all").addEventListener("change",drawGloss);
$("#gloss-v").querySelectorAll("button").forEach(b=>b.onclick=()=>{gview=b.dataset.v;$("#gloss-v").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));drawGloss()});
$("#gloss-q").addEventListener("input",drawGloss);drawGloss();


}
if($("#exam-box")){
/* ---------- timed exam: equal questions per chapter, no feedback until submit ---------- */
const EXB=$("#exam-box");let EXS=null;
function examHome(){clearInterval(EXS&&EXS.tm);EXS=null;const last=store.get(K("exam-last"));
 EXB.innerHTML=`<p class="sub">Mixed questions, the same number from each chapter, against the clock. Take all chapters or only one half of the course. You get no feedback until you submit, like the real exam. Then you see a score for each chapter, so you know what to revise next.</p>${last?`<p class="sub">Last attempt: <b style="color:var(--fg)">${last.pct}%</b> · ${esc(last.when)} · weakest: ${esc(last.weak)}</p>`:""}<div class="exam-modes">${[["Short exam",3,1,11],["Full exam",6,1,11],["First half",5,1,6],["Second half",6,7,11]].map(([t,p,a,b])=>{const n=p*(b-a+1);return`<button type="button" data-p="${p}" data-a="${a}" data-b="${b}"><b>${t}</b><small>Chapters ${a} to ${b} · ${n} questions · ${Math.round(n/2)} minutes</small></button>`}).join("")}</div>`;
 EXB.querySelectorAll(".exam-modes button").forEach(b=>b.onclick=()=>examStart(+b.dataset.p,+b.dataset.a,+b.dataset.b))}
function examStart(per,a,b){const min=Math.round(per*(b-a+1)/2);let ids=[];CH.filter(c=>c.n>=a&&c.n<=b).forEach(c=>{ids=ids.concat(shuffle(QZ.map((q,i)=>i).filter(i=>QCH[i]===c.n)).slice(0,per))});
 const qs=shuffle(ids).map(i=>{const q=QZ[i],o=shuffle(q[1].map((t,j)=>[t,j===q[2]]));return{i,ch:QCH[i],q:q[0],opts:o.map(x=>x[0]),ans:o.findIndex(x=>x[1]),exp:q[3]}});
 EXS={qs,pick:qs.map(()=>-1),cur:0,end:Date.now()+min*60000,confirm:false};EXS.tm=setInterval(examTick,1000);examDraw()}
function examTick(){if(!EXS)return;const left=Math.max(0,EXS.end-Date.now()),c=EXB.querySelector(".exam-clock");if(c){c.textContent=`${String(Math.floor(left/60000)).padStart(2,"0")}:${String(Math.floor(left/1000)%60).padStart(2,"0")}`;c.classList.toggle("low",left<60000)}if(!left)examSubmit()}
function examDraw(){const E=EXS,q=E.qs[E.cur],un=E.pick.filter(p=>p<0).length;
 EXB.innerHTML=`<div class="exam-top"><span style="color:var(--muted)">Question ${E.cur+1} of ${E.qs.length} · Chapter ${q.ch}</span><span class="exam-clock" aria-live="off"></span></div>
 <div class="exam-dots">${E.qs.map((x,i)=>`<button type="button" data-g="${i}" class="${E.pick[i]>=0?"ans":""} ${i===E.cur?"cur":""}" aria-label="Question ${i+1}${E.pick[i]>=0?", answered":""}">${i+1}</button>`).join("")}</div>
 <div class="q-text">${esc(q.q)}</div><div class="exam-opts">${q.opts.map((o,j)=>`<button type="button" data-o="${j}" class="${E.pick[E.cur]===j?"pick":""}">${esc(o)}</button>`).join("")}</div>
 <div class="controls"><button class="btn" type="button" data-a="prev" ${E.cur?"":"disabled"}>Back</button><button class="btn" type="button" data-a="next" ${E.cur<E.qs.length-1?"":"disabled"}>Next</button><button class="btn primary" type="button" data-a="submit">${E.confirm&&un?`${un} unanswered. Submit anyway?`:"Submit exam"}</button><button class="btn ghost" type="button" data-a="quit">Quit</button></div>`;examTick()}
EXB.addEventListener("click",e=>{if(!EXS)return;const E=EXS,o=e.target.closest("[data-o]"),g=e.target.closest("[data-g]"),a=e.target.closest("[data-a]");
 if(o){E.pick[E.cur]=+o.dataset.o;E.confirm=false;if(E.cur<E.qs.length-1)E.cur++;examDraw();return}
 if(g){E.cur=+g.dataset.g;examDraw();return}
 if(!a)return;const act=a.dataset.a;
 if(act==="prev"&&E.cur){E.cur--;examDraw()}else if(act==="next"&&E.cur<E.qs.length-1){E.cur++;examDraw()}
 else if(act==="submit"){if(E.pick.some(p=>p<0)&&!E.confirm){E.confirm=true;examDraw()}else examSubmit()}else if(act==="quit")examHome()});
function examSubmit(){const E=EXS;if(!E)return;clearInterval(E.tm);EXS=null;const ok=E.qs.filter((q,i)=>E.pick[i]===q.ans).length,pct=Math.round(ok/E.qs.length*100);
 const per=CH.map(c=>{const qs=E.qs.map((q,i)=>[q,i]).filter(([q])=>q.ch===c.n),r=qs.filter(([q,i])=>E.pick[i]===q.ans).length;return{c,r,t:qs.length,p:qs.length?Math.round(r/qs.length*100):0}}).filter(x=>x.t);
 const weak=[...per].sort((a,b)=>a.p-b.p)[0],wrong=E.qs.map((q,i)=>[q,i]).filter(([q,i])=>E.pick[i]!==q.ans);
 store.set(K("exam-last"),{pct,when:new Date().toLocaleDateString(undefined,{day:"numeric",month:"short"}),weak:`Chapter ${weak.c.n} · ${weak.c.name}`});
 EXB.innerHTML=`<div class="exam-top"><div><div class="exam-score">${pct}%</div><span style="color:var(--muted)">${ok} of ${E.qs.length} correct</span></div><a class="btn primary" href="../chapter-${weak.c.n}/" style="text-decoration:none">Revise Chapter ${weak.c.n} · ${esc(weak.c.name)} →</a></div>
 <div class="bars">${per.map(x=>`<div class="bar"><span class="name">Chapter ${x.c.n} · ${esc(x.c.name)}</span><div class="track"><div class="fill" style="width:${x.p}%;background:${x.p<50?"var(--orange)":"var(--blue)"}"></div></div><span class="v">${x.r}/${x.t}</span></div>`).join("")}</div>
 ${wrong.length?`<span class="kicker">Review what you missed</span><ul class="q-review">${wrong.map(([q,i])=>`<li><b>${esc(q.q)}</b><br>${E.pick[i]<0?"Not answered":"You chose: "+esc(q.opts[E.pick[i]])}. Answer: ${esc(q.opts[q.ans])}. ${esc(q.exp)}</li>`).join("")}</ul>`:`<p class="sub">A perfect score.</p>`}
 <div class="controls"><button class="btn" type="button" id="exam-again">Back to exam options</button></div>`;$("#exam-again").onclick=examHome}
examHome();

}

if($("#drill")&&typeof DR_MCQ!=="undefined"){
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
 const n=c+w,acc=$("#dr-s-acc");if(n){const pc=Math.round(c/n*100);acc.textContent=pc+"%";acc.style.color=pc>=75?"var(--teal)":pc>=50?"var(--amber)":"var(--rose)";$("#dr-s-accn").textContent=`${c} of ${n} answered`}else{acc.textContent="–";acc.style.color="";$("#dr-s-accn").textContent="no answers yet"}}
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
document.addEventListener("keydown",e=>{if(!drVis||$("#dr-mcq").hidden||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(tg))return;const k=e.key.toLowerCase();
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
document.querySelectorAll(".dr-tabs button").forEach(b=>b.onclick=()=>{const v=b.dataset.v;document.querySelectorAll(".dr-tabs button").forEach(x=>x.setAttribute("aria-pressed",x===b));["mcq","desc","facts"].forEach(k=>{$("#dr-"+k).hidden=k!==v})});
drBuild();drRenderDesc();

}

/* three random questions at the end of each chapter */
const cy=$("#cy");if(cy){const n=+document.documentElement.dataset.ch,ids=QZ.map((q,i)=>i).filter(i=>QCH[i]===n);
 const draw=()=>{cy.innerHTML='<div id="cy-q"></div><button class="n-btn" type="button" id="cy-new">Three new questions</button>';NL2.quiz("#cy-q",shuffle(ids).slice(0,3).map(i=>{const q=QZ[i],o=shuffle(q[1].map((t,j)=>[t,j===q[2]]));return{q:words(q[0]),a:o.map(x=>words(x[0])),ok:o.findIndex(x=>x[1]),why:words(q[3])}}));$("#cy-new").onclick=draw};draw()}
})();
