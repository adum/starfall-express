import {v,PI,TAU,cos,sin,turn,place,tint,rng} from './math.js';
import {Shape} from './shape.js';
import {soot,flame} from './embers-light.js';

const wood=0x473937,iron=0x393342,scrap=0x694236;

function boardwalk(){
 const b=new Shape(),r=rng(801);
 for(let j=-11;j<=11;j++){
   const w=11.43+r(-.42,.47);
   b.block(v(r(-.12,.12),-.16,.51*j),w,.32,.497,tint(wood,r(.71,1.31)),soot);
 }
 for(const x of [-5.1,0,5.1]){
   b.block(v(x,-.47,0),.42,.61,11.72,wood,soot);
   for(const z of [-5.2,0,5.2]){
     const y=x&&z?r(.39,1.29):0;
     b.cyl(v(x,y/2-3,z),.28,6+y,wood,8,soot,.24,false);
     if(y)b.cyl(v(x,y-.15,z),.263,.16,iron,8,soot);
   }
 }
 for(const z of [-3.1,3.1])b.hoop(v(5.86,-.68,z),v(1),.69,.219,0x1d1c25,12,6,soot);
 return b;
}

function crate(){
 const b=new Shape();
 b.block(v(0,.52),1.42,1.04,1.11,wood,soot);
 for(const k of [-1,1]){
   for(let i=0;i<5;i++)b.bar(v(i*.31-.62,0,.57*k),v(i*.31-.62,1,.57*k),.29,.06,0x655040,soot);
   b.bar(v(-.64,.03,.616*k),v(.64,.99,.616*k),.135,.089,0x7d6551,soot);
   b.block(v(k*.65,.51),.13,1.1,1.28,iron,soot);
 }
 return b;
}

function shelter(model){
 const b=new Shape(),r=rng(37),tent=model==='tent';
 if(model==='wall'){
   for(let i=-6;i<=6;i++){
     const h=r(1.4,3.62);
     b.block(v(i*.629,h/2,0),.61,h,.16,tint(wood,r(.7,1.55)),soot);
   }
   for(const y of [.54,1.26])b.bar(v(-4,y,.14),v(4,y+.43,.14),.13,.26,iron,soot);
   return b;
 }
 const fabric=tent?0x58463e:0x3c3c4a;
 for(const side of [-1,1]){
   const crest=v(0,3.86,2*side);
   for(const dir of [-1,1])b.rod(v(dir*4.38,0,2*side),crest,.083,wood,7,soot);
   b.rod(crest,v(.37,0,3.79*side),.022,wood,4,soot);
   const cloth=(x,z)=>{
     const u=Math.abs(x/4.41);
     return v(x,3.96-(tent?3.91:2.18)*u-.425*(1-z*z/4.41)*(1-u)+.075*sin(x*4),z);
   };
   for(let j=0;j<12;j++){
     const a=side*j*.363,d=side*(j+1)*.363;
     const c=tint(fabric,r(.87,1.16));
     for(let k=0;k<4;k++){
       if(!tent&&k===3&&j===4)continue;
       const z=k*1.05-2.1;
       b.quad(cloth(a,z),cloth(d,z),cloth(d,z+1.05),cloth(a,z+1.05),c,soot);
     }
     if(!tent){
       const tip=cloth(a,2.1);tip.y-=r(.13,.953);
       b.tri(cloth(a,2.1),cloth(d,2.1),tip,c,soot);
     }
   }
   if(tent){
     b.tri(v(.28*side,3.74,2),v(4.4*side,0,2),v(1.27*side,0,2),fabric,soot);
     b.tri(v(0,3.74,-2),v(4.4*side,0,-2),v(0,0,-2),fabric,soot);
   }else{
     b.rod(v(4.38*side,0,2),v(4.38*side,2.03,2),.073,wood,6,soot);
     b.rod(v(4.38*side,0,-2),v(4.38*side,2.03,-2),.073,wood,6,soot);
   }
 }
 return b;
}

export function campsite(land,a){
 const {p,seed,shelter:style,size,x}=a,r=rng(seed);
 const f=land.route.frame(a.s),yaw=Math.atan2(-f.r.z,f.r.x);
 if(a.pier)land.put('planks',boardwalk,p,1,yaw);
 if(style){
   const angle=yaw-Math.sign(x)*.44;
   const base=p.clone().add(turn(v(0,0,-6.86*size),angle));
   land.put(style,()=>shelter(style),base,size,angle);
 }
 if(r()<.41||style){
   const n=r.int(1,3);
   for(let i=0;i<n;i++){
     const at=turn(v(Math.sign(x)*(a.pier?4.61:5.91*size),i===2?1.038:0,(i===1?.637:-.637)),yaw);
     land.put('crate',crate,p.clone().add(at),1,yaw+.18);
   }
 }
}

// Keep the orange core down inside the basket or drum. The gaps
// between the ribs stay bright even when the wind blows the flame flat.
export function firepit(kind){
 const b=new Shape(),r=rng(71);
 if(kind==='drum'){
   b.cyl(v(0,.69),.738,1.38,scrap,16,soot,.738,false);
   for(const y of [.07,.43,1.02,1.37])b.cyl(v(0,y),.775,.088,iron,16,soot);
   for(let i=0;i<15;i++){
     const a=TAU*i/15;
     b.block(v(.738*sin(a),.75,.738*cos(a)),.071,.32,.043,r.pick([0xf66713,0xb13807,0xffaa22]),flame,a);
   }
 }else if(kind==='brazier'){
   b.cyl(v(0,.62),.72,.17,iron,10,soot);
   for(let i=0;i<12;i++){
     const a=TAU*i/12;
     b.bar(v(.67*sin(a),.61,.67*cos(a)),v(1.12*sin(a),1.4,1.12*cos(a)),.09,.09,iron,soot);
     if(i%3===0)b.bar(v(.89*sin(a),0,.89*cos(a)),v(.61*sin(a),.64,.61*cos(a)),.14,.13,iron,soot);
   }
   b.hoop(v(0,1.4),v(0,1),1.127,.083,iron,12,5,soot);
 }else if(kind==='kettle'){
   for(let j=0;j<3;j++){
     const a=TAU*j/3-.48;
     b.rod(v(1.79*sin(a),0,1.79*cos(a)),v(-.163*sin(a),3.23,-.163*cos(a)),.07,wood,6,soot);
   }
   b.rod(v(0,2.98),v(0,2.1),.04,iron,6,soot);
   b.hoop(v(0,1.71),v(0,0,1),.534,.036,iron,15,4,soot,0,PI);
   b.orb(v(0,1.53),.563,.376,.563,0x20202c,11,6,soot,false);
   b.cyl(v(0,1.83),.536,.073,iron,12,soot);
 }else if(kind==='scrap'){
   for(let i=0;i<8;i++){
     const a=r(0,TAU);
     b.bar(turn(v(0,.1,-r(1.27,2.32)),a),turn(v(.14,r(.54,1.15),1.82),a),r(.13,.46),.17,wood,soot);
   }
 }
 return b;
}

export const pits={
 // Height of the coals, radius and height of the flame.
 hearth:[0,1,1],logs:[0,.84,1.31],scrap:[0,1.15,.71],
 kettle:[0,.74,.62],drum:[1.36,.485,.69],brazier:[.67,.63,.82]
};
