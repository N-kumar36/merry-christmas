import * as T from "three";
import cfg from "../config.js";
import {Person,poses,mix} from "./people.js";
import {buildGallery,HALL,TREE,ARCH_Z} from "./gallery.js";
import {heartCanvas,petal} from "./art.js";
import {startMusic,setMusic,chime} from "./music.js";
const $=s=>document.querySelector(s),clamp=T.MathUtils.clamp,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=(r,dt)=>1-Math.exp(-r*dt),touch=matchMedia("(pointer:coarse)").matches;
$("#nameA").textContent=$("#tagGirl").textContent=cfg.girl;$("#nameB").textContent=$("#tagBoy").textContent=cfg.boy;
$("#mark").textContent=`${cfg.girl} & ${cfg.boy}`;document.title=`${cfg.girl} & ${cfg.boy}'s Christmas`;
$("#title h2").textContent=cfg.treeTitle;$("#title p").textContent=cfg.treeLine;
[...cfg.letter,cfg.letterSign].forEach(t=>{const p=document.createElement("p");p.textContent=t;$(".paper").append(p)});
$("#help").textContent="Walk with the arrow keys or W A S D. Drag to look around.";

let renderer;
try{renderer=new T.WebGLRenderer({canvas:$("#view"),antialias:true})}catch(e){$("#start").textContent="This browser can't show 3D";throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.6:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene();scene.background=new T.Color("#0c1a2c");
const cam=new T.PerspectiveCamera(45,1,.1,80);
const hemi=new T.HemisphereLight("#ffe6c4","#4a2c22",1.55);scene.add(hemi);
const sun=new T.DirectionalLight("#ffdcae",2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:22});scene.add(sun,sun.target);
const fill=new T.DirectionalLight("#8fb0e0",.6);fill.position.set(-3,4,-8);scene.add(fill);
const face=new T.PointLight("#ffe2c2",5,7,1.4);scene.add(face);

await Promise.race([document.fonts.load("40px 'Elsie Swash Caps'"),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
const hall=buildGallery(scene,cfg);
const pair=new T.Group();scene.add(pair);const girl=new Person(true),boy=new Person(false);pair.add(girl.root,boy.root);

// state
const pos=V(0,0,10.6);let head=Math.PI,yaw=Math.PI,pitch=.17,speed=0,phase=0,dist=4.1,started=false,time=0,dragAt=-9;
let act="walk",actT=0,blend=1,from=null,now=null,spot=null,wishI=-1;
const DUR={wish:cfg.wishes.length*2.5+.4,hug:11,kiss:11.5,dance:16};

// hearts
const ht=new T.CanvasTexture(heartCanvas());ht.colorSpace=T.SRGBColorSpace;
const hearts=Array.from({length:36},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:ht,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return{s,life:0,v:V()}});
function burst(n){const y=1.75;for(const h of hearts){if(n<=0)break;if(h.life>0)continue;n--;h.life=h.max=2+Math.random()*1.3;h.size=.1+Math.random()*.13;h.s.position.set(pos.x+(Math.random()-.5)*.5,y+Math.random()*.2,pos.z+(Math.random()-.5)*.5);h.v.set((Math.random()-.5)*.6,.35+Math.random()*.4,(Math.random()-.5)*.6);h.s.visible=true}}

// rose petals that fall around them in the tender moments
const PN=110,pp=new Float32Array(PN*3);for(let i=0;i<PN;i++){pp[i*3]=(Math.random()-.5)*5;pp[i*3+1]=Math.random()*4;pp[i*3+2]=(Math.random()-.5)*5}
const pt=new T.CanvasTexture(petal());pt.colorSpace=T.SRGBColorSpace;
const petals=new T.Points(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(pp,3)),new T.PointsMaterial({map:pt,size:.1,transparent:true,depthWrite:false,opacity:0}));petals.frustumCulled=false;scene.add(petals);
let mood=0,idle=0,idleN=0;

// the story that plays by itself
let story=null,si=0,sT=0,pic=null;
const STORY=[{go:[0,8.6]},{pic:0},{go:[0,5.2]},{pic:3},{act:"wish"},{go:[0,-.8]},{act:"hug"},{go:[0,-1.6]},{pic:7},{go:[0,ARCH_Z]},{act:"kiss"},{go:[0,-6.9]},{tree:1},{act:"dance"},{act:"kiss"}];
function caption(t){$("#caption").textContent=t||$("#caption").textContent;$("#caption").classList.toggle("show",!!t)}
function stopStory(){if(!story)return;story=null;pic=null;caption("");document.body.classList.remove("story");$("#story").textContent="Play our story"}
function playStory(){
  document.body.classList.add("cut","story");$("#story").textContent="Stop the story";
  setTimeout(()=>{perform("walk");blend=1;pos.set(0,0,11);head=yaw=Math.PI;pitch=.17;speed=0;first=true;story=STORY;si=0;sT=0;pic=null;document.body.classList.remove("cut")},started?420:0);
}
function storyStep(dt){ // returns the heading to walk in, or null to stand still
  const s=story[si],next=()=>{si++;sT=0;pic=null;caption("");if(si>=story.length)stopStory()};sT+=dt;
  if(s.go){const dx=s.go[0]-pos.x,dz=s.go[1]-pos.z;if(Math.hypot(dx,dz)<.22||sT>14){next();return null}return Math.atan2(dx,dz)}
  if(s.pic!==undefined){pic=hall.spots[s.pic];if(sT>.7)caption(pic.caption);if(sT>4.6)next();return null}
  if(s.act){if(sT===dt)perform(s.act);else if(act==="walk"&&sT>1.4)next();return null}
  if(s.tree){if(sT===dt)celebrate();if(sT>8.5)next();return null}
}
function celebrate(){hall.lightTree();chime();show=9;yaw=Math.atan2(TREE.x-pos.x,TREE.z-pos.z);dragAt=time;$("#title").classList.add("show");clearTimeout(celebrate.t);celebrate.t=setTimeout(()=>$("#title").classList.remove("show"),8500)}

// speech
let talker=null,talkEnd=0;
function say(l,sec=2.3){if(!l)return;talker=l.from==="girl"?girl:boy;talkEnd=time+sec;$("#bubble").textContent=l.text}
function perform(a){
  if(!started||document.querySelector("dialog[open]"))return;
  from=now;blend=0;act=a;actT=0;wishI=-1;
  document.querySelectorAll("#dock button").forEach(b=>b.classList.toggle("on",b.dataset.act===a));
  if(a!=="walk"){if(a!=="wish")say(cfg[a],a==="kiss"?0.01:2.6);$("#help").style.opacity=0}else talkEnd=0;
}
document.querySelectorAll("#dock button").forEach(b=>b.onclick=()=>{idle=0;perform(act===b.dataset.act?"walk":b.dataset.act);b.blur()});

// input
const keys={},K={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
addEventListener("keydown",e=>{if(document.querySelector("dialog[open]")||!started)return;if(K[e.code]){keys[K[e.code]]=1;e.preventDefault()}
  else if(!e.repeat&&!e.ctrlKey&&!e.metaKey){if(e.code==="KeyE")$("#prompt").hidden||$("#prompt").click();const a={Digit1:"wish",Digit2:"hug",Digit3:"kiss",Digit4:"dance"}[e.code];a&&perform(a)}});
addEventListener("keyup",e=>{if(K[e.code])keys[K[e.code]]=0});addEventListener("blur",()=>{for(const k in keys)keys[k]=0});
let joy={x:0,y:0};const st=$("#stick"),kn=$("#stick b");
const jm=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy={x,y:-y};kn.style.transform=`translate(${x*38}px,${y*38}px)`};
const j0=()=>{joy={x:0,y:0};kn.style.transform=""};
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);jm(e)};st.onpointermove=e=>st.hasPointerCapture(e.pointerId)&&jm(e);st.onpointerup=st.onpointercancel=j0;
const cv=$("#view");let drag=null;
cv.onpointerdown=e=>{if(!started)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
cv.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=clamp(pitch+(e.clientY-drag[1])*.003,-.08,.6);drag=[e.clientX,e.clientY];dragAt=time};cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.addEventListener("wheel",e=>{dist=clamp(dist+e.deltaY*.003,2.4,6)},{passive:true});

$("#start").textContent="Take my hand";$("#start").disabled=false;$("#watch").hidden=false;
$("#start").onclick=()=>{started=true;document.body.classList.remove("intro");$("#start").blur();try{startMusic()}catch{}};
$("#watch").onclick=()=>{$("#start").click();playStory()};
$("#story").onclick=()=>{$("#story").blur();if(document.body.classList.contains("story")){if(story){stopStory();perform("walk")}}else playStory()};
let music=true;$("#sound").onclick=()=>{music=!music;setMusic(music);$("#sound").textContent=music?"Music on":"Music off";$("#sound").setAttribute("aria-pressed",music)};
document.querySelectorAll("dialog").forEach(d=>{d.querySelector(".close").onclick=()=>d.close();d.onclick=e=>e.target===d&&d.close()});
function open(d){for(const k in keys)keys[k]=0;j0();d.showModal()}

// the button that appears near things
let promptId="";
function prompts(){
  let id="",label="",fn;spot=null;
  if(act==="walk"&&!story){
    let best=1.75;for(const s of hall.spots){const d=Math.hypot(s.pos.x-pos.x,s.pos.z-pos.z);if(d<best){best=d;spot=s}}
    if(spot){id="s"+hall.spots.indexOf(spot);const s=spot;label=s.type==="letter"?"Read the letter":"Look at this picture";fn=()=>{if(s.type==="letter")return open($("#letter"));$("#photo img").src=s.src;$("#photo img").alt=s.caption;$("#photo figcaption").textContent=s.caption;open($("#photo"))}}
    else if(!hall.lit&&Math.hypot(pos.x-TREE.x,pos.z-TREE.z)<3.9){id="tree";label="Light the tree together";fn=celebrate}
    else if(Math.abs(pos.z-ARCH_Z)<.8&&Math.abs(pos.x)<1.3){id="kiss";label="You're under the mistletoe. Kiss?";fn=()=>perform("kiss")}
  }
  if(id!==promptId){promptId=id;const b=$("#prompt");b.hidden=!id;b.textContent=label;b.onclick=()=>{b.blur();fn()}}
}
function collide(){
  pos.x=clamp(pos.x,-4.2,4.2);pos.z=clamp(pos.z,-12.9,12.9);
  for(const[x,z,r]of[[TREE.x,TREE.z,2.75],[-1.75,ARCH_Z,.62],[1.75,ARCH_Z,.62],[4.7,-8.6,1.75]]){const dx=pos.x-x,dz=pos.z-z,d=Math.hypot(dx,dz);if(d<r&&d>.001){pos.x=x+dx/d*r;pos.z=z+dz/d*r}}
}
const look=V(0,1.3,8),cp=V(0,2,15),tmp=V();let first=true,show=0;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?56:45;cam.updateProjectionMatrix()}addEventListener("resize",resize);resize();
function tag(el,p,dy,vis){tmp.set(0,1.62+dy,0);p.root.localToWorld(tmp);tmp.project(cam);const on=vis&&tmp.z<1;el.style.opacity=on?"":0;const w=el.offsetWidth;const x=clamp((tmp.x+1)/2*innerWidth-w/2,10,innerWidth-w-10),y=Math.max(60,(1-tmp.y)/2*innerHeight-el.offsetHeight);el.style.transform=`translate(${x}px,${y}px)`}

function step(dt){
  time+=dt;
  let ix=(keys.r||0)-(keys.l||0)+joy.x,iy=(keys.u||0)-(keys.d||0)+joy.y;const il=Math.min(1,Math.hypot(ix,iy));
  if(document.querySelector("dialog[open]"))ix=iy=0;
  if(il>.15)stopStory();
  if(il>.15&&act!=="walk"&&actT>.6)perform("walk");
  const auto=story?storyStep(dt):null,moving=act==="walk"&&(il>.15||auto!==null)&&started;
  // standing still for a while: a kiss or a hug happens by itself
  idle=started&&act==="walk"&&!moving&&!story&&!drag&&show<=0&&!document.querySelector("dialog[open]")?idle+dt:0;
  if(idle>9){idle=0;perform(["kiss","hug"][idleN++%2])}
  if(pic&&act==="walk"){const w=Math.atan2(pic.pos.x+pic.k*1.2-pos.x,pic.pos.z-pos.z);head+=wrap(w-head)*ease(2.5,dt);yaw+=wrap(w-yaw)*ease(1.8,dt)}
  if(moving){const want=auto!==null?auto:yaw+Math.atan2(-ix,iy),df=wrap(want-head);head+=df*ease(5,dt);const rel=Math.abs(wrap(head-yaw));if(!drag&&time-dragAt>.8&&rel<2.3)yaw+=wrap(head-yaw)*ease(.9,dt)}
  speed+=((moving?(auto!==null?1.45:1.75*il):0)-speed)*ease(moving?5:9,dt);
  pos.x+=Math.sin(head)*speed*dt;pos.z+=Math.cos(head)*speed*dt;collide();
  phase+=dt*(act==="dance"?3.4:Math.max(speed,.4)/.235);
  const near=act==="hug"||act==="kiss"||act==="dance";mood+=((near?1:0)-mood)*ease(1.3,dt);document.body.classList.toggle("near",near);
  hemi.intensity=1.55-.75*mood;sun.intensity=2.1-1.2*mood;fill.intensity=.6-.35*mood;
  petals.material.opacity=mood*.95;petals.visible=mood>.02;if(petals.visible){petals.position.set(pos.x,0,pos.z);for(let i=0;i<PN;i++){let y=pp[i*3+1]-dt*(.35+(i%5)*.06);if(y<.02)y=4;pp[i*3+1]=y;pp[i*3]+=Math.sin(time*1.3+i)*dt*.25}petals.geometry.attributes.position.needsUpdate=true}
  if(act!=="walk"){
    actT+=dt;
    if(act==="dance")head+=dt*.75*Math.min(1,actT);
    else if(act==="hug"&&actT>2&&actT<6)head+=dt*Math.PI/2*Math.sin((actT-2)/4*Math.PI)*Math.PI/2; // one full turn
    else{const nt=Math.hypot(pos.x-TREE.x,pos.z-TREE.z)<7&&pos.z>TREE.z+1;if(nt&&!drag&&time-dragAt>1.5)yaw+=wrap(Math.atan2(TREE.x-pos.x,TREE.z-pos.z)-yaw)*ease(1.4,dt);head+=wrap(yaw-head)*ease(3,dt)}
    if(act==="wish"){const i=Math.floor((actT-.5)/2.5);if(actT>.5&&i!==wishI&&cfg.wishes[i]){wishI=i;say(cfg.wishes[i]);burst(2)}}
    if(act==="kiss"){if(actT-dt<1.7&&actT>=1.7)burst(5);if(actT-dt<4.7&&actT>=4.7)burst(24);if(actT-dt<7&&actT>=7)burst(8);if(actT-dt<9.2&&actT>=9.2)say(cfg.kiss,2.2)}
    if(act==="hug"&&Math.floor(actT/1.6)!==Math.floor((actT-dt)/1.6))burst(5);
    if(act==="dance"&&Math.floor(actT*.8)!==Math.floor((actT-dt)*.8))burst(1);
    if(actT>DUR[act])perform("walk");
  }
  pair.position.copy(pos);pair.rotation.y=head;
  const to=poses[act](actT,phase,clamp(speed/1.6,0,1));blend=Math.min(1,blend+dt/.85);
  const k=blend*blend*(3-2*blend);now=from&&k<1?{g:mix(from.g,to.g,k),b:mix(from.b,to.b,k)}:to;
  girl.apply(now.g,phase,dt,time);boy.apply(now.b,phase,dt,time);
  hall.update(time,dt);
  for(const h of hearts)if(h.life>0){h.life-=dt;h.s.position.addScaledVector(h.v,dt);const f=h.life/h.max;h.s.scale.setScalar(h.size*Math.min(1,(1-f)*6));h.s.material.opacity=Math.min(1,f*2);h.s.visible=h.life>0}
  sun.position.set(pos.x+2.5,8,pos.z+5);sun.target.position.copy(pos);
  // camera
  if(show>0&&moving&&show<6.5){show=0;$("#title").classList.remove("show")}
  show=Math.max(0,show-dt);const wide=show>0&&act==="walk"&&!moving;
  const close=act==="walk"?1:act==="dance"?.8:act==="hug"?.62:act==="kiss"?.62-.14*clamp((actT-3)/3,0,1):.62,D=(started?dist:5.4)*close*(innerWidth<innerHeight?1.12:1)*(wide?1.75:1),Y=wide?2.5:act==="walk"?1.32:act==="kiss"?1.42:1.3;
  const cy=started?yaw+(act==="kiss"||act==="hug"?Math.sin(Math.max(0,actT-1.5)*.33)*.42*mood:0):Math.PI+Math.sin(time*.15)*.12,lift=started?0:.75;
  const cosP=Math.cos(pitch);let F=D;while(F>1.5&&Math.hypot(pos.x-Math.sin(cy)*cosP*F-TREE.x,pos.z-Math.cos(cy)*cosP*F-TREE.z)<2.5)F-=.1; // keep the camera out of the tree
  tmp.set(pos.x-Math.sin(cy)*cosP*F,Y+lift*.3+Math.sin(wide?-.05:pitch)*D,pos.z-Math.cos(cy)*cosP*F);tmp.x=clamp(tmp.x,-4.6,4.6);tmp.z=clamp(tmp.z,-13.6,13.6);tmp.y=clamp(tmp.y,.4,5.8);
  cp.lerp(tmp,first?1:ease(4.5,dt));look.lerp(tmp.set(pos.x,Y+lift,pos.z),first?1:ease(7,dt));first=false;
  cam.position.copy(cp);cam.lookAt(look);face.position.copy(cp).lerp(look,.25);face.position.y+=.5;cam.updateMatrixWorld();
  if(started)prompts();
  const talking=time<talkEnd&&talker;$("#bubble").classList.toggle("show",!!talking);if(talking){tag($("#bubble"),talker,talker===boy?.3:.18,true)}
  const calm=act==="walk";tag($("#tagGirl"),girl,.14,calm&&started);tag($("#tagBoy"),boy,.26,calm&&started);
}
let last=performance.now();
renderer.setAnimationLoop(t=>{const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;step(dt);renderer.render(scene,cam)});
// for testing from the console
window.merry={go(x,z,h=Math.PI){pos.set(x,0,z);head=yaw=h},perform,run(s){for(let i=0;i<s*60;i++)step(1/60);renderer.render(scene,cam)},info:()=>({act,actT,pos,calls:renderer.info.render.calls,tris:renderer.info.render.triangles})};
