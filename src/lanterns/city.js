import {v,cos,sin,smooth,max,mix,abs,hash,TAU,PI,noise,tint,blend} from '../math.js';
import {Shape} from '../shape.js';
import {plaster,carved,lapis,ink,teal,gold,honey,cream,bronze,clay,pearl,wood,dome,drum,windowLight,diamondBelt} from './tile.js';
import {street} from './line.js';

function slope(x,z,seed){
 const sand=sin(x*.083+z*.065+2*noise(x*.016,z*.013,seed))*.5+.5;
 return sand*sand*7.1+3.8*noise(z*.035,x*.04,seed+2)-2.5;
}

// Silk-smooth dunes at the desert end of the line. Leave a set of
// shallow coves under the date palms before the first city wall.
export function dune(x,z,seed){
 const coast=smooth(14,62,-z+.172*x+7*sin(x*.27));
 const edge=smooth(5,32,abs(x+2));
 return mix(-3+edge*(slope(x,z,seed)+1.11),-10.4,coast);
}
export function* desert(land){
 const {view,ground,seed}=land;
 for(let i=0;i<2;i++){
   const b=new Shape(),step=i?12:2,n=i?77:145,m=i?89:133;
   const height=i?(x,z)=>{
     const far=smooth(110,271,abs(x));
     const rim=smooth(497,713,-z);
     const ridge=1-abs(2*noise(x*.013,z*.016,seed+2)-1);
     const h=8+87*noise(x*.006,z*.009,seed)+ridge*32;
     return -16+max(far,rim)*h;
   }:(x,z)=>dune(x,z,seed);
   for(let j=0;j<m;j++){
     const z=(i?209:197)-j*step;
     for(let k=0;k<n;k++){
       const x=(k-(n-1)*.5)*step,y=height(x,z);
       const N=v(height(x-.63,z)-height(x+.63,z),1.26,height(x,z-.63)-height(x,z+.63)).normalize();
       const hue=i?blend(0x292049,0x765280,smooth(24,80,y)):blend(0x713753,0xd88c5c,smooth(-6,6,y));
       const l=b.vert(v(x,y,z),N,tint(hue,.92+.11*noise(x*.064,z*.029,seed+90)));
       if(j&&k)b.idx.push(l-n-1,l-n,l,l-n-1,l,l-1);
     }
     if(j%25===0)yield;
   }
   b.mesh(view.terrain,ground);
   yield;
 }
}

const glazed=[teal,0x2f74b2,gold,0x784c9e];
const walls=[0xd69269,0xcb725b,0x936078,0x885466,0x9f6470,0x7c5070];
function terrace(type,near){
 const b=new Shape(),c=walls[type%walls.length],w=11.8;
 b.block(v(0,-12),w,24,w,c,plaster);
 b.block(v(0,-.24),12.4,.61,12.4,near?bronze:tint(c,.69));
 const roofs=type%4;
 if(roofs===0)dome(b,0,4.78,4.67,glazed[type%3],near?1:0,false);
 if(roofs===1){
   // A roof-top windcatcher, open on four sides.
   b.block(v(-2.25,2,1.8),3.2,4,3.2,c);
   b.block(v(-2.25,4.16,1.8),3.68,.41,3.68,cream);
   for(let i=0;i<4;i++){
     const x=sin(i*PI*.5),z=cos(i*PI*.5);
     for(let k of [-1,0,1])b.block(v(-2.25+1.6*x+.812*k*z,2.72,1.8+1.6*z-.812*k*x),.56,1.94,.08,ink,0,i*PI*.5);
   }
 }
 if(roofs===2){
   b.block(v(1.44,1.1,-1.1),6.5,2.2,5.6,tint(c,1.21));
   b.block(v(1.44,2.33,-1.1),6.96,.48,6.1,wood);
   b.cyl(v(-3.5,.96,1),1.36,1.92,clay,9,0,.94);
 }
 for(let side=0;side<4;side++){
   if(!near&&side===2)continue;
   const a=side*PI*.5,x=sin(a),z=cos(a);
   const f=(u,y,h)=>v((5.93+h)*x+u*z,y,(5.93+h)*z-u*x);
   for(let j=0;j<(near?3:2);j++)for(let i=-1;i<=1;i++){
     const tone=hash(type*47+side*3+i,j,272);
     if(!near&&tone<.26)continue;
     const col=tone<.26?ink:tone<.77?0xe9802d:tone<.926?0xffbe54:0x29cfc3;
     const y=-4.52-j*4.75;
     windowLight(b,(u,h,k)=>f(i*3.68+u,y+h,k),1.32,2.63,col,near&&!j?1:0);
   }
   if(!near)continue;
   b.block(f(0,-4.84,.06),12.03,.28,.47,wood,.27,a);
   b.block(f(0,.447,-.154),11.86,.934,.424,tint(c,.82),.05,a);
   b.block(f(0,.941,-.154),12,.131,.459,cream,.34,a);
   for(let i=-2;i<=2;i++)b.block(f(i*2.4,1.097,-.154),.754,.412,.489,c,.08,a);
 }
 return b;
}

function gallery(b,y,r,c,near){
 b.cyl(v(0,y-.46),r*.545,.91,c,12,.2,r);
 b.cyl(v(0,y+.041),r*1.02,.24,gold,12,.51);
 if(near){
   b.cyl(v(0,y-.26),r*.896,.116,honey,12,-.74);
   for(let i=0;i<16;i++){
     const a=i*TAU/16;
     b.cyl(v(.943*r*cos(a),y+.631,.943*r*sin(a)),.076,.97,bronze,5,.58);
   }
   b.hoop(v(0,y+1.112),v(0,1),r*.943,.081,gold,16,4);
 }else b.cyl(v(0,y+.59),r*.92,.82,bronze,12,.41);
}

// The decorative tiers use a high-detail model only within the range at
// which the balustrades and individual lamps are visible.
function tower(kind,near){
 const b=new Shape(),c=kind===1?clay:pearl,roof=glazed[kind],n=near?16:8;
 const cylinder=(y,r,h,color,k=0,end=r)=>b.cyl(v(0,y),r,h,color,n,k,end);
 b.block(v(0,-1),5.14,18,5.14,c,carved);
 b.block(v(0,7.781),5.72,.593,5.72,roof,.39);
 cylinder(8.3,2.84,.844,gold,.58,2.25);
 cylinder(13.968,2.24,10.673,c,plaster,1.73);
 cylinder(18.427,1.916,.807,lapis);
 if(near){
   for(let i=0;i<12;i++){
     const a=i*PI/6,x=sin(a),z=cos(a);
     const at=(u,y,k)=>v((2.213-.047*y+k)*x+u*z,9.81+y,(2.213-.047*y+k)*z-u*x);
     windowLight(b,at,.653,5.92,i%3===0?0xdc6921:lapis,1);
   }
   diamondBelt(b,17.75,1.975,1.232,24,roof);
   diamondBelt(b,9,2.284,.67,20,roof);
 }
 gallery(b,20,3.31,lapis,near);
 cylinder(23.67,1.584,7.296,c,.11,1.274);
 cylinder(22.12,1.621,.33,roof,.34);
 cylinder(25.96,1.564,.431,gold,.49);
 if(near)drum(b,22.52,1.566,3.2,8,1,c);
 else cylinder(24.42,1.516,1.13,honey,-.71);
 gallery(b,27.82,2.414,roof,near);
 if(near)drum(b,28,1.193,3.95,8,2,c);
 else cylinder(29.84,1.14,3.68,honey,-.61);
 cylinder(31.96,1.58,.449,gold,.52);
 if(kind!==1)dome(b,32.1,1.53,2.124,roof,near?1:0);
 else {
   cylinder(35,1.453,6.34,lapis,.61,.066);
   cylinder(38.35,.157,1.816,gold,.68,.012);
   b.orb(v(0,38.34),.284,.294,.284,gold,6,4,-.41);
 }
 return b;
}

function pair(land,key,build,p,scale,yaw,radius,far=536){
 const put=(near,range)=>{
   const g=land.model(key+near,()=>build(near));
   // Balustrades and carved surrounds are smaller than a texel in
   // the shadow map. Keep the same building silhouette in both passes.
   g.userData.cull=range;
   const reflected=radius*.46;
   g.userData.ranges=near?{shadow:[0,0],mirror:[0,reflected]}:
     {shadow:[0,far],mirror:[reflected,far]};
   land.props.put(g,p,scale,yaw);
 };
 if(radius)put(true,[0,radius]);
 put(false,[radius,far]);
}
export function minaret(land,p,size,kind=0){
 pair(land,'minaret'+kind,near=>tower(kind,near),p,size,0,159);
}
export function house(land,p,size,kind,yaw){
 pair(land,'terrace'+kind,near=>terrace(kind,near),p,size,yaw,89);
}

// Distinct districts. Keep open sightlines across both the approach
// from the desert and the wide basin in front of the royal island.
export function* skyline(land){
 const {rand,route}=land;
 for(let side of [-1,1]){
   for(let j=0;j<9;j++){
     const dist=36+j*15;
     for(let s=38+6*rand();s<566;s+=rand(11,17)){
       const x=(dist+rand(-5,5))*side,z=-s+rand(-5,5);
       const palace=x<0&&x> -129&&s>245&&s<426;
       if(palace||s>203&&s<505&&dist<68||s<84&&dist<61||rand()<.06)continue;
       const base=rand(3,16)+j*1.483+5*sin(x*.062+s*.076);
       const p=v(x,base,z),k=rand.int(0,7);
       house(land,p,v(rand(.96,1.43),1.724,rand(.98,1.45)),k,rand(-.323,.323));
       if(rand()<.078)minaret(land,v(x,base-3,z),rand(.541,1.046),rand.int(0,2));
     }
     yield;
   }
 }
 // The distant metropolis continues around the far shore of the lake.
 for(let j=0;j<5;j++){
   for(let i=-14;i<10;i++){
     const k=rand.int(0,7),x=i*16+rand(-6,6),z=-573-j*17+rand(-4,4);
     const h=rand(2,18)+j*4;
     const g=land.model('hillside'+k,()=>terrace(k,false));
     land.props.put(g,v(x,h,z),v(1.6,2.1,1.5),rand(-.3,.3));
     if(rand()<.123)minaret(land,v(x,h-4,z),rand(.76,1.7),rand.int(0,2));
   }
   yield;
 }
 for(let s=0;s<5;s++){
   const {at,h,yaw}=street(route,176+s*13);
   for(const side of [-1,1])for(let j=0;j<2;j++){
     house(land,at(side*(15+14*j),h+rand(-6,4)),v(1.24,.921,1.16),rand.int(0,7),yaw+rand(-.17,.17));
   }
 }
}
