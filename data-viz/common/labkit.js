/* Shared by SQL Lab, Excel Lab, Tableau and Practice. 
   Loads after shared/notes/notes.js and before the page's own scripts.
   NL        the few helpers the original labs expect. Saved progress keeps the live site's names (dvl-...).
   LAB.page  sets up the page: light/dim, text size, this page's own background, section links
   LAB.tower the progress tower: one block for each thing finished */
(function(){
const {$,$$,esc,onLook}=NL2,root=document.documentElement,dim=()=>root.dataset.mode==='dim';
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
window.NL={$,esc,store,K:n=>'dvl-'+n};
const ICON={ok:'<path d="M2 8.5 6.2 13 14 3.5"/>',bad:'<path d="M3 3l10 10M13 3 3 13"/>',warn:'<path d="M8 2v7.5M8 12.4v1.6"/>'};
const icon=k=>`<svg class="l-i" viewBox="0 0 16 16" aria-hidden="true">${ICON[k]}</svg>`;
/* A verdict always has a symbol and a word, never colour alone */
const say=(k,word,rest='')=>`<b class="l-${k}">${icon(k)}${word}</b> ${rest}`;

/* ---------- Background: large soft shapes made for this page, lit from above ---------- */
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
function background(kinds){const c=document.createElement('canvas');c.id='l-back';c.setAttribute('aria-hidden','true');document.body.prepend(c);const cx=c.getContext('2d');
 const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const paint=()=>{const w=innerWidth,h=innerHeight*1.15,d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;cx.setTransform(d,0,0,d,0,0);
  probe.fillStyle=getComputedStyle(document.body).backgroundColor;probe.fillRect(0,0,1,1);const g=[...probe.getImageData(0,0,1,1).data].slice(0,3),T=v=>`rgb(${g.map(x=>Math.max(0,Math.min(255,x+v))).join(' ')})`;
  const top=T(dim()?17:9),mid=T(dim()?6:-7),low=T(dim()?-7:-20),lift=T(dim()?27:16),sh=dim()?'#0007':`rgb(${g.map(x=>x*.45).join(' ')} / .24)`;
  const F=(p,q)=>{cx.fillStyle=q;cx.beginPath();p.forEach((a,i)=>i?cx.lineTo(...a):cx.moveTo(...a));cx.closePath();cx.fill()};
  const shade=(x,y,a,b)=>{cx.save();cx.filter='blur(12px)';cx.fillStyle=sh;cx.beginPath();cx.ellipse(x+a*.15,y+b*.3,a,b,0,0,7);cx.fill();cx.restore()};
  /* a box whose near corner is at (x,y): a goes left, b goes right, z up */
  const box=(x,y,a,b,z,t=top)=>{const A=[x-a,y-a/2],B=[x+b,y-b/2],D=[x+b-a,y-(a+b)/2],u=p=>[p[0],p[1]-z];F([A,[x,y],u([x,y]),u(A)],mid);F([[x,y],B,u(B),u([x,y])],low);F([u([x,y]),u(B),u(D),u(A)],t)};
  const drum=(x,y,a,z)=>{const l=cx.createLinearGradient(x-a,0,x+a,0);l.addColorStop(0,mid);l.addColorStop(1,low);cx.fillStyle=l;cx.beginPath();cx.ellipse(x,y,a,a/2,0,0,Math.PI);cx.lineTo(x-a,y-z);cx.lineTo(x+a,y-z);cx.fill();cx.fillStyle=top;cx.beginPath();cx.ellipse(x,y-z,a,a/2,0,0,7);cx.fill()};
  const cells=(x,y,s,n,m,z,t)=>{for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--){const X=x+(i-j)*s,Y=y-(i+j)*s/2;box(X,Y,s*.86,s*.86,z(i,j),t&&t(i,j)||top)}};
  const O={database:(x,y,s)=>{shade(x,y,s*.75,s*.3);for(let i=0;i<3;i++)drum(x,y-i*s*.42,s*.66,s*.34)},
   table:(x,y,s)=>{shade(x,y-s*.45,s*1.05,s*.5);cells(x,y,s*.3,3,4,(i,j)=>j===3?s*.16:s*.07,(i,j)=>j===3?lift:top)},
   towers:(x,y,s)=>{shade(x,y-s*.1,s*.8,s*.34);[2,1,0].forEach(i=>box(x-s*.42+i*s*.42,y-i*s*.21,s*.32,s*.32,s*(.95-i*.3)))},
   sheet:(x,y,s)=>{shade(x,y-s*.5,s*1.1,s*.55);cells(x,y,s*.27,4,4,()=>s*.08)},
   pivot:(x,y,s,n)=>{shade(x,y-s*.4,s*.95,s*.5);cells(x,y,s*.33,3,3,(i,j)=>s*(.12+rnd(n+i*3+j)*.62))},
   chart:(x,y,s)=>{shade(x,y-s*.2,s,s*.4);box(x,y,s*.4,s*1.25,s*.07);[3,2,1,0].forEach(i=>box(x-s*.08+i*s*.29+s*.02,y-s*.13-i*s*.145,s*.2,s*.2,s*[.3,.5,.42,.78][i],i===3?lift:top))},
   cards:(x,y,s)=>{shade(x,y-s*.3,s*.95,s*.42);for(let i=0;i<4;i++)box(x+[0,5,-4,3][i],y-i*s*.12,s*.55,s*.8,s*.06,i===3?lift:top)},
   boxes:(x,y,s)=>{shade(x,y-s*.3,s*.95,s*.4);[2,1,0].forEach(i=>box(x-s*.45+i*s*.42,y-i*s*.21,s*.36,s*.36,s*(.16+i*.22)))},
   mark:(x,y,s,n)=>{const t=n%2?'?':'\u2713';cx.font=`600 ${s*1.7}px Literata,Georgia,serif`;cx.textAlign='center';cx.save();cx.filter='blur(9px)';cx.fillStyle=sh;cx.fillText(t,x+12,y+14);cx.restore();for(let i=9;i>0;i--){cx.fillStyle=low;cx.fillText(t,x+i*.7,y+i)}cx.fillStyle=top;cx.fillText(t,x,y)}};
  const small=w<700,cell=small?200:265;let n=kinds.length;for(let y=cell*.6,r=0;y<h+90;y+=cell*.72,r++)for(let x=(r%2?.05:.5)*cell;x<w+cell*.4;x+=cell){n++;O[kinds[n%kinds.length]](x+(rnd(n+50)-.5)*cell*.25,y+(rnd(n+90)-.5)*cell*.2,(small?46:66)*(.85+rnd(n)*.45),n)}};
 paint();onLook(paint);document.fonts&&document.fonts.ready.then(paint);let t,lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw)return;lw=innerWidth;clearTimeout(t);t=setTimeout(paint,150)});
 const calm=matchMedia('(prefers-reduced-motion:reduce)');let f=0;addEventListener('scroll',()=>{if(f||calm.matches)return;f=requestAnimationFrame(()=>{f=0;c.style.transform=`translateY(${-.13*innerHeight*Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))}px)`})},{passive:true})}

function page({id,kinds}){NL2.page({subject:'viz',ch:id});background(kinds);
 const L=$('#l-links');if(L){L.innerHTML=$$('.n-sheet[data-name]').map(s=>`<a href="#${s.id}">${esc(s.dataset.name)}</a>`).join('')}
 $$('.n-stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]))})}

/* A tower of n blocks, k of them placed */
function tower(sel,n,k,text){const el=$(sel),H=n*13+42;el.classList.add('l-tower');if(!el.firstChild)el.innerHTML=`<svg viewBox="0 0 120 ${H}" aria-hidden="true">${[...Array(n).keys()].map(i=>{const y=H-22-i*13;return`<g><path d="M14 ${y-9}v9l46 21 46-21v-9z" fill="var(--edge)"/><path class="t" d="M60 ${y-30} 106 ${y-9} 60 ${y+12} 14 ${y-9}z" stroke="var(--sheet)"/></g>`}).join('')}</svg><span></span>`;
 $$('g',el).forEach((g,i)=>{g.style.opacity=i<k?1:.28;g.querySelector('.t').setAttribute('fill',i<k?'var(--accent)':'var(--soft)')});el.querySelector('span').textContent=text}
window.LAB={page,tower,say,icon,dim};
})();
