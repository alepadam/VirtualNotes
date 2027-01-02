NL2.page({subject:"mine",ch:"practice"});NL2.stage("#open","minepractice");
const LAB=(()=>{const {$,$$,esc}=NL2;const ICON={ok:'<path d="M2 8.5 6.2 13 14 3.5"/>',bad:'<path d="M3 3l10 10M13 3 3 13"/>',warn:'<path d="M8 2v7.5M8 12.4v1.6"/>'};
const icon=k=>`<svg class="l-i" viewBox="0 0 16 16" aria-hidden="true">${ICON[k]}</svg>`;
/* A verdict always has a symbol and a word, never colour alone */
const say=(k,word,rest='')=>`<b class="l-${k}">${icon(k)}${word}</b> ${rest}`;

/* A tower of n blocks, k of them placed */
function tower(sel,n,k,text){const el=$(sel),H=n*13+42;el.classList.add('l-tower');if(!el.firstChild)el.innerHTML=`<svg viewBox="0 0 120 ${H}" aria-hidden="true">${[...Array(n).keys()].map(i=>{const y=H-22-i*13;return`<g><path d="M14 ${y-9}v9l46 21 46-21v-9z" fill="var(--edge)"/><path class="t" d="M60 ${y-30} 106 ${y-9} 60 ${y+12} 14 ${y-9}z" stroke="var(--sheet)"/></g>`}).join('')}</svg><span></span>`;
 $$('g',el).forEach((g,i)=>{g.style.opacity=i<k?1:.28;g.querySelector('.t').setAttribute('fill',i<k?'var(--accent)':'var(--soft)')});el.querySelector('span').textContent=text}
return{tower,say,icon}})();
/* Practice: flashcards, quiz, timed exam, glossary and "true or not quite". Questions and terms are in data.js.
   Saved on this device as dmw-srs (cards), dmw-exam-last (last exam), dmw-recall (hidden meanings). */
{const {$,esc,store,K}=NL,{$$,press}=NL2,{say,icon,tower}=LAB,CH=Object.keys(CHAPTERS).map(Number),DAY=864e5;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const chapterPick=(el,count,go)=>{el=$(el);el.innerHTML=[0,...CH].map(c=>`<button type="button" data-v="${c}">${c?`Chapter ${c}`:'All chapters'}${count?` <small>${count(c)}</small>`:''}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');b&&(press([...el.children],b),go(+b.dataset.v))};press([...el.children],el.children[0])};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- Flashcards: five boxes. A right answer moves a card up one box, a miss sends it back to box 1 ---------- */
const BOX_DAYS=[0,0,1,3,7,16],WAIT=['','this session','after 1 day','after 3 days','after 7 days','after 16 days'];
let srs=store.get(K('srs'))||{},cf=0,only=null,pool=[],queue=[],cur=null;
const inPool=()=>GL.filter(g=>only?only.has(g[0]):!cf||g[1]===cf);
function build(){pool=inPool();const now=Date.now(),due=[],fresh=[],later=[];pool.forEach(g=>{const r=srs[g[0]];(!r?fresh:r.due<=now?due:later).push(g)});
 due.sort((a,b)=>srs[a[0]].box-srs[b[0]].box||srs[a[0]].due-srs[b[0]].due);later.sort((a,b)=>srs[a[0]].due-srs[b[0]].due);
 queue=[...due,...shuffle(fresh),...($('#fc-all').checked?later:[])];
 $('#fc-only').hidden=!only;if(only)$('#fc-only span').textContent=`Studying ${plural(only.size,'card')} you picked in the glossary.`;card()}
const dueIn=t=>{const d=Math.ceil((t-Date.now())/DAY);return d<=1?'tomorrow':`in ${d} days`};
function stats(){const now=Date.now(),n=[0,0,0,0,0,0];let due=0;pool.forEach(g=>{const r=srs[g[0]];if(!r)n[0]++;else{n[r.box]++;if(r.due<=now)due++}});
 $('#fc-stats').innerHTML=`<span><b>${due}</b> due now</span><span><b>${n[0]}</b> new</span><span><b>${n[5]}</b> mastered</span>`;
 const mx=Math.max(1,...n.slice(1)),now5=cur&&srs[cur[0]]?srs[cur[0]].box:0;
 $('#fc-shelf').innerHTML=[1,2,3,4,5].map(b=>`<li class="${b===now5?'here':''}"><span class="pile"><i style="height:${n[b]?6+n[b]/mx*50:0}px"></i></span><b>Box ${b}</b><span>${plural(n[b],'card')}</span><small>Back ${WAIT[b].replace('this','in this')}</small></li>`).join('');
 const met=GL.filter(g=>srs[g[0]]).length,top=GL.filter(g=>srs[g[0]]&&srs[g[0]].box>=5).length,N=9;
 tower('#fc-tower',N,met===GL.length?N:Math.min(N-1,Math.ceil(met/GL.length*(N-1))),met===GL.length&&top===GL.length?'Every term mastered':`${met} of ${GL.length} terms met, ${top} mastered`)}
function card(){cur=queue[0]||null;const c=$('#fc-card'),done=!cur;c.classList.remove('flip');c.setAttribute('aria-expanded','false');$('#fc-again').disabled=$('#fc-good').disabled=true;$('#fc-def').textContent='';stats();
 $('#fc-play').hidden=done;$('#fc-done').hidden=!done;if(done){const now=Date.now(),nx=pool.map(g=>srs[g[0]]).filter(r=>r&&r.due>now).map(r=>r.due).sort((a,b)=>a-b)[0];
  $('#fc-done').innerHTML=`<h3>All caught up</h3><p>${nx?`Your next card is due ${dueIn(nx)}. `:''}To keep practising now, tick “Include cards that aren’t due yet”.</p>`;return}
 const r=srs[cur[0]];$('#fc-term').textContent=cur[0];$('#fc-ch').textContent=`Chapter ${cur[1]}, ${r?'box '+r.box:'new card'}`;$('#fc-left').textContent=`${plural(queue.length,'card')} left in this session.`}
function flip(){const c=$('#fc-card'),on=c.classList.toggle('flip');c.setAttribute('aria-expanded',on);if(on){$('#fc-def').textContent=cur[2];$('#fc-back-t').textContent=cur[0];$('#fc-again').disabled=$('#fc-good').disabled=false}}
function rate(ok){if(!cur||$('#fc-good').disabled)return;const t=cur[0],r=srs[t],now=Date.now(),g=queue.shift();
 if(ok){const box=Math.min(5,(r?r.box:1)+1);srs[t]={box,due:now+BOX_DAYS[box]*DAY};$('#fc-say').innerHTML=say('ok','Moved to box '+box+'.',`${esc(t)} comes back ${WAIT[box]}.`)}
 else{srs[t]={box:1,due:now};queue.splice(Math.min(3,queue.length),0,g);$('#fc-say').innerHTML=say('warn','Back to box 1.',`${esc(t)} returns ${queue.length>1?'after '+plural(Math.min(3,queue.length-1),'card'):'now'}.`)}
 store.set(K('srs'),srs);card();cur&&$('#fc-card').focus({preventScroll:true})}
$('#fc-card').onclick=flip;$('#fc-again').onclick=()=>rate(false);$('#fc-good').onclick=()=>rate(true);
$('#fc-skip').onclick=()=>{if(queue.length>1){queue.push(queue.shift());card();$('#fc-say').textContent='Skipped. It goes to the end of the pile.'}else $('#fc-say').textContent='This is the last card, so there is nothing to skip to.'};
$('#fc-all').onchange=build;$('#fc-clear').onclick=()=>{only=null;build()};
$('#cards').addEventListener('keydown',e=>{if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='1')rate(false);if(e.key==='2')rate(true)});
chapterPick('#fc-f',c=>GL.filter(g=>!c||g[1]===c).length,c=>{cf=c;only=null;$('#fc-say').textContent='';build()});build();

/* ---------- Quiz: 20 random questions, options shuffled ---------- */
const Q=$('#quiz-box');let qf=0,order=[],qi=0,score=0,missed=[],redo=false;
const deal=i=>{const q=QZ[i],o=shuffle(q[1].map((t,j)=>[t,j===q[2]]));return{i,ch:QCH[i],q:q[0],opts:o.map(x=>x[0]),ans:o.findIndex(x=>x[1]),exp:q[3]}};
function start(ids){redo=!!ids;order=(ids?shuffle(ids):shuffle(QZ.map((_,i)=>i).filter(i=>!qf||QCH[i]===qf)).slice(0,20)).map(deal);qi=score=0;missed=[];ask()}
const review=L=>`<ul class="miss">${L.map(m=>`<li><b>${esc(m.q)}</b><span>${m.chose!==undefined?(m.chose===null?'You left it blank. ':`You chose “${esc(m.chose)}”. `):''}Answer: <strong>${esc(m.opts[m.ans])}</strong>. ${esc(m.exp)}</span></li>`).join('')}</ul>`;
function ask(){if(qi>=order.length)return result();const q=order[qi];
 Q.innerHTML=`<div class="q-top"><span>Question ${qi+1} of ${order.length}${redo?', from the ones you missed':''}</span><span>${score} right so far</span></div><div class="q-prog" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${order.length}" aria-valuenow="${qi}"><i style="width:${qi/order.length*100}%"></i></div><p class="q-t" tabindex="-1">${esc(q.q)}</p><div class="opts">${q.opts.map((o,j)=>`<button type="button" data-o="${j}"><span>${esc(o)}</span></button>`).join('')}</div><p class="q-say" aria-live="polite"></p><div class="l-row"><button class="n-btn main" type="button" id="q-next" disabled>${qi+1<order.length?'Next question':'See my score'}</button></div>`;
 const B=$$('.opts button',Q);B.forEach((b,j)=>b.onclick=()=>{const ok=j===q.ans;ok?score++:missed.push({...q,chose:q.opts[j]});B.forEach((x,k)=>{x.onclick=null;x.setAttribute('aria-disabled','true');if(k===q.ans){x.classList.add('right');x.insertAdjacentHTML('afterbegin',icon('ok'));x.lastElementChild.insertAdjacentHTML('beforeend','<small>Right answer</small>')}else if(k===j){x.classList.add('wrong');x.insertAdjacentHTML('afterbegin',icon('bad'));x.lastElementChild.insertAdjacentHTML('beforeend','<small>Your choice</small>')}});
  $('.q-say',Q);Q.querySelector('.q-say').innerHTML=ok?say('ok','Right.',esc(q.exp)):say('warn','Not quite.',esc(q.exp));$('#q-next').disabled=false;$('#q-next').focus({preventScroll:true})});
 $('#q-next').onclick=()=>{qi++;ask();const t=Q.querySelector('.q-t');t&&t.focus({preventScroll:true})}}
function result(){const n=order.length,p=score/n;Q.innerHTML=`<p class="big">${score} of ${n}</p><p class="q-t">${p>=.85?'Strong. Clear up the last few below.':p>=.6?'A good base. Read what you missed, then practise only those.':'Go back to the notes for this part first. Then come back and try again.'}</p>${missed.length?`<h3>What you missed</h3>${review(missed)}`:''}<div class="l-row">${missed.length?`<button class="n-btn main" type="button" id="q-redo">Practise only what you missed (${missed.length})</button>`:''}<button class="n-btn${missed.length?'':' main'}" type="button" id="q-new">New set of questions</button></div>`;
 if(missed.length)$('#q-redo').onclick=()=>start(missed.map(m=>m.i));$('#q-new').onclick=()=>start()}
chapterPick('#quiz-f',c=>QCH.filter(x=>!c||x===c).length,c=>{qf=c;start()});start();

/* ---------- Timed exam: the same number of questions from each chapter, no feedback until the end ---------- */
const E=$('#exam-box');let X=null,part='all';const PARTS={all:CH,first:CH.slice(0,3),second:CH.slice(3,7),third:CH.slice(7)},span=a=>`Chapters ${a[0]} to ${a[a.length-1]}`;
/* short: about 20 questions, full: 40. The time is 45 seconds for each question. */
const plan=()=>{const c=PARTS[part].length;return[['Short exam',Math.max(1,Math.round(20/c))],['Full exam',Math.max(1,Math.round(40/c))]].map(([t,per])=>({t,per,n:per*c,m:Math.round(per*c*.75)}))};
const clock=ms=>`${String(Math.floor(ms/60000)).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;
function home(){X&&clearInterval(X.tm);X=null;const last=store.get(K('exam-last'));
 E.innerHTML=`${last?`<p class="last">Your last attempt: <b>${last.pct}%</b> on ${esc(last.when)}. Weakest part: ${esc(last.weak)}.</p>`:''}<div class="n-pick" role="group" aria-label="Chapters in the exam">${Object.entries(PARTS).map(([k,a])=>`<button type="button" data-p="${k}" aria-pressed="${k===part}">${k==='all'?'All chapters':span(a)}</button>`).join('')}</div><div class="modes">${plan().map(x=>`<button type="button" class="n-btn" data-n="${x.per}" data-m="${x.m}"><b>${x.t}</b><span>${x.n} questions in ${x.m} minutes</span></button>`).join('')}</div>`;
 $$('[data-p]',E).forEach(b=>b.onclick=()=>{part=b.dataset.p;home();E.querySelector(`[data-p=${part}]`).focus({preventScroll:true})});$$('.modes button',E).forEach(b=>b.onclick=()=>begin(+b.dataset.n,+b.dataset.m))}
function begin(per,min){const qs=shuffle(PARTS[part].flatMap(c=>shuffle(QZ.map((_,i)=>i).filter(i=>QCH[i]===c)).slice(0,per))).map(deal);X={qs,pick:qs.map(()=>-1),cur:0,ch:PARTS[part],end:Date.now()+min*60000,sure:false};X.tm=setInterval(tick,1000);draw();focusQ()}
const focusQ=()=>{const t=E.querySelector('.q-t');t&&t.focus({preventScroll:true})};
function tick(){if(!X)return;const left=Math.max(0,X.end-Date.now()),c=E.querySelector('.clock');if(c){const low=left<60000;c.innerHTML=(low?icon('warn'):'')+clock(left)+(low?' left, last minute':' left');c.classList.toggle('low',low)}if(!left)submit(true)}
function draw(){const q=X.qs[X.cur],un=X.pick.filter(p=>p<0).length;
 E.innerHTML=`<div class="q-top"><span>Question ${X.cur+1} of ${X.qs.length}, Chapter ${q.ch}</span><span class="clock"></span></div><div class="dots">${X.qs.map((_,i)=>`<button type="button" data-g="${i}" class="${X.pick[i]>=0?'ans':''}"${i===X.cur?' aria-current="true"':''} aria-label="Question ${i+1}, ${X.pick[i]>=0?'answered':'not answered'}">${i+1}</button>`).join('')}</div><p class="q-t" tabindex="-1">${esc(q.q)}</p><div class="opts">${q.opts.map((o,j)=>`<button type="button" data-o="${j}" aria-pressed="${X.pick[X.cur]===j}">${esc(o)}</button>`).join('')}</div>
 <div class="l-row"><button class="n-btn" type="button" data-a="prev"${X.cur?'':' disabled'}>Back</button><button class="n-btn" type="button" data-a="next"${X.cur<X.qs.length-1?'':' disabled'}>Next</button><button class="n-btn main" type="button" data-a="submit">${X.sure&&un?`${un} unanswered. Submit anyway?`:'Submit exam'}</button><button class="n-btn quit" type="button" data-a="quit">Quit</button></div>`;tick()}
E.addEventListener('click',e=>{if(!X)return;const o=e.target.closest('[data-o]'),g=e.target.closest('[data-g]'),a=e.target.closest('[data-a]');
 if(o){X.pick[X.cur]=+o.dataset.o;X.sure=false;if(X.cur<X.qs.length-1){X.cur++;draw();focusQ()}else{draw();E.querySelector('[data-a=submit]').focus({preventScroll:true})}}
 else if(g){X.cur=+g.dataset.g;draw();E.querySelector('[data-g][aria-current]').focus({preventScroll:true})}
 else if(a){const k=a.dataset.a;if(k==='prev'||k==='next'){X.cur+=k==='next'?1:-1;draw();const b=E.querySelector(`[data-a=${k}]`);b.disabled?focusQ():b.focus({preventScroll:true})}
  else if(k==='submit'){if(X.pick.some(p=>p<0)&&!X.sure){X.sure=true;draw();E.querySelector('[data-a=submit]').focus({preventScroll:true})}else submit()}else if(k==='quit')home()}});
function submit(late){const S=X;if(!S)return;clearInterval(S.tm);X=null;const right=S.qs.filter((q,i)=>S.pick[i]===q.ans).length,pct=Math.round(right/S.qs.length*100);
 const per=S.ch.map(c=>{const t=S.qs.map((q,i)=>[q,i]).filter(([q])=>q.ch===c),r=t.filter(([q,i])=>S.pick[i]===q.ans).length;return{c,r,t:t.length,p:t.length?r/t.length*100:0}}),weak=[...per].sort((a,b)=>a.p-b.p)[0],wrong=S.qs.map((q,i)=>({...q,chose:S.pick[i]<0?null:q.opts[S.pick[i]]})).filter((q,i)=>S.pick[i]!==q.ans);
 store.set(K('exam-last'),{pct,when:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'}),weak:`Chapter ${weak.c}, ${CHAPTERS[weak.c]}`});
 E.innerHTML=`${late?'<p class="last">Time is up. Your answers were submitted as they were.</p>':''}<p class="big" tabindex="-1">${pct}%</p><p class="q-t">${right} of ${S.qs.length} right. ${wrong.length?`Chapter ${weak.c} was your weakest part${per.filter(x=>x.p===weak.p).length>1?', level with another':''}.`:'A perfect score.'}</p>
 <div class="bars" role="img" aria-label="${esc(per.map(x=>`Chapter ${x.c}: ${x.r} of ${x.t} right`).join('. '))}">${per.map(x=>`<div class="${wrong.length&&x===weak?'weak':''}"><span>Chapter ${x.c}, ${CHAPTERS[x.c]}</span><span class="track"><i style="width:${x.p}%"></i></span><b>${x.r} of ${x.t}${wrong.length&&x===weak?', weakest':''}</b></div>`).join('')}</div>
 <div class="l-row"><a class="n-btn main l-file" href="../chapter-${weak.c}/">Revise Chapter ${weak.c}, ${CHAPTERS[weak.c]}</a><button class="n-btn" type="button" id="ex-again">Back to exam options</button></div>${wrong.length?`<h3>What you missed</h3>${review(wrong)}`:''}`;
 $('#ex-again').onclick=home;E.querySelector('.big').focus({preventScroll:true});E.scrollIntoView({block:'nearest'})}
home();

/* ---------- Glossary ---------- */
let gf=0,rows=[];const GEL=$('#gloss');
function glossary(){const q=$('#gloss-q').value.trim().toLowerCase();rows=GL.filter(g=>(!gf||g[1]===gf)&&(!q||(g[0]+' '+g[2]).toLowerCase().includes(q))).sort((a,b)=>a[0].localeCompare(b[0]));const hide=$('#gloss-hide').checked;
 GEL.classList.toggle('hide',hide);GEL.innerHTML=rows.map(g=>`<div><dt>${esc(g[0])} <small>Chapter ${g[1]}</small></dt><dd>${hide?`<button type="button" aria-expanded="false">Show the meaning</button>`:''}<span${hide?' hidden':''}>${esc(g[2])}</span></dd></div>`).join('');
 $('#gloss-empty').hidden=rows.length>0;$('#gloss-n').textContent=rows.length?plural(rows.length,'term'):'';$('#gloss-cards').disabled=!rows.length;$('#gloss-cards').textContent=rows.length?`Study ${rows.length===1?'this term':`these ${rows.length}`} as flashcards`:'Study these as flashcards'}
GEL.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.nextElementSibling,on=s.hidden;s.hidden=!on;b.setAttribute('aria-expanded',on);b.textContent=on?'Hide it again':'Show the meaning'};
$('#gloss-hide').checked=!!store.get(K('recall'));$('#gloss-hide').onchange=e=>{store.set(K('recall'),e.target.checked?1:0);glossary()};$('#gloss-q').oninput=glossary;
$('#gloss-cards').onclick=()=>{only=new Set(rows.map(g=>g[0]));$('#fc-say').textContent='';build();$('#cards').scrollIntoView();(cur?$('#fc-card'):$('#fc-all')).focus({preventScroll:true})};
chapterPick('#gloss-f',null,c=>{gf=c;glossary()});glossary();

/* ---------- True or not quite ---------- */
const T=$('#tf');let tfRight=0,tfDone=0,tf=1;const tfN=()=>TF.filter(x=>!tf||x[0]===tf).length;
const tfScore=()=>{$('#tf-score').textContent=tfDone?`${tfRight} of ${tfDone} judged correctly${tfDone===tfN()?'. That is all of them.':'.'}`:`${tfN()} statements.`};
function drawTF(){tfRight=tfDone=0;T.innerHTML=TF.map(([c,s],i)=>tf&&c!==tf?'':`${i&&TF[i-1][0]===c?'':`<h3>Chapter ${c}, ${CHAPTERS[c]}</h3>`}<div class="tf" data-i="${i}"><p>${esc(s)}</p><div class="n-pick" role="group" aria-label="Your verdict"><button type="button" data-t="1">True</button><button type="button" data-t="0">Not quite</button></div><p class="why" aria-live="polite" hidden></p></div>`).join('');tfScore()}
function reveal(el,guess){const [,,t,why]=TF[el.dataset.i],w=el.querySelector('.why');if(!w.hidden)return;w.hidden=false;const fact=t?'This one is true.':'This one is not true.';
 if(guess===undefined)w.innerHTML=`<b>${fact}</b> ${esc(why)}`;else{const ok=guess===t;tfDone++;ok&&tfRight++;w.innerHTML=say(ok?'ok':'warn',ok?'You had it.':'Look again.',`${fact} ${esc(why)}`);tfScore()}
 $$('button',el).forEach(b=>{const k=b.dataset.t==='1';b.setAttribute('aria-pressed',guess===undefined?k===t:k===guess);b.setAttribute('aria-disabled','true')})}
T.onclick=e=>{const b=e.target.closest('[data-t]');b&&reveal(b.closest('.tf'),b.dataset.t==='1')};
$('#tf-all').onclick=()=>$$('.tf',T).forEach(el=>reveal(el));$('#tf-reset').onclick=drawTF;chapterPick('#tf-f',c=>TF.filter(x=>!c||x[0]===c).length,c=>{tf=c;drawTF()});press([...$('#tf-f').children],$('#tf-f').children[1]);drawTF();
}

{const LABEL="A timeline of reviews for one card that you always get right: today, then day 1, day 4, day 11 and day 27. The gaps grow from 1 to 3, 7 and 16 days.";
NL2.plot('#f-when',w=>{const D=[[0,'Box 1','new card'],[1,'Box 2','day 1'],[4,'Box 3','day 4'],[11,'Box 4','day 11'],[27,'Box 5','day 27']],G=[1,3,7,16],small=w<560,H=small?300:150;
 if(small){const y=d=>26+d*8.7,Y=[22,54,86,132,262];return NL2.svg(w,H,`<path d="M22 22V262" stroke="var(--grey)" stroke-width="3"/>`+D.map((d,i)=>`<circle cx="22" cy="${Y[i]}" r="9" fill="${i===4?'var(--blue)':'var(--grey)'}"/><text x="44" y="${Y[i]+5}" font-weight="600" fill="var(--ink)">${i?'Day '+d[0]:'Today'}<tspan font-weight="400" fill="var(--muted)" dx="8">${i?`${G[i-1]} ${G[i-1]>1?'days':'day'} after the last review`:'you meet the card'}</tspan></text>`).join('')+`<text x="44" y="288" fill="var(--muted)">Spacing on this small drawing is not to scale.</text>`,LABEL)}
 const x=d=>40+d/27*(w-110),y=74;return NL2.svg(w,H,`<path d="M${x(0)} ${y}H${x(27)}" stroke="var(--grey)" stroke-width="3"/>`+D.map((d,i)=>`<circle cx="${x(d[0])}" cy="${y}" r="10" fill="${i===4?'var(--blue)':'var(--grey)'}"/><text x="${x(d[0])}" y="${y+34}" text-anchor="middle" font-weight="600" fill="var(--ink)">${i?(i===1?'':'Day ')+d[0]:'Today'}</text>`).join('')+G.map((g,i)=>i<1?'':`<path d="M${x(D[i][0])+4} ${y-16}Q${(x(D[i][0])+x(D[i+1][0]))/2} ${y-22-g*2.2} ${x(D[i+1][0])-4} ${y-16}" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text x="${(x(D[i][0])+x(D[i+1][0]))/2}" y="${y-26-g*1.3}" text-anchor="middle" fill="var(--muted)">${g} days</text>`).join(''),LABEL)});
}
