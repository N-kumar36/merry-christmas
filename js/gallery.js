import * as T from "three";
import * as art from "./art.js";
const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0);
export const HALL={x:5,z:14,h:6.8},TREE=V(0,0,-10.2),ARCH_Z=-4.6;
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const rand=art.rng(77);

export function buildGallery(scene,cfg){
  const box=(w,h,d,mat,x,y,z,p=scene)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
  const pine=M("#2c6352"),wood=M("#4a2b1e",{roughness:.6}),cream=M("#eadcc0"),gold=M("#c8964a",{metalness:.65,roughness:.35}),red=M("#a92833"),white=M("#fbf3e4",{roughness:1});
  const glowT=tex(art.glow()),poolT=tex(art.pool()),lightSets=[];

  // room
  const ft=tex(art.planks());ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(2.5,7);
  const plane=(w,h,mat,x,y,z,rx=0,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);scene.add(m);return m};
  plane(10,28,M("#fff",{map:ft,roughness:.42}),0,0,0,-Math.PI/2).receiveShadow=true;
  plane(2.7,20.2,gold,0,.006,3.6,-Math.PI/2).receiveShadow=true;
  plane(2.52,20.02,M("#8d1f2a",{roughness:1}),0,.012,3.6,-Math.PI/2).receiveShadow=true;
  const rug=new T.Mesh(new T.CircleGeometry(3.1,64),M("#8d1f2a",{roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(TREE.x,.016,TREE.z);rug.receiveShadow=true;scene.add(rug);
  const ring=new T.Mesh(new T.RingGeometry(2.86,2.94,64),gold);ring.rotation.x=-Math.PI/2;ring.position.set(TREE.x,.022,TREE.z);scene.add(ring);
  plane(10,28,M("#142a26"),0,HALL.h,0,Math.PI/2);
  for(const k of[-1,1]){
    plane(28,HALL.h,pine,k*5,HALL.h/2,0,0,-k*Math.PI/2).receiveShadow=true;
    box(.08,1.0,28,cream,k*4.97,.5,0);box(.16,.07,28,cream,k*4.93,1.03,0);box(.14,.16,28,cream,k*4.93,.08,0);box(.22,.2,28,cream,k*4.9,HALL.h-.1,0);
    for(let z=-13;z<=13;z+=2)box(.03,.62,1.6,M("#dccba9"),k*4.92,.54,z);
  }
  for(let z=-12;z<=12;z+=4)box(10,.26,.26,wood,0,HALL.h-.13,z);
  // back wall with door and wreath
  plane(10,HALL.h,pine,0,HALL.h/2,14,0,Math.PI);box(2.5,3.3,.12,cream,0,1.65,13.95);box(1.05,3,.12,wood,-.54,1.5,13.88);box(1.05,3,.12,wood,.54,1.5,13.88);
  // window wall
  const sh=new T.Shape([[-5,0],[5,0],[5,HALL.h],[-5,HALL.h]].map(p=>new T.Vector2(...p))),hole=new T.Path();
  hole.moveTo(-2.9,.7);hole.lineTo(2.9,.7);hole.lineTo(2.9,3.3);hole.absarc(0,3.3,2.9,0,Math.PI);hole.lineTo(-2.9,.7);sh.holes.push(hole);
  const wm=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false,curveSegments:40}),pine);wm.position.z=-14.3;scene.add(wm);
  for(const x of[-1.45,0,1.45])box(.07,x?5:5.5,.1,cream,x,.7+(x?5:5.5)/2,-14.1);for(const y of[2,3.3])box(5.8,.07,.1,cream,0,y,-14.1);
  const rim=new T.Mesh(new T.TorusGeometry(2.9,.09,12,60,Math.PI),cream);rim.position.set(0,3.3,-13.98);scene.add(rim);for(const k of[-1,1])box(.18,2.65,.18,cream,k*2.9,1.98,-13.98);box(6.3,.14,.4,cream,0,.66,-13.9);
  const back=plane(30,19,new T.MeshBasicMaterial({map:tex(art.night()),fog:false}),0,5,-26);back.material.toneMapped=false;

  // greenery
  const cone=new T.ConeGeometry(.05,.34,5);cone.translate(0,.17,0);
  function foliage(items,mat=M("#fff",{roughness:.95})){const m=new T.InstancedMesh(cone,mat,items.length),o=new T.Object3D(),c=new T.Color();items.forEach(([p,d,s],i)=>{o.position.copy(p);o.quaternion.setFromUnitVectors(Y,d.normalize());o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHSL(.4+rand()*.05,.42+rand()*.1,.13+rand()*.11))});m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
  const COL=["#ffd27a","#ffb45c","#ff6a62","#ffe9bf","#8fd6c8"].map(c=>new T.Color(c));
  function lights(pts,o={}){
    const n=pts.length,g=new T.BufferGeometry().setFromPoints(pts),col=new Float32Array(n*3);g.setAttribute("color",new T.BufferAttribute(col,3));
    const glow=new T.Points(g,new T.PointsMaterial({map:glowT,size:o.size||.42,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    const bulbs=new T.InstancedMesh(new T.SphereGeometry(o.r||.028,8,6),new T.MeshBasicMaterial(),n),m=new T.Matrix4();pts.forEach((p,i)=>{bulbs.setMatrixAt(i,m.makeTranslation(p.x,p.y,p.z));bulbs.setColorAt(i,COL[0])});
    glow.frustumCulled=bulbs.frustumCulled=false;scene.add(glow,bulbs);
    const set={glow,bulbs,col,n,pts,colors:pts.map((_,i)=>o.warm?COL[i%4===1?1:0]:COL[i%5]),ph:pts.map(()=>rand()*6.3),level:o.level||(()=>1)};lightSets.push(set);return set}
  const along=(curve,n,r,s)=>{const out=[];for(let i=0;i<n;i++){const u=i/n,p=curve.getPoint(u),t=curve.getTangent(u),a=V(rand()-.5,rand()-.5,rand()-.5).cross(t).normalize();out.push([p.addScaledVector(a,r*rand()),a.multiplyScalar(1).addScaledVector(t,.5),s*(.6+rand()*.5)])}return out};
  const swag=[],swagL=[];
  for(const k of[-1,1])for(let z=-12;z<14;z+=4){const c=new T.QuadraticBezierCurve3(V(k*4.82,4.6,z-(z<-11?1.8:2)),V(k*4.78,3.7,z),V(k*4.82,4.6,z+2));swag.push(...along(c,120,.05,.62));for(let i=0;i<11;i++)swagL.push(c.getPoint((i+.5)/11).add(V(-k*.13,-.04,0)))}
  foliage(swag);lights(swagL,{warm:true,size:.36});
  // strings of lights across the ceiling
  const str=[],lineM=new T.LineBasicMaterial({color:"#0c1512"});
  for(let z=11;z>=-7;z-=3){const c=new T.QuadraticBezierCurve3(V(-4.9,6,z),V(0,4.7,z-1.5),V(4.9,6,z-3));scene.add(new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(30)),lineM));for(let i=1;i<18;i++)str.push(c.getPoint(i/18).add(V(0,-.04,0)))}
  lights(str,{warm:true,r:.035,size:.5});

  // tree
  const R=1.95,TH=5.1,rad=h=>{const n=7,f=h*n%1;return R*(1-h)*(1.02-.3*f)+.06},items=[];
  for(let i=0;i<3400;i++){const h=1-Math.sqrt(1-rand()*.985),a=rand()*6.283,r=rad(h)*(.5+rand()*.5);items.push([V(TREE.x+Math.cos(a)*r*.92,.65+h*(TH-.75),TREE.z+Math.sin(a)*r*.92),V(Math.cos(a),-.28+h*.5+rand()*.3,Math.sin(a)),.85+rand()*.5])}
  foliage(items);
  const core=new T.Mesh(new T.ConeGeometry(R*.62,TH-.7,24),M("#0c231b"));core.position.set(TREE.x,.7+(TH-.7)/2,TREE.z);scene.add(core);
  const trunk=new T.Mesh(new T.CylinderGeometry(.16,.2,.8,16),wood);trunk.position.set(TREE.x,.4,TREE.z);const pot=new T.Mesh(new T.CylinderGeometry(.5,.38,.5,28),gold);pot.position.set(TREE.x,.25,TREE.z);pot.castShadow=true;scene.add(trunk,pot);
  const spiral=(n,turns,out,off)=>Array.from({length:n},(_,i)=>{const h=1-Math.sqrt(1-(i+.5)/n*.97),a=i*turns+off,r=rad(h)*out+.05;return V(TREE.x+Math.cos(a)*r,.62+h*(TH-.75),TREE.z+Math.sin(a)*r)});
  [["#b72835",0],["#d9a24c",1],["#f4e8d2",2]].forEach(([c,o])=>{const p=spiral(38,2.399,1.0,o*2.1+.4),m=new T.InstancedMesh(new T.SphereGeometry(.085,20,14),M(c,{metalness:o===2?.1:.5,roughness:.25}),38),x=new T.Matrix4();p.forEach((v,i)=>m.setMatrixAt(i,x.makeTranslation(v.x,v.y-.07,v.z)));m.castShadow=true;scene.add(m)});
  let lit=0,litTarget=0;
  const treeL=lights(spiral(230,2.399,1.04,1),{size:.46,r:.034,level:p=>T.MathUtils.clamp((lit*1.25-(p.y-.5)/TH)*6,0,1)});
  const ss=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.15:.36;ss[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}
  const starG=new T.ExtrudeGeometry(ss,{depth:.06,bevelThickness:.04,bevelSize:.03,bevelSegments:2});starG.center();
  const starM=M("#e9b95c",{emissive:"#ffc65a",emissiveIntensity:0,metalness:.4,roughness:.4}),star=new T.Mesh(starG,starM);star.position.set(TREE.x,TH+.28,TREE.z);scene.add(star);
  const starGlow=new T.Sprite(new T.SpriteMaterial({map:glowT,color:"#ffc766",blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));starGlow.scale.setScalar(3);starGlow.position.copy(star.position);scene.add(starGlow);
  const treeLight=new T.PointLight("#ffb868",0,13,1.6);treeLight.position.set(0,2.6,TREE.z+2.6);scene.add(treeLight);
  // presents
  [[-1.5,.9,.6,.45,.6,"#24506a",.3],[-1.05,1.45,.42,.32,.42,"#eadcc0",-.4],[1.35,1.15,.62,.5,.55,"#b72835",-.25],[1.95,.6,.4,.6,.4,"#2f6a57",.5],[.75,1.62,.4,.24,.5,"#d9a24c",.2],[-2,.2,.4,.7,.4,"#b72835",.1]].forEach(([x,z,w,h,d,c,r])=>{const g=new T.Group();g.position.set(TREE.x+x,0,TREE.z+z);g.rotation.y=r;scene.add(g);const rb=c==="#eadcc0"||c==="#d9a24c"?red:white;box(w,h,d,M(c,{roughness:.6}),0,h/2+.02,0,g);box(.07,h+.012,d+.012,rb,0,h/2+.02,0,g);box(w+.012,h+.012,.07,rb,0,h/2+.02,0,g);for(const k of[-1,1]){const b=new T.Mesh(new T.TorusGeometry(.075,.02,8,20),rb);b.position.set(k*.075,h+.07,0);b.rotation.z=k*.5;b.scale.y=.65;g.add(b)}});

  // mistletoe arch
  const pts=[V(-1.75,0,ARCH_Z),V(-1.75,1,ARCH_Z),V(-1.75,2,ARCH_Z)];for(let i=0;i<=12;i++){const a=Math.PI*(1-i/12);pts.push(V(Math.cos(a)*1.75,2.35+Math.sin(a)*1.3,ARCH_Z))}pts.push(V(1.75,2,ARCH_Z),V(1.75,1,ARCH_Z),V(1.75,0,ARCH_Z));
  const ac=new T.CatmullRomCurve3(pts),tube=new T.Mesh(new T.TubeGeometry(ac,80,.05,10),wood);scene.add(tube);foliage(along(ac,900,.08,.78));lights(Array.from({length:64},(_,i)=>ac.getPoint((i+.5)/64).add(V((rand()-.5)*.1,(rand()-.5)*.1,(i%2?1:-1)*.17))),{warm:true,size:.4});
  const mt=new T.Group();mt.position.set(0,3.5,ARCH_Z);scene.add(mt);const leaf=M("#6f9a55");for(let i=0;i<11;i++){const a=i*.571,l=new T.Mesh(new T.SphereGeometry(.12,12,8),leaf);l.scale.set(.32,1.25,.12);l.position.set(Math.cos(a)*.1,-.27,Math.sin(a)*.1);l.rotation.set(Math.sin(a)*.7,-a,-Math.cos(a)*.7);mt.add(l)}for(let i=0;i<8;i++){const b=new T.Mesh(new T.SphereGeometry(.028,12,8),white);b.position.set(Math.cos(i*2.4)*.07,-.33-rand()*.1,Math.sin(i*2.4)*.07);mt.add(b)}
  for(const k of[-1,1]){const b=new T.Mesh(new T.TorusGeometry(.1,.032,10,24),red);b.position.set(k*.1,-.08,.05);b.rotation.z=k*.45;b.scale.y=.6;mt.add(b)}

  // fireplace
  const fp=new T.Group();fp.position.set(4.95,0,-8.6);fp.rotation.y=-Math.PI/2;scene.add(fp);const brick=M("#7d4436");
  box(2.3,2,.5,brick,0,1,.1,fp);box(1.6,4.8,.3,brick,0,4.4,.05,fp);box(2.7,.14,.8,wood,0,2.05,.2,fp);box(2.6,.1,1,M("#3a3230"),0,.05,.45,fp);
  const hearth=new T.Mesh(new T.PlaneGeometry(1.25,1.15),new T.MeshBasicMaterial({color:"#170a07"}));hearth.position.set(0,.68,.356);fp.add(hearth);for(const k of[-1,1])box(.12,1.25,.12,cream,k*.68,.7,.38,fp);box(1.5,.12,.12,cream,0,1.32,.38,fp);
  for(const k of[-.18,.18]){const l=new T.Mesh(new T.CylinderGeometry(.07,.07,.85,10),wood);l.rotation.z=Math.PI/2+k*.4;l.position.set(0,.2+Math.abs(k)*.2,.5+k*.5);fp.add(l)}
  const flames=[-.28,-.1,.09,.27,0].map((x,i)=>{const m=new T.Mesh(new T.ConeGeometry(.13,.6+(i%2)*.2,10),new T.MeshBasicMaterial({color:i===4?"#ffe08a":i%2?"#ff9a3d":"#ff6f2a",transparent:true,opacity:.88}));m.geometry.translate(0,.3,0);m.position.set(x,.22,.42+(i===4?.09:0));fp.add(m);return m});
  const fire=new T.PointLight("#ff8a3c",8,9,1.7);fire.position.set(3.7,1,-8.6);scene.add(fire);
  const fg=new T.Sprite(new T.SpriteMaterial({map:glowT,color:"#ff8a3c",transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));fg.scale.setScalar(2.6);fg.position.set(4.3,.7,-8.6);scene.add(fg);
  [cfg.girl,cfg.boy].forEach((n,i)=>{const g=new T.Group();g.position.set(i?.72:-.72,1.72,.5);fp.add(g);const mt=i?M("#24425f"):red;box(.25,.46,.09,mt,0,0,0,g);const toe=new T.Mesh(new T.CapsuleGeometry(.1,.16,6,14),mt);toe.rotation.z=Math.PI/2;toe.position.set(.08,-.26,0);g.add(toe);box(.29,.17,.12,white,0,.22,0,g);const l=new T.Mesh(new T.PlaneGeometry(.16,.16),new T.MeshStandardMaterial({map:tex(art.stocking(n[0]))}));l.position.set(0,.22,.062);g.add(l)});

  // pictures
  const spots=[];
  const poolMat=new T.MeshBasicMaterial({map:poolT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5});
  function hang(x,z,src,data){
    const k=Math.sign(x),g=new T.Group();g.position.set(k*4.94,2.35,z);g.rotation.y=-k*Math.PI/2;scene.add(g);
    const pl=new T.Mesh(new T.PlaneGeometry(3.6,3.2),poolMat);pl.position.set(0,-.05,-.03);g.add(pl);
    box(.5,.06,.06,gold,0,1.2,.26,g);box(.03,.03,.26,gold,0,1.2,.13,g);
    const s={pos:V(k*3.7,0,z),k,...data,set(im){s.inner&&g.remove(s.inner);const n=s.inner=new T.Group();g.add(n);const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=Math.min(2.2/iw,1.8/ih),w=iw*sc,h=ih*sc;
      box(w+.34,h+.34,.07,gold,0,0,.03,n);box(w+.24,h+.24,.08,white,0,0,.035,n);const t=tex(im),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6,emissive:"#fff",emissiveMap:t,emissiveIntensity:.32}));m.position.z=.08;n.add(m);s.src=im.src||im.toDataURL("image/jpeg",.9)}};
    s.set(src);spots.push(s);return s}
  [8.6,5.2,1.8,-1.6].forEach((z,r)=>[-1,1].forEach((k,c)=>{const i=r*2+c,s=hang(k*5,z,art.picture(i),{type:"photo",caption:cfg.captions[i]||""});
    const load=ext=>{const im=new Image();im.onload=()=>s.set(im);im.onerror=()=>ext==="jpg"&&load("png");im.src=`photos/${i+1}.${ext}`};load("jpg")}));
  hang(-5,-8.6,art.envelope(cfg.girl),{type:"letter"});

  // snow: outside always, inside once the tree is lit
  const flakes=(n,b,size)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=b[0]+rand()*(b[1]-b[0]);p[i*3+1]=rand()*b[4];p[i*3+2]=b[2]+rand()*(b[3]-b[2])}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({map:glowT,size,transparent:true,depthWrite:false,color:"#fff"}));m.frustumCulled=false;scene.add(m);return{m,p,n,h:b[4]}};
  const outS=flakes(500,[-8,8,-23,-14.6,9],.16),inS=flakes(420,[-5,5,-13.5,4,6.6],.075);inS.m.material.opacity=0;
  const fall=(s,dt,t,v)=>{for(let i=0;i<s.n;i++){let y=s.p[i*3+1]-dt*v*(.7+(i%7)/10);if(y<0)y+=s.h;s.p[i*3+1]=y;s.p[i*3]+=Math.sin(t+i)*dt*.12}s.m.geometry.attributes.position.needsUpdate=true};
  const c=new T.Color();
  return{spots,lightTree(){litTarget=1},get lit(){return litTarget===1},update(t,dt){
    lit=Math.min(litTarget,lit+dt/3.2);
    for(const s of lightSets){for(let i=0;i<s.n;i++){const v=s.level(s.pts[i])*(.72+.28*Math.sin(t*1.7+s.ph[i]));c.copy(s.colors[i]).multiplyScalar(v*.75);c.toArray(s.col,i*3);c.copy(s.colors[i]).multiplyScalar(.14+v*1.1);s.bulbs.setColorAt(i,c)}s.glow.geometry.attributes.color.needsUpdate=true;s.bulbs.instanceColor.needsUpdate=true}
    const e=Math.max(0,lit*4-3);treeLight.intensity=lit*8;starM.emissiveIntensity=e*1.6;starGlow.material.opacity=e*.75;star.rotation.y=Math.sin(t*.5)*.3;
    fire.intensity=8+Math.sin(t*9)*.9+Math.sin(t*14.3)*.7;flames.forEach((f,i)=>{f.scale.set(1,.8+.25*Math.sin(t*8+i*2),1);f.rotation.z=Math.sin(t*5+i)*.09});mt.rotation.y=Math.sin(t*.6)*.4;
    fall(outS,dt,t,.8);inS.m.material.opacity=e*.85;if(e)fall(inS,dt,t,.45);
  }};
}
