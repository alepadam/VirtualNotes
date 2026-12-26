/* SQL Lab: the 3D opening, the "watch it run" stepper and the quiz. The lab itself is in sqllab.js. */
{const {$,esc,press}=NL2;
/* 36 blocks, each about ten of the store's 364 orders. Real shares: 17 office supplies, 10 technology, 9 furniture; in 2025: 9, 5 and 5. */
{const CAT=[0,1,2],N=[9,17,10],Y25=[5,9,5],COL=['#4f9d78','#3f78b5','#e08a35'],NAME=['Furniture','Office supplies','Technology'],L=[];
 CAT.forEach(c=>{for(let k=0;k<N[c];k++)L.push({c,k,keep:k<Y25[c]})});
 const seat=L.map((_,i)=>(i*13+5)%36);
 NL_SCENES.vizsql={title:'What a query does to a table',shape:'box',n:36,
  states:[['FROM','Start with the whole table. Each block is about ten of the store’s 364 orders, in no useful order.'],['WHERE','Keep only the rows you asked for, here the orders from 2025. The rest drop out.'],['GROUP BY','Stack the rows that share a category. Three groups will give three bars.'],['ORDER BY','Put the biggest first. Your query is now a bar chart: 92, 52 and 47 orders.']],
  at(i,s){const {c,k,keep}=L[i],q=seat[i],flat=[((q%9)-4)*1.3,0,((q/9|0)-1.5)*1.45];
   if(s===0)return{p:flat,s:[1.1,.55,1.1],c:COL[c]};if(s===1||!keep)return s===1?{p:flat,s:keep?[1.1,.95,1.1]:[1.1,.08,1.1],c:keep?COL[c]:'neutral',o:keep?1:.55}:{p:flat,s:[.01,.01,.01],c:'neutral',o:0};
   const x=s===2?[-3.6,0,3.6][c]:[3.6,-3.6,0][c];return{p:[x,k*.52,0],s:[2.1,.48,2.1],c:COL[c],l:k===Y25[c]-1?(s===3?NAME[c]+' '+[47,92,52][c]:NAME[c]):''}}}}
LAB.page({id:'sql',kinds:['table','database','towers','database','table','database']});
NL2.stage('#open','vizsql');

/* ---------- Watch it run ---------- */
const ids=['SO-1002','SO-1003','SO-1005','SO-1007','SO-1011','SO-1014','SO-1016','SO-1019','SO-1023','SO-1029'],I=n=>DV_SALES.cols.indexOf(n),
 rows=ids.map(d=>{const r=DV_SALES.rows.find(x=>x[0]===d);return{id:d,reg:r[I('Region')],cat:r[I('Category')],v:r[I('Sales')]}}),rm=v=>v.toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2});
const kept=rows.filter(r=>r.reg==='Central'),cats=[...new Set(kept.map(r=>r.cat))].sort(),sum=c=>kept.filter(r=>r.cat===c).reduce((a,r)=>a+r.v,0);
const CODE=[['SELECT','SELECT Category, SUM(Sales) AS sales'],['FROM','FROM sales'],['WHERE',"WHERE Region = 'Central'"],['GROUP BY','GROUP BY Category'],['HAVING','HAVING SUM(Sales) > 1000'],['ORDER BY','ORDER BY sales DESC;']];
const T=(h,b)=>`<table><thead><tr>${h.map(x=>`<th${/^(Sales|sales|SUM)/.test(x)?' class="n"':''}>${x}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`,row=(r,x='',e)=>`<tr class="${x}"><td>${r.id}</td><td>${r.reg}</td><td>${r.cat}</td><td class="n">${rm(r.v)}</td>${e!==undefined?`<td>${e}</td>`:''}</tr>`,two=(c,x='',e)=>`<tr class="${x}"><td>${c}</td><td class="n">${rm(sum(c))}</td>${e!==undefined?`<td>${e}</td>`:''}</tr>`;
const big=cats.filter(c=>sum(c)>1000),sorted=[...big].sort((a,b)=>sum(b)-sum(a)),H=['Order','Region','Category','Sales'];
const ST=[['FROM','Fetch the table. All ten rows are here, with every column.',()=>T(H,rows.map(r=>row(r)).join(''))],
 ['WHERE','Test each row on its own. Four are not from Central, so they leave before anything is added up.',()=>T([...H,''],rows.map(r=>r.reg==='Central'?row(r,'',''):row(r,'out','dropped')).join(''))],
 ['GROUP BY','Rows with the same category now belong together. Six rows make three groups.',()=>T(H,cats.map(c=>kept.filter(r=>r.cat===c).map((r,i)=>row(r,i?'':'g')).join('')).join(''))],
 ['HAVING','Test each group. Office Supplies adds up to less than 1,000, so the whole group leaves.',()=>T(['Category','SUM(Sales)',''],cats.map(c=>big.includes(c)?two(c,'',''):two(c,'out','dropped')).join(''))],
 ['SELECT','Only now are the columns chosen and named. That is why WHERE can’t use the name “sales”: it doesn’t exist yet.',()=>T(['Category','sales'],big.map(c=>two(c)).join(''))],
 ['ORDER BY','Sort the finished rows, largest first. The answer is ready to chart.',()=>T(['Category','sales'],sorted.map(c=>two(c)).join(''))+'<div id="stp-ch" style="margin-top:20px"></div>']];
const pick=$('#stp-pick');pick.innerHTML=ST.map((s,i)=>`<button type="button">${i+1}. ${s[0]}</button>`).join('');
const go=n=>{press([...pick.children],pick.children[n]);const done=ST.slice(0,n).map(s=>s[0]);$('#stp-code').innerHTML=CODE.map(([k,t])=>`<span class="${k===ST[n][0]?'on':done.includes(k)?'was':''}">${esc(t)}</span>`).join('');$('#stp-say').innerHTML=`<b>${ST[n][0]}.</b> ${ST[n][1]}`;$('#stp-out').innerHTML=ST[n][2]();
 if(n===5)DVZ.chart($('#stp-ch'),{type:'bar',h:130,cats:sorted,series:[{name:'sales',values:sorted.map(sum)}],highlight:0,labels:true,hideY:true,grid:'none',title:'Technology leads in this sample',labelFmt:v=>'RM '+Math.round(v).toLocaleString('en')})};
pick.onclick=e=>{const b=e.target.closest('button');b&&go([...pick.children].indexOf(b))};go(0);

NL2.quiz('#q1',[
 {q:'You want only the categories that sold more than RM 50,000. Where does the condition go?',a:['WHERE','HAVING','ORDER BY'],ok:1,why:'RM 50,000 is a sum for a group, so the test has to wait until the groups exist.',no:{0:'WHERE sees one order at a time. Does one order know the category total?',2:'ORDER BY sorts. It never removes anything.'}},
 {q:'You want 2025 orders only, before adding anything up. Which clause?',a:['HAVING','GROUP BY','WHERE'],ok:2,why:'The date belongs to each row, so WHERE can test it before grouping.',no:{0:'That works on groups. The date is known for every single row.',1:'That makes groups. You want to remove rows.'}},
 {q:'Your bars come out in a random order. What is missing?',a:['ORDER BY','GROUP BY','JOIN'],ok:0,why:'Without ORDER BY, a database may return rows in any order.',no:{1:'You already have one bar for each group.',2:'You don’t need another table to sort.'}},
 {q:'“How many orders did each region place?” Which function?',a:['SUM(Sales)','COUNT(*)','MAX(Units)'],ok:1,why:'One row is one order, so counting rows counts orders.',no:{0:'That gives money, not the number of orders.',2:'That gives the largest single order.'}},
 {q:'A query returns Region, Category and sales. Which chart shows all three?',a:['A pie chart','A clustered column chart','A histogram'],ok:1,why:'Two labels and one number: one label goes on the x-axis and the other becomes the series.',no:{0:'A pie can show only one label.',2:'A histogram needs one number, cut into buckets.'}},
 {q:'The Halloween table says 336 at 7 pm and 523 at 7:30 pm. How many arrived in between?',a:['523','859','187'],ok:2,why:'The table stores running totals, so subtract: 523 − 336 = 187.',no:{0:'That is everyone so far, since the evening began.',1:'Adding two running totals counts the early visitors twice.'}},
 {q:'Which query result should become a scatter plot?',a:['One row for each month','One row for each order, with discount and margin','One row for each region'],ok:1,why:'Two numbers for each row show how one moves with the other.',no:{0:'Months in order make a line.',2:'One number for each region makes bars.'}},
 {q:'A region with no sales is missing from your joined result. What do you change?',a:['Use LEFT JOIN from the list of regions','Add HAVING','Sort by region'],ok:0,why:'LEFT JOIN keeps every region, even those without a match.',no:{1:'HAVING can only remove groups.',2:'Sorting can’t bring back a missing row.'}}]);
}
