/* Lab tools for the Data Mining pages. Load after notes.js.
   NL   small helpers and the 3D lab engine   DM   the reusable lab parts (sort, compare, step, spot the problem ...) */
(function(){
"use strict";
const $=s=>document.querySelector(s),esc=NL2.esc,K=n=>"dmw-"+n,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sleep=ms=>new Promise(r=>setTimeout(r,reduced?Math.min(ms,250):ms));
let start=()=>{};
const api={$,esc,K,store,reduced,sleep,start:m=>start(m)};window.NL=api;
(function(){
/* 3D labs. Colours of loose labels follow the page (light or dim). */
if(!window.THREE){document.querySelectorAll(".stage").forEach(s=>s.insertAdjacentHTML("beforeend",'<div class="fallback">The 3D model could not load. The notes around it still cover everything.</div>'));return}
const INK={"#E7EBF3":"--ink","#97A3BA":"--muted","#F5B83D":"--c-amber","#F2727F":"--c-red"},pr=document.createElement("span");pr.hidden=true;document.body.append(pr);
const ink=c=>{const v=INK[c||"#E7EBF3"];if(!v)return c;pr.style.color=`var(${v})`;return getComputedStyle(pr).color};
const inked=new Set(),reink=(text,o,m)=>{if(!o||INK[o.color||"#E7EBF3"]){m._ink=()=>{const t=textCanvas(text,o);m.material.map.dispose();m.material.map=t.tex;m.material.needsUpdate=true};inked.add(m)}return m};
NL2.onLook(()=>{inked.forEach(m=>{let p=m;while(p.parent)p=p.parent;p.type==="Scene"?m._ink():inked.delete(m)});stages.forEach(s=>s.dirty=true)});
const C={bg:0x0A101A,amber:0xF5B83D,teal:0x4FD1C5,blue:0x7C98FF,rose:0xF2727F,mint:0x8FD694,lilac:0xB79CFF,slate:0x3A4A66,slate2:0x51617F,fg:0xE7EBF3};
const stages=[];

function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function textCanvas(text,o){o=o||{};const lines=String(text).split("\n");const fs=o.fs||56,lh=fs*1.22,pad=Math.round(fs*.45);
 const cv=document.createElement("canvas"),ctx=cv.getContext("2d");const font=`${o.weight||650} ${fs}px "Atkinson Hyperlegible Next", sans-serif`;ctx.font=font;
 let w=0;lines.forEach(l=>{w=Math.max(w,ctx.measureText(l).width)});cv.width=Math.ceil(w+pad*2);cv.height=Math.ceil(lines.length*lh+pad*1.2);
 ctx.font=font;if(o.bg){ctx.fillStyle=o.bg;rr(ctx,0,0,cv.width,cv.height,fs*.3);ctx.fill()}
 ctx.fillStyle=ink(o.color);ctx.textBaseline="middle";ctx.textAlign="center";lines.forEach((l,i)=>ctx.fillText(l,cv.width/2,pad*.6+lh*(i+.5)));
 const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;return{tex,w:cv.width,h:cv.height,fs}}
function sprite(text,size,o){o=o||{};const t=textCanvas(text,o);const m=new THREE.SpriteMaterial({map:t.tex,transparent:true,depthTest:o.depthTest!==false,depthWrite:false});const s=new THREE.Sprite(m);const h=size*t.h/t.fs;s.scale.set(h*t.w/t.h,h,1);if(o.depthTest===false)s.renderOrder=5;return s}

function facePlane(text,size,o){const t=textCanvas(text,o);const h=size*t.h/t.fs;return reink(text,o,new THREE.Mesh(new THREE.PlaneGeometry(h*t.w/t.h,h),new THREE.MeshBasicMaterial({map:t.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})))}

function makeStage(el,opt){
 const st={el,ticks:[],pick:[],visible:false,near:false,paused:false,renderer:null,dirty:true,onPick:null,hover:null,onHover:null,mode:"3d"};
 const ld=el.querySelector(".loading");ld&&ld.remove();
 const tools=document.createElement("div");tools.className="stage-tools";
 const rv=document.createElement("button");rv.type="button";rv.textContent="Reset view";rv.onclick=()=>{st.root.rotation.set(0,0,0);st.dirty=true};tools.appendChild(rv);
 if(document.fullscreenEnabled&&el.requestFullscreen){const fs=document.createElement("button");fs.type="button";fs.textContent="Full screen";fs.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else el.requestFullscreen().catch(()=>{})};document.addEventListener("fullscreenchange",()=>{fs.textContent=document.fullscreenElement===el?"Exit full screen":"Full screen"});tools.appendChild(fs)}
 el.appendChild(tools);st.tools=tools;st.rv=rv;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(opt.fov||38,1,.1,200);
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.AmbientLight(0xffffff,.55));const dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(6,12,9);scene.add(dl);const dl2=new THREE.DirectionalLight(0x88aaff,.3);dl2.position.set(-8,4,-6);scene.add(dl2);
 
 const look=new THREE.Vector3(...opt.look),cam0=new THREE.Vector3(...opt.cam);
 function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(st.renderer)st.renderer.setSize(w,h,false);camera.aspect=w/h;const k=Math.max(1,(opt.aspectRef||1.6)/camera.aspect);camera.position.copy(cam0).sub(look).multiplyScalar(k).add(look);camera.lookAt(look);camera.updateProjectionMatrix();st.dirty=true}
 function attach(){if(st.renderer||st.failed)return;let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){st.failed=true;el.insertAdjacentHTML("beforeend",'<div class="fallback">This browser cannot show the 3D model. Use the 2D button, or read the notes above.</div>');return}
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));el.prepend(r.domElement);st.renderer=r;resize();st.dirty=true}
 function detach(){const r=st.renderer;if(!r)return;st.renderer=null;r.domElement.remove();try{r.forceContextLoss()}catch(e){}r.dispose()}
 st.sync=()=>{if(st.near&&!st.paused)attach();else detach()};
 new ResizeObserver(resize).observe(el);resize();
 const yawLim=opt.yaw??1.1;let down=null,moved=0;const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
 const isCv=e=>st.renderer&&e.target===st.renderer.domElement;
 function hit(e){const r=el.getBoundingClientRect();mv.x=((e.clientX-r.left)/r.width)*2-1;mv.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(mv,camera);const h=ray.intersectObjects(st.pick,false);return h.length?h[0].object:null}
 el.addEventListener("pointerdown",e=>{if(!isCv(e))return;down={x:e.clientX,y:e.clientY,ry:root.rotation.y,rx:root.rotation.x};moved=0});
 el.addEventListener("pointermove",e=>{if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>4){root.rotation.y=Math.max(-yawLim,Math.min(yawLim,down.ry+dx*.008));if(e.pointerType==="mouse")root.rotation.x=Math.max(-.3,Math.min(.35,down.rx+dy*.004));st.dirty=true}}else if(e.pointerType==="mouse"&&isCv(e)){const o=hit(e);if(o!==st.hover){st.hover=o;st.renderer.domElement.style.cursor=o?"pointer":"grab";st.onHover&&st.onHover(o);st.dirty=true}}});
 const end=e=>{if(down&&moved<6&&isCv(e)){const o=hit(e);if(o&&st.onPick)st.onPick(o);st.dirty=true}down=null};
 el.addEventListener("pointerup",end);el.addEventListener("pointercancel",()=>{down=null});
 el.addEventListener("pointerleave",()=>{down=null;if(st.hover){st.hover=null;st.onHover&&st.onHover(null);st.dirty=true}});
 new IntersectionObserver(es=>{es.forEach(x=>{st.visible=x.isIntersecting;st.dirty=true})}).observe(el);
 new IntersectionObserver(es=>{es.forEach(x=>{st.near=x.isIntersecting;st.sync()})},{rootMargin:"700px 0px"}).observe(el);
 Object.assign(st,{scene,camera,root});stages.push(st);return st}

/* 2D overlay + 2D/3D switch */
const hex=c=>"#"+c.toString(16).padStart(6,"0");
function flatTile(items,i,extra,inner){const it=items[i];return`<button type="button" class="ft${extra&&extra.cls?" "+extra.cls:""}" data-i="${i}" style="background:${hex(it.color)};color:${it.tc||"#0B111C"};${extra&&extra.style||""}">${inner||esc(it.label||it.title).replace(/\n/g,"<br>")}</button>`}
function flatView(st,html,o){o=o||{};const ov=document.createElement("div");ov.className="flat";ov.hidden=true;ov.innerHTML=`<div class="flat-in">${html}${o.dot?'<span class="fdot" hidden></span>':""}</div>`;st.el.appendChild(ov);st.flat=ov;
 const inn=ov.firstElementChild,dot=inn.querySelector(".fdot");let cur=-1;
 const place=()=>{if(!dot||cur<0||ov.hidden)return;const t=inn.querySelector(`[data-i="${cur}"]`);if(!t)return;const a=inn.getBoundingClientRect(),b=t.getBoundingClientRect();if(!a.width)return;dot.hidden=false;dot.style.left=(b.right-a.left-4)+"px";dot.style.top=(b.top-a.top+4)+"px"};
 ov.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b&&st.meshes&&st.select){const m=st.meshes[+b.dataset.i];if(st.onPick)st.onPick(m);else st.select(m)}});
 st.onSelect=i=>{cur=i;inn.querySelectorAll("[data-i]").forEach(x=>x.classList.toggle("on",+x.dataset.i===i));place()};
 new ResizeObserver(()=>{place();o.onResize&&o.onResize(inn)}).observe(inn);
 st.flatPlace=place;return inn}
function modeSwitch(st,id,def){const seg=document.createElement("div");seg.className="seg";seg.setAttribute("role","group");seg.setAttribute("aria-label","View");seg.innerHTML='<button type="button" data-m="2d">2D</button><button type="button" data-m="3d">3D</button>';st.tools.prepend(seg);
 const hint=st.el.querySelector(".hint"),h3=hint?hint.textContent:"";
 const set=(m,save)=>{st.mode=m;st.paused=m==="2d";st.flat.hidden=m!=="2d";st.rv.hidden=m==="2d";if(hint)hint.textContent=m==="2d"?"2D view · tap a box":h3;
  seg.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));st.sync();if(save)store.set(K("mode-")+id,m);st.dirty=true;
  if(m==="2d")requestAnimationFrame(()=>{st.flatPlace&&st.flatPlace();st.onFlatShow&&st.onFlatShow()})};
 seg.querySelectorAll("button").forEach(b=>b.onclick=()=>set(b.dataset.m,true));set(store.get(K("mode-")+id)||def)}

let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 stages.forEach(st=>{if(!st.visible||st.paused||!st.renderer){st.ticks.forEach(f=>{if(f.always&&f(dt,now/1000))st.dirty=true});return}let anim=false;st.ticks.forEach(f=>{if(f(dt,now/1000))anim=true});if(anim||st.dirty){st.renderer.render(st.scene,st.camera);st.dirty=false}});
 requestAnimationFrame(loop)}

/* tweens */
function tweener(st){const list=[];const tick=dt=>{for(let i=list.length-1;i>=0;i--){const t=list[i];t.t+=dt/t.dur;const k=Math.min(1,t.t);t.step(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,k);if(k>=1){list.splice(i,1);t.done&&t.done()}}return list.length>0};tick.always=true;st.ticks.push(tick);return(dur,step,done)=>list.push({t:0,dur:reduced?Math.min(dur,.25):dur,step,done})}

function rowsFlat(items,rows,o){o=o||{};return rows.map((r,ri)=>`<div class="frow">${o.labels?`<span class="frl" style="width:${o.lw||30}px">${esc(o.labels[ri])}</span>`:""}<div class="fwrap"><div class="fcells" style="width:${o.widths?o.widths[ri]:100}%">${r.map(c=>Array.isArray(c)?`<div class="fcells">${c.map(i=>flatTile(items,i,o.tile&&o.tile(i))).join("")}</div>`:flatTile(items,c,o.tile&&o.tile(c))).join("")}</div></div></div>`).join("")}

/* generic clickable blocks */
function blocksScene(el,panel,items,opt){
 const st=makeStage(el,opt);if(!st)return;
 const meshes=[];let sel=null;
 items.forEach(it=>{const geo=it.geo||new THREE.BoxGeometry(...it.size);
  const mat=new THREE.MeshStandardMaterial({color:it.color,roughness:.6,metalness:.08,emissive:it.color,emissiveIntensity:.06,transparent:true,opacity:it.opacity||1});
  const m=new THREE.Mesh(geo,mat);m.position.set(...it.pos);if(it.rotY)m.rotation.y=it.rotY;m.userData={it,baseY:it.pos[1],lift:0};
  const ed=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.16}));m.add(ed);
  st.root.add(m);st.pick.push(m);meshes.push(m);
  if(it.label){const s=facePlane(it.label,it.ls||.24,{color:it.tc||"#0B111C",weight:700});const lp=it.lp||[it.pos[0],it.pos[1],it.pos[2]+(it.size?it.size[2]/2:1)+.02];s.position.set(...lp);s.userData.m=m;st.root.add(s);m.userData.spr=s;m.userData.sprY=lp[1]}});
 function select(m){sel=m;meshes.forEach(x=>{x.material.emissiveIntensity=x===m?.42:.06;x.material.opacity=x===m?1:(x.userData.it.opacity||1)});const it=m.userData.it;
  panel.innerHTML=`<span class="kicker">${esc(it.kicker||"")}</span><h4>${esc(it.title||it.label.replace(/\n/g," "))}</h4>${it.desc?`<p>${it.desc}</p>`:""}${it.list?`<ul>${it.list.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}`;st.dirty=true;st.onSelect&&st.onSelect(meshes.indexOf(m))}
 st.onPick=o=>{if(o.userData.it)select(o)};
 st.onHover=o=>{meshes.forEach(x=>{if(x!==sel)x.material.emissiveIntensity=x===o?.22:.06})};
 st.ticks.push(dt=>{let a=false;meshes.forEach(m=>{const tgt=m===sel?(m.userData.it.liftBy??.18):0;const d=tgt-m.userData.lift;if(Math.abs(d)>.001){m.userData.lift+=d*Math.min(1,dt*8);a=true}m.position.y=m.userData.baseY+m.userData.lift;if(m.userData.spr)m.userData.spr.position.y=m.userData.sprY+m.userData.lift});return a});
 st.meshes=meshes;st.select=select;st.items=items;
 if(opt.flat){flatView(st,opt.flat(items),opt.flatOpt);modeSwitch(st,el.id,opt.flatDefault||"2d")}
 select(meshes[opt.initial||0]);return st}


document.querySelectorAll(".stage").forEach(s=>s.insertAdjacentHTML("afterbegin",'<div class="loading">Loading 3D model…</div>'));
start=function(map){map=map.filter(m=>$(m[0]));
 const run=()=>{const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const f=map.find(m=>$(m[0])===e.target);try{f[1]()}catch(err){console.error(err)}})},{rootMargin:"600px 0px"});
  map.forEach(m=>io.observe($(m[0])));if(window.THREE)requestAnimationFrame(loop)};
 const fr=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
 fr.then(run)}
Object.assign(api,{C,blocksScene,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,rowsFlat,rr,sprite,textCanvas,tweener});
})();
})();
(function(){
"use strict";
const {$,esc,store,K,reduced}=NL;
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const lazyIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){lazyIO.unobserve(e.target);const f=e.target._lazy;delete e.target._lazy;try{f()}catch(err){console.error(err)}}}),{rootMargin:"500px 0px"});
const lazy=(id,f)=>{const el=document.getElementById(id);if(!el)return;el._lazy=f;lazyIO.observe(el)};
function seg(id,cb){const el=typeof id==="string"?$("#"+id):id;if(!el)return()=>{};const btns=$$("button",el);const set=m=>{btns.forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));cb(m)};btns.forEach(b=>b.onclick=()=>set(b.dataset.m));const on=btns.find(b=>b.getAttribute("aria-pressed")==="true")||btns[0];return{set,first:on&&on.dataset.m}}
function tabs(el,items,cb,start){el.innerHTML=items.map((t,i)=>`<button class="btn${i===(start||0)?" on":""}" type="button" role="tab" aria-selected="${i===(start||0)}" data-i="${i}">${esc(t)}</button>`).join("");const set=i=>{$$("button",el).forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});cb(i)};el.onclick=e=>{const b=e.target.closest("button");if(b)set(+b.dataset.i)};set(start||0);return set}
const svgW=el=>Math.max(260,el.clientWidth||600);
const onResize=(el,f)=>{let w=el.clientWidth;new ResizeObserver(()=>{if(Math.abs(el.clientWidth-w)>2){w=el.clientWidth;f()}}).observe(el)};
const f0=v=>Math.round(v).toLocaleString("en-MY");
const f2=v=>(+v).toLocaleString("en-MY",{minimumFractionDigits:2,maximumFractionDigits:2});
const fx=(v,d)=>(+v).toFixed(d==null?2:d);
const pct=(v,d)=>(v*100).toFixed(d==null?1:d)+"%";
const num=id=>{const el=typeof id==="string"?$("#"+id):id;const v=parseFloat(el&&el.value);return isFinite(v)?v:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COL={teal:"var(--c-teal)",blue:"var(--c-blue)",amber:"var(--c-amber)",red:"var(--c-red)",green:"var(--c-green)",purple:"var(--c-purple)",sky:"var(--c-sky)",muted:"var(--muted)",dim:"var(--muted)",grid:"var(--rule)",fg:"var(--ink)",bg:"var(--sheet)",surface:"var(--sheet)"};
const al=(c,h)=>`color-mix(in srgb,${c} ${Math.round(parseInt(h,16)/2.55)}%,var(--sheet))`;
const SEGC=[COL.teal,COL.amber,COL.purple,COL.red,COL.blue,COL.green];
const nice=v=>{const m=Math.pow(10,Math.floor(Math.log10(v||1))),r=v/m;return(r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*m};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* seeded random, so the "same" data look the same on every visit */
const rng=seed=>{let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
const sd=(a,pop)=>{const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/((a.length-(pop?0:1))||1))};
const quant=(a,q)=>{const s=a.slice().sort((x,y)=>x-y);const p=(s.length-1)*q,lo=Math.floor(p),hi=Math.ceil(p);return s[lo]+(s[hi]-s[lo])*(p-lo)};
const median=a=>quant(a,.5);
const pearson=(x,y)=>{const mx=mean(x),my=mean(y);let n=0,a=0,b=0;for(let i=0;i<x.length;i++){n+=(x[i]-mx)*(y[i]-my);a+=(x[i]-mx)**2;b+=(y[i]-my)**2}return n/Math.sqrt(a*b||1)};
const svg=(W,H,inner,o)=>`<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc((o&&o.aria)||"Diagram")}" style="display:block;font-family:inherit">${inner}</svg>`;
const T=(x,y,t,o)=>{o=o||{};return`<text x="${x}" y="${y}" fill="${o.c||COL.fg}" font-size="${Math.max(12.5,(o.s||12)+1)}" text-anchor="${o.a||"start"}"${o.w?` font-weight="${o.w}"`:""}${o.f?` font-family="${o.f}"`:""}>${esc(t)}</text>`};

/* ---------- sorting game: tap (or drag) an item, then a bucket ---------- */
function sortGame(el,o){
 let place={},sel=null,checked=false;const items=o.shuffle===false?o.items:shuffle(o.items);
 const draw=()=>{const pool=items.filter(it=>!place[it.t]);
  el.innerHTML=`${o.intro?`<p class="sub">${o.intro}</p>`:""}<div class="sg-pool" data-b="">${pool.length?pool.map(it=>chip(it)).join(""):`<span class="sg-empty">All placed. Press Check.</span>`}</div>
  <div class="sg-buckets" style="--n:${o.buckets.length}">${o.buckets.map(b=>`<div class="sg-b" data-b="${b.k}" tabindex="0" role="button" aria-label="Put the selected item in ${esc(b.label)}"><div class="sg-bh">${esc(b.label)}${b.sub?`<small>${esc(b.sub)}</small>`:""}</div><div class="sg-bi">${items.filter(it=>place[it.t]===b.k).map(it=>chip(it)).join("")}</div></div>`).join("")}</div>
  <div class="controls"><button class="btn primary" type="button" data-a="check">Check</button><button class="btn ghost" type="button" data-a="reset">Reset</button><span class="sg-score"></span></div><div class="sg-msg" aria-live="polite"></div>`;
  if(checked)check(true)};
 const chip=it=>{const st=checked&&place[it.t]?(place[it.t]===it.k?" ok":" bad"):"";return`<button type="button" class="sg-it${sel===it.t?" sel":""}${st}" draggable="true" data-t="${esc(it.t)}">${esc(it.t)}</button>`};
 const move=(t,b)=>{if(b)place[t]=b;else delete place[t];sel=null;checked=false;draw()};
 const check=()=>{const placed=items.filter(it=>place[it.t]),ok=placed.filter(it=>place[it.t]===it.k);checked=true;
  $$(".sg-it",el).forEach(x=>{const it=items.find(i=>i.t===x.dataset.t);if(it&&place[it.t])x.classList.add(place[it.t]===it.k?"ok":"bad")});
  el.querySelector(".sg-score").innerHTML=`<b>${ok.length}</b> / ${items.length} correct${placed.length<items.length?` · ${items.length-placed.length} not placed`:""}`;
  const wrong=placed.filter(it=>place[it.t]!==it.k);
  el.querySelector(".sg-msg").innerHTML=wrong.length?`<ul>${wrong.map(it=>`<li><b>${esc(it.t)}</b> → ${esc(o.buckets.find(b=>b.k===it.k).label)}. ${esc(it.why||"")}</li>`).join("")}</ul>`:(placed.length===items.length?`<p class="good">All correct.${o.done?" "+o.done:""}</p>`:"")};
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(a){if(a.dataset.a==="check")check();else{place={};sel=null;checked=false;draw()}return}
  const it=e.target.closest(".sg-it");if(it){sel=sel===it.dataset.t?null:it.dataset.t;$$(".sg-it",el).forEach(x=>x.classList.toggle("sel",x.dataset.t===sel));return}
  const b=e.target.closest("[data-b]");if(b&&sel)move(sel,b.dataset.b)});
 el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("sg-b")&&sel){e.preventDefault();move(sel,e.target.dataset.b)}});
 el.addEventListener("dragstart",e=>{const it=e.target.closest(".sg-it");if(it){e.dataTransfer.setData("text/plain",it.dataset.t);e.dataTransfer.effectAllowed="move"}});
 el.addEventListener("dragover",e=>{if(e.target.closest("[data-b]"))e.preventDefault()});
 el.addEventListener("drop",e=>{const b=e.target.closest("[data-b]");if(!b)return;e.preventDefault();const t=e.dataTransfer.getData("text/plain");if(items.some(i=>i.t===t))move(t,b.dataset.b)});
 draw()}

/* ---------- one-at-a-time multiple choice ---------- */
function stepQuiz(el,qs,o){o=o||{};let i=0,score=0,ans=[],order=o.shuffle?shuffle(qs):qs.slice();
 const draw=()=>{if(i>=order.length){el.innerHTML=`<div class="sq-end"><b>${score} / ${order.length}</b><p>${o.end?o.end(score,ans):""}</p><button class="btn" type="button" data-a="again">Try again</button></div>`;return}
  const q=order[i];el.innerHTML=`<div class="sq-top"><span class="kicker">${o.label||"Question"} ${i+1} of ${order.length}</span><span class="sq-dots">${order.map((_,k)=>`<i class="${k<i?(ans[k]?"ok":"bad"):k===i?"cur":""}"></i>`).join("")}</span></div><p class="sq-q">${q.q}</p><div class="sq-o">${q.o.map((t,k)=>`<button type="button" class="sq-btn" data-k="${k}">${esc(t)}</button>`).join("")}</div><div class="sq-fb" aria-live="polite"></div>`};
 el.addEventListener("click",e=>{if(e.target.closest("[data-a=again]")){i=0;score=0;ans=[];if(o.shuffle)order=shuffle(qs);draw();return}if(e.target.closest("[data-a=next]")){i++;draw();return}
  const b=e.target.closest(".sq-btn");if(!b||el.querySelector(".sq-btn[disabled]"))return;const q=order[i],k=+b.dataset.k,ok=k===q.a;ans[i]=ok;if(ok)score++;
  $$(".sq-btn",el).forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)x.classList.add("ok");else if(kk===k)x.classList.add("bad")});
  el.querySelector(".sq-fb").innerHTML=`<p><b>${ok?"Right.":"Not quite."}</b> ${q.e||""}</p><button class="btn primary" type="button" data-a="next">${i+1<order.length?"Next":"See score"}</button>`});
 draw()}

/* ---------- flip cards: front = the word, back = what it means ---------- */
function flipCards(el,cards,o){o=o||{};
 el.innerHTML=`<div class="dm-flips${o.cls?" "+o.cls:""}" style="--cols:${o.cols||cards.length}">${cards.map((c,i)=>`<button type="button" class="pf-flip" aria-pressed="false" data-i="${i}" style="--c:${c.c||"var(--ch)"}"><span class="ff">${c.k?`<small>${c.k}</small>`:""}<b>${c.f}</b>${c.s?`<em>${c.s}</em>`:""}<em class="dm-tapme">Tap to flip</em></span><span class="fb">${c.k?`<small>${c.k}</small>`:""}${Array.isArray(c.b)?`<ul>${c.b.map(x=>`<li>${x}</li>`).join("")}</ul>`:`<span class="dm-fbt">${c.b}</span>`}</span></button>`).join("")}</div>${o.all!==false?`<div class="controls"><button class="btn ghost" type="button" data-a="all">Flip all</button></div>`:""}`;
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a=all]");if(a){const fl=$$(".pf-flip",el),any=fl.some(f=>f.getAttribute("aria-pressed")==="false");fl.forEach(f=>f.setAttribute("aria-pressed",any));a.textContent=any?"Flip all back":"Flip all";return}
  const f=e.target.closest(".pf-flip");if(f)f.setAttribute("aria-pressed",f.getAttribute("aria-pressed")==="true"?"false":"true")})}

/* ---------- stepper: one card at a time, dots to jump ---------- */
function stepper(el,steps,o){o=o||{};let i=0;
 const draw=()=>{const s=steps[i];el.innerHTML=`<div class="dm-dots" role="tablist">${steps.map((x,k)=>`<button type="button" class="${k===i?"on":k<i?"done":""}" data-k="${k}" aria-label="${esc(x.t)}" style="${x.c?`--c:${x.c}`:""}"><b>${x.n!=null?x.n:k+1}</b><span>${esc(x.short||x.t)}</span></button>`).join("")}</div>
  <div class="dm-scard" style="${s.c?`--c:${s.c}`:""}">${s.g?`<span class="kicker">${s.g}</span>`:""}<h4>${s.n!=null?s.n+". ":""}${s.t}</h4>${s.b}</div>
  <div class="controls"><button class="btn" type="button" data-a="prev" ${i?"":"disabled"}>← Back</button><button class="btn primary" type="button" data-a="next" ${i<steps.length-1?"":"disabled"}>Next →</button><span class="dm-count">${i+1} of ${steps.length}</span></div>`;o.onStep&&o.onStep(i)};
 el.addEventListener("click",e=>{const d=e.target.closest("[data-k]");if(d){i=+d.dataset.k;draw();return}const a=e.target.closest("[data-a]");if(!a)return;i=clamp(i+(a.dataset.a==="next"?1:-1),0,steps.length-1);draw()});
 draw();return{go:k=>{i=k;draw()}}}

/* ---------- side-by-side comparison, one aspect at a time ---------- */
function vsGrid(el,heads,rows,o){o=o||{};let cur=0;
 const draw=()=>{const r=rows[cur];el.innerHTML=`<div class="dm-aspects">${rows.map((x,k)=>`<button type="button" class="${k===cur?"on":""}" data-k="${k}">${esc(x[0])}</button>`).join("")}</div>
  <div class="dm-vscols" style="--n:${heads.length}">${heads.map((h,k)=>`<div class="dm-vsc" style="--c:${h.c}"><span class="kicker">${esc(h.t)}</span><p>${r[k+1]}</p></div>`).join("")}</div>
  <div class="controls"><button class="btn ghost" type="button" data-a="table">${o.table?"Hide":"Show"} the whole table</button></div>${o.table?`<div class="tbl-wrap"><table class="tbl dm-vstable"><thead><tr><th>Aspect</th>${heads.map(h=>`<th style="color:${h.c}">${esc(h.t)}</th>`).join("")}</tr></thead><tbody>${rows.map(x=>`<tr><th>${esc(x[0])}</th>${x.slice(1).map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}`};
 el.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){cur=+b.dataset.k;draw();return}if(e.target.closest("[data-a=table]")){o.table=!o.table;draw()}});draw()}

/* ---------- spot-the-problem table: tap a flagged cell, then name the dimension ---------- */
function cellHunt(el,o){const found={};let sel=null;
 const draw=()=>{const n=Object.keys(found).length,total=o.issues.length;
  el.innerHTML=`<div class="tbl-wrap"><table class="tbl dm-hunt"><thead><tr>${o.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${o.rows.map((r,ri)=>`<tr>${r.map((v,ci)=>{const k=ri+","+ci,iss=o.issues.findIndex(x=>x.c===k);const cls=iss<0?"":found[iss]?(found[iss]===1?" ok":" bad"):sel===iss?" sel":" sus";return iss<0?`<td>${esc(v)}</td>`:`<td class="hc${cls}"><button type="button" data-i="${iss}">${esc(v)||"<em>empty</em>"}</button></td>`}).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="dm-huntbar">${sel!=null?`<p><b>Cell:</b> ${esc(o.issues[sel].hint||"")} Which ${o.ask||"dimension"} does it break?</p><div class="chips">${o.dims.map(d=>`<button type="button" class="chip" data-d="${esc(d)}">${esc(d)}</button>`).join("")}</div>`:`<p class="sub">${n<total?`Tap a highlighted cell. ${total-n} left.`:"All found."}</p>`}<div class="dm-huntlog">${Object.keys(found).map(i=>{const x=o.issues[i];return`<p class="${found[i]===1?"good":"bad"}"><b>${esc(x.a)}</b>${found[i]===1?"":" (not "+esc(x.pick)+")"}: ${esc(x.why)}</p>`}).join("")}</div></div>
  <div class="controls"><span class="sg-score"><b>${Object.values(found).filter(v=>v===1).length}</b> / ${total} named first time</span><button class="btn ghost" type="button" data-a="reset">Start again</button></div>`};
 el.addEventListener("click",e=>{const c=e.target.closest("[data-i]");if(c){const i=+c.dataset.i;if(found[i]==null){sel=i;draw()}return}
  const d=e.target.closest("[data-d]");if(d&&sel!=null){const x=o.issues[sel];found[sel]=d.dataset.d===x.a?1:2;if(found[sel]===2)x.pick=d.dataset.d;sel=null;draw();return}
  if(e.target.closest("[data-a=reset]")){Object.keys(found).forEach(k=>delete found[k]);sel=null;draw()}});draw()}

window.DM={$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt};
const axes=(W,H,o)=>{let s="";const {L,R,top,B,x,y,xt,yt,xl,yl}=o;yt.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${COL.grid}"/>`+T(L-6,y(v)+4,o.yf?o.yf(v):v,{a:"end",c:COL.muted,s:10})});xt.forEach(v=>s+=T(x(v),H-B+16,o.xf?o.xf(v):v,{a:"middle",c:COL.muted,s:10}));if(xl)s+=T((L+W-R)/2,H-4,xl,{a:"middle",c:COL.muted,s:10.5});if(yl)s+=`<text transform="translate(12,${(top+H-B)/2}) rotate(-90)" fill="${COL.muted}" font-size="10.5" text-anchor="middle">${esc(yl)}</text>`;return s};
const svgPt=(svgEl,e)=>{const r=svgEl.getBoundingClientRect(),vb=svgEl.viewBox.baseVal;return[(e.clientX-r.left)/r.width*vb.width,(e.clientY-r.top)/r.height*vb.height]};

/* ---------- new games and flat pictures ---------- */
/* Tap the steps in the right order. A wrong tap says which step is needed next. */
function orderGame(id,steps,done){const el=typeof id==="string"?$(id):id;let n=0,miss=0,mix;
 const draw=(say,at)=>{el.className="m-order";el.innerHTML=`<ol class="m-line">${steps.slice(0,n).map((s,i)=>`<li><small>${i+1}</small>${esc(s[0])}</li>`).join("")}${n<steps.length?`<li class="next">Step ${n+1} goes here</li>`:""}</ol><div class="m-pool">${mix.filter(i=>i>=n).map(i=>`<button type="button" class="n-btn" data-i="${i}">${esc(steps[i][0])}</button>`).join("")}</div><p class="m-say" aria-live="polite">${say}</p>${n===steps.length?'<div><button type="button" class="n-btn" data-again>Play again</button></div>':""}`;if(at){const b=el.querySelector("button");b&&b.focus({preventScroll:true})}};
 const go=f=>{n=0;miss=0;do mix=shuffle(steps.map((_,i)=>i));while(mix[0]===0&&steps.length>2);draw("Which step comes first?",f)};
 el.addEventListener("click",e=>{if(e.target.closest("[data-again]"))return go(true);const b=e.target.closest("[data-i]");if(!b)return;if(+b.dataset.i===n){const s=steps[n];n++;draw(n===steps.length?`<b>All ${n} in order${miss?`, with ${miss} wrong ${miss>1?"taps":"tap"}`:" with no mistakes"}.</b> ${done||""}`:`<b>Yes.</b> ${s[1]||""}`,true)}else{miss++;el.querySelector(".m-say").innerHTML=`<b>Not yet.</b> ${esc(steps[+b.dataset.i][0])} comes later. ${steps[n][2]||"Think about what must be finished first."}`}});go()}
/* Tap a word, then its meaning. */
function matchGame(id,pairs,done){const el=typeof id==="string"?$(id):id;let sel=-1,ok,mix,tries;
 const draw=say=>{el.className="m-match";el.innerHTML=`<div class="m-cols"><div>${pairs.map((p,i)=>`<button type="button" class="n-btn${ok.has(i)?" done":""}" data-w="${i}" ${ok.has(i)?"disabled":""} aria-pressed="${sel===i}">${ok.has(i)?"\u2713 ":""}${esc(p[0])}</button>`).join("")}</div><div>${mix.map(i=>`<button type="button" class="n-btn${ok.has(i)?" done":""}" data-d="${i}" ${ok.has(i)?"disabled":""}>${ok.has(i)?`<b>${esc(pairs[i][0])}:</b> `:""}${esc(pairs[i][1])}</button>`).join("")}</div></div><p class="m-say" aria-live="polite">${say}</p>${ok.size===pairs.length?'<div><button type="button" class="n-btn" data-again>Play again</button></div>':""}`};
 const go=()=>{ok=new Set;sel=-1;tries=0;mix=shuffle(pairs.map((_,i)=>i));draw("Tap a word on the left, then its meaning.")};
 el.addEventListener("click",e=>{if(e.target.closest("[data-again]"))return go();const w=e.target.closest("[data-w]"),d=e.target.closest("[data-d]");if(w){sel=+w.dataset.w;draw(`Now tap the meaning of <b>${esc(pairs[sel][0])}</b>.`);el.querySelector(`[data-w="${sel}"]`).focus({preventScroll:true})}else if(d){if(sel<0)return draw("Tap a word on the left first.");tries++;if(+d.dataset.d===sel){ok.add(sel);const s=sel;sel=-1;draw(ok.size===pairs.length?`<b>All matched in ${tries} tries.</b> ${done||""}`:`<b>Right.</b> ${esc(pairs[s][2]||"")}`)}else draw(`<b>Not that one.</b> It is the meaning of another word. Try again for <b>${esc(pairs[sel][0])}</b>.`)}});go()}
/* Guess a number on a slider, then see the answer beside the guess. o:{q,min,max,step,start,unit,answer,shown,why} */
function guessGame(id,o){const el=typeof id==="string"?$(id):id,u=o.unit||"",at=v=>clamp((v-o.min)/(o.max-o.min)*100,0,100);let v=o.start;
 const ask=()=>{el.className="m-guess";el.innerHTML=`<p><b>${esc(o.q)}</b></p><p>Your guess: <output>${f0(v)}${u}</output></p><input type="range" min="${o.min}" max="${o.max}" step="${o.step||1}" value="${v}" aria-label="Your guess"><button type="button" class="n-btn main">Show the answer</button>`;const i=el.querySelector("input");i.oninput=()=>{v=+i.value;el.querySelector("output").textContent=f0(v)+u};el.querySelector("button").onclick=show};
 const show=()=>{const hold=x=>clamp(x,13,87);el.innerHTML=`<p><b>${esc(o.q)}</b></p><div class="m-bar"><i style="width:${at(o.answer)}%"></i><u style="left:${at(v)}%"></u><span class="g" style="left:${hold(at(v))}%">You: ${f0(v)}${u}</span><span class="a" style="left:${hold(at(o.answer))}%">Answer: ${o.shown||f0(o.answer)+u}</span></div><p aria-live="polite">${o.why}</p><button type="button" class="n-btn">Guess again</button>`;el.querySelector("button").onclick=()=>{v=o.start;ask()}};ask()}
/* Grouped columns. series:[{name,values,c}] */
function columns(el,cats,series,label){const draw=()=>{const W=svgW(el),H=280,L=8,top=26,B=30,mx=Math.max(...series.flatMap(s=>s.values)),g=(W-2*L)/cats.length,bw=Math.min(64,(g-18)/series.length);let s=`<line x1="${L}" x2="${W-L}" y1="${H-B}" y2="${H-B}" stroke="${COL.grid}"/>`;
 cats.forEach((c,i)=>{const x0=L+i*g+(g-bw*series.length)/2;series.forEach((q,k)=>{const h=q.values[i]/mx*(H-top-B);s+=`<rect x="${x0+k*bw+1}" y="${H-B-h}" width="${bw-2}" height="${h}" fill="${q.c}"/>`;if(bw>30)s+=T(x0+(k+.5)*bw,H-B-h-6,f0(q.values[i]),{a:"middle",s:11.5})});s+=T(x0+bw*series.length/2,H-9,c,{a:"middle",c:COL.muted,s:12.5})});
 el.innerHTML=svg(W,H,s,{aria:label})+(series.length>1?`<div class="dm-legend">${series.map(q=>`<span><i style="background:${q.c}"></i>${esc(q.name)}</span>`).join("")}</div>`:"")};draw();if(!el._ro){el._ro=1;onResize(el,()=>el._d&&el._d())}el._d=draw}
/* Flat horizontal bars, grey with one colour. rows:[name,value,text?], hi = index to colour */
function hbars(id,rows,hi,o){o=o||{};NL2.plot(id,w=>{const L=Math.min(w*.44,o.L||170),mx=o.max||Math.max(...rows.map(r=>r[1])),R=o.R||92,k=Math.max(20,w-L-R)/mx,on=i=>Array.isArray(hi)?hi.includes(i):hi===i,rh=46;return NL2.svg(w,rows.length*rh,rows.map((r,i)=>{const y=i*rh;return`<foreignObject x="0" y="${y}" width="${L-10}" height="${rh}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:${rh}px;display:flex;align-items:center;font-size:14px;line-height:1.25;color:var(--ink)">${esc(r[0])}</div></foreignObject><rect x="${L}" y="${y+10}" width="${Math.max(2,r[1]*k)}" height="26" fill="${on(i)?(o.c||COL.teal):"var(--grey)"}"/><text class="k" x="${L+Math.max(2,r[1]*k)+8}" y="${y+28}">${esc(r[2]??f0(r[1]))}</text>`}).join(""),o.label||rows.map(r=>r[0]+" "+(r[2]??r[1])).join(", "))})}
/* Boxes joined by arrows; turns into a column on a narrow screen. steps:[title,small], hi = index or list to colour */
function flowPic(id,steps,hi,label){NL2.plot(id,w=>{const down=w/steps.length<128,on=i=>Array.isArray(hi)?hi.includes(i):hi===i,bh=down?58:92,g=down?20:24,bw=down?w-4:(w-4-g*(steps.length-1))/steps.length,H=down?steps.length*(bh+g)-g+4:bh+4;return NL2.svg(w,H,steps.map((s,i)=>{const x=down?2:2+i*(bw+g),y=down?2+i*(bh+g):2,c=on(i);const ar=i<steps.length-1?(down?`<path d="M${w/2} ${y+bh+3}v11m-5-5 5 6 5-6" fill="none" stroke="var(--muted)" stroke-width="2"/>`:`<path d="M${x+bw+4} ${y+bh/2}h14m-6-5 7 5-7 5" fill="none" stroke="var(--muted)" stroke-width="2"/>`):"";return`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9" fill="${c?"var(--accent)":"var(--soft)"}"/><foreignObject x="${x}" y="${y}" width="${bw}" height="${bh}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:${bh}px;padding:4px 8px;display:flex;flex-direction:column;justify-content:center;text-align:center;line-height:1.25;font-size:14px;color:${c?"var(--sheet)":"var(--ink)"}"><b>${esc(s[0])}</b>${s[1]?`<span style="font-size:13px">${esc(s[1])}</span>`:""}</div></foreignObject>${ar}`}).join(""),label||steps.map(s=>s[0]).join(", then "))})}

/* Small table drawn as a picture. o:{head,rows,hi:[[row,col]],bad:[[row,col]]} hi = good, bad = problem */
function miniTable(id,o){const has=(a,r,c)=>(a||[]).some(x=>x[0]===r&&(x[1]===c||x[1]==null));$(id).innerHTML=`<div class="tbl-wrap m-mini"><table class="tbl"><thead><tr>${o.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${o.rows.map((r,i)=>`<tr>${r.map((v,j)=>`<td class="${has(o.hi,i,j)?"good":has(o.bad,i,j)?"poor":""}">${v===""?"<i>empty</i>":esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
/* Labelled boxes in a row (they stack on a phone). items:[title,text,on?] sep: a sign between them */
function boxes(id,items,sep){$(id).innerHTML=`<div class="m-boxes">${items.map((x,i)=>(i&&sep?`<i aria-hidden="true">${sep}</i>`:"")+`<div class="${x[2]?"on":""}"><b>${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div>`}
/* Lines labelled at their end. o:{x:[labels],s:[{n,v:[...],c,dash}],h,min,max,xt,yt,marks:[[xi,text]]} */
function lineFig(id,o){NL2.plot(id,w=>{const H=o.h||220,L=10,R=o.R||96,t=24,b=34,all=o.s.flatMap(s=>s.v),mx=o.max??Math.max(...all),mn=o.min??0,X=i=>L+i/(o.s[0].v.length-1)*(w-L-R),Y=v=>H-b-(v-mn)/(mx-mn)*(H-t-b);let g=`<line x1="${L}" x2="${w-R}" y1="${H-b}" y2="${H-b}" stroke="var(--rule)" stroke-width="1.5"/>`;
 (o.marks||[]).forEach(m=>g+=`<line x1="${X(m[0])}" x2="${X(m[0])}" y1="${t-6}" y2="${H-b}" stroke="var(--muted)" stroke-dasharray="3 4"/><text x="${X(m[0])}" y="${t-10}" text-anchor="middle">${esc(m[1])}</text>`);
 o.s.forEach(s=>{g+=`<path d="M${s.v.map((v,i)=>X(i).toFixed(1)+" "+Y(v).toFixed(1)).join("L")}" fill="none" stroke="${s.c}" stroke-width="3" ${s.dash?'stroke-dasharray="7 6"':""} stroke-linejoin="round"/><text class="k" x="${w-R+8}" y="${Y(s.v[s.v.length-1])+5+(s.dy||0)}">${esc(s.n)}</text>`});
 (o.x||[]).forEach(q=>g+=`<text x="${X(q[0])}" y="${H-12}" text-anchor="${q[0]?"middle":"start"}">${esc(q[1])}</text>`);if(o.yt)g+=`<text x="${L}" y="13">${esc(o.yt)}</text>`;return NL2.svg(w,H,g,o.label)})}
/* A point whose shape also tells its group: circle, square, triangle, diamond, ring */
function mark(x,y,r,k,c){return k===1?`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="${c}"/>`:k===2?`<path d="M${x} ${y-r*1.3}L${x+r*1.2} ${y+r}H${x-r*1.2}z" fill="${c}"/>`:k===3?`<path d="M${x} ${y-r*1.35}L${x+r*1.35} ${y}L${x} ${y+r*1.35}L${x-r*1.35} ${y}z" fill="${c}"/>`:k===4?`<circle cx="${x}" cy="${y}" r="${r-.8}" fill="var(--sheet)" stroke="${c}" stroke-width="2.4"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`}
/* Scatter picture. o:{pts:[[x,y,group]],h,c:[colours],xl,yl,lines:[[x1,y1,x2,y2,col,dash]],text:[[x,y,t]],label} coordinates 0..10 */
function dots(id,o){NL2.plot(id,w=>{const H=o.h||210,L=o.yl?22:6,b=o.xl?26:6,X=v=>L+v/10*(w-L-8),Y=v=>6+(1-v/10)*(H-b-10);return NL2.svg(w,H,`<path d="M${L} 4V${H-b}H${w-4}" fill="none" stroke="var(--rule)" stroke-width="1.5"/>`+(o.lines||[]).map(l=>`<line x1="${X(l[0])}" y1="${Y(l[1])}" x2="${X(l[2])}" y2="${Y(l[3])}" stroke="${l[4]||"var(--muted)"}" stroke-width="2.4" ${l[5]?'stroke-dasharray="6 5"':""}/>`).join("")+o.pts.map(p=>mark(X(p[0]),Y(p[1]),p[3]||5,p[2]||0,(o.c||["var(--grey)","var(--accent)","var(--orange)","var(--blue)"])[p[2]||0])).join("")+(o.text||[]).map(t=>`<text class="k" x="${X(t[0])}" y="${Y(t[1])}" text-anchor="${t[3]||"middle"}">${esc(t[2])}</text>`).join("")+(o.xl?`<text x="${w-4}" y="${H-7}" text-anchor="end">${esc(o.xl)}</text>`:"")+(o.yl?`<text transform="translate(14 ${H-b-4}) rotate(-90)">${esc(o.yl)}</text>`:""),o.label)})}

window.DM={$$,lazy,seg,tabs,svgW,onResize,f0,f2,fx,pct,num,clamp,COL,al,SEGC,nice,shuffle,rng,gauss,mean,sd,quant,median,pearson,svg,T,axes,svgPt,sortGame,stepQuiz,flipCards,stepper,vsGrid,cellHunt,orderGame,matchGame,guessGame,columns,hbars,flowPic,miniTable,boxes,lineFig,mark,dots};
})();
