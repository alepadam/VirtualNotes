/* 3D openings for Chapters 7 to 11. Same pattern as shared/notes/scenes.js, which holds fin1 to fin6. */
{const S=NL_SCENES,B='#3f78b5',O='#e08a35',G='#4f9d78',V='#7a6bb5',Y='#d9bb3e',R='#c62f36',N='neutral',hide=p=>({p,s:[.01,.01,.01],c:N,o:0});
S.fin7={title:'Many small payments, one big rescue',shape:i=>i<20?'cyl':'box',n:40,
 states:[['Alone','Twenty families. Each one could lose its income tomorrow, and none can save enough for that alone.'],['One pool','Each family pays a small premium, and the coins form one fund.'],['One claim','One family, in orange, loses its earner. The pool pays them a large sum.']],
 at(i,s){const k=i%20,x=((k%5)-2)*1.9,z=((k/5|0)-1.5)*1.7,hit=k===12;
  if(i>=20)return{p:[x-3,0,z],s:[.95,hit&&s===2?1.3:.8,.95],c:hit&&s===2?O:B,l:hit&&s===2?'The family':k===2&&s===0?'20 families':''};
  if(s===0)return{p:[x-3,.82,z],s:[.42,.16,.42],c:Y};if(s===1)return{p:[5+(k%2)*1.7,(k>>2)*.34,((k>>1)%2-.5)*1.7],s:[.8,.3,.8],c:Y,l:k===18?'The pool':''};return k<12?{p:[-3+(k%2-.5)*.1,1.35+k*.15,.85],s:[.55,.12,.55],c:Y,l:k===11?'The payout':''}:{p:[5+(k%2)*1.7,((k-12)>>2)*.34,((k>>1)%2-.5)*1.7],s:[.8,.3,.8],c:Y,l:k===18?'The rest waits':''}}};
S.fin8={title:'Insured for less than it is worth',shape:'box',n:20,
 states:[['The house','A house worth ten blocks.'],['The cover','It is insured for only seven of them. The three grey blocks have no cover.'],['The fire','Four blocks burn. The insurer pays seven tenths of the loss: 2.8 blocks, not four.']],
 at(i,s){const k=i%10,x=((k%2)-.5)*1.9-2.4,y=(k>>1)*.98;if(i<10){const burn=s===2&&k>5;return{p:[x,y,0],s:[1.8,.9,2.6],c:burn?R:s&&k>6?N:s?B:G,o:burn?.45:1,l:k===9?(s===2?'4 burnt':s?'3 without cover':'Worth 10'):s===1&&k===4?'7 insured':''}}
  const j=i-10;if(s<2||j>2)return hide([3.2,j*.98,0]);return{p:[3.2,j*.98,0],s:[1.8,j===2?.72:.9,2.6],c:B,l:j===2?'2.8 paid':''}}};
{const bal=(r,pay)=>{const A=[5000];let b=5000;for(let m=1;m<=54;m++){b*=1+r/12;b=Math.max(0,b-(pay||Math.max(50,.05*b)));if(m%6===0)A.push(b)}return A},M=bal(.18),F=bal(.18,250);
S.fin9={title:'The same RM5,000 card debt, paid in two ways',shape:'box',n:10,
 states:[['Minimum only','You pay the smallest amount the bank accepts. After four and a half years you still owe money.'],['RM250 every month','You keep the payment the same. After two years the debt is gone.'],['The interest','Paying the minimum costs RM1,876 in interest. Paying RM250 a month costs RM989.']],
 at(i,s){const x=(i-4.5)*1.15;if(s===2)return i===2||i===7?{p:[i===2?-2.2:2.2,0,0],s:[2.4,i===2?4.1:4.1*989/1876,2.4],c:i===2?O:B,l:i===2?'RM1,876':'RM989'}:hide([x,0,0]);const v=(s?F:M)[i]/5000*4.2;return v<.02?{p:[x,0,0],s:[.95,.04,1.6],c:N,l:i===6?'Free of debt':''}:{p:[x,0,0],s:[.95,v,1.6],c:s?B:O,l:i===0?'RM5,000':i===9?'Still RM'+Math.round(M[9]).toLocaleString('en'):'' }}}}
S.fin10={title:'Eight early years against forty late ones',shape:'cyl',n:27,
 states:[['Money put in','Each coin is RM7,200. Adam saves from 26 to 65 and puts in ten coins. Bella saves from 18 to 25 only and puts in two.'],['Money at 65','Now each coin is about RM176,000. Bella has more, because her money had more time.']],
 at(i,s){const b=i>9,k=b?i-10:i,n=b?(s?16:2):10,x=b?2.4:-2.4;if(k>=n)return hide([x,k*.3,0]);return{p:[x+Math.sin(k*2.3)*.06,k*.3,0],s:[1.45,.26,1.45],c:b?O:B,l:k===n-1?(b?(s?'Bella: RM2.85m':'Bella: RM14,400'):(s?'Adam: RM1.76m':'Adam: RM72,000')):''}}};
S.fin11={title:'One estate in 24 equal shares',shape:'box',n:24,
 states:[['The estate','RM2.4 million, cut into 24 shares of RM100,000.'],['Fixed shares first','The wife takes 3 shares and the father takes 4. That leaves 17 for the children.'],['Then the children','One son and three daughters share the 17. The son receives twice as much as each daughter.']],
 at(i,s){if(!s)return{p:[((i%6)-2.5)*1.35,(i/6|0)*.66,0],s:[1.25,.6,2.2],c:G,l:i===20?'24 shares':''};if(i<3)return{p:[-5,i*.66,0],s:[1.6,.6,1.8],c:O,l:i===2?'Wife 3':''};if(i<7)return{p:[-2.7,(i-3)*.66,0],s:[1.6,.6,1.8],c:V,l:i===6?'Father 4':''};
  const j=i-7;if(s===1)return{p:[1+((j%3))*1.7,(j/3|0)*.66,0],s:[1.6,.6,1.8],c:B,l:j===16?'Children 17':''};const g=j<7?0:j<10?1:j<13?2:3,k=g?[j-7,j-10,j-13][g-1]:j,n=[7,3,3,4][g],h=(g?3.4:6.8)*.66/n;return{p:[-.3+g*2,k*h,0],s:[1.6,h*.91,1.8],c:g?'#8fb4d9':B,l:k===n-1?(g?'Daughter':'Son'):''}}};
}
