import {v,place,TAU,sin,cos,rng,blend,tint} from './math.js';
import {Shape} from './shape.js';
import {pit} from './moon-plan.js';
import {regolith} from './moon-ground.js';
import {ice,cyan} from './moon-kit.js';

// Bright inclusions in the floor and the crushed fragments in the loader
// and wagons share the same fractured facets and pale tips.
export function crystal(b,p,h,w,r){
 const n=r.int(4,7),dx=r(-.373,.373),dz=r(-.327,.316),turn=r(0,TAU);
 const top=place(p,w*dx,h,w*dz),low=[],edge=[];
 const c=r.pick([0x23bef1,0x469df1,0x71eaf6,0x1799d5,0x13d3d1]);
 for(let j=0;j<n;j++){
   const a=j*TAU/n+turn,x=cos(a)*w,z=sin(a)*w;
   low.push(place(p,x,-.113*h,z));
   edge.push(place(p,x*.824+dx*w*.644,r(.477,.807)*h,z*.824+dz*w*.644));
 }
 for(let j=0;j<n;j++){
   const k=(j+1)%n,col=blend(c,ice,r(.02,.586));
   b.quad(low[j],low[k],edge[k],edge[j],tint(c,.51),-.47,null,col);
   b.tri(edge[j],edge[k],top,blend(col,ice,r(.021,.741)),-.651);
 }
}
export function rubble(i){
 const b=new Shape(),r=rng(7212+i*157);
 if(i===2)b.orb(v(0,.468),1.19,.81,1.04,0x586380,6,4,.44,false,.418);
 for(let j=0;j<4;j++){
   const a=j*2.42+i;
   crystal(b,v(.569*cos(a),.136,.473*sin(a)),r(.743,1.667),r(.573,.819),r);
 }
 return b;
}
function seam(i){
 const b=new Shape(),random=rng(83493+i*1489);
 for(let j=0;j<7;j++){
   const p=v(random(-1.841,1.842),-.19,random(-1.251,1.251));
   crystal(b,p,random(.937,4.151),random(.453,1.33),random);
 }
 for(let j=0;j<4;j++){
   const p=v(random(-2.47,2.47),.173,random(-1.75,2.14));
   b.orb(p,1.334,random(.63,1.279),1.213,random.pick([0x394267,0x363d61,0x50557a]),6,3,.43,false);
 }
 return b;
}
export function* deposits({land,particles}){
 const random=rng(26687),lamps=[];
 for(let k=0;k<5;k++){
   // Leave room for the excavator, drill feet and the freight trackage.
   for(let j=0;j<23;j++){
     const a=(j+random(-.174,.173))*TAU/23;
     const r=pit.r-12.4*k-random(3.912,6.223)-2.5*sin(a*3)-1.3*sin(a*6);
     const x=pit.x+r*cos(a),d=pit.d+r*sin(a);
     if(random()>.437||x>68&&x<105&&d>314&&d<366||Math.abs(land.route.atZ(-d).x-x)<5.8)continue;
     const p=v(x,regolith(x,d).y,-d);
     const size=random(.517,1.136)*(1+.114*k);
     const i=j%3;
     land.put('ice lode'+i,()=>seam(i),p,size,random(0,TAU));
     if(j%3===0)lamps.push(place(p,0,size*2.543,0));
   }
   yield;
 }
 for(const [x,d,size] of [[30,358,1.31],[35,363,1.63],[43,354,1.094],[51,354,1.532],
   [49,365,1.217],[59,358,1.441],[53,351,1.289],[38,350,1.66],[44,362,1.93]]){
   land.put('ice lode1',()=>seam(1),v(x,regolith(x,d).y,-d),size,random(0,TAU));
 }
 particles.push(({s,age:t},lights)=>{
   if(s<148||s>456)return;
   for(let i=0;i<lamps.length;i++){
     const p=lamps[i],a=.177+.637*Math.max(0,sin(3.757*t+i*17.682))**10;
     lights.add(p,5.236,5.236,cyan,a,.482);
   }
 });
}
