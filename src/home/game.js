/* The home page as a game: a balcony desk with the subjects as books. The art is in art.js.
   The build writes NLHOME into the page: every subject with its chapters, sections and practice pages, and the "book" look from subjects.json.
   Progress is only read here. The subject pages save it: nl2-done-<kit>-<chapter> (finished sections), <prefix>srs (flashcards),
   <prefix>exam-last, <prefix>drill, <prefix>summary and nlq-last (where you stopped).
   This page saves nlq-game: extra XP from quests, and which quests are finished today.
   The cat asks from the quiz questions of every subject: the build collects them into cat.json. nlq-cat remembers which ones it has asked. */
{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),sum=a=>a.reduce((x,y)=>x+y,0);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},load=k=>{try{return localStorage.getItem(k)}catch{return null}};

const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},some=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- Subjects and saved progress ----------
   s.c: chapters {d: folder, name, s: [[section id, number]]}, s.p: practice pages {d, name, about}, s.old: addresses of the old one-page version */
const {subjects:SUB,index:IDX}=window.NLHOME;
const to=(s,d,h='')=>s.href+d+'/'+IDX+h,chUrl=(s,n)=>to(s,s.c[n-1].d),all=s=>sum(s.c.map(c=>c.s.length)),TOTAL=sum(SUB.map(all)),CH=sum(SUB.map(s=>s.c.length));
/* a saved place, such as "chapter-3/#s4", or "#cvd-lab" from the old version */
const spot=(s,l,label)=>{if(typeof l!=='string')return null;if(l[0]==='#')l=[].concat(s.old[l.slice(1)]||[])[0]||'';const [d,h]=l.split('/'),n=s.c.findIndex(c=>c.d===d)+1,p=s.p.find(p=>p.d===d);
 return n||p?{k:s.k,ch:n,name:n?s.c[n-1].name:p.name,href:to(s,d,h||''),label:label||''}:null};
let P;const read=()=>{P={done:{},due:{},exam:{},drill:{},at:{},last:null};const now=Date.now();let newest=0;
 SUB.forEach(s=>{const K=n=>s.prefix+n,sm=get(K('summary'))||{};
  /* topics ticked on the old version count too, until the subject is opened and moves them itself */
  const old=!get(K('moved'))&&get(K('learned')),from={};if(Array.isArray(old))Object.entries(s.old).forEach(([id,t])=>[].concat(t).forEach(x=>(from[x]=from[x]||[]).push(id)));
  P.done[s.k]=s.c.map((c,i)=>{const set=new Set((load(`nl2-done-${s.k}-${i+1}`)||'').split(','));return c.s.filter(([id,no])=>{const f=from[`${c.d}/#${id}`];return set.has(no)||f&&f.every(x=>old.includes(x))}).length});
  P.due[s.k]=Object.values(get(K('srs'))||{}).filter(r=>r&&r.due<=now).length;
  const ex=get(K('exam-last')),dr=get(K('drill'))||sm.drill;P.exam[s.k]=ex&&ex.pct!=null?ex.pct:sm.exam;if(dr&&dr.c+dr.w>0)P.drill[s.k]=Math.round(dr.c/(dr.c+dr.w)*100);
  P.at[s.k]=spot(s,sm.last,sm.lastLabel);if(P.at[s.k]&&(sm.at||0)>=newest){newest=sm.at||0;P.last=P.at[s.k]}});
 const l=get('nlq-last'),s=l&&SUB.find(s=>s.id===l.id),p=s&&spot(s,l.hash,l.label);if(p)P.last=p};

/* ---------- XP and quests ----------
   10 XP for every finished section, plus what the quests gave. Cards and exams are checked when you come back to this page */
let game;const day=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},keep=()=>save('nlq-game',JSON.stringify(game));
const earn=(id,n)=>{if(game.did[id])return 0;game.did[id]=1;if(id==='book')game.book=1;game.xp+=n;keep();return n};
let still=calm.matches||load('nl2-still')==='1';const by=k=>SUB.find(s=>s.k===k),got=s=>sum(P.done[s.k]),mine=()=>sum(SUB.map(got)),xp=()=>mine()*10+game.xp,level=()=>1+Math.floor(xp()/100);
const ITEMS=[['mug','Warm mug',2],['plant','Potted plant',4],['lights','String lights',6],['lantern','Lantern',10],['telescope','Telescope',14],['cushion','Cat cushion',18]];
const owned=()=>Object.fromEntries(ITEMS.map(i=>[i[0],level()>=i[2]]));

/* ---------- Layout: a wide view, and a tall one for phones ---------- */
const G=$('#game'),PAD=8;let S=3,L;
const place=(e,x,y,w,h)=>{e.style.cssText=`left:${x*S}px;top:${y*S}px;width:${w*S}px;height:${h*S}px`};
const paint=()=>{const vw=G.clientWidth,vh=G.clientHeight,wide=vw/vh>1.2,d=devicePixelRatio||1;S=wide?Math.min(vw/412,vh/214):Math.min(vw/172,vh/286);S=Math.max(1,Math.floor(S*d*2)/(d*2));root.style.setProperty('--s',S+'px');
 const W=Math.ceil(vw/S),H=Math.ceil(vh/S),m=Math.round(W/2),hz=Math.round(H*(wide?.40:.24)),top=Math.round(H*(wide?.58:.36)),bh=19;
 if(wide){const y=top+2;L={lap:{x:m-62,y:y-56,w:124,h:70},books:{x:m+90,y:y+44-SUB.length*bh,w:104,h:bh,n:SUB.length},cat:{x:m-186,y:y-5,w:84,h:50},notes:{x:m-200,y:top-33,w:74,h:35},zzz:{x:m-122,y:top-20},mug:{x:m-98,y:y+8},lamp:{x:m+66,y:top-24}}}
 else{const y=top-46;L={lap:{x:m-60,y:y-7,w:120,h:69},books:{x:W-99,y:y+178-SUB.length*bh,w:96,h:bh,n:SUB.length},cat:{x:Math.max(-2,m-86),y:y+112,w:72,h:43},notes:{x:Math.max(3,m-84),y:y+160,w:66,h:34},zzz:{x:Math.max(26,m-54),y:y+100},mug:{x:m+8,y:y+184},lamp:{x:m+48,y:y+182}}}
 const P2=root.dataset.mode==='dim'?ART.DUSK:ART.LIGHT,own=owned(),cv=(id,f)=>{const c=$(id);c.width=W+PAD*2;c.height=H+6;c.style.width=c.width*S+'px';c.style.height=c.height*S+'px';f(c.getContext('2d'),c.width,c.height)};
 const sh=o=>({...o,x:o.x+PAD}),LL=Object.fromEntries(Object.entries(L).map(([k,o])=>[k,sh(o)]));
 cv('#sky',(c,w,h)=>ART.sky(c,w,h,hz,P2,root.dataset.mode==='dim'));clouds(W,hz,P2);cv('#city',(c,w,h)=>ART.city(c,w,h,hz,P2));cv('#rail',(c,w,h)=>ART.rail(c,w,h,hz+16,top,P2,own));cv('#table',(c,w,h)=>ART.table(c,w,h,top,P2,LL,own));
 place($('#laptop'),L.lap.x+3,L.lap.y+3,L.lap.w-6,L.lap.h-6);place($('#cat'),L.cat.x,L.cat.y,L.cat.w,L.cat.h);place($('#zzz'),L.zzz.x,L.zzz.y,27,13);place($('#notes'),L.notes.x,L.notes.y,L.notes.w,L.notes.h);
 const B=L.books;$('#books').innerHTML='';SUB.forEach((s,i)=>{const e=document.createElement('button'),off=[4,-2,2,0][i%4],w=B.w-[8,0,4,0][i%4],t=6;e.type='button';e.className='bk';e.dataset.say=`${s.title}. ${got(s)?`${got(s)} of ${all(s)} sections done`:`${some(s.c.length,'chapter')} to explore`}. Press to open the book.`;
  const c=ART.make(w,bh+t,d=>{ART.book(d,w,bh,t,s.col,got(s)/all(s));if(P2.shade){d.globalCompositeOperation='source-atop';ART.box(d,0,0,w,bh+t,'#19143a33')}});place(e,B.x+off,B.y+i*bh-t,w,bh+t);e.style.zIndex=9-i;const n=document.createElement('span');n.textContent=s.name;e.append(c,n);e.onclick=()=>openBook(s);$('#books').append(e)});
 drawCat()};

/* ---------- Words on the laptop, list and top bar ---------- */
const HELLO=()=>P.last?'Welcome back. Pick a book, then poke the ideas until they stick.':'Welcome. Pick a book, then poke the ideas until they stick.';
/* The dialogue box. Letters appear one after another; with motion off the line appears at once */
let typing=0,idle=0,lastT=-1;
const speak=(t,who='Me')=>{clearInterval(typing);$('#who').textContent=who;const e=$('#line');if(still||who!=='Me'){e.textContent=t;return}let n=0;e.innerHTML='<span></span><span style="visibility:hidden"></span>';const [a,b]=e.children;b.textContent=t;typing=setInterval(()=>{n+=2;a.textContent=t.slice(0,n);b.textContent=t.slice(n);if(n>=t.length)clearInterval(typing)},45)};
/* Thoughts. Some depend on the progress */
const thoughts=()=>{const l=P.last,s=l&&by(l.k),due=SUB.find(x=>P.due[x.k]),nx=ITEMS.find(i=>!owned()[i[0]]);return['The sun is taking its time today. So can I.','One section now, then I can watch the sky.','That cat has never worried about an exam in its life.','If I can explain it to the cat, I understand it.','What do I remember from yesterday? Let me try before I look.','The city looks so small from up here.','I should not wake the cat. But it does ask good questions.','A short break counts as part of the plan.','Which book have I been avoiding? Maybe that one first.','I can hear the cat snoring from here.','A wrong guess is fine. It helps the answer stick.','Ten minutes today is better than two hours the night before.',
 ...(l?[`${s.name}, ${l.ch?'Chapter '+l.ch:l.name}. Where was I?`]:[`${['No','One','Two','Three','Four','Five','Six','Seven','Eight'][SUB.length]||SUB.length} books and a quiet evening. Where do I start?`]),...(due?[`${P.due[due.k]===1?`A ${due.name} flashcard is`:`Some ${due.name} flashcards are`} waiting for me.`]:[]),...(nx?[`A ${nx[1].toLowerCase().replace(/^string/,'set of string')} would look nice here. Level ${nx[2]}, I am coming.`]:['Everything on this balcony, I earned it.'])]};
const think=()=>{const T=thoughts();let n;do n=Math.floor(Math.random()*T.length);while(n===lastT);lastT=n;speak(T[n])};
const rest=()=>{clearInterval(idle);idle=setInterval(()=>{if(!still&&!document.hidden&&!bookD.open&&!pop.open&&!G.querySelector('[data-say]:hover,[data-say]:focus-visible'))think()},12000)};
/* the chapter to work on: where you stopped, or else the next unfinished one */
const next=()=>{const l=P.last,un=s=>s.c.findIndex((c,i)=>P.done[s.k][i]<c.s.length)+1,s=l&&by(l.k);if(l&&l.ch&&P.done[l.k][l.ch-1]<s.c[l.ch-1].s.length)return[s,l.ch,l.href];
 const t=s&&un(s)?s:SUB.find(un);return t?[t,un(t),chUrl(t,un(t))]:null};
const cards=s=>to(s,'practice',s.cards),dueBy=(s,t)=>Object.values(get(s.prefix+'srs')||{}).filter(r=>r&&r.due<=t).length,exam=s=>load(s.prefix+'exam-last')||'';
/* what was finished since the last visit, then today's list. Returns the XP earned */
const settle=()=>{game=get('nlq-game');if(!game||typeof game!=='object'||!(game.xp>=0))game={xp:0};game.did=game.did||{};game.pin=game.pin||{};const was=game.xp,p=game.pin,c=p.cards&&by(p.cards.k),e=p.exam&&by(p.exam.k);
 if(c&&!dueBy(c,p.cards.at))earn('cards',10);if(e&&exam(e)&&exam(e)!==p.exam.was)earn('exam',20);
 if(game.day!==day()){game.day=day();game.did={};game.pin={}}
 if(!game.pin.cards){const top=SUB.filter(x=>P.due[x.k]).sort((a,b)=>P.due[b.k]-P.due[a.k])[0];if(top)game.pin.cards={k:top.k,at:Date.now()}}
 const l=P.last;if(!game.pin.exam&&l&&(!next()||l.ch&&P.done[l.k][l.ch-1]===by(l.k).c[l.ch-1].s.length))game.pin.exam={k:l.k,was:exam(by(l.k))};
 keep();return game.xp-was};
/* {t: title, n: short title for the note, s: one line, xp, done, url or go} */
const quests=()=>{const q=[],did=game.did,p=game.pin,nx=next(),fresh=!P.last&&!mine();
 if(!game.book||did.book)q.push({t:'Open any book',n:'Open any book',s:'Look inside one subject',xp:10,done:did.book,go:SUB[0].k});
 if(fresh)q.push({t:'Finish a section',n:'Finish a section',s:'Chapter 1 of any subject is a good start',xp:10,go:'laptop'});
 else if(nx){const [s,n,url]=nx,left=s.c[n-1].s.length-P.done[s.k][n-1];q.push({t:`Finish ${s.c[n-1].name}`,n:`Finish Chapter ${n}`,s:`${some(left,'section')} left in Chapter ${n} of ${s.name}`,xp:left*10,url})}
 if(p.exam)q.push({t:'Take a timed exam',n:'Take an exam',s:`${by(p.exam.k).name}. ${p.exam.was?'Try to beat your last score':'See what you remember'}`,xp:20,done:did.exam,url:to(by(p.exam.k),'practice','#exam')});
 if(p.cards){const s=by(p.cards.k),n=dueBy(s,p.cards.at);q.push({t:did.cards?'Review your flashcards':`Review ${some(n,'flashcard')}`,n:`Review ${some(n,'card')}`,s:`Due in ${s.name}`,xp:10,done:did.cards,url:cards(s)})}
 q.push({t:'Wake the cat',n:'Wake the cat',s:'Get one question right',xp:5,done:did.cat,go:'cat'});return q};
const words=()=>{const l=P.last,x=xp();$('#lv').textContent='Level '+level();$('#xp').style.width=x%100+'%';$('#xpt').textContent=x%100+' of 100 XP';
 $('#laptop').innerHTML=l?`<small>You stopped at</small><b><span>${esc(by(l.k).name)}</span><span>${esc((l.ch?`Ch ${l.ch}: `:'')+l.name)}</span></b><i>Continue</i>`:`<small>New game</small><b><span>${some(CH,'chapter')},</span><span>${some(SUB.length,'book')}</span></b><i>See them all</i>`;
 $('#notes').innerHTML=`<b>Quests</b>${quests().filter(q=>!q.done).slice(0,2).map(q=>`<span>${esc(q.n)}</span>`).join('')||'<span>All done today</span>'}`};

/* ---------- Books ---------- */
const bookD=$('#book'),pop=$('#pop'),starOf=on=>{const c=ART.make(12,12,d=>ART.star(d,on));c.className='star';c.setAttribute('aria-hidden','true');return c};
const stars=r=>$$('[data-star]',r).forEach(e=>e.replaceWith(starOf(e.dataset.star==='1')));
const rows=s=>s.c.map((c,i)=>{const d=P.done[s.k][i],n=c.s.length;return`<li><a href="${chUrl(s,i+1)}"><i data-star="${+(d===n)}"></i><span>${i+1}. ${esc(c.name)}</span><small>${d===n?'Finished':d?`${d} of ${n}`:some(n,'section')}</small></a></li>`}).join('');
function openBook(s){const d=P.done[s.k],n=got(s),full=s.c.filter((c,i)=>d[i]===c.s.length).length,ink=s.ink[root.dataset.mode==='dim'?1:0],fin=n===all(s),at=P.at[s.k],here=at&&at.ch&&d[at.ch-1]<s.c[at.ch-1].s.length,nx=here?at.ch:Math.max(0,s.c.findIndex((c,i)=>d[i]<c.s.length))+1,xpNow=game.book?0:earn('book',10);
 bookD.style.cssText=`--c:${s.col[0]};--c2:${s.col[2]};--t:${ink}`;
 bookD.innerHTML=`<div class="cover"></div><div class="pages">
 <section class="pg l" data-p="0"><p class="code">${s.code}</p><h2 id="bt">${esc(s.title)}</h2><p>${esc(s.about)}</p><h3>Your progress</h3><div class="meter" role="img" aria-label="${n} of ${all(s)} sections done"><i style="--w:${n/all(s)*100}%"></i></div><p>${n} of ${all(s)} sections done</p>
  <div class="facts"><div><b>${full}/${s.c.length}</b><span>chapter stars</span></div><div><b>${P.due[s.k]||0}</b><span>flashcards due</span></div><div><b>${P.exam[s.k]!=null?P.exam[s.k]+'%':'None'}</b><span>last exam</span></div>${s.drill?`<div><b>${P.drill[s.k]!=null?P.drill[s.k]+'%':'None'}</b><span>drill accuracy</span></div>`:''}</div>
  <div class="tabs"><a class="b go" href="${fin?s.href+IDX:here?at.href:chUrl(s,nx)}">${fin?'Open the notes':n||here?`Continue Chapter ${nx}`:'Start Chapter 1'}</a>${fin?'':`<a class="b" href="${s.href+IDX}">Subject home</a>`}</div></section>
 <section class="pg" data-p="0"><h3>Chapters</h3><ol class="chs">${rows(s)}</ol><div class="turn"><button class="b" type="button">Turn the page</button></div></section>
 <section class="pg" data-p="1" hidden><h3>Practise</h3><ul class="pr">${s.p.map(p=>`<li><a href="${to(s,p.d)}"><b>${esc(p.name)}</b><small>${esc(p.about)}</small></a></li>`).join('')}</ul></section>
 <section class="pg" data-p="1" hidden><h3>Ideas to remember</h3><ul class="key">${s.key.map(k=>`<li>${esc(k)}</li>`).join('')}</ul><div class="turn"><button class="b" type="button">Turn back</button></div></section></div>
 <div class="flap" aria-hidden="true"><b>${esc(s.title)}</b></div><button class="b x" type="button">Close</button>`;
 if(ART.mark[s.k])$('.flap',bookD).prepend(ART.make(32,32,ART.mark[s.k]));stars(bookD);
 $$('.turn button',bookD).forEach((b,i)=>b.onclick=()=>{$$('.pg',bookD).forEach(p=>p.hidden=+p.dataset.p===i);bookD.className='';$$('.turn button',bookD)[1-i].focus()});
 $('.x',bookD).onclick=()=>bookD.close();if(pop.open)pop.close();bookD.className='open';bookD.showModal();$('.x',bookD).focus({preventScroll:true});if(xpNow)gain(`I opened my first book. ${xpNow} XP.`)}

/* ---------- Windows ---------- */
const win=(title,html)=>{pop.innerHTML=`<div class="win"><div class="bar"><h2 id="pt">${title}</h2><button class="b" type="button">Close</button></div><div class="in">${html}</div></div>`;$('.bar .b',pop).onclick=()=>pop.close();stars(pop);if(!pop.open)pop.showModal()};
[bookD,pop].forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(d===pop||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const act=k=>{pop.close();k==='cat'?askCat():k==='laptop'?laptop():openBook(by(k))};
function laptop(){const l=P.last;win('Laptop',(l?`<h3>You stopped at</h3><p>${esc(by(l.k).title)}, ${l.ch?`Chapter ${l.ch}: `:''}${esc(l.name)}${l.label&&l.label!==l.name?`<br><small>Section: ${esc(l.label)}</small>`:''}</p><a class="b go" href="${esc(l.href)}">Continue</a>`:'')+SUB.map(s=>`<h3>${esc(s.title)}</h3><ol class="chs">${rows(s)}</ol>`).join(''))}
function list(){const own=owned(),nx=ITEMS.find(i=>!own[i[0]]);win('Quests',`<h3>Today</h3>${quests().map(q=>`<div class="q"><i data-star="${+!!q.done}"></i><div><b>${esc(q.t)}</b><small>${q.done?`Done today. You got ${q.xp} XP`:`${esc(q.s)}. ${q.xp} XP`}</small></div>${q.done?'':q.url?`<a class="b" href="${esc(q.url)}" aria-label="Go: ${esc(q.t)}">Go</a>`:`<button class="b" type="button" data-go="${q.go}" aria-label="Go: ${esc(q.t)}">Go</button>`}</div>`).join('')}
 <h3>Things for your balcony</h3><p>Every section you finish gives 10 XP, quests give a little more, and 100 XP is one level. ${nx?`Next: ${nx[1].toLowerCase()} at level ${nx[2]}.`:'You have unlocked everything.'}</p><ul class="items">${ITEMS.map(i=>`<li class="${own[i[0]]?'':'no'}" data-i="${i[0]}"><b>${i[1]}</b><small>${own[i[0]]?'Unlocked':'Level '+i[2]}</small></li>`).join('')}</ul>`);
 $$('[data-i]',pop).forEach(e=>e.prepend(ART.make(36,36,ART.icon[e.dataset.i])));$$('[data-go]',pop).forEach(b=>b.onclick=()=>act(b.dataset.go))}

/* ---------- The cat ----------
   Q: [subject, chapter, question, answers, right one, why, hint]. These few are here so the cat can always ask something; cat.json adds the rest */
const Q=[['big',2,'A 1,000 MB file is stored in 128 MB blocks. How many blocks does it need?',['7','8','9'],1,'Seven full blocks hold 896 MB. The last 104 MB goes into an eighth block.','Work out how much seven full blocks hold, then see what is left.'],
 ['viz',1,'Which pair is easiest to compare exactly?',['Two slices of a pie','Two shades of blue','Two bars on one baseline'],2,'We judge length from a shared baseline well. Angles and shades give only a rough idea.','Could you say exactly how much bigger one is than the other?'],
 ['fin',3,'Your savings earn 6% a year. About how long until they double?',['12 years','17 years','6 years'],0,'The Rule of 72: divide 72 by the rate, and 72 ÷ 6 is 12 years.','Try the Rule of 72: divide 72 by the interest rate.'],
 ['mine',3,'What sits in the centre of a star schema?',['The date table','The fact table','The customer table'],1,'The fact table holds what you measure, such as quantity and sales. The dimensions around it describe each sale.','That is one of the points of the star. It describes a sale and does not measure it.']];
let zz=3,awake=false,breath=0;const drawCat=()=>{$('#zzz span').textContent=awake?'Mew':still?'zzz':['z','zz','zzz','zzz','zzz'][zz];const c=$('#cat canvas').getContext('2d');ART.cat(c,breath,awake);if(root.dataset.mode==='dim'){c.globalCompositeOperation='source-atop';ART.box(c,0,0,84,50,'#19143a44');c.globalCompositeOperation='source-over'}};
fetch('shared/home/cat.json').then(r=>r.json()).then(j=>SUB.forEach(s=>(j[s.k]||[]).forEach(q=>Q.push([s.k,...q])))).catch(()=>{});
/* a random subject, not the one before, then a random question from it that was not asked yet. When all were asked, they start again */
let was='',asked=get('nlq-cat');if(!Array.isArray(asked))asked=[];
const hash=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)},any=a=>a[Math.floor(Math.random()*a.length)];
const pick=()=>{const K=[...new Set(Q.map(q=>q[0]))].filter(k=>by(k)),k=any(K.length>1?K.filter(k=>k!==was):K),all=Q.filter(q=>q[0]===k);let left=all.filter(q=>!asked.includes(hash(q[2])));
 if(!left.length){const h=all.map(q=>hash(q[2]));asked=asked.filter(x=>!h.includes(x)||x===asked[asked.length-1]);left=all}
 const q=any(left);was=k;asked.push(hash(q[2]));save('nlq-cat',JSON.stringify(asked));return q};
/* the questions may hold a small raised or lowered letter */
const rich=t=>esc(t).replace(/&lt;(\/?su[bp])&gt;/g,'<$1>');
function askCat(){awake=true;drawCat();const q=pick(),s=by(q[0]);win('The cat asks',`<h3>${esc(s.name)}</h3><p><b>${rich(q[2])}</b></p><div class="ans">${q[3].map(a=>`<button class="b" type="button"><span>${rich(a)}</span></button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="tabs" hidden><a class="b" href="${chUrl(s,q[1])}">Read Chapter ${q[1]}</a><button class="b go" type="button">Ask me another</button></div>`);
 const B=$$('.ans .b',pop),fb=$('.fb',pop);B.forEach((b,i)=>b.onclick=()=>{const ok=i===q[4];b.classList.add(ok?'good':'bad');b.innerHTML=`<span>${ok?'Right: ':'Not this one: '}${rich(q[3][i])}</span>`;fb.innerHTML=ok?`<b>Purr.</b> ${rich(q[5])}`:`<b>The cat blinks slowly.</b> ${esc(q[6]||'Not that one. Look again.')}`;if(ok){const n=earn('cat',5);if(n){fb.innerHTML+=` <b>You got ${n} XP.</b>`;gain(`The cat is happy with me. ${n} XP.`)}B.forEach(x=>x.disabled=true);$('.tabs',pop).hidden=false}else b.disabled=true});$('.tabs button',pop).onclick=askCat}
pop.addEventListener('close',()=>{awake=false;drawCat()});
$('#cat').onclick=askCat;$('#laptop').onclick=laptop;$('#notes').onclick=list;

/* ---------- Looking around, breathing, settings ---------- */
const nameOf=b=>b.id==='cat'?'Cat':b.id==='laptop'?'Laptop':b.id==='notes'?'Quests':b.textContent;
G.addEventListener('pointerover',e=>{const b=e.target.closest('[data-say]');b&&speak(b.dataset.say,nameOf(b))});G.addEventListener('focusin',e=>{const b=e.target.closest('[data-say]');b&&speak(b.dataset.say,nameOf(b))});G.addEventListener('pointerout',e=>{const b=e.target.closest('[data-say]');if(b&&!b.contains(e.relatedTarget)){speak(HELLO());rest()}});$('#say').onclick=()=>{think();rest()};
const look=(x,y)=>$$('.lay',G).forEach(l=>{const d=+l.dataset.d;l.style.transform=`translate(${Math.round(-x*d)*S}px,${Math.round(-y*d*.5)*S}px)`});
G.addEventListener('pointermove',e=>{if(still||e.pointerType!=='mouse')return;const r=G.getBoundingClientRect();look((e.clientX-r.left)/r.width*2-1,Math.max(0,(e.clientY-r.top)/r.height*2-1))});
setInterval(()=>{if(still||document.hidden||bookD.open)return;breath^=1;zz=(zz+1)%5;drawCat()},1100);
/* ---------- Clouds ----------
   x and y as a share of the sky, size, and speed in art pixels a second. They leave on the right and come back on the left */
const CLOUD=[[.05,.40,1,2.2],[.48,.24,1.3,3],[.76,.50,1,2.4],[.20,.68,.8,1.5],[.62,.72,.7,1.2],[.90,.14,.9,2.7]];let puffs=[],gone=0,tick=0;
const clouds=(W,hz,P2)=>{const n=CLOUD.slice(0,W>300?6:4);puffs=n.map(([x,y,s,v])=>{const c=ART.cloud(P2,s);c.style.width=c.width*S+'px';c.style.height=c.height*S+'px';return{c,x:x*W,y:Math.round(hz*y)-4,v,w:c.width}});$('#clouds').replaceChildren(...puffs.map(p=>p.c));drift()};
const drift=()=>{const W=G.clientWidth/S;puffs.forEach(p=>{const span=W+p.w+12;p.c.style.transform=`translate(${Math.round((((p.x+p.w+6+p.v*gone)%span)-p.w-6)*S)}px,${p.y*S}px)`})};
setInterval(()=>{const now=performance.now(),d=Math.min(300,now-tick);tick=now;if(still||document.hidden||bookD.open||pop.open)return;gone+=d/1000;drift()},100);

/* ---------- Flying past ----------
   A crow, then Thor, who meets an armoured villain on the way, then a hero in a cape, then again from the start. Nothing flies with motion off.
   say: [second, words]. fight: the scene is drawn on the whole sky by ART.fight */
const FLY=[{art:ART.crow,w:34,h:30,t:11,wait:5,dir:1,y:.55,up:-.25,ms:130,say:[[0,'A crow. It must be on its way home too.']]},
 {fight:1,t:ART.FIGHT,wait:9,ms:83,say:[[0,'Is that Thor? He looks like he is in a hurry.'],[3.3,'Who is that in the iron mask? This does not look friendly.'],[8.6,'Careful, you two. I am trying to study down here.'],[13.2,'He is calling the lightning. Cover your ears, cat.'],[16.4,'Thor wins. And the cat slept through all of it.']]},
 {art:ART.hero,w:56,h:30,t:6,wait:9,dir:1,y:.6,up:-.6,ms:110,say:[[0,'A flying hero in a cape. This is a busy sky tonight.']]}];
let turn=0,went=0,prev=0,said=0,frame=-1,run=0,soon=0;const sky=$('#fly'),idleNow=()=>!document.hidden&&!bookD.open&&!pop.open;
const fly=now=>{const o=FLY[turn%FLY.length];if(still)return stopFly();run=requestAnimationFrame(fly);
 /* waits while a book or a window is open */
 const d=Math.min(100,now-(prev||now));prev=now;if(!idleNow())return;went+=d/1000;const p=went/o.t;
 if(p>=1){turn++;stopFly();later();return}
 if(said<o.say.length&&went>=o.say[said][0]){if(!G.querySelector('[data-say]:hover,[data-say]:focus-visible')){speak(o.say[said][1]);rest()}said++}
 const wide=G.clientWidth/G.clientHeight>1.2,hz=G.clientHeight/S*(wide?.40:.24),n=Math.floor(went*1000/o.ms);let w=o.w,h=o.h,x=0,y=0;
 if(o.fight){w=Math.ceil(G.clientWidth/S);h=Math.ceil(hz)+8}
 else{const W=w*2+G.clientWidth/S,room=Math.max(0,hz-48);x=o.dir>0?p*W-w:W-w-p*W;y=16+room*Math.min(1,Math.max(0,o.y+o.up*p))+Math.sin(p*9)*2}
 if(n!==frame||sky.width!==w){frame=n;sky.width=w;sky.height=h;const c=sky.getContext('2d');if(o.fight)ART.fight(c,w,h,Math.round(Math.max(56,L.lap.y-3)),went);else{if(o.dir<0){c.translate(w,0);c.scale(-1,1)}o.art(c,n)}
  if(root.dataset.mode==='dim'){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';ART.box(c,0,0,w,h,'#19143a33')}}
 sky.style.width=w*S+'px';sky.style.height=h*S+'px';sky.style.transform=`translate(${Math.round(x)*S}px,${Math.round(y)*S}px)`;sky.hidden=false};
const stopFly=()=>{cancelAnimationFrame(run);clearTimeout(soon);sky.hidden=true;went=prev=said=run=0;frame=-1};
const later=()=>{clearTimeout(soon);if(still)return;soon=setTimeout(()=>{if(!idleNow())return later();run=requestAnimationFrame(fly)},FLY[turn%FLY.length].wait*1000)};
const setStill=()=>{root.toggleAttribute('data-still',still);$('#still').textContent=still?'Motion off':'Motion on';$('#still').setAttribute('aria-pressed',still);if(still){look(0,0);drawCat();stopFly()}else if(!run||sky.hidden)later()};
$('#still').onclick=()=>{still=!still;save('nl2-still',still?1:0);setStill()};
const modeText=()=>$('#mode').textContent=root.dataset.mode==='dim'?'Dusk':'Sunset';$('#mode').setAttribute('aria-label','Change between sunset and dusk');
$('#mode').onclick=()=>{const d=root.dataset.mode!=='dim';root.dataset.mode=d?'dim':'light';save('nl2-mode',root.dataset.mode);modeText();paint()};
/* XP came in: new level, new thing on the balcony. Then say so */
const gain=(t)=>{words();const lv=level(),new1=ITEMS.filter(i=>i[2]<=lv&&i[2]>(game.lv||1)).map(i=>i[1].toLowerCase());if(lv>(game.lv||1))t+=` I am level ${lv} now.`+(new1.length?` New on the balcony: ${new1.join(', ')}.`:'');if(lv!==game.lv){game.lv=lv;keep();paint()}speak(t);rest()};
const start=()=>{read();const known=(get('nlq-game')||{}).lv,n=settle();if(!known){game.lv=level();keep()}words();paint();if(n)gain(`Quest finished. ${n} XP for me.`);else if(level()>game.lv)gain('All that reading was worth it.');else{if(level()<game.lv){game.lv=level();keep()}speak(HELLO())}};
/* another tab saved progress, or the browser kept this page and showed it again */
let wait;addEventListener('storage',e=>{if(e.key==='nlq-game'||e.key&&!/^(nl2-done|nlq-last)|(srs|exam-last|drill|summary)$/.test(e.key))return;clearTimeout(wait);wait=setTimeout(()=>{if(!bookD.open&&!pop.open)start()},400)});
addEventListener('pageshow',e=>{if(e.persisted){bookD.close();pop.close();start()}});
/* offline sign and the install button */
const net=()=>{$('#off').hidden=navigator.onLine};addEventListener('online',net);addEventListener('offline',net);net();
let ask=null;const inst=$('#install');addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;inst.hidden=false});inst.onclick=async()=>{if(!ask)return;ask.prompt();try{await ask.userChoice}catch{}ask=null;inst.hidden=true};addEventListener('appinstalled',()=>inst.hidden=true);
window.bdlToast=t=>{speak(t,'Laptop');rest()};
modeText();setStill();start();rest();let gw=G.clientWidth,gh=G.clientHeight;new ResizeObserver(()=>{if(gw===G.clientWidth&&gh===G.clientHeight)return;gw=G.clientWidth;gh=G.clientHeight;paint()}).observe(G);
}
