/* Shared by the Big Data pages. Loads after notes.js.
   BD.blocks(sel,{rows:[{name,cells:[{t,sub,tone,k,d,list,html}]}]})   raised blocks with an explanation under them
   BD.sort(sel,{bins:[..],items:[[text,bin,why]]})                    one item at a time: which group is it?
   BD.order(sel,[..])                                                 press the items in the right order
   BD.steps(sel,[[title,text]],on)                                    Back, Next and Play all; on(i) may return a promise
   BD.flow(sel,{rows,labels,start,routes:[[name,[[from,to,title,text,label]]]]})   a map of parts, and routes to step through
   BD.fly(host,from,to,text)                                          a small label that travels between two elements */
(function(){
const {$,$$,esc,press}=NL2,calm=matchMedia('(prefers-reduced-motion:reduce)');
const sleep=ms=>new Promise(r=>setTimeout(r,calm.matches?Math.min(ms,80):ms));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const panel=c=>`${c.k?`<small>${esc(c.k)}</small>`:''}<h4>${esc(c.t)}</h4>${c.d?`<p>${c.d}</p>`:''}${c.list?`<ul>${c.list.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${c.html||''}`;
const btn=(t,main)=>{const b=document.createElement('button');b.type='button';b.className='n-btn'+(main?' main':'');b.textContent=t;return b};

function blocks(sel,{rows,start=0,layout,pick:cb}){const el=$(sel),all=rows.flatMap(r=>r.cells);let n=0;
 const cell=c=>`<button type="button" class="bd-block ${c.tone||''}" ${c.css?`style="${c.css}"`:''} data-n="${n++}">${esc(c.b||c.t)}${c.sub?`<small>${esc(c.sub)}</small>`:''}</button>`;
 el.innerHTML=(layout?layout(rows.map(r=>r.cells.map(cell))):`<div class="bd-rows ${rows.some(r=>r.name)?'':'bare'}">${rows.map(r=>`<div class="bd-row">${r.name?`<span>${esc(r.name)}</span>`:''}<div class="bd-cells">${r.cells.map(cell).join('')}</div></div>`).join('')}</div>`)+'<div class="bd-panel" aria-live="polite"></div>';
 const B=$$('[data-n]',el),pn=el.querySelector('.bd-panel'),pick=i=>{press(B,B.find(b=>+b.dataset.n===i));pn.innerHTML=panel(all[i]);cb&&cb(i)};
 B.forEach(b=>b.onclick=()=>pick(+b.dataset.n));pick(start);return{pick,el,B,find:t=>B.find(b=>(all[+b.dataset.n].id||all[+b.dataset.n].t)===t),index:t=>all.findIndex(c=>(c.id||c.t)===t)}}

function sort(sel,{bins,items,take=99}){const el=$(sel);let q,n,score,put;
 const start=()=>{q=shuffle(items).slice(0,take);n=score=0;put=bins.map(()=>[]);show()};
 const show=()=>{const it=q[n];let tried=false;
  el.innerHTML=(it?`<p class="bd-ask">${esc(it[0])}</p><div class="n-pick">${bins.map(b=>`<button type="button">${esc(b)}</button>`).join('')}</div><p class="bd-say" aria-live="polite">Item ${n+1} of ${q.length}</p>`:`<p class="bd-ask">You sorted ${score} of ${q.length} on the first try.</p><div class="bd-bar"></div>`)+`<div class="bd-bins">${bins.map((b,i)=>`<div><b>${esc(b)}</b>${put[i].map(t=>`<span>${esc(t)}</span>`).join('')}</div>`).join('')}</div>`;
  if(!it){const b=btn('Play again',1);b.onclick=start;el.querySelector('.bd-bar').append(b);return}
  const B=$$('.n-pick button',el),say=el.querySelector('.bd-say');
  B.forEach((b,i)=>b.onclick=()=>{if(i!==it[1]){tried=true;b.disabled=true;say.innerHTML='<span class="bd-no">Not that one.</span> Try another group.';return}
   if(!tried)score++;put[i].push(it[0]);say.innerHTML=`<span class="bd-ok">Yes.</span> ${esc(it[2])} `;B.forEach(x=>x.disabled=x!==b);b.setAttribute('aria-pressed',true);b.onclick=null;const nx=btn(n+1<q.length?'Next':'See my score',1);nx.style.marginLeft='8px';nx.onclick=()=>{n++;show();const f=el.querySelector('button');f&&f.focus({preventScroll:true})};say.append(nx)})};
 start()}

function order(sel,items){const el=$(sel);let n,miss,q;
 const start=()=>{n=miss=0;do q=shuffle(items);while(q[0]===items[0]&&items.length>2);el.innerHTML='<div class="n-pick"></div><p class="bd-say" aria-live="polite">Which one comes first?</p><ol class="bd-list"></ol>';const box=el.querySelector('.n-pick'),say=el.querySelector('.bd-say'),list=el.querySelector('.bd-list');
  const draw=()=>list.innerHTML=items.map((t,i)=>i<n?`<li>${i+1}. ${esc(t)}</li>`:`<li class="todo">${i+1}</li>`).join('');draw();
  q.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{if(t===items[n]){n++;b.remove();draw();if(n===items.length){say.innerHTML=`<span class="bd-ok">All in order.</span> ${miss?`${miss} wrong press${miss>1?'es':''} on the way. `:'No mistakes. '}`;const a=btn('Shuffle again');a.onclick=start;say.append(a)}else say.innerHTML='<span class="bd-ok">Right.</span> What comes next?'}else{miss++;say.innerHTML=`<span class="bd-no">Not yet.</span> Something else comes before “${esc(t)}”.`}};box.append(b)})};
 start()}

function steps(sel,list,on,first=0){const el=$(sel);el.insertAdjacentHTML('beforeend','<p class="bd-say" aria-live="polite"></p><div class="bd-bar"></div>');const say=el.lastElementChild.previousElementSibling,bar=el.lastElementChild,back=btn('Back'),next=btn('Next step',1),all=btn('Play all'),no=document.createElement('small');bar.append(back,next,all,no);
 let i=first,busy=false,L=list,run=0;const text=()=>{const s=L[i];say.innerHTML=`<b>${s[0]}</b> ${s[1]}`;no.textContent=`${i+1} of ${L.length}`;back.disabled=busy||i===0;next.disabled=busy||i===L.length-1;all.disabled=busy};
 const go=async(k,fwd)=>{busy=true;i=k;text();try{await on(i,fwd)}finally{busy=false;text()}};
 next.onclick=()=>go(i+1,true);back.onclick=()=>go(i-1,false);
 all.onclick=async()=>{const me=++run;await go(0,false);while(i<L.length-1&&me===run){all.disabled=next.disabled=back.disabled=true;await sleep(1500);if(me!==run)return;await go(i+1,true)}};
 text();on(i,false);return{reset(l){run++;if(l)L=l;i=0;busy=false;text();return on(0,false)},get i(){return i}}}

async function fly(host,a,b,text,tone){if(!a||!b||calm.matches)return;const H=host.getBoundingClientRect(),A=a.getBoundingClientRect(),B=b.getBoundingClientRect();if(!H.width)return;const c=document.createElement('span');c.className='bd-fly';c.textContent=text;if(tone)c.style.background=`var(--${tone})`;host.append(c);const at=r=>`translate(${Math.max(0,Math.min(H.width-c.offsetWidth,r.left-H.left+r.width/2-c.offsetWidth/2))}px,${r.top-H.top+r.height/2-14}px)`;try{await c.animate([{transform:at(A)},{transform:at(B)}],{duration:750,easing:'ease-in-out',fill:'forwards'}).finished;await sleep(120)}catch{}c.remove()}

/* A map of parts on a grid of six columns (each cell gives its span in css) and one or more routes through it */
function flow(sel,{rows,labels,start=0,routes}){const el=$(sel);el.classList.add('bd-map');const all=rows.flat(),bl=blocks(sel,{start,rows:rows.map(r=>({cells:r.map(c=>({...c,css:'grid-column:span '+(c.w||2)}))})),layout:r=>`<div class="bd-grid">${r.map((c,i)=>`${labels&&labels[i]?`<div class="b3-lab">${labels[i]}</div>`:''}${c.join('')}`).join('')}</div>`});
 if(routes.length>1)el.insertAdjacentHTML('beforeend',`<div class="n-pick" style="margin-top:22px" role="group" aria-label="Route">${routes.map(r=>`<button type="button">${esc(r[0])}</button>`).join('')}</div>`);
 const B=$$('.n-pick button',el),list=k=>routes[k][1].map(s=>[s[2],s[3]]);let k=0,first=true;
 const st=steps(sel,list(0),async(i,f)=>{const s=routes[k][1][i];if(f)await fly(el,bl.find(s[0]),bl.find(s[1]),s[4]||'request');if(first){first=false;return}bl.pick(bl.index(s[1]))});
 B.forEach((b,i)=>b.onclick=()=>{k=i;press(B,b);st.reset(list(i))});if(B.length)press(B,B[0]);return{bl,st}}

/* Horizontal bars with a direct label; the first bar is the point, so it has the colour */
const bars=(sel,rows,unit='%')=>NL2.plot(sel,w=>{const L=Math.min(250,w*.46),m=Math.max(...rows.map(r=>r[1])),k=(w-L-52)/m;return NL2.svg(w,rows.length*36,rows.map(([t,v],i)=>{const s=t.length*7.1>L-8?t.slice(0,t.lastIndexOf(' ',Math.floor((L-8)/7.1))):t,r=t.slice(s.length).trim();return`<text x="0" y="${i*36+(r?14:22)}">${esc(s)}</text>${r?`<text x="0" y="${i*36+30}">${esc(r)}</text>`:''}<rect x="${L}" y="${i*36+6}" width="${v*k}" height="22" rx="3" fill="var(--${i?'grey':'blue'})"/><text class="k" x="${L+v*k+8}" y="${i*36+22}">${v}${unit}</text>`}).join(''),rows.map(r=>r[0]+' '+r[1]+unit).join(', '))});
/* Keeps what somebody typed, so a reload does not lose it */
const keep=(el,k)=>{const v=store.get('nl2-'+k);if(typeof v==='string')el.value=v;el.addEventListener('input',()=>store.set('nl2-'+k,el.value));return el};
window.BD={keep,flow,blocks,sort,order,steps,fly,bars,btn,sleep,shuffle,store,panel,calm};
})();
