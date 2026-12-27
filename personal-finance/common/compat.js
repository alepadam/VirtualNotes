/* Personal Finance labs: the small toolkit they were written for (3D stage, tweens, storage), in the new light and dim colours.
   Load after three.js and before viz.js. Exposes window.NL. */
(function(){
"use strict";
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const K=n=>"pfl-"+n,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,sleep=ms=>new Promise(r=>setTimeout(r,reduced?Math.min(ms,250):ms));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* CSS variable or colour text -> a colour a canvas or three.js can use */
const cv0=document.createElement("canvas").getContext("2d",{willReadFrequently:true}),probe=document.createElement("i");probe.hidden=true;document.body.append(probe);
const css=c=>{probe.style.color="";probe.style.color=c;return getComputedStyle(probe).color};
const hexv=c=>{cv0.fillStyle=css(c.startsWith("--")?`var(${c})`:c);cv0.fillRect(0,0,1,1);const d=cv0.getImageData(0,0,1,1).data;return d[0]<<16|d[1]<<8|d[2]};
const NAMES=["--well","--sheet","--soft","--rule","--grey","--muted","--ink","--accent","--blue","--orange","--red","--teal","--purple","--p6","--p7","--p8"];
let was=null;const snap=()=>NAMES.map(hexv);
const C={};Object.entries({bg:"--well",amber:"--orange",teal:"--teal",blue:"--blue",rose:"--red",mint:"--accent",lilac:"--purple",slate:"--grey",slate2:"--muted",fg:"--ink"}).forEach(([k,v])=>Object.defineProperty(C,k,{get:()=>hexv(v),enumerable:true}));
const stages=[];

function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function textCanvas(text,o){o=o||{};const lines=String(text).split("\n");const fs=o.fs||56,lh=fs*1.22,pad=Math.round(fs*.45);
 const cv=document.createElement("canvas"),ctx=cv.getContext("2d");const font=`${o.weight||650} ${fs}px "Atkinson Hyperlegible Next", Verdana, sans-serif`;ctx.font=font;
 let w=0;lines.forEach(l=>{w=Math.max(w,ctx.measureText(l).width)});cv.width=Math.ceil(w+pad*2);cv.height=Math.ceil(lines.length*lh+pad*1.2);
 ctx.font=font;if(o.bg){ctx.fillStyle=css(o.bg);rr(ctx,0,0,cv.width,cv.height,fs*.3);ctx.fill()}
 ctx.fillStyle=css(o.color||"var(--ink)");ctx.textBaseline="middle";ctx.textAlign="center";lines.forEach((l,i)=>ctx.fillText(l,cv.width/2,pad*.6+lh*(i+.5)));
 const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;return{tex,w:cv.width,h:cv.height,fs}}
function sprite(text,size,o){o=o||{};const t=textCanvas(text,o);const m=new THREE.SpriteMaterial({map:t.tex,transparent:true,depthTest:o.depthTest!==false,depthWrite:false});const s=new THREE.Sprite(m);const h=size*t.h/t.fs;s.scale.set(h*t.w/t.h,h,1);if(o.depthTest===false)s.renderOrder=5;s.userData.retext=()=>textCanvas(text,o).tex;return s}

function facePlane(text,size,o){const t=textCanvas(text,o);const h=size*t.h/t.fs;const m=new THREE.Mesh(new THREE.PlaneGeometry(h*t.w/t.h,h),new THREE.MeshBasicMaterial({map:t.tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.userData.retext=()=>textCanvas(text,o).tex;return m}

function makeStage(el,opt){
 const st={el,ticks:[],pick:[],visible:false,near:false,paused:false,renderer:null,dirty:true,onPick:null,hover:null,onHover:null,mode:"3d"};
 const ld=el.querySelector(".loading");ld&&ld.remove();
 const tools=document.createElement("div");tools.className="stage-tools";
 const rv=document.createElement("button");rv.type="button";rv.textContent="Reset view";rv.onclick=()=>{st.root.rotation.set(0,0,0);st.dirty=true};tools.appendChild(rv);
 if(document.fullscreenEnabled&&el.requestFullscreen){const fs=document.createElement("button");fs.type="button";fs.textContent="Full screen";fs.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else el.requestFullscreen().catch(()=>{})};document.addEventListener("fullscreenchange",()=>{fs.textContent=document.fullscreenElement===el?"Exit full screen":"Full screen"});tools.appendChild(fs)}
 el.appendChild(tools);st.tools=tools;st.rv=rv;
 const scene=new THREE.Scene();scene.background=new THREE.Color(C.bg);scene.fog=new THREE.Fog(C.bg,opt.fogNear||28,opt.fogFar||60);
 const camera=new THREE.PerspectiveCamera(opt.fov||38,1,.1,200);
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.AmbientLight(0xffffff,.72));const dl=new THREE.DirectionalLight(0xffffff,.5);dl.position.set(6,12,9);scene.add(dl);const dl2=new THREE.DirectionalLight(0xffffff,.15);dl2.position.set(-8,4,-6);scene.add(dl2);
 if(opt.floor!==false){const g=new THREE.GridHelper(40,40,hexv("--rule"),hexv("--rule"));g.position.y=opt.floorY||0;scene.add(g)}
 const look=new THREE.Vector3(...opt.look),cam0=new THREE.Vector3(...opt.cam);
 function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(st.renderer)st.renderer.setSize(w,h,false);camera.aspect=w/h;const k=Math.max(1,(opt.aspectRef||1.6)/camera.aspect);camera.position.copy(cam0).sub(look).multiplyScalar(k).add(look);camera.lookAt(look);camera.updateProjectionMatrix();st.dirty=true}
 function attach(){if(st.renderer||st.failed)return;let r;try{r=new THREE.WebGLRenderer({antialias:true})}catch(e){st.failed=true;el.insertAdjacentHTML("beforeend",'<div class="fallback">Your browser could not start WebGL, so this 3D model is unavailable. Use the flat chart instead: it shows the same numbers.</div>');return}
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
function flatTile(items,i,extra,inner){const it=items[i];return`<button type="button" class="ft${extra&&extra.cls?" "+extra.cls:""}" data-i="${i}" style="background:${hex(it.color)};color:${it.tc||"var(--sheet)"};${extra&&extra.style||""}">${inner||esc(it.label||it.title).replace(/\n/g,"<br>")}</button>`}
function flatView(st,html,o){o=o||{};const ov=document.createElement("div");ov.className="flat";ov.hidden=true;ov.innerHTML=`<div class="flat-in">${html}${o.dot?'<span class="fdot" hidden></span>':""}</div>`;st.el.appendChild(ov);st.flat=ov;
 const inn=ov.firstElementChild,dot=inn.querySelector(".fdot");let cur=-1;
 const place=()=>{if(!dot||cur<0||ov.hidden)return;const t=inn.querySelector(`[data-i="${cur}"]`);if(!t)return;const a=inn.getBoundingClientRect(),b=t.getBoundingClientRect();if(!a.width)return;dot.hidden=false;dot.style.left=(b.right-a.left-4)+"px";dot.style.top=(b.top-a.top+4)+"px"};
 ov.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b&&st.meshes&&st.select){const m=st.meshes[+b.dataset.i];if(st.onPick)st.onPick(m);else st.select(m)}});
 st.onSelect=i=>{cur=i;inn.querySelectorAll("[data-i]").forEach(x=>x.classList.toggle("on",+x.dataset.i===i));place()};
 new ResizeObserver(()=>{place();o.onResize&&o.onResize(inn)}).observe(inn);
 st.flatPlace=place;return inn}
function modeSwitch(st,id,def){const seg=document.createElement("div");seg.className="seg";seg.setAttribute("role","group");seg.setAttribute("aria-label","View");seg.innerHTML='<button type="button" data-m="2d">Flat chart</button><button type="button" data-m="3d">3D view</button>';st.tools.prepend(seg);
 const hint=st.el.querySelector(".hint"),h3=hint?hint.textContent:"";
 const set=(m,save)=>{st.mode=m;st.paused=m==="2d";st.flat.hidden=m!=="2d";st.rv.hidden=m==="2d";if(hint)hint.textContent=m==="2d"?"":h3;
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
  if(it.label){const s=facePlane(it.label,it.ls||.24,{color:it.tc||"var(--sheet)",weight:700});const lp=it.lp||[it.pos[0],it.pos[1],it.pos[2]+(it.size?it.size[2]/2:1)+.02];s.position.set(...lp);s.userData.m=m;st.root.add(s);m.userData.spr=s;m.userData.sprY=lp[1]}});
 function select(m){sel=m;meshes.forEach(x=>{x.material.emissiveIntensity=x===m?.42:.06;x.material.opacity=x===m?1:(x.userData.it.opacity||1)});const it=m.userData.it;
  panel.innerHTML=`<span class="kicker">${esc(it.kicker||"")}</span><h4>${esc(it.title||it.label.replace(/\n/g," "))}</h4>${it.desc?`<p>${it.desc}</p>`:""}${it.list?`<ul>${it.list.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}`;st.dirty=true;st.onSelect&&st.onSelect(meshes.indexOf(m))}
 st.onPick=o=>{if(o.userData.it)select(o)};
 st.onHover=o=>{meshes.forEach(x=>{if(x!==sel)x.material.emissiveIntensity=x===o?.22:.06})};
 st.ticks.push(dt=>{let a=false;meshes.forEach(m=>{const tgt=m===sel?(m.userData.it.liftBy??.18):0;const d=tgt-m.userData.lift;if(Math.abs(d)>.001){m.userData.lift+=d*Math.min(1,dt*8);a=true}m.position.y=m.userData.baseY+m.userData.lift;if(m.userData.spr)m.userData.spr.position.y=m.userData.sprY+m.userData.lift});return a});
 st.meshes=meshes;st.select=select;st.items=items;
 if(opt.flat){flatView(st,opt.flat(items),opt.flatOpt);modeSwitch(st,el.id,opt.flatDefault||"2d")}
 select(meshes[opt.initial||0]);return st}



/* ---------- start: subject labs register here; each model builds when it scrolls near ---------- */
document.querySelectorAll(".stage").forEach(s=>s.insertAdjacentHTML("afterbegin",'<div class="loading">Loading 3D model…</div>'));
function start(map){map=map.filter(m=>$(m[0]));
 const run=()=>{const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const f=map.find(m=>$(m[0])===e.target);try{f[1]()}catch(err){console.error(err)}})},{rootMargin:"600px 0px"});
  map.forEach(m=>io.observe($(m[0])));if(window.THREE)requestAnimationFrame(loop)};
 const fr=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
 fr.then(run)}
/* toolkit for subject labs */
/* light <-> dim: swap every theme colour in the 3D scenes and redraw their labels */
requestAnimationFrame(()=>was=snap());
new MutationObserver(()=>{const now=snap(),map=new Map((was||now).map((h,i)=>[h,now[i]]));was=now;stages.forEach(st=>{const fix=c=>{const h=map.get(c.getHex());if(h!=null)c.setHex(h)};fix(st.scene.background);fix(st.scene.fog.color);
 st.scene.traverse(o=>{if(o.userData&&o.userData.retext){o.material.map=o.userData.retext();return}if(o.isLight||!o.material)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.color&&!m.vertexColors&&fix(m.color))});st.dirty=true})}).observe(document.documentElement,{attributes:true,attributeFilter:["data-mode"]});
window.NL=Object.freeze({start,$,C,K,css,hexv,blocksScene,esc,facePlane,flatTile,flatView,hex,makeStage,modeSwitch,reduced,rowsFlat,rr,sleep,sprite,store,textCanvas,tweener});
})();
