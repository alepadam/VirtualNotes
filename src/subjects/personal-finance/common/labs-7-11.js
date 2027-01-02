/* Personal Finance: calculators for Chapters 7 to 11. Needs notes.js and games.js. Adds to window.FIN:
   FIN.calc('#id',{fields:[[key,label,min,max,step,start,fmt?]],pick:[[key,label,[[value,text]],start]],out:v=>html,rows:v=>bars rows})
   FIN.route('#id',{start,steps:{key:{q,a:[[text,next]]}|{end,html}}})     a short chain of questions that ends in an answer
   FIN.pay(balance,ratePerYear,rule)   card balance month by month;  FIN.faraid(heirs), FIN.act(heirs)   who receives what */
(function(){
const {$,$$,esc,press}=NL2,{bars,rm}=FIN,pct=v=>(+v.toFixed(2))+'%',yr=v=>v+(v===1?' year':' years');
function calc(sel,o){const el=$(sel),d=document.createElement('div');el.append(d);const v={};(o.fields||[]).forEach(f=>v[f[0]]=f[5]);(o.pick||[]).forEach(p=>v[p[0]]=p[3]);
 d.innerHTML=(o.pick||[]).map(p=>`<div class="fc-p"><span>${p[1]}</span><div class="n-pick" role="group" aria-label="${esc(p[1])}" data-k="${p[0]}">${p[2].map(a=>`<button type="button" data-v="${a[0]}" aria-pressed="${a[0]===p[3]}">${a[1]}</button>`).join('')}</div></div>`).join('')+`<div class="fc-f">${(o.fields||[]).map(f=>`<label data-f="${f[0]}"><span>${f[1]} <b></b></span><input type="range" min="${f[2]}" max="${f[3]}" step="${f[4]}" value="${f[5]}"></label>`).join('')}</div><div class="fc-o" aria-live="polite"></div><div class="fc-c"></div>`;
 const out=d.querySelector('.fc-o'),chart=d.querySelector('.fc-c');let redraw;
 const upd=()=>{(o.fields||[]).forEach(f=>d.querySelector(`[data-f="${f[0]}"] b`).textContent=(f[6]||rm)(v[f[0]]));out.innerHTML=o.out(v,d);if(o.rows){if(!redraw)redraw=bars(chart,{rows:()=>o.rows(v),fmt:o.fmt||rm,label:o.label});redraw()}};
 (o.fields||[]).forEach(f=>d.querySelector(`[data-f="${f[0]}"] input`).oninput=e=>{v[f[0]]=+e.target.value;upd()});
 $$('.fc-p .n-pick',d).forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.k,p=o.pick.find(q=>q[0]===k);v[k]=p[2][[...g.children].indexOf(b)][0];press([...g.children],b);upd()});upd();return v}
function route(sel,o){const el=$(sel),d=document.createElement('div');el.append(d);let path=[];
 const show=()=>{let k=o.start;path.forEach(i=>k=o.steps[k].a[i][1]);const s=o.steps[k];let q=o.start;const trail=path.map(i=>{const t=o.steps[q];q=t.a[i][1];return`<li><div>${esc(t.q)}<br><b>${esc(t.a[i][0])}</b></div></li>`}).join('');
  d.innerHTML=(trail?`<ol class="n-steps" style="min-height:0;margin:0 0 14px">${trail}</ol>`:'')+(s.end?`<p class="q" style="font-weight:600;font-size:1.15rem;margin-bottom:6px" aria-live="polite">${s.end}</p><p style="max-width:64ch">${s.html}</p>`:`<p class="q" style="font-weight:600;font-size:1.05rem">${esc(s.q)}</p>`)+`<div class="n-pick">${s.end?'':s.a.map(a=>`<button type="button">${esc(a[0])}</button>`).join('')}${path.length?'<button type="button" data-b>'+(s.end?'Start again':'Back one step')+'</button>':''}</div>`;
  $$('.n-pick button',d).forEach((b,i)=>b.onclick=()=>{if('b'in b.dataset){s.end?path=[]:path.pop()}else path.push(i);show()})};show()}
/* rule: a fixed payment in RM, or 0 for the minimum (5%, at least RM50) */
function pay(b,rate,fix){const A=[b];let m=0,paid=0,int=0;while(b>.005&&m<1200){const i=b*rate/12;int+=i;b+=i;const p=Math.min(b,fix||Math.max(50,.05*b));if(fix&&fix<=i)return{never:true};b-=p;paid+=p;m++;A.push(b)}return{m,paid,int,A}}
const pva=(i,n)=>i?(1-(1+i)**-n)/i:n,fva=(i,n)=>i?((1+i)**n-1)/i:n;
/* Shares in 24ths. Only husband or wife, children and parents; brothers and sisters count only for the mother's share. */
function faraid({sp,sons=0,dau=0,fa,mo,sib}){const kids=sons+dau>0,L=[];let sixth=4;
 if(sp)L.push([sp==='h'?'Husband':'Wife',sp==='h'?(kids?6:12):(kids?3:6),sp==='h'?(kids?'1/4, there are children':'1/2, no children'):(kids?'1/8, there are children':'1/4, no children')]);
 const s0=L.length?L[0][1]:0;
 if(mo){if(kids||sib)L.push(['Mother',sixth,kids?'1/6, there are children':'1/6, two or more brothers or sisters']);else if(fa&&sp)L.push(['Mother',(24-s0)/3,'1/3 of what is left after the '+(sp==='h'?'husband':'wife')]);else L.push(['Mother',8,'1/3, no children'])}
 if(fa&&kids)L.push(['Father',4,'1/6, there are children']);
 if(dau&&!sons)L.push([dau>1?dau+' daughters together':'Daughter',dau>1?16:12,dau>1?'2/3, no son':'1/2, only child']);
 const used=L.reduce((a,x)=>a+x[1],0);let rest=24-used,base=24,note='';
 if(rest<0){base=used;rest=0;note=`The fixed shares add up to ${used}/24, which is more than the whole. So every share is cut in the same proportion, and the estate is divided into ${used} parts. This is called <b>awl</b>.`}
 if(rest>0){if(sons){const u=rest/(2*sons+dau);L.push([sons>1?`Each of ${sons} sons`:'Son',u*2,'residue, twice a daughter\'s share',sons]);if(dau)L.push([dau>1?`Each of ${dau} daughters`:'Daughter',u,'residue, with the son',dau]);rest=0}
  else if(fa){const f=L.find(x=>x[0]==='Father');if(f){f[1]+=rest;f[2]='1/6, plus the residue'}else L.push(['Father',rest,'the residue']);rest=0}}
 return{L,base,rest,note}}
/* Distribution Act 1958, section 6, for a husband or wife, children and parents. Fractions of the whole. */
function act({sp,kids,par}){if(sp&&kids&&par)return[['Husband or wife','1/4',1/4],['Parents','1/4',1/4],['Children','1/2',1/2]];if(sp&&kids)return[['Husband or wife','1/3',1/3],['Children','2/3',2/3]];if(kids&&par)return[['Children','2/3',2/3],['Parents','1/3',1/3]];if(sp&&par)return[['Husband or wife','1/2',1/2],['Parents','1/2',1/2]];if(sp)return[['Husband or wife','All of it',1]];if(kids)return[['Children','All of it',1]];if(par)return[['Parents','All of it',1]];return[]}
Object.assign(FIN,{calc,route,pay,pva,fva,faraid,act,pct,yr});
})();
