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
 oval(c,sx,sy,r,r,P.sun[1]);oval(c,sx-1,sy-2,r-3,r-4,P.sun[0]);
 const cloud=(x,y,s)=>{[[0,0,34],[5,-2,20],[-7,2,44],[9,-4,8]].forEach(a=>box(c,x+a[0]*s,y+a[1],a[2]*s,2,P.cloud[0]));box(c,x-7*s,y+4,40*s,1,P.cloud[1]);box(c,x+3*s,y+2,28*s,1,P.cloud[1])};
 cloud(w*.05,hz*.40,1);cloud(w*.48,hz*.24,1.3);cloud(w*.76,hz*.50,1);cloud(w*.20,hz*.68,.8);if(w>300)cloud(w*.62,hz*.72,.7)}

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
return{LIGHT,DUSK,crow,thor,hero,sky,city,rail,table,cat,book,star,mark,icon,make,box}})();
