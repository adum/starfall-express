import {v,axisY,PI,cos,sin,place,lerp,tint,rng} from '../math.js';
import {Shape} from '../shape.js';
import {climb,azimuth} from './line.js';
import {face} from './rock.js';

const iron=0x22384c,patina=0x41817e,red=0xc44120,vermilion=0xf0572d,brass=0xe8ab46;
const slate=0x666276,rose=0xb38c72,cream=0xf4ce95,mortar=0x755951;
const signs=[-1,1];
const girder=s=>s>=96&&s<144||s>=192&&s<224||s>=304&&s<352;

// A double strip and cross teeth between the running rails carry the
// engine up a slope too steep to climb on wheel adhesion alone.
export function rackBed(b,route,start,strip){
 if(start< -72)return;
 for(let s=start;s<start+24;s+=2){
   const a=route.frame(s),c=route.frame(s+2),steel=girder(s);
   strip(b,a,c,0,-.714,4.61,.53,steel?iron:slate,.27);
   for(const k of signs){
     strip(b,a,c,k*2.302,-.74,.191,.558,steel?vermilion:rose,.28);
     strip(b,a,c,k*2.249,-.455,.352,.131,steel?brass:s>282?0xe4f4ff:cream,.432);
     strip(b,a,c,k*2.277,-.993,.291,.117,steel?red:mortar,.27);
     if(s>=-8){
       strip(b,a,c,k*.238,-.104,.092,.168,iron,.551);
       strip(b,a,c,k*1.912,-.296,.081,.197,iron,.44);
     }
   }
   if(s>=-8)for(let i=0;i<4;i++){
     const f=route.frame(s+(i+.5)*.5);
     b.box(f.xyz(0,-.069),f.r.multiplyScalar(.266),f.u.multiplyScalar(.057),f.f.multiplyScalar(-.062),brass,.62);
   }
 }
}

function masonry(land,b,s,len,color,rand){
 const route=land.route;
 const low=Math.min(route.at(s).y,route.at(s+len).y);
 const base=low-8.49;
 const vault=(t,side,w,point)=>{
   const a=route.frame(s+len*t);
   const p=a.p.addScaledVector(a.r,side*w);
   if(point!==undefined)p.y=point;
   else p.y-=.887;
   return p;
 };
 const arc=(x,z=0)=>{
   const t=.5-(.407+z*.045)*cos(x*PI);
   const y=base+(5.739+z*.624)*sin(x*PI)+.67*cos((x-.61)*PI);
   return [t,y];
 };
 const at=(p,k,w)=>vault(p[0],k,w,p[1]);
 const n=Shape.tile?10:17;
 for(let i=0;i<n;i++){
   const u=i/n,vv=(i+1)/n;
   const a=arc(u),c=arc(vv);
   b.quad(at(a,-1,2.013),at(c,-1,2.013),at(c,1,2.013),at(a,1,2.013),mortar);
   for(const k of signs){
     const f=t=>vault(t,k,1.978);
     const p=at(a,k,1.978),q=at(c,k,1.978);
     b.quad(p,q,f(c[0]),f(a[0]),color,.063);
     const stone=tint(i===Math.floor(n/2)?0xffe3ad:cream,rand(.81,1.014));
     const left=arc(u+.001,1),right=arc(vv-.001,1);
     b.quad(at(a,k,2.052),at(c,k,2.052),at(right,k,2.094),at(left,k,2.094),stone,.118);
     b.bar(at(a,k,2.03),at(c,k,2.03),.17,.16,rose,.186);
   }
 }
 for(const k of signs){
   for(const start of [true,false]){
     const c=start?arc(0):arc(1),end=start?0:1;
     b.quad(vault(end,k,1.978,base),at(c,k,1.978),vault(c[0],k,1.978),vault(end,k,1.978),color);
   }
 }
}

// A pier goes to the lake bed on the first approach. Higher up it
// spreads into the mountain on a stepped granite foundation.
function pier(land,b,s,rand){
 const f=land.route.frame(s,2),p=f.p;
 const y=p.y-1.739-.533*Math.abs(f.f.y),alt=s<75?-34:y-12.18;
 const yaw=Math.atan2(-f.r.z,f.r.x);
 const slab=(h,w,l,c,dy)=>b.block(v(p.x,h,p.z),w,dy,l,c,.136,yaw);
 const n=Math.ceil((y-alt)/2.26);
 for(let j=0;j<n;j++){
   const t=j/n,dy=(y-alt)/n;
   slab(y-(j+.5)*dy,4.23+t*.817,2.532+1.61*t,tint(0xa78979,rand(.91,1.055)),dy+.018);
 }
 slab(y-6.25,4.766,3.192,rose,.612);
 slab(y-6.41,4.88,3.27,cream,.236);
 slab(y-.051,4.426,3.19,rose,1.04);
 slab(alt+.24,5.56,4.89,slate,.81);
 const link=f.xyz(0,-1.116);
 b.box(link,f.r.clone().multiplyScalar(2.263),f.u.clone().multiplyScalar(.428),f.f.clone().multiplyScalar(-1.526),s>304?slate:rose);
 // A roundel with a gilt star marks each span on the valley side.
 const hub=v(p.x,y-2.53,p.z).addScaledVector(f.r,2.335);
 const spoke=(angle,r,d)=>place(hub,0,r*sin(angle),0).addScaledVector(f.r,d)
   .addScaledVector(f.r.clone().cross(axisY),r*cos(angle));
 b.rod(spoke(0,0,-.512),spoke(0,0,.084),1.019,cream,16,.163);
 b.rod(spoke(0,0,.083),spoke(0,0,.162),.828,iron,16,.254);
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   b.tri(spoke(a,.723,.186),spoke(a-.71,.217,.186),spoke(a+.71,.217,.186),brass,-.222);
 }
 b.orb(spoke(0,0,.162),.229,.229,.229,cream,7,4,-.135);
 if(s>=75){
   const target=face(azimuth(s),alt-2.51,-3);
   const ledge=land.route.frame(s).xyz(-3.66,-19.61);
   // A fan of roughly hewn stones spreads the foot of the arch.
   for(let j=0;j<5;j++){
     const shade=rand(.846,1.43);
     const w=rand(2.46,4.1),z=rand(2.55,4.52);
     const u=place(p,0,alt+.842-p.y,0).addScaledVector(f.r,rand(-1.711,.432)).addScaledVector(f.f,rand(-1.3,1.3));
     const end=target.clone().lerp(ledge,.257);
     end.y-=rand(2.37,7.43);
     b.bar(u,end,w,z,tint(slate,shade),.072,f.r);
   }
   const d=place(p,0,alt-p.y+.286,0);
   b.bar(d,target,5.03,3.61,slate,.084);
   b.bar(place(d,0,.805,0),place(target,0,.967,0),5.42,2.11,rose,.123);
   b.bar(place(d,0,-.63,0),place(target,0,-4.3,0),4.04,3.11,slate);
 }
}

function trellis(land,b,s){
 const cut=(d,k,y)=>land.route.frame(s+d).xyz(k*2.078,-y);
 for(const k of signs){
   for(let i=0;i<4;i++){
     const x=i*4;
     const a=cut(x,k,1.067),c=cut(x,k,4.477),p=cut(x+4,k,1.067),q=cut(x+4,k,4.477);
     b.bar(c,q,.417,.376,red,.324);
     b.bar(a,p,.31,.286,red,.26);
     b.bar(a,c,.324,.276,vermilion,.407);
     b.bar(a,q,.196,.19,red,.347);
     b.bar(c,p,.191,.185,vermilion,.32);
     for(const point of [c,a]){
       b.bar(point,place(point,0,.137,0),.623,.773,iron);
       b.orb(point,.218,.215,.214,brass,6,4,.418);
     }
     b.bar(c,cut(x,-k,4.486),.189,.203,iron);
     b.bar(c,cut(x+4,-k,4.486),.146,.172,red);
   }
 }
}
// A fan of brackets is pinned to rock below the outer rail. Each
// diagonal lands below the viaduct but above the previous turn.
function buttress(land,b,s){
 const f=land.route.frame(s);
 const y=f.p.y;
 for(const k of signs){
   const a=f.xyz(k*1.886,-4.391),p=face(azimuth(s),y-18.33,-2.749);
   const q=face(azimuth(s),y-7.649,-2.623);
   b.bar(a,p,.69,.87,red,.41);
   b.bar(a,q,.462,.509,iron,.3);
   for(let i=1;i<=4;i++){
     const m=lerp(a,p,i*.187),n=lerp(a,q,i*.187);
     b.bar(m,n,.271,.326,vermilion,.32);
     if(i<4)b.bar(n,lerp(a,p,(i+1)*.187),.22,.219,red,.21);
   }
 }
}

export function* viaduct(land){
 const rand=rng(567);
 for(let s=-64;s<432;s+=16){
   const b=new Shape();
   if(girder(s)){
     trellis(land,b,s);
     if(s!==112&&s!==320)buttress(land,b,s+8);
   }else masonry(land,b,s,16,tint(rose,rand(.89,1.055)),rand);
   if(!girder(s)||!girder(s-16))pier(land,b,s,rand);
   if(s===416)pier(land,b,432,rand);
   for(let j=0;j<16;j+=2){
     const a=land.route.frame(s+j),d=land.route.frame(s+j+2);
     for(const k of signs){
       const rail=.34+(k<0?.204:0);
       const at=(f,h)=>f.xyz(k*2.495,h);
       b.bar(a.xyz(k*2.126,-.476),at(a,-.476),.152,.142,iron,.264);
       b.bar(at(a,-.476),at(a,rail),.089,.086,iron,.35);
       b.bar(at(a,rail),at(d,rail),.096,.097,s>272?0xaec4d2:patina,.493);
       if(j%4===0)b.cyl(at(a,rail),.104,.156,brass,6,.594);
     }
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}
