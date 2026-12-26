/* Practice: the 3D opening and the review calendar. The activities are in practice.js. */
{const {$}=NL2,LABEL="A timeline of reviews for one card that you always get right: today, then day 1, day 4, day 11 and day 27. The gaps grow from 1 to 3, 7 and 16 days.";
/* 20 cards and 5 boxes. An example of how a set of new cards spreads out when most answers are right. */
{const X=b=>(b-3)*2.75,WHERE=[Array(20).fill(0),
  [2,2,1,2,2,1,2,2,2,1,2,2,1,2,1,2,2,1,2,1],
  [4,4,2,4,3,1,4,4,3,2,4,4,1,4,2,3,4,1,4,2],
  [5,5,4,5,5,3,5,5,5,4,5,5,2,5,5,5,5,3,5,4]],WAIT=['same day','1 day','3 days','7 days','16 days'];
 NL_SCENES.vizpractice={title:'Twenty flashcards and five boxes',shape:'box',n:25,
  states:[['New cards','Twenty cards you have never seen, waiting in front of five empty boxes.'],['First round','The ones you knew move to box 2. The ones you missed, in orange, go to box 1 and come back in the same session.'],['A week later','Each right answer moves a card one box along, and you see it less often. Now most of your time goes to the hard ones.'],['A month later','Most cards are in box 5, which you see only every 16 days. You remember more, and you review less.']],
  at(i,s){if(i<5){const b=i+1;return{p:[X(b),-.3,-.6],s:[2.3,.3,3],c:'neutral',l:`Box ${b}: ${WAIT[i]}`,low:true}}
   const k=i-5,w=WHERE[s],b=w[k];if(!b)return{p:[((k%10)-4.5)*1.32,-.3,2.9+Math.floor(k/10)*1.7],s:[1.1,.14,1.5],c:'#96bce0'};
   const h=w.slice(0,k).filter(x=>x===b).length;return{p:[X(b)+((k*7)%5-2)*.05,h*.2,-.6+((k*3)%5-2)*.05],s:[1.5,.16,2],c:b===1?'#e08a35':b===5?'#3f78b5':'#7fa9d6'}}}}
LAB.page({id:'practice',kinds:['cards','mark','boxes','cards','mark','boxes']});
NL2.stage('#open','vizpractice');

/* ---------- When a card comes back if you always get it right: days 0, 1, 4, 11, 27 ---------- */
NL2.plot('#f-when',w=>{const D=[[0,'Box 1','new card'],[1,'Box 2','day 1'],[4,'Box 3','day 4'],[11,'Box 4','day 11'],[27,'Box 5','day 27']],G=[1,3,7,16],small=w<560,H=small?300:150;
 if(small){const y=d=>26+d*8.7,Y=[22,54,86,132,262];return NL2.svg(w,H,`<path d="M22 22V262" stroke="var(--grey)" stroke-width="3"/>`+D.map((d,i)=>`<circle cx="22" cy="${Y[i]}" r="9" fill="${i===4?'var(--blue)':'var(--grey)'}"/><text x="44" y="${Y[i]+5}" font-weight="600" fill="var(--ink)">${i?'Day '+d[0]:'Today'}<tspan font-weight="400" fill="var(--muted)" dx="8">${i?`${G[i-1]} ${G[i-1]>1?'days':'day'} after the last review`:'you meet the card'}</tspan></text>`).join('')+`<text x="44" y="288" fill="var(--muted)">Spacing on this small drawing is not to scale.</text>`,LABEL)}
 const x=d=>40+d/27*(w-110),y=74;return NL2.svg(w,H,`<path d="M${x(0)} ${y}H${x(27)}" stroke="var(--grey)" stroke-width="3"/>`+D.map((d,i)=>`<circle cx="${x(d[0])}" cy="${y}" r="10" fill="${i===4?'var(--blue)':'var(--grey)'}"/><text x="${x(d[0])}" y="${y+34}" text-anchor="middle" font-weight="600" fill="var(--ink)">${i?(i===1?'':'Day ')+d[0]:'Today'}</text>`).join('')+G.map((g,i)=>i<1?'':`<path d="M${x(D[i][0])+4} ${y-16}Q${(x(D[i][0])+x(D[i+1][0]))/2} ${y-22-g*2.2} ${x(D[i+1][0])-4} ${y-16}" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text x="${(x(D[i][0])+x(D[i+1][0]))/2}" y="${y-26-g*1.3}" text-anchor="middle" fill="var(--muted)">${g} days</text>`).join(''),LABEL)});
}
