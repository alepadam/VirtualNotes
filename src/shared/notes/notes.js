/* notewithliqi notes design: behaviour. Needs scenes.js; three-r128 is optional (without it the 3D view is left out).
   NL2.page({subject:'viz', ch:3})   background, light/dim, text size, section list, progress tower, "Got it" buttons
   NL2.stage('#open','viz3')         the 3D opening of a chapter
   NL2.quiz('#game',[{q,a:[..],ok:0,why}])   one question at a time, with an explanation
   NL2.plot('#chart',w=>svgText)     a flat chart, redrawn at the width it is given;  NL2.svg(w,h,body,label)
   NL2.wipe('#wipe','#range')        drag to compare two pictures */
(function(){
const $=s=>typeof s==='string'?document.querySelector(s):s,$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),store={get(k){try{return localStorage.getItem('nl2-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('nl2-'+k,v)}catch{}}};
const press=(btns,b)=>btns.forEach(x=>x.setAttribute('aria-pressed',x===b)),dim=()=>root.dataset.mode==='dim';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const listeners=[];const onLook=f=>listeners.push(f);
new MutationObserver(()=>listeners.forEach(f=>f())).observe(root,{attributes:true,attributeFilter:['data-mode','data-subject','data-ch']});

/* ---------- Flat charts ---------- */
const draws=new Map(),ro=new ResizeObserver(es=>es.forEach(e=>{const w=e.contentRect.width|0;if(e.target._w!==w){e.target._w=w;const d=draws.get(e.target);d&&d()}}));
const plot=(s,fn)=>{const el=$(s);el.classList.add('n-plot');const d=()=>{const w=el.clientWidth;if(w)el.innerHTML=fn(w)};draws.set(el,d);ro.observe(el);return d};
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

/* ---------- Background: a few large, soft shapes, lit from above. Drawn once. ---------- */
const BACK={viz1:'disc sunk disc',viz2:'lantern step lantern',viz3:'lens lens ball',viz4:'tile tile slab',viz5:'pie post pie',viz6:'A g R',viz7:'hill hill book',viz8:'brick brick tower',
 big1:'cube ball drum',big2:'rack rack cube',big3:'folder folder slab',big4:'cube slab cube',big5:'brick slab cube',big6:'rack ball drum',
 mine1:'drum slab cube',mine2:'pipe cube pipe',mine3:'star slab star',mine4:'ball ball ball',mine5:'step cube step',mine6:'tile sunk tile',mine7:'gap gap cube',mine8:'tower step tower',mine9:'brick slab cube',mine10:'pipe tile pipe',mine11:'hill sunk hill',mine12:'ball coin ball',
 fin1:'step disc step',fin2:'slab tower slab',fin3:'coins coins coin',fin4:'post step post',fin5:'cube coin tower',fin6:'coin ball coins',
 fin7:'coin ball drum',fin8:'cube slab cube',fin9:'tile coins tile',fin10:'coins step coin',fin11:'book slab book'};
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=c=>{probe.fillStyle=c;probe.fillRect(0,0,1,1);return[...probe.getImageData(0,0,1,1).data].slice(0,3)};
let back;const paint=()=>{if(!back)return;const cx=back.getContext('2d'),w=innerWidth,h=innerHeight*1.15,d=Math.min(devicePixelRatio||1,2);back.width=w*d;back.height=h*d;cx.setTransform(d,0,0,d,0,0);
 const g=rgb(getComputedStyle(document.body).backgroundColor),k=dim()?1.1:1,T=v=>`rgb(${g.map(x=>Math.max(0,Math.min(255,x+v*k))).join(' ')})`,top=T(dim()?16:9),mid=T(dim()?6:-7),low=T(dim()?-7:-20),sh=dim()?'#0007':`rgb(${g.map(x=>x*.45).join(' ')} / .26)`;
 const F=(p,c)=>{cx.fillStyle=c;cx.beginPath();p.forEach((a,i)=>i?cx.lineTo(...a):cx.moveTo(...a));cx.closePath();cx.fill()};
 const E=(x,y,a,b,c)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,a,b,0,0,7);cx.fill()};
 const grad=(x,y,r,a,b)=>{const q=cx.createRadialGradient(x-r*.35,y-r*.5,r*.1,x,y,r*1.15);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const under=(x,y,a,b)=>{cx.save();cx.filter='blur(12px)';E(x+a*.16,y+b*.35,a*1.05,b*1.1,sh);cx.restore()};
 const box=(x,y,a,b,z,q)=>{if(!q)under(x,y,(a+b)*.8,(a+b)*.4);const A=[x-a,y-a/2],B=[x+b,y-b/2],D=[x+b-a,y-(a+b)/2],u=p=>[p[0],p[1]-z];F([A,[x,y],u([x,y]),u(A)],mid);F([[x,y],B,u(B),u([x,y])],low);F([u([x,y]),u(B),u(D),u(A)],top)};
 const drum=(x,y,a,z,q)=>{if(!q)under(x,y,a,a/2);const l=cx.createLinearGradient(x-a,0,x+a,0);l.addColorStop(0,mid);l.addColorStop(1,low);cx.fillStyle=l;cx.beginPath();cx.ellipse(x,y,a,a/2,0,0,Math.PI);cx.lineTo(x-a,y-z);cx.lineTo(x+a,y-z);cx.fill();E(x,y-z,a,a/2,top)};
 const O={cube:(x,y,s)=>box(x,y,s*.5,s*.5,s*.55),slab:(x,y,s)=>box(x,y,s*.6,s*.8,s*.14),tile:(x,y,s)=>box(x,y,s*.5,s*.75,s*.2),tower:(x,y,s)=>[0,1,2].forEach(i=>box(x,y-i*s*.36,s*(.42-i*.02),s*(.42-i*.02),s*.3,i)),
  drum:(x,y,s)=>drum(x,y,s*.55,s*.6),disc:(x,y,s)=>drum(x,y,s*.75,s*.14),coin:(x,y,s)=>{drum(x,y,s*.6,s*.12);E(x,y-s*.12,s*.44,s*.22,mid);E(x,y-s*.1,s*.43,s*.21,top)},coins:(x,y,s)=>{for(let i=0;i<5;i++)drum(x+Math.sin(i*2)*3,y-i*s*.16,s*.5,s*.12,i)},
  sunk:(x,y,s)=>{E(x,y,s*.75,s*.38,low);E(x+2,y+s*.07,s*.7,s*.33,mid)},ball:(x,y,s)=>{under(x,y,s*.5,s*.2);E(x,y-s*.42,s*.55,s*.55,grad(x,y-s*.42,s*.55,top,low))},lens:(x,y,s)=>{cx.globalAlpha=.5;drum(x-s*.35,y,s*.62,s*.09);drum(x+s*.35,y+s*.08,s*.62,s*.09,1);cx.globalAlpha=1},
  lantern:(x,y,s)=>{under(x,y,s*.4,s*.16);F([[x-s*.05,y],[x+s*.05,y],[x+s*.05,y-s*.6],[x-s*.05,y-s*.6]],low);E(x,y-s*.95,s*.46,s*.52,grad(x,y-s*.95,s*.5,top,low))},step:(x,y,s)=>[2,1,0].forEach(i=>box(x+(i-1)*s*.42,y-(i-1)*s*.21,s*.6,s*.4,s*.18*(i+1),i!==2)),
  post:(x,y,s)=>[.9,.6,.35].forEach((q,i)=>box(x+i*s*.42,y+i*s*.21,s*.18,s*.18,s*q,i)),pie:(x,y,s)=>{drum(x,y,s*.75,s*.18);cx.fillStyle=mid;cx.beginPath();cx.moveTo(x,y-s*.18);cx.ellipse(x,y-s*.18,s*.75,s*.375,0,-1.2,.2);cx.fill()},
  hill:(x,y,s)=>{under(x,y,s*.8,s*.25);F([[x-s*.9,y],[x-s*.1,y-s*.95],[x+s*.12,y+s*.12]],mid);F([[x-s*.1,y-s*.95],[x+s*.12,y+s*.12],[x+s*.85,y-s*.12]],low)},book:(x,y,s)=>{under(x,y,s*.9,s*.3);F([[x,y],[x-s,y-s*.3],[x-s*.9,y-s*.62],[x,y-s*.34]],top);F([[x,y],[x+s,y-s*.3],[x+s*.9,y-s*.62],[x,y-s*.34]],mid)},
  brick:(x,y,s)=>{box(x,y,s*.5,s*.9,s*.34);for(let i=0;i<3;i++)for(let j=0;j<2;j++)drum(x-s*.25*j-s*.12+i*s*.29+s*.14,y-s*.34-s*.02-(i*.145+j*.125)*s-s*.03,s*.09,s*.08,1)},rack:(x,y,s)=>[0,1,2,3].forEach(i=>box(x,y-i*s*.27,s*.42,s*.55,s*.2,i)),
  folder:(x,y,s)=>[2,1,0].forEach(i=>box(x+i*s*.2,y-i*s*.1,s*.7,s*.07,s*.55,i!==2)),pipe:(x,y,s)=>{for(let i=5;i>=0;i--)drum(x-s*.7+i*s*.26,y-i*s*.13,s*.26,s*.3,i!==5)},star:(x,y,s)=>{for(let i=0;i<5;i++){const a=i/5*6.283-1.57;box(x+Math.cos(a)*s*.75,y+Math.sin(a)*s*.42,s*.17,s*.17,s*.16)}box(x,y,s*.3,s*.3,s*.3)},
  gap:(x,y,s)=>{for(let i=2;i>=0;i--)for(let j=0;j<2;j++)if(i!==1||j)box(x+i*s*.4-j*s*.4,y-i*s*.2-j*s*.2+j*s*.4,s*.32,s*.32,s*.28);else E(x+s*.4,y-s*.32,s*.24,s*.1,low)}};
 const letter=(t,x,y,s)=>{cx.font=`600 ${s*1.9}px Literata,Georgia,serif`;cx.textAlign='center';cx.save();cx.filter='blur(9px)';cx.fillStyle=sh;cx.fillText(t,x+12,y+14);cx.restore();for(let i=9;i>0;i--){cx.fillStyle=low;cx.fillText(t,x+i*.7,y+i)}cx.fillStyle=top;cx.fillText(t,x,y)};
 const key=(root.dataset.subject||'viz')+(root.dataset.ch||1),L=(BACK[key]||'cube ball slab').split(' '),cell=w<700?190:250,seed=[...key].reduce((a,c)=>a*7+c.charCodeAt(0),1)%97;let n=seed;
 for(let y=cell*.45,r=0;y<h+80;y+=cell*.72,r++)for(let x=(r%2?.05:.5)*cell;x<w+cell*.4;x+=cell){n++;const s=(w<700?44:62)*(.75+rnd(n)*.6),X=x+(rnd(n+50)-.5)*cell*.3,Y=y+(rnd(n+90)-.5)*cell*.25,t=L[Math.floor(rnd(n+7)*L.length)];O[t]?O[t](X,Y,s):letter(t,X,Y+s*.4,s)}
};

/* ---------- 3D opening ---------- */
const TINT={viz:['#cdc7d6','#5a5368'],big:['#d9cdb8','#5f5540'],mine:['#bed0cd','#41575a'],fin:['#c6d2ba','#4c5a42']};
function stage(sel,key){const el=$(sel),T=window.THREE;el.classList.add('n-stage');
 el.innerHTML='<div class="n-head"><h2></h2><small>Drag the picture to turn it</small></div><div class="n-view" tabindex="0" role="img"></div><div class="n-pick" role="group" aria-label="Change the picture"></div><p class="say" aria-live="polite"></p>';
 const view=$('.n-view',el)||el.querySelector('.n-view'),picks=el.querySelector('.n-pick'),say=el.querySelector('.say'),hint=el.querySelector('small');let S,state=0,parts=[],pts=[],turn=-.42,tilt=.62,raf=0,t0=0,renderer,scene,cam,sun,floor,moving=false;
 try{if(!T)throw 0;renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch{renderer=null;view.hidden=true;hint.hidden=true}
 if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;view.append(renderer.domElement);
  scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,1,200);scene.add(scene.hemi=new T.HemisphereLight('#ffffff','#b9b2c6',.72));sun=new T.DirectionalLight('#fff6ea',.62);sun.position.set(-7,16,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;const q=sun.shadow.camera;q.left=q.bottom=-11;q.right=q.top=11;q.far=50;scene.add(sun);
  floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=-.31;floor.receiveShadow=true;scene.add(floor)}
 const geo={};const shape=k=>{if(geo[k])return geo[k];const a=k.split(':');return geo[k]=a[0]==='box'?new T.BoxGeometry(1,1,1):a[0]==='cyl'?new T.CylinderGeometry(1,1,1,40):a[0]==='ball'?new T.SphereGeometry(.5,32,22):a[0]==='cone'?new T.ConeGeometry(1,1,40):wedge(+a[1],+a[2])};
 const wedge=(st,sz)=>{const s=new T.Shape(),g=.012;s.moveTo(0,0);s.absarc(0,0,1,(st+g/2)*Math.PI*2,(st+sz-g/2)*Math.PI*2,false);s.lineTo(0,0);const e=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:32});e.rotateX(-Math.PI/2);e.translate(0,-.5,0);return e};
 const colour=c=>{const s=root.dataset.subject||'viz';return new T.Color(c==='neutral'?TINT[s][dim()?1:0]:c).convertSRGBToLinear()};
 const goal=(i,s)=>{const a=S.at(i,s);return{p:[a.p[0],a.p[1]+(a.mid?0:a.s[1]/2),a.p[2]],s:a.s,r:a.r||[0,0,0],c:colour(a.c),o:a.o??1,l:a.l||'',low:a.low,lz:a.lz,lp:a.lp}};
 const put=(m,a)=>{m.position.set(...a.p);m.scale.set(...a.s);m.rotation.set(...a.r);m.material.color.copy(a.c);m.material.opacity=a.o;m.material.transparent=a.o<.995;m.visible=a.o>.02;m.castShadow=a.o>.5};
 const draw=()=>{if(!renderer||!S)return;const w=view.clientWidth,h=view.clientHeight;if(!w)return;if(renderer._w!==w||renderer._h!==h){renderer.setSize(w,h,false);renderer._w=w;renderer._h=h}
  const asp=w/h,X=[Math.cos(turn),0,-Math.sin(turn)],Z=[Math.sin(turn)*Math.cos(tilt),Math.sin(tilt),Math.cos(turn)*Math.cos(tilt)],Y=[-Math.sin(turn)*Math.sin(tilt),Math.cos(tilt),-Math.cos(turn)*Math.sin(tilt)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  /* Fit every state of the scene in the view, whatever the angle, so nothing is ever cut off and the size stays the same between states */
  const kx=.2309*asp*.92,ky=.2309*.86,P=pts.map(q=>[dot(q,X),dot(q,Y),dot(q,Z)]);let ox=0,oy=0,dist=30;for(let n=0;n<6;n++){dist=0;P.forEach(q=>dist=Math.max(dist,q[2]+Math.abs(q[0]-ox)/kx,q[2]+Math.abs(q[1]-oy)/ky));let a=9,b=-9,c=9,d=-9;P.forEach(q=>{const f=dist-q[2],u=(q[0]-ox)/f,v=(q[1]-oy)/f;a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)});ox+=(a+b)/2*dist*.8;oy+=(c+d)/2*dist*.8}
  const at=[0,1,2].map(n=>X[n]*ox+Y[n]*oy);cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(...at.map((q,n)=>q+Z[n]*dist));cam.lookAt(...at);renderer.render(scene,cam);
  const v=new T.Vector3(),put2=[];parts.forEach(m=>{const s=m._tag;if(!s)return;const a=m._to;s.hidden=moving||!a.l;if(s.hidden)return;a.lp?v.set(...a.lp).project(cam):v.set(a.p[0],a.low?a.p[1]:a.p[1]+(a.lz?0:a.s[1]/2+.12),a.p[2]+(a.low||a.lz?a.s[2]/2+.05:0)).project(cam);const x=Math.max(s.offsetWidth/2+2,Math.min(w-s.offsetWidth/2-2,(v.x+1)/2*w));const W=s.offsetWidth/2,H=s.offsetHeight;put2.push({s,x,W,H,y:(1-v.y)/2*h+(a.low?H*.1:a.lz?-H/2:-H),many:a.l.length>1})});
  /* Labels never cover each other: a label that would, moves up until it is clear */
  const set=[];put2.sort((a,b)=>b.y-a.y).forEach(t=>{if(t.many)for(let n=0;n<12;n++){const c=set.find(q=>q.many&&Math.abs(q.x-t.x)<q.W+t.W+1&&t.y<q.y+q.H&&q.y<t.y+t.H);if(!c)break;t.y=c.y-t.H-1}set.push(t);t.s.style.transform=`translate(${t.x-t.W}px,${Math.max(-14,t.y)}px)`})};
 const step=t=>{const k=calm.matches?1:Math.min(1,(t-t0)/650),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;parts.forEach(m=>{const a=m._from,b=m._to,mix=(x,y)=>x.map((q,i)=>q+(y[i]-q)*e);put(m,{p:mix(a.p,b.p),s:mix(a.s,b.s),r:mix(a.r,b.r),c:a.c.clone().lerp(b.c,e),o:a.o+(b.o-a.o)*e})});moving=k<1;draw();raf=k<1?requestAnimationFrame(step):0};
 const tags=()=>parts.forEach(m=>{if(m._to.l&&!m._tag){m._tag=document.createElement('span');view.append(m._tag)}if(m._tag){m._tag.textContent=m._to.l;m._tag.className=m._to.l.length>1?'pill':''}});
 const go=s=>{state=s;press([...picks.children],picks.children[s]);say.textContent=S.states[s][1];view.setAttribute('aria-label',S.title+'. '+S.states[s][1]);if(!renderer)return;cancelAnimationFrame(raf);parts.forEach((m,i)=>{m._from={p:m.position.toArray(),s:m.scale.toArray(),r:[m.rotation.x,m.rotation.y,m.rotation.z],c:m.material.color.clone(),o:m.visible?m.material.opacity:0};m._to=goal(i,s)});tags();t0=performance.now();raf=requestAnimationFrame(step)};
 const set=k=>{S=NL_SCENES[k];state=0;turn=S.turn??-.42;tilt=S.tilt??.62;pts=[];S.states.forEach((_,s)=>{for(let i=0;i<S.n;i++){const a=S.at(i,s);if(a.o===0||a.s[0]<.02)continue;const k=(typeof S.shape==='function'?S.shape(i):S.shape),R=/cyl|cone|pie/.test(k)?1:.5,lie=a.mid,c=Math.cos(a.r?a.r[1]:0),q=Math.sin(a.r?a.r[1]:0);if(lie)continue;[-1,1].forEach(x=>[-1,1].forEach(z=>[0,1].forEach(y=>{const dx=x*a.s[0]*R,dz=z*a.s[2]*R;pts.push([a.p[0]+dx*c+dz*q,a.p[1]+y*a.s[1],a.p[2]-dx*q+dz*c])})))}});el.querySelector('h2').textContent=S.title;picks.innerHTML=S.states.map((b,i)=>`<button type="button" aria-pressed="${!i}">${esc(b[0])}</button>`).join('');say.textContent=S.states[0][1];view.setAttribute('aria-label',S.title+'. '+S.states[0][1]);if(!renderer)return;cancelAnimationFrame(raf);moving=false;
  parts.forEach(m=>{scene.remove(m);m.material.dispose();m._tag&&m._tag.remove()});parts=[...Array(S.n).keys()].map(i=>{const m=new T.Mesh(shape(typeof S.shape==='function'?S.shape(i):S.shape),new T.MeshStandardMaterial({roughness:.72,metalness:0}));m.receiveShadow=true;m._to=goal(i,0);put(m,m._to);scene.add(m);return m});tags();draw()};
 picks.onclick=e=>{const b=e.target.closest('button');b&&go([...picks.children].indexOf(b))};
 let px=null,py=0;view.onpointerdown=e=>{px=e.clientX;py=e.clientY;view.setPointerCapture(e.pointerId)};view.onpointermove=e=>{if(px===null)return;turn-=(e.clientX-px)*.008;if(e.pointerType==='mouse')tilt=Math.max(.15,Math.min(1.35,tilt+(e.clientY-py)*.006));px=e.clientX;py=e.clientY;raf||draw()};view.onpointerup=view.onpointercancel=()=>px=null;
 view.onkeydown=e=>{const d={ArrowLeft:-.15,ArrowRight:.15}[e.key];if(d){turn+=d;e.preventDefault();raf||draw()}};
 const look=()=>{if(!renderer||!S)return;scene.hemi.intensity=dim()?.55:.72;floor.material.opacity=dim()?.4:.16;parts.forEach((m,i)=>{m._to=goal(i,state);if(!raf)put(m,m._to)});draw()};onLook(look);
 new ResizeObserver(()=>raf||draw()).observe(view);document.fonts&&document.fonts.ready.then(()=>raf||draw());set(key);look();return{set,go}}

/* ---------- One question at a time ---------- */
const TICK='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 8.5 6.2 13 14 3.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg> ',CROSS='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="2.6"/></svg> ';
function quiz(sel,items){const el=$(sel);el.classList.add('n-quiz');const box=document.createElement('div');el.append(box);let n=0,score=0;
 const show=()=>{const it=items[n];let tried=false;box.innerHTML=`<p class="q">${esc(it.q)}</p>${it.pic||''}<div class="n-pick">${it.a.map(a=>`<button type="button">${esc(a)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="bar"><span>Question ${n+1} of ${items.length}</span></div>`;const B=$$('.n-pick button',box),fb=box.querySelector('.fb');
  B.forEach((b,i)=>b.onclick=()=>{if(i===it.ok){if(!tried)score++;b.classList.add('good');b.innerHTML=TICK+esc(it.a[i]);fb.innerHTML=`<b>Right.</b> ${esc(it.why)}`;B.forEach(x=>x.disabled=x!==b);B.forEach(x=>x.onclick=null);const nx=document.createElement('button');nx.type='button';nx.className='n-btn main';nx.textContent=n+1<items.length?'Next question':'See my score';nx.onclick=()=>{n++;n<items.length?show():end()};box.querySelector('.bar').append(nx)}else{tried=true;b.classList.add('bad');b.innerHTML=CROSS+esc(it.a[i]);b.disabled=true;fb.innerHTML=`<b>Not quite.</b> ${esc(it.no&&it.no[i]||'Have another go.')}`}})};
 const end=()=>{box.innerHTML=`<p class="q">You got ${score} of ${items.length} on the first try.</p><p class="fb">${score===items.length?'You know this section. Mark it as done and move on.':'Read the summary once more, then try again.'}</p><div class="bar"><span></span><button type="button" class="n-btn main">Play again</button></div>`;box.querySelector('button').onclick=()=>{n=score=0;show()}};show()}

const wipe=(s,r)=>{$(r).oninput=e=>$(s).style.setProperty('--x',e.target.value+'%')};

/* ---------- Page ---------- */
const SUN='<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="3.6" fill="currentColor"/><path d="M9 1v2.4M9 14.6V17M1 9h2.4M14.6 9H17M3.3 3.3 5 5M13 13l1.7 1.7M14.7 3.3 13 5M5 13l-1.7 1.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',MOON='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M15.5 11.2A7 7 0 0 1 6.8 2.5a7 7 0 1 0 8.7 8.7z" fill="currentColor"/></svg>';
function page({subject,ch}){root.dataset.subject=subject;root.dataset.ch=ch;root.dataset.mode=store.get('mode')==='dim'?'dim':'light';
 back=document.createElement('canvas');back.id='n-back';back.setAttribute('aria-hidden','true');document.body.prepend(back);onLook(paint);paint();document.fonts&&document.fonts.ready.then(paint);
 let rt,lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw)return;lw=innerWidth;clearTimeout(rt);rt=setTimeout(paint,150)});let tick=0;addEventListener('scroll',()=>{if(tick||calm.matches)return;tick=requestAnimationFrame(()=>{tick=0;back.style.transform=`translateY(${-.13*innerHeight*Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))}px)`})},{passive:true});
 const bar=$('#n-tools');if(bar){bar.innerHTML=`<span class="n-pick" role="group" aria-label="Light or dim page"><button type="button" data-m="light">${SUN}Light</button><button type="button" data-m="dim">${MOON}Dim</button></span><span class="n-pick" role="group" aria-label="Text size"><button type="button" data-z="-1" aria-label="Smaller text">A\u2212</button><button type="button" data-z="1" aria-label="Larger text">A+</button></span>`;bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px 16px';
  const M=$$('[data-m]',bar);press(M,M.find(b=>b.dataset.m===root.dataset.mode));let z=+store.get('size')||0;const size=d=>{z=Math.max(-2,Math.min(4,z+d));z?root.style.setProperty('--base',(innerWidth<=700?17:18)+z*1.5+'px'):root.style.removeProperty('--base');store.set('size',z)};size(0);
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){root.dataset.mode=b.dataset.m;store.set('mode',b.dataset.m);press(M,b)}else size(+b.dataset.z)}}
 const nav=$('#n-nav'),sheets=$$('.n-sheet[data-name]');if(!nav)return;
 nav.innerHTML=sheets.map(s=>`<a href="#${s.id}">${esc((s.dataset.no?s.dataset.no+' ':'')+s.dataset.name)}</a>`).join('');const links=$$('a',nav),work=sheets.filter(s=>s.dataset.no),k=`done-${subject}-${ch}`,done=new Set((store.get(k)||'').split(',').filter(Boolean));
 const tower=document.createElement('div');tower.className='n-tower';nav.before(tower);const hgt=work.length*13+42;
 tower.innerHTML=`<svg viewBox="0 0 120 ${hgt}" aria-hidden="true">${work.map((s,i)=>{const y=hgt-22-i*13;return`<g><path d="M14 ${y-9}v9l46 21 46-21v-9z" fill="var(--edge)"/><path class="t" d="M60 ${y-30} 106 ${y-9} 60 ${y+12} 14 ${y-9}z"/></g>`}).join('')}</svg><span></span>`;
 const build=()=>{let up=0;$$('g',tower).forEach((g,i)=>{const on=i<done.size;g.style.opacity=on?1:.28;g.style.transform=on?'none':'translateY(0)';g.querySelector('.t').setAttribute('fill',on?'var(--accent)':'var(--soft)');g.querySelector('.t').setAttribute('stroke','var(--sheet)')});tower.querySelector('span').textContent=done.size===work.length?'Chapter complete':`${done.size} of ${work.length} sections done`;links.forEach((a,i)=>a.classList.toggle('done',done.has(sheets[i].dataset.no)))};
 work.forEach(s=>{const d=document.createElement('div');d.className='n-done';const b=document.createElement('button');b.type='button';b.className='n-btn';const lab=()=>{const on=done.has(s.dataset.no);b.setAttribute('aria-pressed',on);b.classList.toggle('main',on);b.innerHTML=on?TICK+'Done. Added to your tower':'Got it. Add a block to my tower'};b.onclick=()=>{done.has(s.dataset.no)?done.delete(s.dataset.no):done.add(s.dataset.no);store.set(k,[...done].join());lab();build()};lab();d.append(b);s.append(d)});build();
 const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-30% 0px -60%'});sheets.forEach(s=>spy.observe(s));
 $$('.n-stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]))})}
window.NL2={page,stage,quiz,plot,svg,wipe,press,onLook,esc,$,$$};
})();
