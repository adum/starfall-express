import {axisX,axisY,dir,cross,TAU,sin,cos,blend,abs} from '../../math.js';

// Obsidian plating, bronze joints and opals. A finish of exactly one
// on the cut faces catches the station's bands of iridescent light.
export const coal=0x1e0e34,onyx=0x381453,damson=0x641967,indigo=0x4330a1,
 iris=0x8750d8,grape=0xab44e3,orchid=0xee9eff,prism=0xc5ecff,
 verdigris=0x157080,teal=0x12d3bf,brass=0xe8792a,amber=0xffc34e;

// A cut prism with an offset star of facets around both ends. The
// stone can sit on a moving crown or grow from a passenger's shell.
export function opal(b,root,tip,r,a=iris,c=orchid,n=6,angle=.32){
 const axis=dir(root,tip),x=cross(abs(axis.y)>.94?axisX:axisY,axis).normalize();
 const y=cross(axis,x);
 function at(t,width,i){
   const q=angle+TAU*i/n;
   return root.clone().lerp(tip,t).addScaledVector(x,r*width*cos(q)).addScaledVector(y,r*width*sin(q));
 }
 const base=[],heart=[],rim=[];
 for(let i=0;i<n;i++){
   base.push(at(.131,.793,i));
   heart.push(at(.581+.078*sin(TAU*i/n*2),1,i+.143));
   rim.push(at(.768+.053*cos(TAU*i/n*2),.87,i+.469));
 }
 const face=(p,q,s,u)=>b.tri(p,q,s,blend(a,c,u),1);
 for(let i=0;i<n;i++){
   const j=(i+1)%n,k=.5+.5*sin(i*2.91+angle);
   face(root,base[j],base[i],.127);
   face(base[i],base[j],heart[i],.051+.237*k);
   face(base[j],heart[j],heart[i],.156+.481*k);
   face(heart[i],heart[j],rim[i],.438+.428*k);
   face(heart[j],rim[j],rim[i],.239+.086*k);
   face(rim[i],rim[j],tip,.664+.322*k);
 }
}
