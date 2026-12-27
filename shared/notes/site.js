/* What joins the notes pages into one site. Loads after notes.js and before the page's own scripts.
   The build writes NLSITE into each page: the subject, its pages with their sections, and which page this is.
   - search: "Find a topic", Ctrl+K or /          - [ and ] go to the previous and next page
   - saved progress for the home page, and "continue where you left off"
   - moves progress saved on the old one-page version of a subject to the new pages, once */
(function(){
const N=window.NLSITE,{$$,esc}=NL2,$=(s,r=document)=>r.querySelector(s),root=document.documentElement;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const K=n=>N.prefix+n,url=(d,h='')=>N.root+d+'/'+N.index+h,here=N.pages.findIndex(p=>p.d===N.page);
const doneKey=ch=>`nl2-done-${N.kit}-${ch}`,done=ch=>{try{return new Set((localStorage.getItem(doneKey(ch))||'').split(',').filter(Boolean))}catch{return new Set}};
const chapters=N.pages.filter(p=>p.ch),numbered=p=>p.s.filter(s=>s[1]);

/* ---------- Progress from the old version: a section counts as done when every old topic it replaces was marked as learned ---------- */
if(!store.get(K('moved'))){const old=store.get(K('learned'));
 if(Array.isArray(old)&&old.length){const from={};Object.entries(N.old).forEach(([id,to])=>[].concat(to).forEach(t=>(from[t]=from[t]||[]).push(id)));
  chapters.forEach(p=>{const set=done(p.ch),before=set.size;numbered(p).forEach(([id,no])=>{const f=from[`${p.d}/#${id}`];if(f&&f.every(x=>old.includes(x)))set.add(no)});if(set.size>before)try{localStorage.setItem(doneKey(p.ch),[...set].join())}catch{}})}
 store.set(K('moved'),1)}

const progress=()=>chapters.map(p=>{const set=done(p.ch),s=numbered(p);return{n:p.ch,name:p.name,done:s.filter(x=>set.has(x[1])).length,total:s.length}});
/* the last place, in the form "chapter-3/#s4"; older saves look like "#cvd-lab" */
const last=()=>{let l=store.get(K('last'));if(typeof l==='string'&&l[0]==='#')l=[].concat(N.old[l.slice(1)]||[])[0];if(typeof l!=='string')return null;const [d,h]=l.split('/'),p=N.pages.find(x=>x.d===d);if(!p)return null;const s=p.s.find(x=>'#'+x[0]===h);
 return{at:l,href:url(d,h||''),label:s?`${s[1]?s[1]+' ':''}${s[2]}`:p.name,page:p.ch?`Chapter ${p.ch}: ${p.name}`:p.name}};
function save(){if(here>=0){const y=innerHeight*.4,s=$$('.n-sheet[data-name][id]').filter(e=>e.getBoundingClientRect().top<y).pop();store.set(K('last'),N.page+'/'+(s?'#'+s.id:''))}
 const c=progress(),l=last(),ex=store.get(K('exam-last'));
 store.set(K('summary'),{v:1,at:Date.now(),learned:c.reduce((a,x)=>a+x.done,0),topics:c.reduce((a,x)=>a+x.total,0),chapters:c,cards:N.cards,drill:store.get(K('drill'))||(store.get(K('summary'))||{}).drill||null,exam:ex?ex.pct:null,last:l?l.at:null,lastLabel:l?l.label:''});
 if(l&&here>=0)store.set('nlq-last',{id:N.id,hash:l.at,label:l.label,at:Date.now()})}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.NLS={store,K,url,progress,last,save,doneKey,chapters};

/* ---------- Messages ---------- */
let tt;window.bdlToast=t=>{let e=$('.s-toast');if(!e){e=document.createElement('div');e.className='s-toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,6000)};

/* ---------- Search ---------- */
let box,index,opener;
const hit=(t,q)=>{const i=t.toLowerCase().indexOf(q);return i<0||!q?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))};
const pageName=p=>p.ch?`Chapter ${p.ch}: ${p.name}`:p.name;
function results(){const q=$('input',box).value.trim().toLowerCase(),out=$('.s-res',box);let h='';
 if(!q)h='<h2>All pages</h2>'+N.pages.map((p,i)=>`<a href="${url(p.d)}"${i===here?' aria-current="page"':''}><b>${p.ch?`<span>${p.ch}</span>`:''}${esc(p.name)}</b><small>${esc(p.about)}</small></a>`).join('')+`<a href="${N.root+N.index}"><b>${esc(N.title)} home</b></a><a href="${N.hub+N.index}"><b>All subjects</b></a>`;
 else{const words=q.split(/\s+/),fit=t=>words.every(w=>t.includes(w)),rank=t=>t.toLowerCase().startsWith(q)?0:t.toLowerCase().includes(q)?1:2;
  const S=[];N.pages.forEach(p=>{(index?index.s.filter(x=>x[0]===p.d):p.s.map(x=>[p.d,x[0],x[1],x[2],''])).forEach(([d,id,no,t,more])=>{const near=(more||'').split(' · ').find(m=>words.some(w=>m.toLowerCase().includes(w)));if(fit(`${no} ${t} ${more} ${pageName(p)}`.toLowerCase()))S.push({r:rank(t),h:`<a href="${url(d,'#'+id)}"><b>${no?`<span>${no}</span>`:''}${hit(t,q)}</b><small>${esc(pageName(p))}${near&&!t.toLowerCase().includes(q)?': '+hit(near,q):''}</small></a>`})})});
  const T=(index?index.t:[]).filter(t=>fit((t[0]+' '+t[2]).toLowerCase())).map(t=>({r:rank(t[0]),h:`<a href="${N.root}practice/${N.index}?term=${encodeURIComponent(t[0])}#glossary"><b>${hit(t[0],q)}</b><small>${hit(t[2],q)}</small></a>`}));
  const best=a=>a.sort((x,y)=>x.r-y.r).slice(0,12).map(x=>x.h).join('');h=(S.length?'<h2>Sections</h2>'+best(S):'')+(T.length?'<h2>Terms</h2>'+best(T):'')||`<p class="s-none">Nothing matches “${esc(q)}”. Try a shorter word.</p>`}
 out.innerHTML=h;out.scrollTop=0}
function find(){if(!box){box=document.createElement('dialog');box.className='s-search';box.setAttribute('aria-label','Find a topic');box.innerHTML=`<div class="top"><input type="search" aria-label="Search sections and terms" placeholder="${N.find?`Try ${esc(N.find)}`:'Search'}" autocomplete="off" spellcheck="false"><button type="button" class="n-btn">Close</button></div><div class="s-res"></div>`;document.body.append(box);
  $('input',box).oninput=results;$('button',box).onclick=()=>box.close();box.onclick=e=>{if(e.target===box||e.target.closest('.s-res a'))box.close()};
  box.onkeydown=e=>{const L=$$('.s-res a',box),i=L.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();(L[i+1]||L[0])?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();i>0?L[i-1].focus():$('input',box).focus()}else if(e.key==='Enter'&&i<0&&e.target.matches('input')&&L[0]){e.preventDefault();L[0].click()}};
  fetch(N.root+'search.json').then(r=>r.json()).then(j=>{index=j;results()}).catch(()=>{})}
 if(box.open)return;$('input',box).value='';results();box.showModal();$('input',box).focus()}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();find();return}
 if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||(box&&box.open)||e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'){e.preventDefault();find()}const to=e.key==='['?here-1:e.key===']'?here+1:-1;if(here>=0&&N.pages[to])location.href=url(N.pages[to].d)});

/* ---------- When the page is built ---------- */
addEventListener('DOMContentLoaded',()=>{
 const b=$('.s-find');if(b)b.onclick=find;
 const off=$('.s-off'),net=()=>{if(off)off.hidden=navigator.onLine};addEventListener('online',net);addEventListener('offline',net);net();
 const tint=()=>{const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(root).getPropertyValue('color-scheme').includes('dark')?'#25212d':'#fdfcfe'};NL2.onLook(tint);tint();
 /* links from other pages can choose a chapter for the quiz or the cards, or one glossary term */
 const ask=new URLSearchParams(location.search),ch=+ask.get('ch'),term=ask.get('term');
 if(ch)['#quiz-f','#fc-f'].forEach(s=>{const x=$(s);x&&x.children[ch]&&x.children[ch].click()});
 if(term&&$('#gloss-q')){$('#gloss-q').value=term;$('#gloss-q').dispatchEvent(new Event('input'))}
 setTimeout(save,1500)});
/* Charts are drawn after the browser has jumped to the section in the address, so jump once more when they are ready */
if(location.hash.length>1){let moved=false;['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,()=>moved=true,{once:true,passive:true}));
 const jump=()=>{const e=!moved&&document.getElementById(decodeURIComponent(location.hash.slice(1)));e&&e.scrollIntoView()};
 addEventListener('load',()=>{jump();document.fonts.ready.then(()=>requestAnimationFrame(jump));setTimeout(jump,600)})}
})();
