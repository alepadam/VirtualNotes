/* All pixel art, drawn in code. One unit is one art pixel. Every function takes a drawing context. */
const ART=(()=>{
const box=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const oval=(c,x,y,a,b,f)=>{for(let j=-Math.floor(b);j<=b;j++){const w=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b))));if(w)box(c,x-w,y+j,w*2,1,f)}};
const tri=(c,x,y,w,h,f)=>{for(let j=0;j<h;j++){const k=Math.max(1,Math.round(w*(j+1)/h));box(c,x-k/2,y+j,k,1,f)}};
const make=(w,h,f)=>{const v=document.createElement('canvas');v.width=w;v.height=h;f(v.getContext('2d'));return v};
/* draws a sprite with a one-pixel dark line around it */
const outline=(c,w,h,x,y,line,f)=>{const s=make(w,h,f),k=make(w,h,d=>{d.drawImage(s,0,0);d.globalCompositeOperation='source-in';box(d,0,0,w,h,line)});[[1,0],[-1,0],[0,1],[0,-1]].forEach(p=>c.drawImage(k,x+p[0],y+p[1]));c.drawImage(s,x,y)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

const LIGHT={sky:['#4b4674','#6d5486','#96638f','#bf7689','#dc8f81','#ecab7e','#f5c98e'],sun:['#fff0c4','#ffdf9c'],halo:'#f8d79e',cloud:['#a5709a','#e2a08f'],hill:['#a5698b','#81557f','#5d436e'],town:['#885a84','#6a4a78','#4b3a64'],win:'#ffd489',tree:['#3d3a5c','#4d4668','#332f50'],rail:['#6a4a5c','#8b6170','#4c3548'],wood:['#a56d50','#b97e5c','#8d5a45','#74483b'],shade:null};
const DUSK={sky:['#191a38','#24224a','#362c5c','#52386a','#774a72','#9c6271','#bd8172'],sun:['#f4c79a','#e3a883'],halo:'#cf957c',cloud:['#3b3160','#7a4e72'],hill:['#4c3862','#382d54','#282345'],town:['#3b3059','#2c264a','#1f1c39'],win:'#f3c27a',tree:['#1c1b34','#25233f','#15152a'],rail:['#362a42','#4a3850','#241d32'],wood:['#5c4350','#694d58','#4d3846','#3b2b3a'],shade:'#19143a66'};

function sky(c,w,h,hz,P,stars){const n=P.sky.length-1,C=P.sky.map(hex),im=c.createImageData(w,h);
 for(let y=0;y<h;y++){const t=Math.min(n-.001,Math.pow(Math.min(1,y/hz),.9)*n),i=Math.floor(t),f=(t-i-.5)*1.5+.5;for(let x=0;x<w;x++){const q=C[f>(BAY[(y%4)*4+x%4]+.5)/16?i+1:i],k=(y*w+x)*4;im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}}c.putImageData(im,0,0);
 if(stars)for(let i=0;i<46;i++)box(c,rnd(i)*w,rnd(i+70)*hz*.5,1,1,i%4?'#b9aed0':'#fff3dc');
 const sx=Math.round(w*.31),sy=hz-15,r=17;
 for(let y=-34;y<35;y++)for(let x=-34;x<35;x++){const d=Math.hypot(x,y);if(d<34&&d>r&&(BAY[((sy+y)&3)*4+((sx+x)&3)]+.5)/16<(34-d)/26)box(c,sx+x,sy+y,1,1,P.halo)}
 oval(c,sx,sy,r,r,P.sun[1]);oval(c,sx-1,sy-2,r-3,r-4,P.sun[0]);}
/* one cloud on its own small canvas, so that it can drift. s is its size */
const cloud=(P,s)=>make(Math.ceil(46*s)+2,9,d=>{[[0,0,34],[5,-2,20],[-7,2,44],[9,-4,8]].forEach(a=>box(d,(a[0]+7)*s,4+a[1],a[2]*s,2,P.cloud[0]));box(d,0,8,40*s,1,P.cloud[1]);box(d,10*s,6,28*s,1,P.cloud[1])});

function city(c,w,h,hz,P){const ridge=(y,a,f,k)=>{for(let x=0;x<w;x++){const q=Math.round(y-a*(.5+.32*Math.sin(x*.021+k)+.18*Math.sin(x*.057+k*2)));box(c,x,q,1,h-q,f)}};
 ridge(hz+2,20,P.hill[0],1.4);ridge(hz+6,14,P.hill[1],4);
 const lit=(x,y,a,b,n)=>{for(let j=3;j<b-2;j+=4)for(let i=2;i<a-2;i+=3)if(rnd(x*3+i*7+j*13+n)>.62)box(c,x+i,y+j,1,2,P.win)};
 for(let x=-4,i=0;x<w;i++){const a=9+Math.floor(rnd(i+3)*9),b=14+Math.floor(rnd(i+31)*24);box(c,x,hz+12-b,a,b+30,P.town[0]);lit(x,hz+12-b,a,b,1);x+=a+Math.floor(rnd(i+9)*3)}
 /* two tall towers joined by a bridge, and a mast tower, on the right of the view */
 const X=Math.round(w*.74),base=hz+16,f=P.town[1],tw=x=>{[[0,0,13,46],[1,46,11,12],[2,58,9,9],[3,67,7,6],[4,73,5,4]].forEach(q=>{box(c,x+q[0],base-q[1]-q[3],q[2],q[3],f);box(c,x+q[0],base-q[1]-q[3],1,q[3],P.town[0])});box(c,x+6,base-89,1,13,f);for(let j=6;j<70;j+=4)box(c,x+4,base-j,5,1,j%12===6?P.win:P.town[2])};
 tw(X);tw(X+20);box(c,X+12,base-39,9,3,f);box(c,X+15,base-36,1,8,f);
 const K=Math.round(w*(w>300?.60:.52));box(c,K,base-54,3,54,f);oval(c,K+1,base-54,6,4,f);box(c,K-3,base-55,9,1,P.win);box(c,K+1,base-74,1,18,f);
 for(let x=-6,i=0;x<w;i++){const a=12+Math.floor(rnd(i+53)*12),b=6+Math.floor(rnd(i+81)*18);box(c,x,hz+20-b,a,b+40,P.town[2]);lit(x,hz+20-b,a,b,5);x+=a+1}
 for(let x=0,i=0;x<w+10;i++){const r=6+rnd(i+5)*6;oval(c,x,hz+27+rnd(i)*4,r,r*.8,P.tree[0]);oval(c,x-2,hz+24+rnd(i)*4,r*.5,r*.3,P.tree[1]);x+=r*1.25}box(c,0,hz+30,w,h,P.tree[2])}

/* balcony: rail with uprights, a post on the left, the roof edge */
function rail(c,w,h,top,tab,P,own){for(let x=6;x<w;x+=13){box(c,x,top,4,tab-top+6,P.rail[0]);box(c,x,top,1,tab-top+6,P.rail[1]);box(c,x+3,top,1,tab-top+6,P.rail[2])}
 box(c,0,top-5,w,7,P.rail[0]);box(c,0,top-5,w,2,P.rail[1]);box(c,0,top+2,w,1,P.rail[2]);
 [2,w-14].forEach(x=>{box(c,x,0,12,tab+8,P.rail[0]);box(c,x,0,2,tab+8,P.rail[1]);box(c,x+9,0,3,tab+8,P.rail[2])});
 box(c,0,0,w,5,P.rail[0]);box(c,0,5,w,2,P.rail[2]);
 if(own.lights){const L=['#ffd98f','#f4a27a','#ffe9bd'];for(let x=14;x<w-14;x++){const y=8+Math.round(Math.sin(((x-14)%62)/62*Math.PI)*8);box(c,x,y,1,1,'#33284a');if((x-14)%12===6){box(c,x-2,y+1,5,6,L[(x/12|0)%3]+'44');box(c,x-1,y+1,3,4,L[(x/12|0)%3]);box(c,x,y+1,1,1,'#fff8e2')}}}
 if(own.plant)plant(c,w-(w>300?62:44),top-36);if(own.telescope)scope(c,w>300?w/2-116:18,top-36)}
const plant=(c,x,y)=>outline(c,30,34,x,y,'#2b2440',d=>{[[14,4,3,18],[8,8,3,14],[20,7,3,15],[4,13,3,9],[25,14,3,8]].forEach((q,i)=>{for(let j=0;j<q[3];j++)box(d,q[0]+(14-q[0])*(j/q[3])*.7-(j%4<2?2:1),q[1]+j,j%4<2?6:4,1,['#5f8f63','#4c7a57','#77a56f'][i%3])});box(d,8,22,14,9,'#c0694f');box(d,7,21,16,3,'#d6805f');box(d,8,28,14,3,'#a05543')});
const scope=(c,x,y)=>outline(c,34,34,x,y,'#2b2440',d=>{for(let i=0;i<24;i++)box(d,4+i,18-i*.5,2,6,i>18?'#8fb0cf':i<4?'#3f4d70':'#5a76a0');box(d,14,19,3,4,'#d9a65c');for(let i=0;i<12;i++){box(d,15-i*.6,22+i,1,1,'#d9a65c');box(d,15+i*.6,22+i,1,1,'#d9a65c')}});
const mug=(c,x,y)=>outline(c,24,22,x,y,'#3b2a3a',d=>{box(d,2,4,14,15,'#5f86a8');box(d,2,4,3,15,'#7fa5c2');box(d,13,4,3,15,'#4a6c8c');oval(d,9,4,7,2,'#8fb4cf');oval(d,9,4,5,1,'#5d3a30');box(d,16,7,5,2,'#5f86a8');box(d,19,7,2,8,'#5f86a8');box(d,16,13,5,2,'#5f86a8')});
const lantern=(c,x,y)=>{oval(c,x+10,y+16,15,13,'#ffd98f22');outline(c,22,30,x,y,'#2b2440',d=>{box(d,8,0,6,2,'#4b4058');box(d,5,2,12,4,'#5d5070');box(d,5,6,12,16,'#ffe0a0');box(d,9,11,4,9,'#fff6da');box(d,5,6,2,16,'#5d5070');box(d,15,6,2,16,'#5d5070');box(d,3,22,16,4,'#4b4058')})};

function table(c,w,h,top,P,L,own){box(c,0,top,w,h,P.wood[0]);const vx=w/2,vy=top-90;
 for(let y=top;y<h;y++){const k=(y-vy)/(top-vy);for(let i=-14;i<14;i++){const x=vx+i*26*k,x2=vx+(i+1)*26*k;if(x2<0||x>w)continue;box(c,x,y,x2-x+1,1,P.wood[(i+20)%3===0?1:0]);box(c,x,y,1,1,P.wood[3]);if(rnd(i*9+Math.floor(y/3)*31)>.9)box(c,x+4+rnd(y+i)*14*k,y,6+rnd(i+y)*12,1,P.wood[2])}}
 box(c,0,top,w,1,P.wood[1]);box(c,0,top-1,w,1,P.wood[3]);
 /* shadow of a thing that stands on the table: darkest where it touches the wood, then falling away to the right, because the sun is on the left */
 const cast=(x,y,w,n)=>{for(let j=0;j<n;j++){c.globalAlpha=j<2?.62:j<n*.6?.38:.2;box(c,x+j*1.1,y+j,w+j*.9-(j>n-3?2:0),1,'#2b1a33')}for(let k=1;k<n*1.6;k++){c.globalAlpha=k<n*.8?.38:.2;box(c,x+w+k-1,y-Math.max(1,n*.55-k*.3),1,Math.max(1,n*.55-k*.3),'#2b1a33')}c.globalAlpha=1};
 /* laptop: screen, hinge, keyboard */
 const {x,y,w:a,h:b}=L.lap,m=x+a/2;cast(m-a/2-13,y+b+33,a+26,5);box(c,x-1,y-1,a+2,b+3,'#2b2440');box(c,x,y,a,b+2,'#59607d');box(c,x,y,a,1,'#8b93b0');box(c,x+3,y+3,a-6,b-6,'#253457');box(c,x+3,y+3,a-6,1,'#1a2543');box(c,m-1,y+1,2,1,'#a9c2ee');
 for(let j=0;j<28;j++){const q=a/2+2+j*.42;box(c,m-q-1,y+b+2+j,q*2+2,1,'#2b2440');box(c,m-q,y+b+2+j,q*2,1,j<1?'#59607d':'#a9aec6')}box(c,m-a/2-14,y+b+30,a+28,2,'#6d7391');box(c,m-a/2-14,y+b+32,a+28,1,'#2b2440');
 for(let r=0;r<4;r++){const q=a/2-5+r*1.7,n=12;for(let i=0;i<n;i++){const kx=m-q+i*q*2/n;box(c,kx,y+b+5+r*4,q*2/n-1,3,'#474d6b');box(c,kx,y+b+5+r*4,q*2/n-1,1,'#646b8c')}}box(c,m-15,y+b+22,30,6,'#8f95b1');
 const bk=L.books;cast(bk.x+1,bk.y+bk.n*bk.h,bk.w-2,9);
 const n=L.notes;cast(n.x,n.y+n.h+1,n.w,3);box(c,n.x-1,n.y-1,n.w+2,n.h+2,'#4a3850');box(c,n.x,n.y,n.w,n.h,'#f7ead0');box(c,n.x,n.y,n.w,4,'#c0694f');for(let i=3;i<n.w-2;i+=5)box(c,n.x+i,n.y-2,2,4,'#e8e2ee');for(let j=16;j<n.h-2;j+=8)box(c,n.x+4,n.y+j,n.w-8,1,'#dcc8a8');
 const k=L.cat,z=k.w/84;if(own.cushion){cast(k.x+6,k.y+51,72,5);outline(c,96,20,k.x-6,k.y+35,'#3b2440',d=>{oval(d,48,9,45,8,'#8d5a86');oval(d,48,7,42,6,'#a9719e');oval(d,48,6,30,3,'#bb86ae')})}else cast(k.x+7*z,k.y+44*z,68*z,6);
 if(own.mug){cast(L.mug.x+3,L.mug.y+19,12,4);mug(c,L.mug.x,L.mug.y)}if(own.lantern)cast(L.lamp.x+4,L.lamp.y+26,14,4);
 if(P.shade){c.globalCompositeOperation='source-atop';box(c,0,0,w,h,P.shade);c.globalCompositeOperation='source-over';if(own.lantern){c.globalAlpha=.08;[40,29,19].forEach(q=>oval(c,L.lamp.x+11,L.lamp.y+16,q,q*.7,'#ffcf85'));c.globalAlpha=1}c.globalAlpha=.05;[.74,.6,.46].forEach(q=>oval(c,m,y+b+16,a*q,30*q,'#a9c2ee'));c.globalAlpha=1}
 if(own.lantern)lantern(c,L.lamp.x,L.lamp.y)}

/* the cat: curled up, head on its paws. f: 0 or 1 is a breath, awake opens the eyes */
function cat(c,f,awake){c.clearRect(0,0,84,50);const O='#dd9150',D='#b36c38',H='#efb072',W='#fbe6c8',N='#4a2b34';
 outline(c,84,50,0,0,N,d=>{const up=f?1:0;oval(d,50,28-up,29,16+up,O);oval(d,46,20-up,20,6,H);oval(d,54,38,24,5,D);
  [38,46,54,62].forEach((x,i)=>{for(let j=0;j<9-Math.abs(i-1.5);j++)box(d,x+(j>>2),14-up+j+Math.abs(i-1.5)*1.6,3,1,D)});
  oval(d,66,32,12,10,O);oval(d,65,29,9,6,H);
  for(let i=0;i<52;i++){const x=74-i,y=42+Math.round(Math.sin(i/52*3.1)*2);box(d,x,y-3,1,6,i>43?W:Math.floor(i/6)%2?O:D);box(d,x,y-3,1,1,i>43?W:H)}
  tri(d,11,8,10,10,O);tri(d,31,8,10,10,O);tri(d,11,11,5,6,'#d98a86');tri(d,31,11,5,6,'#d98a86');
  oval(d,21,25,17,12,O);oval(d,20,20,11,5,H);oval(d,20,31,10,5,W);[[16,13],[20,12],[24,13]].forEach(p=>box(d,p[0],p[1],2,5,D));box(d,4,24,5,1,D);box(d,5,27,4,1,D);box(d,33,24,5,1,D);box(d,33,27,4,1,D);
  oval(d,12,39,7,3,W);oval(d,27,39,7,3,W)});
 if(awake){[[10,21],[25,21]].forEach(p=>{box(c,p[0],p[1],7,6,N);box(c,p[0]+1,p[1]+1,5,4,'#bcd27a');box(c,p[0]+3,p[1],2,6,N);box(c,p[0]+2,p[1]+1,1,1,'#fff')})}
 else [[10,25],[25,25]].forEach(p=>{box(c,p[0],p[1],1,1,N);box(c,p[0]+1,p[1]+1,5,1,N);box(c,p[0]+6,p[1],1,1,N)});
 box(c,19,28,4,2,'#c9636a');box(c,20,30,1,2,N);box(c,18,32,2,1,N);box(c,21,32,2,1,N)}

/* one book lying flat: top cover, then the spine with bands, and pips for progress */
function book(c,w,h,top,col,p){const [a,hi,lo]=col;for(let j=0;j<top;j++)box(c,(top-j)*.9,j,w-(top-j)*1.8,1,j?hi:lo);
 box(c,0,top,w,h,'#2b1f38');box(c,1,top,w-2,h-1,a);box(c,1,top,w-2,1,hi);box(c,1,top+h-3,w-2,2,lo);[4,w-8].forEach(x=>{box(c,x,top,4,h-1,'#e9b96e');box(c,x,top,4,1,'#ffe0a4');box(c,x,top+h-3,4,2,'#b57f45')});
 const n=10,x=Math.round(w/2-n*2.5);for(let i=0;i<n;i++)box(c,x+i*5,top+h-5,4,2,i<Math.round(p*10)?'#ffe0a4':lo)}

const star=(c,on)=>outline(c,12,12,0,0,on?'#8a5a2c':'#8f8399',d=>{const f=on?'#f3c27a':'#cfc4c9';['.....##.....','.....##.....','....####....','.##########.','..########..','...######...','...######...','..###..###..','..##....##..'].forEach((r,y)=>[...r].forEach((q,x)=>q==='#'&&box(d,x,y+1,1,1,f)));if(on)box(d,5,3,1,3,'#ffeec6')});
const mark={big:d=>[0,1,2].forEach(m=>[0,1,2].forEach(k=>box(d,3+m*9,21-k*8,8,7,(k+m)%3?'#fff1d8':'#f3c27a'))),viz:d=>[22,16,12,8,5].forEach((q,i)=>box(d,2+i*6,28-q,5,q,i?'#fff1d8':'#f3c27a')),fin:d=>[1,2,4,6].forEach((n,x)=>{for(let i=0;i<n;i++)box(d,2+x*7,25-i*4,6,3,i>=n/2&&x?'#f3c27a':'#fff1d8')}),mine:d=>{[[15,4],[26,12],[22,25],[7,25],[3,12]].forEach(p=>{for(let i=0;i<=10;i++)box(d,15+(p[0]-15)*i/10,15+(p[1]-15)*i/10,1,1,'#fff1d8');box(d,p[0]-2,p[1]-2,5,5,'#fff1d8')});box(d,11,11,9,9,'#f3c27a')}};
const icon={mug:d=>mug(d,7,8),plant:d=>plant(d,3,2),lantern:d=>lantern(d,7,4),telescope:d=>scope(d,1,1),lights:d=>{for(let x=2;x<34;x++){const y=8+Math.round(Math.sin((x-2)/32*Math.PI)*10);box(d,x,y,1,1,'#33284a');if(x%8===5){box(d,x-2,y+1,5,7,'#e9a95a');box(d,x-1,y+1,3,5,'#ffe0a4')}}},cushion:d=>outline(d,36,20,0,10,'#3b2440',e=>{oval(e,18,10,16,7,'#8d5a86');oval(e,18,8,14,5,'#a9719e')})};
/* what flies past the balcony, facing right. f counts the frames */
const crow=(c,f)=>outline(c,34,30,0,0,'#6f6192',d=>{const K='#2a2338',H='#473d5e',w=[9,5,-3,-7,-3,5][f%6];
 tri(d,5,13,7,5,K);box(d,5,14,4,3,K);oval(d,14,15,9,3,K);oval(d,23,13,4,3,K);box(d,8,14,12,1,H);box(d,27,13,4,2,'#e0a24a');box(d,24,12,1,1,'#fff');
 for(let j=0,n=Math.abs(w);j<=n;j++){box(d,11-j*.7,w>0?13-j:16+j,8-j*.5,1,j%3===1?H:K)}});
/* a flying figure: o has the colours, and hold draws what is in the hand */
const flyer=(c,f,o)=>outline(c,56,30,0,0,'#2b2440',d=>{const A=f%4;
 for(let i=0;i<24;i++){const y=7+Math.round(Math.sin(i/4+A*1.57)*(24-i)/14)+(24-i)*.08;box(d,1+i,y,1,3+i*.22,i%7<2?o.cape[1]:o.cape[0])}
 box(d,3,18,7,3,o.boot);box(d,6,15,6,3,o.boot);box(d,10,17,9,3,o.leg);box(d,12,14,8,4,o.leg);
 box(d,19,12,12,8,o.suit[0]);box(d,19,12,12,2,o.suit[1]);box(d,18,12,3,8,o.belt);box(d,24,17,8,3,o.sleeve);box(d,31,17,3,3,o.skin);
 box(d,31,13,9,3,o.sleeve);box(d,40,13,4,3,o.skin);
 box(d,30,5,8,8,o.skin);box(d,29,3,9,3,o.hair);box(d,28,4,3,6,o.hair);box(d,35,7,2,2,'#2b2440');o.more(d,A)});
const thor=(c,f)=>flyer(c,f,{cape:['#b5394a','#8c2a40'],boot:'#6b4630',leg:'#5b5470',suit:['#3f5f8c','#6285b5'],belt:'#e2b45e',sleeve:'#8f98b3',skin:'#eab48a',hair:'#d9692f',more:(d,A)=>{
 box(d,31,10,8,3,'#d9692f');box(d,32,13,5,2,'#b9521f');box(d,30,2,7,2,'#a9b2c9');box(d,30,2,7,1,'#dfe5f0');
 box(d,43,14,3,2,'#7a4e30');box(d,46,9,7,12,'#8f99b0');box(d,46,9,7,2,'#d5dcea');box(d,51,11,2,10,'#6b748c');
 [[47,5],[49,3],[48,1]].forEach(([x,y],i)=>box(d,x+(A>1?i%2*2:0),y,2,2,'#ffe58a'));[[48,23],[50,25],[49,27]].forEach(([x,y],i)=>box(d,x-(A>1?i%2*2:0),y,2,2,'#ffe58a'))}});
const hero=(c,f)=>flyer(c,f,{cape:['#c83a3f','#98283a'],boot:'#c83a3f',leg:'#3b62b0',suit:['#3b62b0','#5f88d6'],belt:'#f0c04e',sleeve:'#3b62b0',skin:'#eab48a',hair:'#2b2535',more:d=>{box(d,37,4,2,3,'#2b2535')}});

/* ---------- The fight: Thor meets an armoured villain in an iron mask ----------
   Figures stand upright and face right; flip turns them. (x,y) is the middle of the body at the feet */
const stand=(c,x,y,flip,line,f)=>{c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);outline(c,76,62,-34,-58,line,d=>{d.translate(14,18);f(d)});c.restore()};
const cloak=(d,f,w,n,a,b)=>{for(let j=0;j<n;j++){const q=Math.sin(j/5-f*.9)*j/9;box(d,14-j*.42-q,13+j,w+j*.2,1,a);[3,7].forEach(k=>box(d,14-j*.42-q+k,13+j,1,1,b))}};
/* the hammer: (x,y) is the middle of its head; side 0: handle below, 1: handle to the left, 2: handle to the right, 3: handle above */
const hammer=(d,x,y,side)=>{const G=['#98a3ba','#dfe6f2','#6c768f'];if(side===0||side===3){box(d,x-1,side?y-13:y+3,3,10,'#7a4e30');box(d,x-1,side?y-11:y+6,3,1,'#c79a5a');box(d,x-7,y-4,14,8,G[0]);box(d,x-7,y-4,14,2,G[1]);box(d,x-7,y+2,14,2,G[2]);box(d,x-4,y-4,1,8,G[2]);box(d,x+4,y-4,1,8,G[2])}
 else{box(d,side===1?x-13:x+3,y-1,10,3,'#7a4e30');box(d,side===1?x-9:x+8,y-1,1,3,'#c79a5a');box(d,x-4,y-7,8,14,G[0]);box(d,x-4,y-7,8,2,G[1]);box(d,x+2,y-5,2,12,G[2]);box(d,x-4,y-4,8,1,G[2]);box(d,x-4,y+4,8,1,G[2])}};
/* pose: ready, wind (hammer back), swing (hammer forward), raise (hammer up), empty (hammer thrown), hurt */
const thorUp=(c,x,y,flip,pose,f)=>stand(c,x,y,flip,'#2b2440',d=>{const S='#eab48a',A='#8f98b3',H='#d9692f',h=pose==='hurt';cloak(d,f,11,23,'#b5394a','#8c2a40');
 if(pose==='wind'){hammer(d,3,2,1);box(d,8,10,7,4,A)}
 box(d,14,27,5,7,'#5b5470');box(d,12,33,6,5,'#6b4630');box(d,12,33,6,1,'#c9a98a');box(d,21,27,5,6,'#6c6484');box(d,22,32,7,5,'#6b4630');box(d,22,32,7,1,'#c9a98a');
 box(d,13,14,14,13,'#3f5f8c');box(d,13,14,14,2,'#6285b5');[[16,18],[22,18],[16,22],[22,22]].forEach(p=>{box(d,p[0],p[1],3,3,'#c3cbdb');box(d,p[0]+2,p[1]+2,1,1,'#7f89a2')});box(d,13,25,14,3,'#8a5a38');box(d,18,25,4,3,'#f0c86a');
 box(d,11,12,18,3,'#8a6a52');[12,16,20,24].forEach(k=>box(d,k,14,2,1,'#6d503d'));
 box(d,16,3,11,9,S);box(d,13,4,4,11,H);box(d,13,7,1,8,'#b9521f');box(d,18,9,10,6,H);box(d,20,14,5,4,H);box(d,21,17,3,1,'#f0c86a');box(d,22,9,5,1,h?'#7a3038':'#b9521f');
 box(d,15,0,12,4,'#a9b2c9');box(d,15,0,12,1,'#e6ebf5');box(d,15,3,13,1,'#e2b45e');box(d,25,4,2,3,'#a9b2c9');
 if(h){box(d,20,6,3,1,'#2b2440')}else{box(d,21,6,2,2,'#2b2440');box(d,20,5,4,1,'#b9521f')}
 const arm=(X,Y,n)=>{box(d,X,Y,n,4,A);box(d,X,Y,n,1,'#b9c2d6');box(d,X+n,Y,4,4,S)};
 if(pose==='ready'){hammer(d,34,9,0);arm(25,16,7)}else if(pose==='swing'){hammer(d,48,18,1);arm(25,16,11)}else if(pose==='empty')arm(25,15,10);
 else if(pose==='raise'){hammer(d,26,-10,0);box(d,24,2,4,13,A);box(d,24,2,1,13,'#b9c2d6');box(d,24,-2,5,4,S)}
 else if(h){hammer(d,33,30,3);box(d,25,16,4,8,A);box(d,26,23,4,3,S)}else{box(d,24,15,4,7,A)}
 if(pose!=='wind'){box(d,10,15,4,8,A);box(d,10,22,4,3,S)}});
/* pose: cross (arms folded), aim (one fist forward), guard (both arms up), hurt. jet: fire under the boots */
const villain=(c,x,y,flip,pose,f,jet)=>stand(c,x,y,flip,'#1d1a2c',d=>{const M='#8d97a6',L='#c9d1dc',K='#5c6575',G='#3f7a55',g2='#2c5a41',h=pose==='hurt';cloak(d,f,12,25,G,g2);
 if(jet)[[13,38],[23,37]].forEach(([X,Y],i)=>{box(d,X,Y,4,2+(f+i)%2,'#ffe7a0');box(d,X+1,Y+2,2,3+(f+i)%3,'#f09a4a')});
 [[14,27,12,33],[21,27,22,32]].forEach(q=>{box(d,q[0],q[1],5,7,M);box(d,q[0],q[1],2,7,L);box(d,q[0],q[1]+3,5,1,K);box(d,q[2],q[3],6,5,M);box(d,q[2],q[3],6,1,L);box(d,q[2],q[3]+4,6,1,K)});
 box(d,13,14,14,16,G);box(d,13,14,14,1,'#5a9a70');[15,19,24].forEach(k=>box(d,k,24,1,6,g2));box(d,13,23,14,3,'#7a5230');box(d,18,22,5,4,'#f0c86a');box(d,20,23,1,2,'#7a5230');
 oval(d,20,8,9,8,G);box(d,11,8,4,7,G);box(d,12,9,1,6,g2);box(d,16,3,11,11,M);box(d,16,3,11,1,L);box(d,16,3,1,11,K);box(d,26,4,1,9,K);
 box(d,18,6,3,2,'#1d1a2c');box(d,23,6,3,2,'#1d1a2c');if(!h){box(d,19,6,1,1,'#b6ff9a');box(d,24,6,1,1,'#b6ff9a')}box(d,21,8,2,2,K);box(d,19,11,7,1,'#1d1a2c');[20,22,24].forEach(k=>box(d,k,10,1,3,K));
 box(d,15,0,13,3,'#d9a94e');box(d,15,0,13,1,'#ffe2a0');[15,19,23,27].forEach(k=>box(d,k-(k===27?1:0),-3,2,3,'#d9a94e'));
 [[13,13],[25,13]].forEach(p=>{box(d,p[0],p[1],4,4,'#d9a94e');box(d,p[0]+1,p[1]+1,1,1,'#ffe2a0')});
 const arm=(X,Y,n)=>{box(d,X,Y,n,4,M);box(d,X,Y,n,1,L);for(let k=3;k<n;k+=3)box(d,X+k,Y,1,4,K);box(d,X+n,Y-1,5,6,L);box(d,X+n,Y+3,5,2,K)};
 if(pose==='cross'){arm(14,17,10);box(d,15,20,11,2,K)}else if(pose==='aim'){arm(26,16,8);box(d,9,16,4,8,M);box(d,9,23,4,4,L)}else if(pose==='guard'){arm(25,12,6);arm(25,18,6)}else{box(d,27,10,7,4,M);box(d,33,8,4,5,L);box(d,6,13,7,4,M);box(d,4,11,4,5,L)}});
/* effects */
const ray=(c,x,y,X,Y,f,a,b,z)=>{const n=Math.max(2,Math.round(Math.hypot(X-x,Y-y)/7));let px=x,py=y;for(let i=1;i<=n;i++){const k=i/n,o=i===n?0:(rnd(i*7+f*13)-.5)*z,qx=x+(X-x)*k+(Math.abs(Y-y)>Math.abs(X-x)?o:0),qy=y+(Y-y)*k+(Math.abs(Y-y)>Math.abs(X-x)?0:o),m=Math.ceil(Math.max(Math.abs(qx-px),Math.abs(qy-py)));for(let j=0;j<=m;j++){const u=px+(qx-px)*j/m,v=py+(qy-py)*j/m;box(c,u-1,v-1,4,4,a+'88');box(c,u,v,2,2,b)}px=qx;py=qy}};
const burst=(c,x,y,r,a,b)=>{for(let i=0;i<8;i++){const q=i*Math.PI/4,R=i%2?r*.7:r;for(let j=2;j<R;j+=1.5)box(c,x+Math.cos(q)*j-1,y+Math.sin(q)*j-1,j<R*.6?3:2,j<R*.6?3:2,j<R*.6?b:a)}box(c,x-2,y-2,5,5,'#fffdf0')};
const bits=(c,x,y,t,a,n)=>{for(let i=0;i<n;i++){const q=rnd(i*5)*6.3,v=8+rnd(i*9)*16;if(t<.3+rnd(i)*.5)box(c,x+Math.cos(q)*v*t*2,y+Math.sin(q)*v*t*2+t*t*22,2,2,i%3?a:'#fffdf0')}};
const puff=(c,x,y,r,a)=>{c.globalAlpha=a;oval(c,x,y,r,r*.75,'#4b4460');oval(c,x-r*.25,y-r*.2,r*.55,r*.35,'#7d7594');c.globalAlpha=1};
/* T: seconds since the start, W and H: the size of the sky, base: where the feet are. Thor comes from the right, and wins */
const FIGHT=21;
function fight(c,W,H,base,T){const f=Math.floor(T*6),mid=W/2,gap=Math.min(44,W*.25),e=(a,b)=>Math.min(1,Math.max(0,(T-a)/(b-a))),ease=k=>k*k*(3-2*k),in_=(a,b)=>T>=a&&T<b,bob=(k)=>Math.round(Math.sin(T*2.4+k)*1.6);
 const tx=mid+gap,vx=mid-gap,chest=base-21;
 /* 1. Thor flies in. 2. the villain rises from the left */
 if(T<2.6){const k=e(0,2.6);c.save();c.translate(Math.round(W+56-(W+56-tx-26)*k),base-34+Math.round(Math.sin(T*3)*2));c.scale(-1,1);thor(c,Math.floor(T*6));c.restore()}
 const clash=in_(8.6,11),near=clash?ease(Math.min(e(8.6,9.1),1-e(10.6,11))):0,kick=in_(11.9,13)?ease(e(11.9,12.15))*(1-e(12.6,13))*13:0,hit=Math.floor((T-9.1)/.5),beat=(T-9.1)%.5;
 const X1=tx-near*(gap-17)+kick,Y1=base+bob(0),X2=vx+near*(gap-17),Y2=base+bob(2);
 /* dark cloud for the lightning */
 const dark=Math.min(e(13,13.8),1-e(17,18));if(dark>0){c.globalAlpha=dark;[[0,0,24,6],[-14,3,16,5],[15,3,17,5],[3,-4,14,5]].forEach(q=>oval(c,tx-6+q[0],base-60+q[1],q[2],q[3],'#3a3350'));[[-4,-4,12,2],[10,0,8,2]].forEach(q=>oval(c,tx-6+q[0],base-60+q[1],q[2],q[3],'#5b5278'));c.globalAlpha=1}
 /* the villain */
 if(in_(1.6,18.2)){const k=ease(e(1.6,3.2)),q=e(16,18.2),fall=in_(15.1,16),x=(-40+(X2+40)*k)*(T<16?1:0)+(T<16?0:vx-10-(vx+70)*q*q),y=Y2+(1-k)*16+(fall?e(15.1,15.5)*7:0)+(T>=16?7-q*q*46:0);
  let p=T<4.3?'cross':in_(4.3,5.7)||in_(11.2,12.4)?'aim':in_(6.2,8.2)?'guard':clash&&T>9.1&&T<10.6?(hit===1?'aim':'guard'):T>=14.9?'hurt':'cross';
  if(T>=15)for(let i=0;i<5;i++){const a=(T*1.3+i/5)%1;puff(c,x-4+(T>=16?a*34:rnd(i)*10-5),y-26-a*12+(T>=16?a*16:0),2+a*5,.7*(1-a))}
  villain(c,x-(fall?6:0),y,T>=16.2,p,f,T<3.4||T>=16)}
 /* Thor on his feet, in the air */
 const away=in_(6.2,8);if(in_(2.6,18.6)){const p=in_(5,5.9)?'swing':in_(5.9,6.2)?'wind':away?'empty':clash&&T>9.1&&T<10.6?(hit===1?'ready':beat<.16?'wind':'swing'):in_(11.9,13)?'hurt':in_(13.2,14.6)?'raise':in_(14.6,15.5)?'swing':'ready';thorUp(c,X1,Y1,true,p,f)}
 /* 3. green bolt, knocked away by the hammer */
 if(in_(4.5,5.2)){const k=e(4.5,5.2),x=vx+26+(tx-26-vx-26)*k;oval(c,x,chest,6,4,'#4fae5f');oval(c,x+1,chest,4,2,'#d8ffc4');for(let i=1;i<4;i++)box(c,x-5-i*5,chest+(i+f)%3-1,4,2,'#7fd67f')}
 if(in_(4.3,4.5))oval(c,vx+27,chest,3,3,'#b6ff9a');if(in_(5.2,5.7)){const k=e(5.2,5.7);burst(c,tx-27,chest,5+k*6,'#7fd67f','#f3ffe0');bits(c,tx-27,chest-k*8,k,'#8fe08a',10)}
 /* 4. the hammer is thrown, hits a shield and comes back */
 if(away){const go=e(6.2,6.9),back=e(7.1,8),k=T<7.1?go:1-back,x=vx+38+(tx-26-vx-38)*(1-k),y=chest-Math.sin(k*3.14)*9;hammer(c,x,y,[0,1,3,2][Math.floor(T*12)%4]);for(let i=1;i<4;i++)box(c,x+(T<7.1?8+i*4:-8-i*4),y+(i%2?2:-2),3,1,'#ffe9b0')}
 if(in_(6.3,8.2)){const a=Math.min(e(6.3,6.5),1-e(7.9,8.2));for(let q=-1.25;q<=1.25;q+=.09){const r=25+(in_(6.9,7.3)?1:0);box(c,vx+4+Math.cos(q)*r,chest+Math.sin(q)*r,a>.6?3:2,2,Math.floor(q*9+f)%3?'#7fd67f':'#e2ffd2')}}
 if(in_(6.9,7.4)){const k=e(6.9,7.4);burst(c,vx+31,chest,6+k*6,'#ffe58a','#fffbe0');bits(c,vx+31,chest,k,'#b6ff9a',10)}
 /* 5. three blows, close up */
 if(in_(9.1,10.6)&&beat>.14&&beat<.44){const y=chest+[-5,4,-2][hit];burst(c,mid,y,5+beat*16,hit===1?'#7fd67f':'#ffcf6a','#fff3c0');bits(c,mid,y,beat*2,'#ffe58a',8)}
 /* 6. a blast throws Thor back */
 if(in_(11.4,12.2)){const k=e(11.4,11.6);ray(c,vx+23,chest,vx+23+(X1-10-vx-23)*k,chest,Math.floor(T*4),'#4fae5f','#e2ffd2',5);if(T>11.7)burst(c,X1-8,chest,9,'#7fd67f','#f3ffe0')}
 /* 7. lightning to the hammer, then to the villain */
 if(in_(13.7,14.6)){const hx=tx-12,hy=Y1-54;ray(c,hx+5,base-58,hx,hy+4,Math.floor(T*3),'#8fc3ff','#fffbe0',8);burst(c,hx,hy+4,7+(T-13.7)*4,'#a9d2ff','#fffbe0')}
 if(in_(14.7,15.5)){const k=e(14.7,14.85);ray(c,tx-30,chest,tx-30+(vx+12-tx+30)*k,chest-3,Math.floor(T*3),'#8fc3ff','#fffbe0',14);if(k===1)burst(c,vx+10,chest-3,12,'#a9d2ff','#fffbe0')}
 if(in_(14.85,16))bits(c,vx,chest,e(14.85,16),'#c9d1dc',14);
 /* 8. Thor flies on */
 if(T>=18.6){const k=e(18.6,FIGHT);c.save();c.translate(Math.round(tx+26-(tx+90)*k*k),base-34-Math.round(k*10));c.scale(-1,1);thor(c,Math.floor(T*6));c.restore()}}
return{LIGHT,DUSK,cloud,crow,thor,hero,fight,FIGHT,sky,city,rail,table,cat,book,star,mark,icon,make,box}})();
