import {T,v,turn,axisY,axisZ,place,lerp,atan2,sin,cos,PI,windowed} from '../math.js';

export const grade=-1.065,story=10.56;
export const ink=0x1c1024,oak=0x672731,cedar=0x9d4531,mahogany=0x4b1d28,wood=0xb9632e,
  midnight=0x152149,peacock=0x0b6972,jade=0x108368,ruby=0xa71937,lilac=0x794777,
  brass=0xc28135,gold=0xffbb4c,lightGold=0xffda78,vellum=0xffdf9e,paper=0xffefca,
  flame=0xffbc53,glass=0x5ee9dc;
export const covers=[0xa32232,0xf06028,0x146575,0x207955,0x463379,0x373b7b,0xae5426,
  0xeea03b,0xbf3b4d,0x6f263c,0x267b9c,0x2e9b80,0x762f68,0xac3332,0x954030,0xc5824b];

export function local(p,yaw=0,s=0){
 const at=(u=0,y=0,z=0)=>turn(v(u,y,z),yaw).add(p);
 return {p,yaw,s,at};
}
export function aisle(land,s,x=0,y=0,angle=0){
 const {p,r,f}=land.route.frame(s);
 p.addScaledVector(r,x);
 p.y=grade+y;
 return local(p,atan2(-f.x,-f.z)+angle,s);
}
// Join adjacent radial stations with a straight cabinet. The bookcase's
// face (+Z) always points into the room, including on the outside bends.
export function wall(a,b,side,s){
 const d=b.clone().sub(a).multiplyScalar(-side);
 return {...local(lerp(a,b,.5),atan2(-d.z,d.x),s),width:d.length()};
}

export function star(b,p,r,c=lightGold,points=4,finish=-.72,stretch=1.32){
 const at=j=>{
   const a=PI*j/points,d=j%2?.31*r:r;
   return place(p,d*sin(a),stretch*d*cos(a),0);
 };
 for(let i=0;i<2*points;i++)b.tri(p,at(i+1),at(i),c,finish,axisZ);
}

export function bulb(b,p,r,c=flame){
 b.orb(p,r,r*1.27,r,c,8,5,-1);
 for(const side of [-1,1])b.cyl(place(p,0,side*r*1.141,0),r*.706,r*.246,gold,8,.55);
}
export function tube(b,points,r,c,finish=.46,n=6){
 for(let i=1;i<points.length;i++){
   const a=points[i-1],d=points[i];
   b.rod(a,d,r,c,n,finish,r,true,false);
 }
}
export function trim(b,p,w,h,d,c=brass){
 b.block(p,w,h,d,c,.35);
 b.block(place(p,0,h*.44,0),w+.091,.088,d+.078,gold,.56);
}
export function disc(b,p,rx,rz,c){
 for(let j=0;j<16;j++){
   const pt=i=>place(p,rx*cos(i*PI/8),0,-rz*sin(i*PI/8));
   b.tri(p,pt(j),pt(j+1),c,.02,axisY);
 }
}

// Sections behind and above the nearest props are solid to the eye.
// They must not cast a second roof's worth of shadows on the readers.
export function overhead(g){
 g.userData.ranges={shadow:[0,0],bake:[1,0]};
 return g;
}
export function target(land,radius){
 const node=new T.Object3D();
 land.atmos.add(node);
 const item={node,radius};
 return p=>{
   node.position.copy(p);
   land.targets.push(item);
 };
}

export function halo(land,s,p,w,c=flame,a=.47,h=w){
 land.emitters.push(({age,s:pos},lights)=>{
   const f=windowed(-118,-62,10,25,pos-s);
   if(f>0)lights.add(p,w,h,c,a*f*(.96+.04*sin(age*3.9+s*1.32)));
 });
}
