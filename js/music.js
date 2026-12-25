// "Silent Night" (Gruber, 1818, public domain) played on a synthesised music box.
const N={C:60,D:62,E:64,F:65,G:67,A:69,B:71,c:72,d:74,e:76,f:77};
const tune="G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 d2 d1 B3 c2 c1 G3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 d2 d1 f1.5 d.5 B1 c3 e3 c1.5 G.5 E1 G1.5 F.5 D1 C6"
  .split(" ").map(s=>[N[s[0]],+s.slice(1)]);
const bars="CCCCGGCCFFCCFFCCGGCCCGCC", chord={C:[48,55,64],G:[43,55,59],F:[41,57,60]}, BEAT=.68;
let ac,out,timer;
function note(m,t,v,len=2.4){
  const f=440*2**((m-69)/12);
  [[1,1,len],[3.98,.22,len*.35],[9.1,.05,.15]].forEach(([k,a,d])=>{
    const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*k;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(out);o.start(t);o.stop(t+d+.05);
  });
}
function verse(t){
  let b=0;for(const[m,d]of tune){note(m+12,t+b*BEAT,.13);b+=d}
  [...bars].forEach((c,i)=>chord[c].forEach((m,k)=>note(m+12,t+(i*3+k)*BEAT,.045,1.8)));
  timer=setTimeout(()=>verse(t+75*BEAT),Math.max(0,(t+73*BEAT-ac.currentTime)*1000));
}
export function startMusic(){
  if(ac)return;
  ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.8;
  const d=ac.createDelay(),fb=ac.createGain(),wet=ac.createGain();d.delayTime.value=.27;fb.gain.value=.35;wet.gain.value=.3;
  out.connect(ac.destination);out.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(ac.destination);
  verse(ac.currentTime+.6);
}
export const setMusic=on=>ac&&(on?ac.resume():ac.suspend());
export function chime(){if(ac&&ac.state==="running")[72,76,79,84,88,91,96].forEach((m,i)=>note(m,ac.currentTime+i*.13,.08,2.5))}
