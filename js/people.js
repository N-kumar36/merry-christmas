import * as T from "three";
import {canvas,knit} from "./art.js";
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0);
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const lathe=(pts,mat,sz)=>{const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),40),mat);m.scale.z=sz;return m};
const ball=(r,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(new T.SphereGeometry(r,28,20),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m};
const seg=(r,len,mat,r2=r)=>{ // limb segment starting at the origin and running up +Y
  const g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(r2,r,len,18),mat);c.position.y=len/2;g.add(c,ball(r,mat,0,0,0),ball(r2,mat,0,len,0));return g};
const arc=(r,t,a,mat)=>new T.Mesh(new T.TorusGeometry(r,t,8,20,a),mat);

const d=V(),pl=V(),mid=V(),end=V(),q=V();
function limb(a,target,l1,l2,pole,up,low,tip){ // two-bone IK
  d.subVectors(target,a);const L=T.MathUtils.clamp(d.length(),.08,l1+l2-.004);d.normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  pl.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
  mid.copy(a).addScaledVector(d,x).addScaledVector(pl,h);end.copy(a).addScaledVector(d,L);
  up.position.copy(a);up.quaternion.setFromUnitVectors(Y,q.subVectors(mid,a).normalize());
  low.position.copy(mid);low.quaternion.setFromUnitVectors(Y,q.subVectors(end,mid).normalize());
  tip.position.copy(end);
}
export class Person{
  constructor(girl){
    this.girl=girl;const s=this.s=girl?1:1.09;
    const root=this.root=new T.Group(),body=this.body=new T.Group(),head=this.head=new T.Group();root.scale.setScalar(s);root.add(body);body.add(head);
    head.position.y=1.3;
    const skin=M(girl?"#dda27a":"#cc9068",{roughness:.65}),hair=M(girl?"#2b1a17":"#1d1513",{roughness:.55}),
      red=M("#bd2b38"),cream=M("#fbf1df",{roughness:1}),dark=M("#2a2024"),navy=M("#24425f"),boot=M(girl?"#f1e4cd":"#5b3524",{roughness:.6}),
      ink=new T.MeshBasicMaterial({color:"#23120f"}),sleeve=girl?red:navy;
    // body
    if(girl){
      body.add(lathe([[.26,.47],[.3,.475],[.285,.56],[.235,.7],[.17,.85],[.128,.95],[.14,1.06],[.158,1.16],[.148,1.225],[.1,1.275],[.05,1.31]],red,.86));
      const hem=new T.Mesh(new T.TorusGeometry(.295,.036,12,44),cream);hem.rotation.x=Math.PI/2;hem.scale.y=.86;hem.position.y=.485;body.add(hem);
      const belt=new T.Mesh(new T.TorusGeometry(.131,.017,10,36),dark);belt.rotation.x=Math.PI/2;belt.scale.set(1,.87,1.5);belt.position.y=.95;body.add(belt,ball(.024,M("#e9b95c",{metalness:.6,roughness:.35}),0,.95,.124,1.2,1,.4));
      const col=new T.Mesh(new T.TorusGeometry(.088,.04,12,32),cream);col.rotation.x=Math.PI/2;col.position.y=1.275;body.add(col);
      [1.07,1.16].forEach(y=>body.add(ball(.016,cream,0,y,.139,1,1,.6)));
    }else{
      const t=new T.CanvasTexture(knit());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
      body.add(lathe([[.02,.735],[.15,.75],[.163,.8],[.158,.9],[.17,1.05],[.18,1.16],[.165,1.23],[.1,1.285],[.05,1.32]],M("#fff",{map:t}),.8),ball(.15,dark,0,.76,0,1,.45,.8));
      const sc=new T.Mesh(new T.TorusGeometry(.088,.045,12,32),red);sc.rotation.x=Math.PI/2;sc.position.y=1.3;const tail=new T.Mesh(new T.BoxGeometry(.075,.27,.03),red);tail.position.set(.055,1.15,.15);tail.rotation.set(-.08,0,.08);
      const fr=new T.Mesh(new T.BoxGeometry(.077,.035,.032),cream);fr.position.y=-.1;tail.add(fr);body.add(sc,tail);
    }
    body.add(ball(.06,skin,0,1.31,0,1,1.4,1));
    // head
    const f=new T.Group();f.position.y=.2;head.add(f);
    f.add(ball(.2,skin,0,0,0,.95,1.03,.95),ball(.12,skin,0,-.1,.05,1,.8,1),ball(.024,skin,0,-.035,.196,1,.85,.8));
    this.open=new T.Group();this.shut=new T.Group();f.add(this.open,this.shut);
    const shine=new T.MeshBasicMaterial({color:"#fff"}),blush=new T.MeshBasicMaterial({color:"#e0584f",transparent:true,opacity:girl?.32:.2,depthWrite:false});
    for(const k of[-1,1]){
      this.open.add(ball(.029,ink,k*.073,.012,.17,.9,1.35,.55),ball(.009,shine,k*.073+.009,.028,.187,1,1,.5));
      const c=arc(.028,.006,Math.PI,ink);c.position.set(k*.073,.012,.185);c.rotation.z=Math.PI;this.shut.add(c);
      const b=arc(.05,girl?.0055:.0085,1.1,hair);b.position.set(k*.076,.028,.176);b.rotation.z=Math.PI/2-.55-k*.12;f.add(b);
      if(girl){const l=arc(.034,.006,1.7,ink);l.position.set(k*.074,.02,.182);l.rotation.z=Math.PI/2-.85-k*.35;this.open.add(l)}
      const bl=new T.Mesh(new T.CircleGeometry(.03,20),blush);bl.position.set(k*.112,-.048,.163);bl.rotation.y=k*.6;f.add(bl);
      if(!girl)f.add(ball(.036,skin,k*.19,-.01,0,.5,1,.8));
    }
    const mouth=arc(.036,.0065,2.1,girl?M("#a5313a"):M("#7c3530"));mouth.position.set(0,-.066,.178);mouth.rotation.z=-Math.PI/2-1.05;f.add(mouth);
    const cap=new T.Mesh(new T.SphereGeometry(.213,40,28,0,7,0,girl?1.8:1.62),hair.clone());cap.material.side=T.DoubleSide;cap.rotation.x=girl?-.58:-.74;f.add(cap);
    if(girl){
      f.add(ball(.17,hair,0,-.14,-.09,1.08,1.25,.62),ball(.15,hair,0,-.36,-.11,1.02,1.25,.5));
      for(const k of[-1,1]){const a=ball(.09,hair,k*.095,.125,.13,1.15,.5,.5);a.rotation.z=-k*.65;const lock=ball(.05,hair,k*.172,-.13,.045,.7,2.7,.9);f.add(a,lock);
        f.add(ball(.062,cream,k*.21,-.005,.0,.6,1,1))}
      const band=arc(.217,.011,Math.PI,cream);f.add(band);
    }else{
      [[-.1,.13,.125,.6],[-.03,.145,.155,.35],[.05,.14,.15,-.2],[.115,.12,.115,-.6]].forEach(([x,y,z,r])=>{const h=ball(.058,hair,x,y,z,1.05,.7,.7);h.rotation.z=r;f.add(h)});
      const hat=new T.Group(),rim=new T.Mesh(new T.TorusGeometry(.188,.04,14,40),cream);rim.rotation.x=Math.PI/2;hat.add(rim);
      let p=V(0,.01,0),r=.185;[[0,.1,0,.15],[-.02,.095,-.02,.105],[-.07,.07,-.03,.062],[-.09,.0,-.02,.03]].forEach(([x,y,z,n])=>{const L=Math.hypot(x,y,z),c=new T.Mesh(new T.CylinderGeometry(n,r,L,28),red),e=p.clone().add(V(x,y,z));c.position.copy(p).lerp(e,.5);c.quaternion.setFromUnitVectors(Y,V(x,y,z).normalize());hat.add(c,ball(n,red,e.x,e.y,e.z));p=e;r=n});
      hat.add(ball(.05,cream,p.x-.02,p.y-.02,p.z));hat.position.set(0,.115,-.035);hat.rotation.x=-.2;f.add(hat);
    }
    // limbs
    this.arms=[1,-1].map(k=>{const u=seg(.057,.25,sleeve,.048),l=seg(.048,.23,sleeve,.042),h=new T.Group();h.add(ball(.046,skin,0,0,0),ball(.052,cream,0,0,0,.01,.01,.01));
      const cuff=new T.Mesh(new T.CylinderGeometry(.05,.052,.045,18),cream);cuff.position.y=.2;l.add(cuff);body.add(u,l,h);return{k,u,l,h,a:V(k*.158,1.2,0),pole:V(k*.3,-.6,-.75)}});
    this.legs=[1,-1].map(k=>{const u=seg(.074,.37,dark,.06),l=seg(.06,.36,dark,.05),h=new T.Group(),sh=ball(.07,boot,0,-.02,.045,.85,.72,1.6),sole=new T.Mesh(new T.CylinderGeometry(.066,.062,.15,18),boot);sole.position.y=.06;h.add(sh,sole);root.add(u,l,h);return{k,u,l,h}});
    root.traverse(m=>{if(m.isMesh&&m.material!==blush){m.castShadow=true;m.receiveShadow=true}});
    this.shut.visible=false;this.blink=2+Math.random()*3;
  }
  // p: numbers describing the pose; hands are in the space of the pair group
  apply(p,phase,dt,time){
    const{root,body,head,s}=this;root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
    const w=p.walk;body.position.y=p.up+Math.cos(phase*2)*.014*w-.012*w+Math.sin(time*1.8+(this.girl?1:0))*.003;
    body.rotation.set(0,0,0);body.position.z=0;
    // lean around the hips
    body.rotation.x=p.lean;body.rotation.z=p.roll;body.position.y+=.78*(1-Math.cos(p.lean));body.position.z=-.78*Math.sin(p.lean);body.position.x=.78*Math.sin(p.roll);
    head.rotation.set(p.hp,p.hy,p.hr,"YXZ");
    for(const l of this.legs){const f=phase+(l.k>0?0:Math.PI),z=Math.sin(f)*(this.girl?.15:.21)*w,y=.075+Math.max(0,Math.cos(f))*(this.girl?.045:.1)*w+p.up*.9;
      const ft=l.t||(l.t=V());ft.set(l.k*.08,y,z);limb(V(l.k*.08,.8+p.up-.012*w,0),ft,.37,.36,V(0,0,1),l.u,l.l,l.h);l.h.rotation.x=Math.min(.75,p.up*7)+(-Math.sin(f)*.35+Math.max(0,Math.cos(f))*.15)*w}
    root.updateWorldMatrix(true,true);
    for(const a of this.arms){const t=a.k>0?V(p.lx,p.ly,p.lz):V(p.rx,p.ry,p.rz);root.parent.localToWorld(t);body.worldToLocal(t);limb(a.a,t,.25,.23,a.pole,a.u,a.l,a.h)}
    this.blink-=dt;if(this.blink<-.13)this.blink=2+Math.random()*3.5;
    const shut=p.eyes>.5||this.blink<0;this.shut.visible=shut;this.open.visible=!shut;
  }
}
const zero={x:0,z:0,yaw:0,up:0,lean:0,roll:0,hp:0,hy:0,hr:0,lx:0,ly:0,lz:0,rx:0,ry:0,rz:0,walk:0,eyes:0};
const S=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
const P=o=>({...zero,...o}),H=Math.PI/2;
// g = girl (stands on +x), b = boy (stands on -x). Facing each other, girl's left and boy's right are on +z.
export const poses={
  walk(t,ph,a){const s=Math.sin(ph)*a,h={y:.85,z:.03+s*.05},look=(1-a)*.4;return{
    g:P({x:.27,walk:a,hy:-.12-look,hp:-.06*(1-a),lx:.55,ly:.8,lz:-s*.17+.02,rx:.0,ry:h.y,rz:h.z}),
    b:P({x:-.27,walk:a,hy:.12+look,hp:.06*(1-a),lx:.0,ly:h.y,lz:h.z,rx:-.57,ry:.85,rz:s*.17+.02})}},
  wish(t){const y=1.0+Math.sin(t*1.6)*.012;return{
    g:P({x:.31,yaw:-H,hp:-.16,hr:.06*Math.sin(t*1.3),lx:.0,ly:y,lz:.13,rx:.0,ry:y,rz:-.13}),
    b:P({x:-.31,yaw:H,hp:.14,hr:.05*Math.sin(t*1.1),lx:.0,ly:y,lz:-.13,rx:.0,ry:y,rz:.13})}},
  // he lifts her and spins her round, then they settle into a long cuddle
  hug(t){const r=Math.sin(t*1.5)*.025,u=S(t,1.3,2.2)*(1-S(t,5.6,6.6)),still=1-u;
    const near={g:P({x:.17,z:-.1,yaw:-H,roll:r*still,hp:.1,hr:.16,hy:-.95,eyes:1,lx:-.31,ly:1.2,lz:.12,rx:-.3,ry:1.08,rz:-.12}),
      b:P({x:-.17,z:.1,yaw:H,roll:-r*still,hp:.12,hr:.1,hy:.6,eyes:1,lx:.31,ly:1.17,lz:-.14,rx:.3,ry:1.02,rz:.08})};
    const lift={g:P({x:.19,z:-.1,yaw:-H,up:.24,lean:.06,hp:.12,hy:-.35,eyes:1,lx:-.24,ly:1.47,lz:.14,rx:-.24,ry:1.42,rz:-.14}),
      b:P({x:-.17,z:.1,yaw:H,lean:-.07,hp:-.12,hy:.35,eyes:1,lx:.3,ly:1.24,lz:-.14,rx:.3,ry:1.16,rz:.1})};
    return{g:mix(near.g,lift.g,u),b:mix(near.b,lift.b,u)}},
  // a kiss on the forehead, then a real one, then foreheads together
  kiss(t){const br=Math.sin(t*1.7)*.003,a=S(t,3.5,4.7),c=S(t,8.4,9.5),sw=Math.sin(t*1.2)*.018;
    const brow={g:P({x:.25,yaw:-H,hp:.13,hy:-.1,eyes:t>1.2?1:0,lx:-.12,ly:1.17,lz:.13,rx:-.12,ry:1.17,rz:-.13}),
      b:P({x:-.25+br,yaw:H,lean:.05,hp:.06,hy:.1,eyes:t>1.4?1:0,lx:.24,ly:1.02,lz:-.15,rx:.24,ry:1.02,rz:.15})};
    const lips={g:P({x:.25,yaw:-H,up:.045,lean:.03,roll:sw,hp:-.2,hy:-.16,hr:-.06,eyes:1,lx:-.17,ly:1.37,lz:.16,rx:-.17,ry:1.37,rz:-.16}),
      b:P({x:-.25+br,yaw:H,lean:.1,roll:-sw,hp:.16,hy:.16,hr:-.06,eyes:1,lx:.24,ly:1.0,lz:-.15,rx:.16,ry:1.42,rz:.2})};
    const rest={g:P({x:.255,yaw:-H,lean:.02,roll:sw,hp:.02,hy:-.12,eyes:1,lx:-.15,ly:1.36,lz:.16,rx:-.15,ry:1.36,rz:-.16}),
      b:P({x:-.255+br,yaw:H,lean:.06,roll:-sw,hp:.3,hy:.12,eyes:1,lx:.24,ly:1.0,lz:-.15,rx:.24,ry:1.0,rz:.15})};
    const f=k=>mix(mix(brow[k],lips[k],a),rest[k],c);return{g:f("g"),b:f("b")}},
  dance(t){const r=Math.sin(t*2.3)*.045;return{
    g:P({x:.215,yaw:-H,roll:r,hp:-.2,hr:.08,walk:.22,rx:.0,ry:1.27,rz:-.44,lx:-.2,ly:1.38,lz:.17}),
    b:P({x:-.215,yaw:H,roll:-r,hp:.18,hr:-.05,walk:.22,lx:.0,ly:1.27,lz:-.44,rx:.33,ry:1.06,rz:.08})}},
};
export const mix=(a,b,k)=>{const o={};for(const n in a)o[n]=a[n]+(b[n]-a[n])*k;return o};
