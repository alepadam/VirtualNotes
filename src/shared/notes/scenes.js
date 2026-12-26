/* notewithliqi 3D openings: one scene for every chapter of every subject.
   Each scene: {title, shape (one kind, or a function i => kind), n (number of parts),
     states: [[button, sentence], ...],
     at(i, s) => {p:[x,y,z] bottom centre, s:[w,h,d], c:colour, r:[rx,ry,rz], l:label, o:opacity}}  optional: low (label at the foot), lz (label on the front face), lp:[x,y,z] (label position), mid (p is the centre)
   The camera fits every state by itself; turn and tilt can be set on a scene. i is the part, s is the state. Parts glide from one state to the next. Kinds: box, cyl, ball, cone, pie:<start>:<size> (0 to 1). */
(function(){
const C={b:'#3f78b5',o:'#e08a35',g:'#4f9d78',p:'#b85c8e',y:'#d9bb3e',v:'#7a6bb5',k:'#8d6b52',r:'#c62f36',n:'neutral',w:'#f4f2f7',d:'#6b6677'};
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const grid=(i,cols,gx,gz,rows)=>[((i%cols)-(cols-1)/2)*gx,0,(Math.floor(i/cols)-(rows-1)/2)*gz];
const hide=(p,c)=>({p,s:[.01,.01,.01],c:c||C.n,o:0});
const S={};

/* ================= Data Visualization ================= */
S.viz1={title:'How fast can you find the 7s?',shape:'box',n:50,
 states:[['Search','Count the 7s. Your eyes have to visit every block, one at a time.'],['Add colour','Now they jump out. Colour is noticed before you start to think.'],['Line them up','Length is even easier: one glance is enough.']],
 at(i,s){const D='38146209537210948651403182964057832629745183610247'.split('').map((d,k)=>[3,16,29].includes(k)?'7':d);const p=grid(i,10,1.15,1.25,5);const sv=[...Array(50).keys()].filter(k=>D[k]==='7');const k=sv.indexOf(i);
  if(k<0)return{p,s:[.95,.45,.95],c:C.n,l:D[i],o:s===2?.35:1};
  if(s===2)return{p:[(k-(sv.length-1)/2)*1.02,0,4.3],s:[.95,.95,.95],c:C.o,l:'7'};
  return{p,s:[.95,s?.8:.45,.95],c:s?C.o:C.n,l:'7'}}};
S.viz2={title:'Remove to improve',shape:i=>i<9?'ball':i<18?'cyl':'box',n:27,
 states:[['Cluttered','Nine Halloweens, 2008 to 2016. Every lantern shouts, and the years are jumbled.'],['Remove','Take away the frames and the extra colours. Now you can see what is there.'],['Put in order','Time runs from left to right, so readers never have to hunt for the next year.'],['Point it out','Add one colour back, on the year you want to talk about. 2011 was the busiest, with 869 visitors.']],
 at(i,s){const j=i%9,mix=[4,1,6,3,8,0,7,2,5][j],x=((s>1?j:mix)-4)*1.55,z=s>1?0:(rnd(mix)-.5)*3,hot=s===3&&j===3,c=s===0?[C.r,C.o,C.y,C.g,C.b,C.v,C.p,C.k,'#96bce0'][j]:hot?C.o:C.n;
  if(i<9)return{p:[x,1.5,z],s:[1.3,1.55,1.3],c,l:String(2008+j)};if(i<18)return{p:[x,0,z],s:[.1,1.6,.1],c:C.d};
  return s===0?{p:[x,.02,z+.9],s:[1.4,2.6,.1],c:C.d,o:.45}:hide([x,1,z+.9])}};
const PAL={seq:['#dbe7f4','#bcd4ec','#96bce0','#6d9fd0','#4781bb','#2a639e','#16467a'],div:['#a8480c','#d0783a','#ecb489','#e6e1e4','#a5c3e0','#5f92c6','#255f9c'],cat:[C.b,C.o,C.g,C.p,C.y,C.v,C.k]};
S.viz3={title:'The five jobs of colour',shape:'box',n:35,
 states:[['Sequential','How much? One hue, from light to dark.'],['Diverging','Which side of the middle? Two hues around a neutral centre.'],['Categorical','Which group? Clearly different hues with no order.'],['Highlight','Look at this one. Everything else stays grey.'],['Alert','Act now. The colour appears only when something is wrong.']],
 at(i,s){const row=Math.floor(i/7),c=i%7,p=grid(i,7,1.3,1.35,5);p[1]=s===row?.9:0;const col=[PAL.seq[c],PAL.div[c],PAL.cat[c],c===4?C.b:C.n,c===1?C.r:C.n][row];return{p,s:[1.1,.55,1.1],c:col,l:c===0&&s===row?['Sequential','Diverging','Categorical','Highlight','Alert'][row]:''}}};
S.viz4={title:'From exploring to explaining',shape:'box',n:8,
 states:[['Explore','The analyst looks at everything, in no fixed order, to find what matters.'],['Arrange','A dashboard gives each view a place. The most important sits top left, where eyes start.'],['Explain','One finding steps forward, with everything else kept quiet behind it.']],
 at(i,s){const L=[[-2.3,-1.9,4.6,2.4],[1.6,-2.5,2.7,1.2],[4.5,-2.5,2.7,1.2],[3.05,-1.05,5.6,1.2],[-3.3,.9,2.6,2.4],[-.4,.9,2.6,2.4],[2.5,.9,2.6,2.4],[5.1,.9,1.8,2.4]][i],q=L.slice();
  if(s===0)return{p:[(rnd(i)-.5)*10,.2+rnd(i+20)*2.6,(rnd(i+40)-.5)*6],s:[q[2]*.8,.28,q[3]*.8],r:[(rnd(i+3)-.5)*.5,(rnd(i+9)-.5)*1.6,(rnd(i+5)-.5)*.5],c:PAL.cat[i%7]};
  return{p:[q[0]-.8,s===2&&i===0?1.5:0,q[1]+.5],s:[q[2],.3,q[3]],c:i===0?C.b:s===2?C.n:'#a5c3e0',l:i===0?(s===2?'The finding':'Most important'):''}}};
{const V=[.24,.22,.2,.18,.16],cum=V.map((_,i)=>V.slice(0,i).reduce((a,b)=>a+b,0));
S.viz5={title:'Which slice is bigger?',shape:i=>i<5?`pie:${cum[i]}:${V[i]}`:'box',n:10,
 states:[['Pie','Put the five slices in order of size. It is hard, because we judge angles poorly.'],['Bars','The same five values as bars from one baseline. The order is clear at once.'],['Add labels','With direct labels, nobody has to guess at all.']],
 at(i,s){if(i<5)return s===0?{p:[0,0,0],s:[4.1,1,4.1],c:PAL.cat[i]}:{p:[0,0,0],s:[.01,.01,.01],c:PAL.cat[i],o:0};
  const j=i-5;return{p:[(j-2)*1.9,0,0],s:s?[1.3,V[j]*20,1.3]:[1.3,.01,1.3],c:PAL.cat[j],o:s?1:0,l:s===2?Math.round(V[j]*100)+'%':''}}}}
S.viz6={title:'What serifs do',shape:'box',n:20,
 states:[['Sans serif','Clean strokes with no feet. Clear on screens and at small sizes.'],['Serif','Small feet finish each stroke. The word feels more formal and traditional.'],['Bold','Thicker strokes make the word heavier, so it reads as more important.'],['Wide spacing','More space between letters. It can help short titles and hurts long paragraphs.']],
 at(i,s){const X=(s===3?[-5.7,-1.9,1.2,4.9]:[-4.3,-1.6,.5,3.2]),w=s===2?1.05:.68,H=4.4,c=s===1&&i>8?C.o:C.b,t=s===2?.95:.68;
  const st=[[X[0],H-t,2.6,t],[X[0],0,w,H-t],[X[1],0,w,H],[X[2],0,w,H],[X[2]+.85,0,1.7,t],[X[3],0,w,H],[X[3]+.85,0,1.7,t],[X[3]+.7,H/2-t/2,1.4,t],[X[3]+.85,H-t,1.7,t]];
  if(i<9){const q=st[i];return{p:[q[0],q[1],0],s:[q[2],q[3],.9],c}}
  const f=[[X[0],0,1.7,.3],[X[0]-1.2,H-1.25,.32,1.25],[X[0]+1.2,H-1.25,.32,1.25],[X[1],0,1.6,.3],[X[1],H-.3,1.6,.3],[X[2],H-.3,1.6,.3],[X[2]-.45,0,.7,.3],[X[2]+1.6,0,.32,1.2],[X[3]-.45,0,.7,.3],[X[3]+1.6,0,.32,1.2],[X[3]+1.6,H-1.2,.32,1.2]][i-9];
  return s===1?{p:[f[0],f[1],0],s:[f[2],f[3],.98],c}:{p:[f[0],f[1]+f[3]/2,0],s:[.05,.05,.05],c,o:0}}};
S.viz7={title:'Facts become a story',shape:i=>i===6?'ball':'box',n:7,
 states:[['A pile of facts','Six true facts and no path through them. The reader gives up.'],['Build a story','Attract attention, engage with the evidence, then land the punchline.'],['Punchline first','Busy audience? Start at the top and use the rest as support.']],
 at(i,s){const step=[0,1,1,2,2,2],lev=[0,0,1,0,1,2],col=['#96bce0',C.b,C.b,C.o,C.o,C.o];
  if(i===6)return s===0?{p:[5,0,2.6],s:[1,1,1],c:C.p,l:'Reader'}:{p:[3.2,s===1?4.2:4.2,0],s:[1,1,1],c:C.p,l:'Reader',...(s===2?{p:[-3.2,4.2,0]}:{})};
  if(s===0)return{p:[(rnd(i+2)-.5)*7,0,(rnd(i+31)-.5)*5],s:[1.9,1.2,1.9],r:[0,rnd(i+7)*3,0],c:C.n};
  const x=(step[i]-1)*3.2*(s===2?-1:1);return{p:[x,lev[i]*1.4,0],s:[3,1.32,3],c:col[i],l:lev[i]===step[i]?['Attract','Engage','Punchline'][step[i]]:'',lz:1}}};
{const A=['Abstraction','Functionality','Density','Multidimensionality','Originality','Novelty','Figuration','Decoration','Lightness','Unidimensionality','Familiarity','Redundancy'];
S.viz8={title:"Cairo's visualization wheel",turn:0,tilt:.8,shape:i=>i<12?'box':'cyl',n:13,
 states:[['The wheel','Six pairs of opposites. Moving towards one end moves away from the other.'],['Deeper','Upper half: more complex and deeper. It suits expert readers with time.'],['Lighter','Lower half: more intelligible and shallower. It suits a quick, general audience.']],
 at(i,s){if(i===12)return{p:[0,0,0],s:[2.4,.7,2.4],c:C.n};const a=Math.PI*(1+(i+.5)/6),up=i<6,on=s===0||(s===1)===up,L=on&&s?3.6:s?1.5:2.6;return{p:[Math.cos(a)*(1.5+L/2),0,Math.sin(a)*(1.5+L/2)],s:[L,on&&s?1:.6,.7],r:[0,-a,0],c:s===0?(up?C.b:C.o):on?(up?C.b:C.o):C.n,l:s===0?'':on?A[i]:'',lp:[Math.cos(a)*(1.9+L),1,Math.sin(a)*(1.75+L)]}}}}

/* ================= Big Data ================= */
S.big1={title:"Three of the V's",shape:i=>['box','cyl','ball'][i%3],n:36,
 states:[['Volume','So much data that one machine cannot hold it.'],['Velocity','It keeps arriving, faster than you can sort it by hand.'],['Variety','Tables, logs and photos: structured, semi-structured and unstructured.']],
 at(i,s){const c=[C.b,C.o,C.g][i%3],z=i%3===1?[.57,1.15,.57]:[1.15,1.15,1.15];if(s===0)return{p:[(i%3-1)*1.25,Math.floor(i/9)*1.2,(Math.floor(i/3)%3-1)*1.25],s:z,c};
  if(s===1)return{p:[(i%12-5.5)*1.1,.3+Math.sin(i%12*.7+Math.floor(i/12))*.3,(Math.floor(i/12)-1)*2],s:i%3===1?[.38,.75,.38]:[.75,.75,.75],c};
  const k=Math.floor(i/3);return{p:[(i%3-1)*4.2+(k%2-.5)*1.25,Math.floor(k/4)*1.2,(Math.floor(k/2)%2-.5)*1.25],s:z,c,l:k===10?['Structured','Semi-structured','Unstructured'][i%3]:''}}};
S.big2={title:'How HDFS keeps a file safe',shape:'box',n:16,
 states:[['One file','A large file arrives.'],['Split','HDFS cuts it into blocks, 128 MB each by default in Hadoop 2 and later.'],['Copy','Each block is kept three times, and never twice on the same node.'],['A node fails','Every block still has at least two copies, so HDFS makes a new one from those.']],
 at(i,s){const c=[C.b,C.o,C.g,C.p];if(i>11){const n=i-12,X=(n-1.5)*3.6;return s<2?{p:[X,0,0],s:[3,.05,3],c:C.n,o:0}:{p:[X,0,0],s:[3,.35,3],c:s===3&&n===2?C.r:C.n,l:s===3&&n===2?'Failed':'Node '+(n+1),low:1}}
  const b=i%4,k=Math.floor(i/4);if(s<2)return k?hide([(b-1.5)*(s?2.4:1.5),.5,0],c[b]):{p:[(b-1.5)*(s?2.4:1.5),0,0],s:[1.5,1.8,2],c:s?c[b]:C.b,l:s?'Block '+'ABCD'[b]:''};
  const n=(b+k)%4;return{p:[(n-1.5)*3.6,.35+k*1.12,0],s:[2.1,1.02,2.1],c:c[b],o:s===3&&n===2?.18:1,l:s===3&&n===2?'':''}}};
S.big3={title:'Why Hive partitions a table',shape:'box',n:24,
 states:[['One big table','A query for March must read every row.'],['Partition by month','Hive keeps each month in its own folder.'],['Ask for March','Now it opens one folder and skips the other three.']],
 at(i,s){const m=i%4,k=Math.floor(i/4),X=(m-1.5)*3.4;if(s===0)return{p:[0,i*.24,0],s:[6,.2,3.4],c:C.b};return{p:[X,k*.42,s===2&&m===2?1.3:0],s:[2.7,.34,3.1],c:s===2?(m===2?C.o:C.n):C.b,l:k===5?['January','February','March','April'][m]:''}}};

/* ================= Data Mining and Data Warehousing ================= */
S.mine1={title:'Many sources, one warehouse',shape:i=>i>=24?'box':['box','cyl','ball'][Math.floor(i/8)],n:24,
 states:[['Separate systems','Sales, HR and web data live apart, in different forms.'],['One warehouse','They are brought together by subject and stored in one agreed way.'],['Keep history','New data is added and old data stays, so you can compare over time.']],
 at(i,s){const g=Math.floor(i/8),k=i%8,c=[C.b,C.o,C.g][g],q=g===1?.5:1;if(s===0)return{p:[(g-1)*5+(k%2-.5)*1.3+(rnd(i)-.5)*.4,Math.floor(k/4)*1.15,(Math.floor(k/2)%2-.5)*1.4],s:[1.05*q,1.05,1.05*q],c,l:k===6?['Sales','HR','Web'][g]:''};
  if(s===1)return{p:[(g-1)*2+(k%2-.5)*1,Math.floor(k/4)*1.05,(Math.floor(k/2)%2-.5)*1.05],s:[.95*q,.95,.95*q],c,l:k===6?['Sales','HR','Web'][g]:''};
  const y=Math.floor(k/2);return{p:[(g-1)*2+(k%2-.5),y*1.25,0],s:[.95*q,.95,g===1?.48:g?.95:1.4],c,o:.55+y*.15,l:g===2&&k%2?['2023','2024','2025','2026'][y]:''}}};
S.mine2={title:'ETL or ELT?',shape:'box',n:21,
 states:[['ETL','Extract, transform, then load. Data is cleaned before it enters the warehouse.'],['ELT','Extract, load, then transform. The cloud warehouse stores raw data and cleans it inside.']],
 at(i,s){if(i>17){const j=i-18;const wide=s===1&&j===1;return{p:[s===1?[-5,2.4,2.4][j]:(j-1)*5,-.3,0],s:s===1?(j===2?[.01,.01,.01]:wide?[9.4,.3,4]:[3.9,.3,4]):[3.9,.3,4],o:s===1&&j===2?0:1,c:(s===1&&j===1)||(s===0&&j===2)?'#a5c3e0':C.n,l:s?['Source','Warehouse',''][j]:['Source','Transform','Warehouse'][j],low:1}}
  const g=Math.floor(i/6),k=i%6,x=s?[-5,0,4.8][g]:(g-1)*5,clean=g===2,mid=s===0&&g===1;const q=clean?{p:[x+(k%3-1)*1.1,Math.floor(k/3)*1.05,0],r:[0,0,0]}:{p:[x+(k%3-1)*1.15+(rnd(i)-.5)*.5*(mid?.4:1),0,(Math.floor(k/3)-.5)*1.5],r:[0,rnd(i+4)*3*(mid?.3:1),0]};return{...q,s:clean?[1,1,1]:[.7+rnd(i+8)*.5,.6+rnd(i)*.6,.8],c:clean?C.b:mid?'#96bce0':C.o,l:k===4?['Extract',s?'Load':'Transform',s?'Transform':'Load'][g]:''}}};
S.mine3={title:'The star schema',shape:i=>i<6?'box':'cyl',n:11,
 states:[['Fact table','The centre holds what you measure: quantity and sales amount.'],['Add dimensions','Around it sit the ways to describe a sale: date, product, store, customer, promotion.'],['Ask a question','"Sales by date and store" joins the centre to just two points of the star.']],
 at(i,s){const N=['Date','Product','Store','Customer','Promotion'];if(i===0)return{p:[0,0,0],s:[2.6,1.5,2.6],c:C.o,l:'Sales facts'};const j=(i<6?i-1:i-6),a=j/5*Math.PI*2-Math.PI/2,R=4.7,on=s===1||(s===2&&(j===0||j===2));
  if(i<6)return s===0?hide([0,.5,0],C.b):{p:[Math.cos(a)*R,0,Math.sin(a)*R],s:[2,on&&s===2?1.4:.9,1.6],c:on?C.b:C.n,l:N[j]};
  return s===0?hide([0,.3,0]):{p:[Math.cos(a)*R/2,.35,Math.sin(a)*R/2],s:[.22,R,.22],r:[0,-a,Math.PI/2],mid:1,c:on?C.b:C.n}}};
S.mine4={title:'Finding groups nobody labelled',shape:'ball',n:31,
 states:[['Raw points','Thirty customers and one odd case. Nobody has told the computer which is which.'],['Cluster','The algorithm puts points that sit close together into the same group.'],['Spot the odd one','A point far from every group is an anomaly: a mistake, a fraud or a discovery.']],
 at(i,s){const c=[[-3.4,.4,1.2],[2.9,1.6,1.8],[.4,2.2,-2.6]],g=i%3;if(i===30)return{p:[-4.6,3.9,-2.8],s:[.8,.8,.8],c:s===2?C.r:C.n,l:s===2?'Anomaly':''};return{p:c[g].map((v,k)=>Math.max(k===1?0:-9,v+(rnd(i*3+k)-.5)*3)),s:[.75,.75,.75],c:s===1?[C.b,C.o,C.g][g]:s===2?C.n:C.n}}};
S.mine5={title:'SEMMA in five moves',shape:'box',n:40,
 states:[['Sample','Take a small part that still represents the whole.'],['Explore','Look at the shape of it: sort, count and plot.'],['Modify','Fix sizes and types so that values can be compared.'],['Model','Find a rule that separates the two groups.'],['Assess','Check the rule on cases it has not seen. Two are wrong here.']],
 at(i,s){const samp=i%2===0,j=i/2|0,B=j%5<2,p=grid(i,8,1.25,1.3,5);if(s===0)return{p:[p[0],samp?.9:0,p[2]],s:[.9,.6,.9],c:samp?C.b:C.n};if(!samp)return hide([p[0],0,p[2]]);
  const h=.5+rnd(j+3)*2.4,ord=[...Array(20).keys()].sort((a,b)=>rnd(a+3)-rnd(b+3)).indexOf(j);if(s===1)return{p:[(ord-9.5)*.62,0,0],s:[.5,h*1.4,1.4],c:C.b};if(s===2)return{p:grid(j,5,1.5,1.5,4),s:[1,1,1],c:C.b};
  const k=B?(j/5|0)*2+j%5:(j/5|0)*3+j%5-2,cols=B?2:3,x=(B?-3.4:2.9)+(k%cols-(cols-1)/2)*1.35,z=((k/cols|0)-1.5)*1.4,bad=s===4&&(j===6||j===14);return{p:[x,0,z],s:[1,1,1],c:bad?C.r:B?C.o:C.g,l:k===0?(B?'Group 1':'Group 2'):bad?'Wrong':''}}};
S.mine6={title:'What bad data looks like',shape:'box',n:27,
 states:[['As it arrives','It looks like a table, but look closely at the odd blocks.'],['Name the problems','Missing, duplicate and invalid values each break a different quality rule.'],['After cleaning','Every record is present, appears once and has the right form.']],
 at(i,s){const miss=[7,18],dup=[25,26],bad=[11,21],q=i<25?grid(i,5,1.5,1.5,5):(p=>[p[0],.75,p[2]])(grid(i===25?3:15,5,1.5,1.5,5)),z=[1.25,.7,1.25];
  if(s===2)return i>24?hide(q):{p:q,s:z,c:C.b};
  if(miss.includes(i))return{p:q,s:[1.25,.08,1.25],c:s?C.y:C.n,o:s?1:.6,l:s&&i===7?'Missing':''};if(dup.includes(i))return{p:q,s:z,c:s?C.v:C.b,l:s&&i===25?'Duplicate':''};if(bad.includes(i))return{p:[q[0],.25,q[2]],s:z,r:[.35,.5,.3],c:C.o,l:s&&i===11?'Invalid':''};return{p:q,s:z,c:s?C.n:C.b}}};
S.mine7={title:'What to do about the holes',shape:'box',n:30,
 states:[['See the holes','Each row is a person and each column a question. Five answers are missing.'],['Delete rows','Simple, but one hole costs the whole row. Only two complete rows survive.'],['Fill them in','Imputation estimates each missing value, so every row stays.']],
 at(i,s){const H=[3,9,14,16,28],row=(i/6)|0,q=grid(i,6,1.4,1.5,5),hole=H.includes(i),z=[1.15,.75,1.15];if(s===1){const lost=H.some(h=>((h/6)|0)===row);return lost?{p:q,s:[1.15,.06,1.15],c:C.n,o:.35}:{p:q,s:z,c:C.b}}return hole?(s===2?{p:q,s:z,c:C.o,l:i===3?'Estimated':''}:{p:q,s:[1.15,.06,1.15],c:C.n}):{p:q,s:z,c:C.b}}};

/* ================= Personal Finance ================= */
{const N=['Health check','Goals','Risk','Action plan','Implement','Review'];
S.fin1={title:'Six steps that never stop',shape:'cyl',n:6,
 states:[['Six steps','Check your finances, set goals, know your risk, plan, act and review.'],['Go round again','Life changes, so step 6 leads back to step 1.']],
 at(i,s){const c=['#cfe3bd','#abd08c','#86b964','#649c44','#497d2d','#315c1b'][i];if(s===0)return{p:[(i-2.5)*2.2,0,0],s:[1.05,.6+i*.65,1.05],c,l:N[i]};const a=i/6*Math.PI*2-Math.PI/2;return{p:[Math.cos(a)*4.3,0,Math.sin(a)*3.6],s:[1.3,.8,1.3],c,l:N[i]}}}}
S.fin2={title:'What is really yours?',shape:'box',n:12,
 states:[['What you own','Six blocks of assets: cash, investments, a car, a home.'],['What you owe','Two of those blocks are paid for with debt.'],['What is left','Assets minus debt is your net worth: four blocks.']],
 at(i,s){if(i<6)return{p:[s?-2.6:0,i*.95,0],s:[3,.88,2.4],c:C.g,l:i===5?'Assets':''};const j=i-6,debt=j<2;return s===0||(s===1&&!debt)?hide([s?2.6:0,j*.95,0],debt?C.r:C.b):{p:[2.6+(s===2&&debt?1.9:0),s===2&&!debt?(j-2)*.95:j*.95,s===2&&debt?2.3:0],s:[3,.88,2.4],c:debt?C.r:C.b,o:s===2&&debt?.45:1,l:j===1?'Debt':j===5?'Net worth':''}}};
S.fin3={title:'Interest on interest',shape:'cyl',n:10,
 states:[['Simple interest','RM100 at 5% earns RM5 every year. After 40 years you have RM300.'],['Compound interest','Now each year also earns on past interest. After 40 years you have RM704.'],['See the extra','The orange part is interest earned on interest. Time does most of the work.']],
 at(i,s){const y=i%5,sim=100+50*y,com=100*Math.pow(1.05,y*10),k=.0088,X=(y-2)*2.5;if(i<5)return{p:[X,0,0],s:[.95,sim*k,.95],c:C.g,l:s?'':'RM'+sim,sub:1};return{p:[X,sim*k,0],s:s?[.95,Math.max(.01,(com-sim)*k),.95]:[.95,.01,.95],c:s===2?C.o:C.g,o:s&&y?1:0,l:s?(y?'RM'+Math.round(com):'RM100'):''}}};
{const W=[5,15,15,15,20],R=['0%','1%','3%','6%','11%'],T=[0,150,450,900,2200];
S.fin4={title:'Tax fills one band at a time',shape:'box',n:10,
 states:[['Your income','A chargeable income of RM70,000, in one piece.'],['Into bands','Each slice of income has its own rate. A higher band never changes the lower ones.'],['Add up the tax','The tax is RM3,700 in total. That is 5.3% of the income, not 11%.']],
 at(i,s){const j=i%5,cum=W.slice(0,j).reduce((a,b)=>a+b,0),w=W[j]*.17,x0=(cum-35)*.17+w/2,x=x0+(s?(j-2)*.45:0);if(i<5)return{p:[x,0,0],s:[w,1.7,2.4],c:s?['#cfe3bd','#abd08c','#86b964','#649c44','#497d2d'][j]:C.g,o:1,l:s===1?R[j]:s===0&&j===2?'RM70,000':''};return s===2&&T[j]?{p:[x,1.75,0],s:[w,T[j]/900+.05,2.4],c:C.o,l:'RM'+T[j].toLocaleString('en')}:{p:[x,1.75,0],s:[w,.01,2.4],c:C.o,o:0}}}}
S.fin5={title:'Own it or lend to it',shape:i=>i<8?'box':'cyl',n:14,
 states:[['Buy a share','You own one small piece of the company, and you share its gains and losses.'],['Buy a bond','You lend the company money. It pays you interest, then returns the loan.']],
 at(i,s){if(i<8){const p=[((i%2)-.5)*1.7-2,(i>>2)*1.7,((i>>1)%2-.5)*1.7],me=s===0&&i===7;return{p:me?[2.8,0,0]:p,s:[1.6,1.6,1.6],c:me?C.o:C.b,l:me?'Your share':i===(s?6:4)?'Company':''}}
  const j=i-8;return s===0?hide([2.8,.4,0],C.y):{p:j<5?[1.2+j*1.15,0,1.2]:[3.8,0,-1.9],s:j<5?[.45,.28,.45]:[1.1,1.7,1.1],c:C.y,l:j===2?'Interest':j===5?'Loan repaid':''}}};
S.fin6={title:'Small savings, wide spread',shape:'cyl',n:24,
 states:[['Many savers','Each person has only a little to invest.'],['One pool','A unit trust collects the money, and a manager invests it for everyone.'],['Spread out','The pool buys many holdings. If one falls, the rest still stand.']],
 at(i,s){if(s===0){const g=i%8,k=i>>3,a=g/8*Math.PI*2;return{p:[Math.cos(a)*5,k*.42,Math.sin(a)*3.4],s:[.75,.36,.75],c:C.y}}if(s===1)return{p:[((i%4)%2-.5)*1.9,(i>>2)*.46,((i%4)>>1)*1.9-.95],s:[.9,.4,.9],c:C.y,l:i===23?'The fund':''};const g=i%12,k=i/12|0,fall=g===5;return{p:[((g%4)-1.5)*2.3,k*(fall?.2:.9),((g/4|0)-1)*2.1],s:[.8,fall?.18:.8,.8],c:fall?C.r:[C.b,C.g,C.v,C.o][g%4],l:fall&&k?'One falls':''}}};

window.NL_SCENES=S;
window.NL_CHAPTERS={viz:['Introduction to data visualization','Fundamentals','Use of colour','Exploring, explaining and dashboards','Pie charts and chart types','Typography','Owning your data story','Infographics'],
 big:['Big data overview','Hadoop basic concepts','Introduction to Hive'],
 mine:['Introduction to data warehousing','Planning and design','Architecture and infrastructure','Introduction to data mining','The SEMMA methodology','Data quality management','Handling missing data'],
 fin:['The financial planning process','Measuring wealth and making a plan','Time value of money','Tax planning','Stocks and bonds','Unit trusts']};
window.NL_SUBJECTS={viz:'Data Visualization',big:'Big Data',mine:'Data Mining',fin:'Personal Finance'};
})();
