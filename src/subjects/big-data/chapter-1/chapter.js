/* Big Data, Chapter 1: pictures, labs and games */
{const {$,$$,press,plot,svg,esc}=NL2,{blocks,sort,order,steps,bars,btn}=BD;
NL2.page({subject:'big',ch:1});

/* 1.1 The scale of data */
const U=[['Megabyte','MB',6,'A photo from a phone is a few megabytes.','1 second'],
 ['Gigabyte','GB',9,'About 1,000 photos of one megabyte each.','about 17 minutes'],
 ['Terabyte','TB',12,'Facebook databases have been reported to take in about 500 TB of new data a day.','about 11 and a half days'],
 ['Petabyte','PB',15,'The Large Hadron Collider at CERN produces about 1 PB every second.','almost 32 years'],
 ['Exabyte','EB',18,'An often-quoted estimate is that 1 EB is created on the internet each day, as much as 250 million DVDs.','almost 32,000 years'],
 ['Zettabyte','ZB',21,'Internet traffic was forecast to reach 1.3 ZB a year by 2016.','almost 32 million years'],
 ['Yottabyte','YB',24,'As much as 250 trillion DVDs. The data that the whole world creates in a year is still counted in zettabytes, so nobody has filled a yottabyte yet.','almost 32 billion years, more than twice the age of the universe'],
 ['Ronnabyte','RB',27,'The size that could be needed once sensors of the Internet of Things report all the time. The name was added in 2022.','almost 32 trillion years']];
const sc=$('#scale');sc.innerHTML=`<div class="n-pick" role="group" aria-label="Unit">${U.map(u=>`<button type="button">${u[0]}</button>`).join('')}</div><div class="b1-zoom" aria-live="polite"><b></b><p style="margin:0"></p></div><div id="sc-grid" style="margin-top:16px"></div><p class="bd-say" id="sc-say"></p>`;
{let i=3;const B=$$('button',sc),draw=plot('#sc-grid',w=>{const s=w/50;return svg(w,s*20,Array.from({length:1000},(_,k)=>`<rect x="${(k%50)*s+.6}" y="${Math.floor(k/50)*s+.6}" width="${s-1.6}" height="${s-1.6}" rx="1" fill="var(--${k===524?'orange':'rule'})"/>`).join(''),'One thousand squares with one of them coloured')});
 const pick=n=>{i=n;const u=U[n];press(B,B[n]);sc.querySelector('.b1-zoom b').innerHTML=`10<sup>${u[2]}</sup>`;sc.querySelector('.b1-zoom p').innerHTML=`<b>${u[0]} (${u[1]}).</b> ${u[3]} If one megabyte were one second, this would be <b>${u[4]}</b>.`;$('#sc-say').innerHTML=n<U.length-1?`The orange square is one ${u[0].toLowerCase()}. All 1,000 squares together are one ${U[n+1][0].toLowerCase()}.`:'Above this, 1,000 ronnabytes are one quettabyte (QB).';draw()};
 B.forEach((b,n)=>b.onclick=()=>pick(n));pick(3)}
order('#units',U.slice(0,7).map(u=>u[0]));

/* 1.2 Applications */
const A=[['Internet search','Your words, the words and links on billions of pages, and what other people clicked.','A ranked list of pages in less than a second.'],
 ['Digital advertisements','Pages you visited, products you looked at, your place and the time.','An advert chosen for you, and re-targeting: the shoes you looked at follow you to another site.'],
 ['Recommender systems','What you watched, bought or rated, compared with people who behave like you.','“You may also like”, for films, songs and products.'],
 ['Image recognition','Millions of labelled photos.','Friends suggested for tagging, or a search that starts from a photo.'],
 ['Speech recognition','Recordings of many voices, with the text of what was said.','A phone that turns your voice into a message or a command.'],
 ['Gaming','Every move, score and pause of the players.','Levels that get harder as you improve, and games designed around how people really play.'],
 ['Price comparison websites','Prices collected from many shops all the time.','One page that shows the same product at every price.'],
 ['Airline route planning','Bookings, delays, weather and fuel use.','Which routes to fly, which aircraft to buy, and whether to stop on the way.'],
 ['Fraud and risk detection','Past spending, loans and known fraud cases.','A payment stopped because it does not look like you, or a loan priced by its risk.'],
 ['Delivery logistics','Traffic, addresses, parcel positions and driver times.','The best route, the best time to deliver and a live arrival time.']];
blocks('#apps',{rows:[{cells:A.map(a=>({t:a[0],html:`<p><b>What goes in:</b> ${a[1]}</p><p><b>What comes out:</b> ${a[2]}</p>`}))}]});
sort('#finds',{bins:['Hidden pattern','Unknown correlation','Market trend','Customer preference'],items:[
 ['Failed card payments always come in groups of three, a few seconds apart. Nobody had noticed.',0,'It is a regularity that nobody was looking for.'],
 ['A machine’s vibration follows the same shape every time, two days before it breaks.',0,'A repeated shape hidden in the readings is a pattern.'],
 ['On rainy days, sales of instant noodles rise as well.',1,'Two things move together. That does not prove that rain causes the sales.'],
 ['Students who log in early in the week also tend to score higher.',1,'Two measures change together. The cause is still unknown.'],
 ['Sales of electric scooters have risen every month for two years.',2,'It is a direction over time.'],
 ['Fewer people buy printed maps each year.',2,'A direction over time can go down as well.'],
 ['Given both, most buyers under 25 choose the plain package.',3,'It is about what people choose when they are free to choose.'],
 ['Listeners skip long introductions and stay for short ones.',3,'What people skip and keep shows what they like.']]});

/* 1.3 The ecosystem by year */
const Y=['2006','2008','2009','2010','2011','2012','Later'],E=[['Core Hadoop'],['HBase','ZooKeeper'],['Hive','Pig','Mahout'],['Sqoop','Whirr','Avro'],['YARN','Flume','Bigtop','Oozie','MRUnit','HCatalog'],['Spark','Impala','Solr','Kafka'],['Parquet','Sentry']];
const ED={'Core Hadoop':'HDFS to store files across many machines, and MapReduce to process them. This was the whole of Hadoop in 2006.',HBase:'A column-oriented NoSQL store on top of HDFS. It reads and writes single rows quickly, which HDFS alone cannot do.',ZooKeeper:'A coordination service. It lets many machines agree on settings, on names and on which one is the leader.',Hive:'A data warehouse on Hadoop with a language close to SQL. Chapter 3 is about it.',Pig:'Short scripts in a language called Pig Latin, which are turned into MapReduce jobs.',Mahout:'Machine learning on data that is too large for one machine.',Sqoop:'Moves large amounts of data between relational databases and Hadoop. Retired in 2021.',Whirr:'Helped to start clusters on cloud services. Retired in 2015.',Avro:'A file format that stores data row by row, together with its schema.',YARN:'Shares out the cluster’s memory and processors, so engines other than MapReduce can use the same machines. It became part of core Hadoop.',Flume:'Collects streams of data such as logs, and delivers them to Hadoop.',Bigtop:'Packages and tests the whole set of tools together.',Oozie:'Runs a chain of jobs in the right order and at the right time. Retired in 2025.',MRUnit:'A library for testing MapReduce code. Retired in 2016.',HCatalog:'Shares Hive’s table descriptions with other tools, such as Pig and MapReduce.',Spark:'An engine that keeps data in memory between steps, so repeated work such as machine learning is much faster than with MapReduce.',Impala:'Fast SQL queries on data in Hadoop, without MapReduce.',Solr:'A search engine built on Apache Lucene.',Kafka:'Carries streams of events between systems, and keeps them for a while so that several readers can use them.',Parquet:'A file format that stores data column by column, so a query reads only the columns it needs.',Sentry:'Controlled who may read which data. Retired in 2020.'};
{const el=$('#eco');el.innerHTML=`<label style="display:block;max-width:420px">Year: <b id="eco-y"></b><input type="range" min="0" max="6" value="2" style="width:100%;min-height:44px"></label><div class="b1-yrs">${E.map((t,i)=>`<div data-y="${i}">${t.map(x=>`<button type="button" class="bd-block">${x}</button>`).join('')}<small>${Y[i]}</small></div>`).join('')}</div><div class="bd-panel" aria-live="polite"></div>`;
 const R=el.querySelector('input'),B=$$('.bd-block',el),pn=el.querySelector('.bd-panel');
 const draw=()=>{const y=+R.value,n=E.slice(0,y+1).flat().length;$('#eco-y').textContent=Y[y];R.setAttribute('aria-valuetext',Y[y]);press(B,null);$$('[data-y]',el).forEach(d=>{const i=+d.dataset.y;d.classList.toggle('off',i>y);$$('button',d).forEach(b=>{b.classList.toggle('new',i===y);b.disabled=i>y})});pn.innerHTML=BD.panel({k:`${n} block${n>1?'s':''} so far`,t:y?`New in this step: ${E[y].join(', ')}`:'2006: core Hadoop only',d:y?'The new blocks are orange. Press any block to see what it does.':'Storage and batch processing. Move the slider to the right to see what people added.'})};
 R.oninput=draw;B.forEach(b=>b.onclick=()=>{press(B,b);pn.innerHTML=BD.panel({k:'Joined: '+Y[+b.parentNode.dataset.y].toLowerCase(),t:b.textContent,d:ED[b.textContent]})});draw()}
NL2.quiz('#ecoq',[
 {q:'You must read and change single customer rows in milliseconds.',a:['Hive','HBase','Flume'],ok:1,why:'HBase gives fast reads and writes of single rows on top of HDFS.',no:{0:'Hive is made for long queries over whole tables.',2:'Flume brings data in. It does not serve rows.'}},
 {q:'Your analysts know SQL and do not want to learn Java.',a:['Hive','ZooKeeper','Avro'],ok:0,why:'Hive turns statements that look like SQL into jobs on the cluster.',no:{1:'ZooKeeper coordinates machines.',2:'Avro is a file format.'}},
 {q:'Last year’s orders are still in a MySQL database and must move to Hadoop.',a:['Kafka','Oozie','Sqoop'],ok:2,why:'Sqoop moves bulk data between relational databases and Hadoop.',no:{0:'Kafka carries streams of events.',1:'Oozie puts jobs in order. It does not move tables.'}},
 {q:'Web servers write log lines all day, and you want them in HDFS.',a:['Flume','Pig','Mahout'],ok:0,why:'Flume collects streaming and log data and delivers it to Hadoop.',no:{1:'Pig processes data that is already there.',2:'Mahout is for machine learning.'}},
 {q:'Ten jobs must run every night, each one after the job it depends on.',a:['Solr','Oozie','HBase'],ok:1,why:'Oozie is a workflow scheduler.',no:{0:'Solr is a search engine.',2:'HBase stores rows.'}},
 {q:'Spark and MapReduce must share the same cluster.',a:['YARN','Parquet','Hive'],ok:0,why:'YARN hands out memory and processors to any engine that asks.',no:{1:'Parquet is a file format.',2:'Hive runs on an engine. It does not share out the cluster.'}}]);

/* 1.4 The pipeline */
const S=[['Medical scans','Bone scans arrive from three hospitals.','They are stored under the same patient number as medicine records and nurse notes.','A model finds which patients are likely to fall.','Falls prevention for the elderly: these patients get a check after each dose.'],
 ['Social media','Public posts that mention a fever are collected, with their place and time.','Posts from the same town and day are kept together.','The movement of the peak from town to town is predicted.','Epidemic migration paths: clinics on the path order supplies early.'],
 ['News and journals','Articles about a company’s market are collected each morning.','Articles on the same product are matched with sales figures.','The analysis shows which news comes before a fall in sales.','Business intelligence: managers see the warning on their dashboard.'],
 ['Satellite images','New pictures of a forest arrive every week.','Each picture is matched with older ones of the same square of land.','Changes in tree cover are measured and carried forward.','Biodiversity trends: rangers know which area is losing habitat.'],
 ['E-commerce','Clicks, searches and orders are collected.','They are joined into one history for each customer.','Customers with similar histories are grouped.','Customer purchase habits: the shop knows what sells together.'],
 ['TV and video','Viewing times and skipped scenes are collected.','They are matched with the adverts that were shown.','The analysis compares viewers who bought with viewers who did not.','Customer purchase habits: the advert moves to the hour that works.'],
 ['Sensors and surveillance','Rain gauges and river cameras report every minute.','Readings from the same river are put side by side.','A model predicts the water level six hours ahead.','Extreme weather prediction: people are warned before the flood.']];
{const el=$('#pipe'),N=['Gather','Store','Manipulate','Insight'],H=[120,96,60,40];el.innerHTML=`<p>These seven stories are invented to show the stages.</p><div class="n-pick" role="group" aria-label="Source">${S.map(s=>`<button type="button">${s[0]}</button>`).join('')}</div><div class="b1-pipe">${N.map((n,i)=>`<div><div class="b1-up"><div style="width:88%"></div></div><small style="display:block;text-align:center;margin-top:6px">${i+1}. ${n}</small></div>`).join('')}</div>`;
 const B=$$('.n-pick button',el),bx=$$('.b1-up div',el),W=['raw data','matched records','analysis','something to act on'];let k=0,st;
 const list=()=>N.map((n,i)=>[`${n}.`,S[k][i+1]]);
 st=steps('#pipe',list(),i=>{bx.forEach((b,j)=>{b.style.height=(j<=i?H[j]:0)+'px';b.style.padding=j<=i?'':'0';b.textContent=j<=i?W[j]:'';b.style.background=j===i?'var(--accent)':'';b.style.color=j===i?'var(--sheet)':''})});
 B.forEach((b,j)=>b.onclick=()=>{k=j;press(B,b);st.reset(list())});press(B,B[0])}
plot('#growth',w=>{const h=300,b=h-34,k=(b-30)/300,m=Math.min(130,w*.2),x1=w*.12,x2=w*.42,x3=x2+m;return svg(w,h,
 `<rect x="${x1}" y="${b-80*k}" width="${m}" height="${80*k}" fill="var(--grey)"/><rect x="${x2}" y="${b-80*k}" width="${m}" height="${80*k}" fill="var(--grey)"/><rect x="${x2}" y="${b-(80+26.4)*k}" width="${m}" height="${26.4*k-2}" fill="var(--blue)"/><rect x="${x2}" y="${b-300*k}" width="${m}" height="${193.6*k-2}" fill="var(--orange)"/><path d="M0 ${b+.5}H${w}" stroke="var(--muted)"/>
 <text class="k" x="${x1+m/2}" y="${b-80*k-9}" text-anchor="middle">80 EB</text><text class="k" x="${x2+m/2}" y="${b-300*k-9}" text-anchor="middle">300 EB</text><text x="${x1+m/2}" y="${h-10}" text-anchor="middle">2013</text><text x="${x2+m/2}" y="${h-10}" text-anchor="middle">2015</text>
 <text class="k" x="${x3+10}" y="${b-215*k}">88% of growth:</text><text x="${x3+10}" y="${b-215*k+20}">unstructured</text><text class="k" x="${x3+10}" y="${b-93*k-2}">12% of growth:</text><text x="${x3+10}" y="${b-93*k+18}">structured</text><text x="${x3+10}" y="${b-18}">already there</text>`,'Stored data grows from 80 exabytes in 2013 to 300 in 2015. 88 percent of the growth is unstructured and 12 percent is structured.')});
order('#pipeo',['Collect data from many sources','Match and store records together','Analyse the stored data','Predict what comes next','Act on the insight']);

/* 1.5 The V's in 3D: the same 48 blocks in every state */
const r=(i,k)=>{const x=Math.sin(i*91.7+k*37.3)*4375.85;return x-Math.floor(x)};
NL_SCENES.big1v={title:'One set of data, five V’s',shape:'box',n:48,turn:-.5,tilt:.5,states:[
 ['Volume','Data at rest. Terabytes to exabytes are already there, packed and waiting. The difficulty is the size of the pile.'],
 ['Velocity','Data in motion. The same pieces stream past in lanes, and each one needs an answer in milliseconds to seconds.'],
 ['Variety','Data in many forms. The same number of pieces now comes in six kinds, and each kind needs its own handling.'],
 ['Veracity','Data in doubt. Some pieces are missing or faint, and some are out of place. You cannot be sure which ones to trust.'],
 ['Value','The goal. Most pieces stay low and pale. A few of them form the insight that somebody can use.']],
 at(i,s){const a=i%4,b=Math.floor(i/4)%3,c=Math.floor(i/12);
  if(s===0)return{p:[(a-1.5)*1.06,b*1.03,(c-1.5)*1.06],s:[1,1,1],c:'#e08a35'};
  if(s===1){const l=i%4,k=Math.floor(i/4);return{p:[-6+k*1.12+l*.35,0,(l-1.5)*1.25],s:[.72,.42,.5],c:'#3f78b5',o:.35+k*.055}}
  if(s===2){const g=i%6,k=Math.floor(i/6),C=['#3f78b5','#e08a35','#4f9d78','#b85c8e','#d9bb3e','#7a6bb5'],Z=[[.6,.6,.6],[1.1,.25,.5],[.35,1.1,.35],[.8,.15,.8],[.45,.45,.9],[.3,.3,.3]][g],L=['tables','text','video','maps','voice','sensors'];return{p:[(g%3-1)*3+((k%3)-1)*.85*Z[0]**.4,k>5?Z[1]:0,(g<3?-1.5:1.5)+(Math.floor(k/3)%2-.5)*.95],s:Z,c:C[g],l:k===7?L[g]:''}}
  if(s===3){const o=r(i,1);return{p:[(a-1.5)*1.6+(r(i,2)-.5)*1.1,o>.75?1.1:0,(c-1.5)*1.5+(b-1)*.4+(r(i,3)-.5)],s:[.8,.8,.8],c:o<.4?'neutral':'#6b6677',o:o<.25?.22:o<.45?.5:1,r:[0,(r(i,4)-.5)*1.4,0]}}
  if(i<4)return{p:[0,i*.72,0],s:[1.5-i*.3,.7,1.5-i*.3],c:'#e08a35',l:i===3?'insight':''};
  const k=i-4,q=k/44*6.283,R=k%2?3.2:4.2;return{p:[Math.cos(q)*R,0,Math.sin(q)*R*.8],s:[.45,.16,.45],c:'neutral'}}};
NL2.stage('#vees','big1v');NL2.stage('#open','big1'); /* the opening goes last: the kit's stage() looks for the first .n-view on the page */
sort('#vsort',{bins:['Volume','Velocity','Variety','Veracity'],items:[
 ['“Copying last year’s records takes four days, and the disks are full again.”',0,'The pile is too large. That is data at rest.'],
 ['“We keep ten years of trips and can only search one month at a time.”',0,'Too much stored data for the tools they have.'],
 ['“By the time the report is ready, the thief has used the card nine more times.”',1,'The data is in motion, and the answer comes too late.'],
 ['“Readings arrive faster than we can write them down.”',1,'Speed of arrival is velocity.'],
 ['“Half of it is tables, and the rest is voice calls and photos of receipts.”',2,'Many forms do not fit one design.'],
 ['“Every branch sends its complaints in another format.”',2,'Data in many forms is variety.'],
 ['“The sensor says it is 400 °C in the office.”',3,'The reading cannot be trusted. That is data in doubt.'],
 ['“Three systems give three different birthdays for the same customer.”',3,'Inconsistent data is data in doubt.']]});

/* 1.6 Models */
const M=[['3 V’s','Douglas Laney',['Volume','Variety','Velocity'],'The starting point: how much, how mixed and how fast.'],['4 V’s','IBM',['Veracity'],'Adds the question of trust: can we believe the data?'],['5 V’s','Yuri Demchenko',['Value'],'Adds the reason for the work: is it worth something?'],['6 V’s','Microsoft',['Variability','Visibility'],'Starts from IBM’s four, without value. Adds how complex the data is, and a full picture of it, so that a decision is an informed one.']];
{const el=$('#vevo');el.innerHTML=`<div class="n-pick" role="group" aria-label="Model">${M.map(m=>`<button type="button">${m[0]}: ${m[1]}</button>`).join('')}</div><div class="b1-vs"></div><p class="bd-say" aria-live="polite"></p>`;const B=$$('button',el),pick=n=>{press(B,B[n]);el.querySelector('.b1-vs').innerHTML=M.slice(0,n+1).map((m,j)=>n===3&&j===2?'':m[2].map(v=>`<span class="${j===n?'new':''}">${v}</span>`).join('')).join('');el.querySelector('.bd-say').innerHTML=`<b>${M[n][1]}.</b> ${M[n][3]}`};B.forEach((b,n)=>b.onclick=()=>pick(n));pick(0)}
const dem=[['Records or archives','Tables, text and files','Transactions'],['Stream data','Processes','Real time','Batches'],['Structured','Semi-structured','Unstructured','Multi-factors'],['Trustworthiness','Authenticity','Origin','Accountability'],['Hypothetical','Correlations','Events','Statistical']],DW=['It is about how much is kept, so it belongs to volume.','It is about when and how fast data moves, so it belongs to velocity. A batch is a speed too: slow, in groups.','It is about the form of the data, so it belongs to variety.','It is about whether you can believe the data, so it belongs to veracity.','It is a kind of finding you get out of the data, so it belongs to value.'];
sort('#demo',{bins:['Volume','Velocity','Variety','Veracity','Value'],take:10,items:dem.flatMap((l,b)=>l.map(t=>[t,b,DW[b]]))});

/* 1.7 The stack */
blocks('#stack',{start:3,rows:[
 {name:'5. Analytics solutions',cells:[{t:'Specific solutions',k:'Layer 5: analytics solutions',d:'A finished product for one kind of problem, which people use without seeing the layers below.',list:['Finance','Health','Social media','Internet of Things (IoT)']}]},
 {name:'4. Analytics tools',cells:[{t:'Techniques and functions',k:'Layer 4: analytics tools',d:'The methods that turn data into findings.',list:['Advanced statistics','Machine learning','Text processing']}]},
 {name:'3. Analytics platforms',cells:[{t:'Stream analytics',tone:'a',k:'Layer 3: analytics platforms, data in motion',d:'Asks questions of data while it arrives.',list:['Drools Fusion','Esper','Event Swarm','InfoSphere Streams','Azure Stream Analytics']},{t:'Stored data analytics',tone:'b',k:'Layer 3: analytics platforms, data at rest',d:'Asks questions of data that has been saved.',list:['Elasticsearch','Pentaho']}]},
 {name:'2. Big data platforms',cells:[{t:'Stream processing',tone:'a',k:'Layer 2: big data platforms, data in motion',d:'Moves and processes data while it arrives.',list:['Storm','Kafka','Flume','ActiveMQ','AWS Kinesis','Microsoft Azure']},{t:'Stored data processing',tone:'b',k:'Layer 2: big data platforms, data at rest',d:'Stores data and computes over it.',list:['Hadoop','Spark']}]},
 {name:'1. Infrastructure platforms',cells:[{t:'Cloud',k:'Layer 1: infrastructure platforms',d:'Machines that you rent over the internet.',list:['Azure','Amazon']},{t:'Enterprise distributed systems',k:'Layer 1: infrastructure platforms',d:'Systems that a company runs across its own machines.',list:['IBM','Oracle','Tibco']},{t:'Others',k:'Layer 1: infrastructure platforms',d:'Any other infrastructure that the layers above can run on.'}]}]});
sort('#stackq',{bins:['1. Infrastructure','2. Big data platform','3. Analytics platform','4. Tools','5. Solutions'],items:[['Amazon’s cloud',0,'It supplies the machines.'],['Oracle',0,'It is listed with the enterprise distributed systems.'],['Hadoop',1,'It stores and processes data at rest.'],['Kafka',1,'It carries and processes data in motion.'],['Esper',2,'It asks questions of a stream.'],['Pentaho',2,'It analyses stored data.'],['Machine learning',3,'It is a technique.'],['Text processing',3,'It is a technique.'],['A fraud alarm for banks',4,'It is a specific solution in finance.'],['A health monitoring service',4,'It is a specific solution in health.']]});

/* 1.8 Terms and NoSQL */
NL2.quiz('#terms',[
 {q:'A collection of related data in which every member shares the same set of attributes.',a:['Dataset','NoSQL database','Cloud'],ok:0,why:'Tweets in a flat file, or rows saved as CSV, are examples.',no:{1:'That stores data. The question describes the data itself.',2:'That is where data may be kept.'}},
 {q:'Gives computers the ability to learn without being explicitly programmed.',a:['Data science','Machine learning','Hadoop'],ok:1,why:'It is a type of artificial intelligence that finds rules from examples.',no:{0:'That is the whole area of work with data. This is one technique in it.',2:'Hadoop stores and processes data.'}},
 {q:'Collection, preparation, analysis, visualization, management and preservation of large collections of information.',a:['Cloud computing','Machine learning','Data science'],ok:2,why:'The list covers the whole life of the data, not a single technique.',no:{0:'That is about where the computing happens.',1:'That is only one part of the analysis.'}},
 {q:'Uses remote servers hosted on the internet instead of a local server or a personal computer.',a:['Cloud computing','Dataset','Hadoop'],ok:0,why:'The servers store, manage and process the data for you.',no:{1:'A dataset is the data.',2:'Hadoop can run in the cloud, and on your own machines as well.'}},
 {q:'Open-source software that stores data in multiple locations and processes it with MapReduce.',a:['NoSQL database','Hadoop','Neo4j'],ok:1,why:'HDFS does the storing and MapReduce does the processing.',no:{0:'A NoSQL database is defined by how it models data.',2:'Neo4j is a graph database.'}},
 {q:'Stores and retrieves data modelled in ways other than the tables of a relational database.',a:['Hadoop','Cloud computing','NoSQL database'],ok:2,why:'Redis, Cassandra and MongoDB are examples.',no:{0:'Hadoop stores files.',1:'That is about where the servers are.'}}]);
{const el=$('#nosql'),K=[...Array(12).keys()];let load=1,down=new Set();
 el.innerHTML='<div class="bd-bar"></div><div class="b1-nq"><div><h4>Scale up: one bigger machine</h4><div class="bd-node" id="nq-up" style="transition:.3s"></div></div><div><h4>Scale out: more machines (press a node to fail or repair it)</h4><div class="b1-nodes"></div></div></div><p class="bd-say" aria-live="polite"></p>';
 const add=btn('Add load',1),fail=btn('Fail a random node'),re=btn('Start again');el.firstChild.append(add,fail,re);const nd=el.querySelector('.b1-nodes'),say=el.querySelector('.bd-say'),up=$('#nq-up');
 const draw=()=>{const n=load+1,own=K.map(i=>[i%n,(i+1)%n]),max=load>=4;up.style.minHeight=90+load*22+'px';up.style.maxWidth=Math.min(100,46+load*14)+'%';up.innerHTML=`<b>Load ${load}</b><small>${max?'The largest machine you can buy. It stops here, and it is one single point of failure.':'Replaced by a bigger one each time.'}</small>`;up.style.outline=max?'3px solid var(--red)':'';
  nd.innerHTML=[...Array(n).keys()].map(d=>`<button type="button" class="bd-node ${down.has(d)?'down':''}" aria-pressed="${down.has(d)}"><b>Node ${d+1}${down.has(d)?': down':''}</b><span>${K.map(i=>own[i][0]===d?`<i>k${i+1}</i>`:own[i][1]===d?`<i class="g">k${i+1}</i>`:'').join('')}</span></button>`).join('');
  $$('button',nd).forEach((b,d)=>b.onclick=()=>{down.has(d)?down.delete(d):down.add(d);draw();$$('button',nd)[d].focus({preventScroll:true})});
  const lost=K.filter(i=>own[i].every(o=>down.has(o))).map(i=>'k'+(i+1));add.disabled=load>=6;fail.disabled=down.size>=n;
  say.innerHTML=!down.size?`<b>${n} nodes share twelve keys.</b> Blue keys are a node’s own part (partitioning). Grey keys are copies of its neighbour’s part (replication).`:lost.length?`<b class="bd-no">Data lost.</b> Both copies of ${lost.join(', ')} were on failed nodes. Two copies always survive one failure, but not the loss of two neighbours.`:`<b class="bd-ok">Nothing lost.</b> ${down.size} node${down.size>1?'s are':' is'} down, and every key still has a live copy. There is no single point of failure.`};
 add.onclick=()=>{load++;down.clear();draw()};fail.onclick=()=>{const a=[...Array(load+1).keys()].filter(d=>!down.has(d));down.add(a[Math.floor(Math.random()*a.length)]);draw()};re.onclick=()=>{load=1;down.clear();draw()};draw()}

/* 1.9 The surveys */
const T1=[['Faster innovation cycles',25],['Improved business efficiencies',17],['More effective R&D',13],['Product or service',12]],T2=[['Social media data',50],['Documents and texts',44],['Clickstream data',41],['Videos and images',34],['Sensor, RFID, machine data',29],['Transaction data',28],['System logs',25]],T3=[['Provision of a digital platform',38],['Provision of analysis results',26],['Provision of data via benchmarking',25]];
bars('#trend1',T1);bars('#trend2',T2);bars('#trend3',T3);
{const el=$('#guess'),Q=[['What share named faster innovation cycles as the top benefit?',25,'It leads the list. No single benefit wins a majority.'],['What share plan to spend more on analysing social media data?',50,'Half of them. Unstructured data leads the list.'],['What share plan to spend more on analysing system logs?',25,'Logs are useful, but they are last on this list.'],['What share plan to earn through a digital platform?',38,'It is the most common way to earn from data.']];let n=0,seen=false,g=30,sum=0;
 el.innerHTML='<p class="bd-ask"></p><label style="display:block;max-width:460px">Your guess: <b></b><input type="range" min="0" max="100" value="30" style="width:100%;min-height:44px"></label><div id="gs-plot"></div><p class="bd-say" aria-live="polite"></p><div class="bd-bar"></div>';
 const R=el.querySelector('input'),out=el.querySelector('label b'),say=el.querySelector('.bd-say'),go=btn('Compare with the survey',1);el.lastChild.append(go);
 const draw=plot('#gs-plot',w=>{const L=96,k=(w-L-56)/100;return svg(w,72,[['Your guess',g,'grey'],['Survey',seen?Q[n][1]:0,'blue']].map(([t,v,c],i)=>`<text x="0" y="${i*36+22}">${t}</text><rect x="${L}" y="${i*36+6}" width="${v*k}" height="22" rx="3" fill="var(--${c})"/><text class="k" x="${L+v*k+8}" y="${i*36+22}">${i&&!seen?'?':v+'%'}</text>`).join(''),`Your guess ${g} percent${seen?`, survey ${Q[n][1]} percent`:''}`)});
 const show=()=>{el.querySelector('.bd-ask').textContent=`${n+1} of ${Q.length}. ${Q[n][0]}`;out.textContent=g+'%';R.disabled=seen;draw()};
 R.oninput=()=>{g=+R.value;show()};go.onclick=()=>{if(!seen){seen=true;const d=Math.abs(g-Q[n][1]);sum+=d;say.innerHTML=`<b>${d?`${d} point${d>1?'s':''} away.</b>`:'Exactly right.</b>'} ${Q[n][2]}${n===Q.length-1?` On average you were ${Math.round(sum/Q.length)} points away.`:''}`;go.textContent=n<Q.length-1?'Next guess':'Start again'}else{seen=false;if(n===Q.length-1)sum=0;n=(n+1)%Q.length;say.textContent='';go.textContent='Compare with the survey'}show()};show()}

/* 1.10 */
NL2.quiz('#check',[
 {q:'Which definition of big data still works when hardware gets better?',a:['Any file above one terabyte','Data that is expensive to manage and hard to extract value from','Data that does not fit in a spreadsheet'],ok:1,why:'It depends on cost and difficulty, not on a fixed size.',no:{0:'A fixed size goes out of date.',2:'That depends on one tool. A cluster may find the file easy.'}},
 {q:'Sensor readings arrive every few milliseconds and need an answer at once. Which V is this?',a:['Volume','Veracity','Velocity'],ok:2,why:'Velocity is data in motion.',no:{0:'Volume is data at rest.',1:'Veracity is data in doubt.'}},
 {q:'Who added value to the model?',a:['Yuri Demchenko','IBM','Douglas Laney'],ok:0,why:'His five V’s are IBM’s four and value.',no:{1:'IBM added veracity.',2:'Laney proposed the first three.'}},
 {q:'Kafka and Storm sit in which part of the stack?',a:['Layer 3, stream analytics','Layer 2, stream processing','Layer 2, stored data processing'],ok:1,why:'They move and process data while it arrives.',no:{0:'Layer 3 asks questions. Esper is an example.',2:'That half holds Hadoop and Spark.'}},
 {q:'A database grows by adding five ordinary machines. What is this called?',a:['Scaling up','Replication','Scaling out'],ok:2,why:'The number of machines changes, so it scales out.',no:{0:'That is one bigger machine.',1:'That is keeping copies.'}},
 {q:'About how much of the growth in stored data was unstructured?',a:['12%','50%','88%'],ok:2,why:'Only 12% was structured data from databases.',no:{0:'That is the structured part.',1:'Unstructured data takes a much larger share.'}},
 {q:'Which pair was the whole of Hadoop in 2006?',a:['HDFS and MapReduce','HDFS and YARN','Hive and Pig'],ok:0,why:'Storage and batch processing. YARN came in 2011.',no:{1:'YARN joined later.',2:'Both arrived in 2009.'}},
 {q:'An organisation copies its competitors, then splits into departments that keep their own data. What did it forget?',a:['The four M’s','The six V’s','The NoSQL database'],ok:0,why:'Make Me More Money. Without a goal, costs and silos appear.',no:{1:'Most organisations remember the V’s.',2:'A database would not supply the missing goal.'}}]);
}
