import {v,axisY,place,lerp,sin,cos,PI,TAU,abs,max,min,blend,tint,smooth,rng} from './math.js';
import {Shape} from './shape.js';
import {nearRefuge,shelfSpace} from './drifts.js';
import {onBank} from './snowfield.js';

const deep=0x073987,shadow=0x0c6595,sky=0x319ed6,light=0x85d6ff,rind=0xb6ebff,snow=0xf2fcff;
const palette=[deep,0x1859ad,shadow,0x1579be,0x3387c3,0x0a85c0,0x3256b4];
export function pendant(b,r,p,w,h){
 const n=r.int(4,7),a=r(0,PI);
 const ring=(d,R)=>Array.from({length:n},(_,j)=>{
   let t=a+j*TAU/n;
   return place(p,w*R*cos(t)-d*.047*h,-d*h,w*R*sin(t)+d*.024*h);
 });
 const head=ring(-.1,.967),neck=ring(.22,.658);
 const tip=place(p,-h*.047,-h,h*.024);
 for(let j=0;j<n;j++){
   let k=(j+1)%n,col=blend(0x0869ad,rind,r(.1,.89));
   b.quad(head[j],head[k],neck[k],neck[j],col,.858,null,blend(col,sky,.56));
   b.tri(neck[k],neck[j],tip,blend(col,0xcdfdff,r(.05,.66)),.826);
 }
}
// Crevassed slabs with inclined, broken faces and a rounded snow cornice.
// The blue deepens down the fracture so that each shelf has a visible lip.
function serac(b,r,p,X,Z,H,dX=0,dZ=0,dripping=false,peak=false){
 const n=r.int(6,10),phase=r(-.46,.46),a=r(-.37,.37),g=r(.33,.66);
 const top=r(.715,.973),pitch=r(-.114,.119);
 const stone=r.pick(palette);
 const vs=[];
 for(let j=0;j<n;j++){
   let t=phase+j*TAU/n+r(-.08,.08);
   let x=cos(t),z=sin(t),l=r(.87,1.09);
   vs.push([x*l,z*l,pitch*x+.043*z+.055*r(-1,1),r(-.12,.124),r(-.076,.066)]);
 }
 function section(y,radius,rough=0,vertical=0,tilt=0){
   return vs.map(([x,z,h,k,m])=>{
     let scale=radius+k*rough;
     const u=x*X*scale,w=z*Z*scale;
     return place(p,dX*y+cos(a)*u-sin(a)*w,H*(y+vertical*h+tilt*m),dZ*y+sin(a)*u+cos(a)*w);
   });
 }
 let rows=[section(-.56,1.261),section(.103,1.089,.1,0,.55),section(g,.882,.65,.44,.61),section(.892,top,.38,.81),section(.981,top*.966,.43,1)];
 let colors=[deep,blend(stone,shadow,.53),stone,blend(stone,light,.283),blend(stone,rind,.608)];
 if(peak){
   rows=[section(-.44,1.38),section(.228,1.063),section(.498,.644,1.23,.72,.85),section(.791,.38,1,.56),section(.968,.144,.244,.311)];
   colors=[deep,fullBlue(stone),0x5497c1,0x8ecbec,0xbddefa];
 }
 function fullBlue(c){return blend(c,0x3c6893,.64)}
 for(let i=0;i<n;i++){
   const j=(i+1)%n;
   const factor=r(.599,1.146);
   for(let l=0;l<rows.length-1;l++){
     const c=rows[l],d=rows[l+1];
     const C=tint(colors[l],factor),D=tint(colors[l+1],factor);
     b.quad(c[i],c[j],d[j],d[i],C,.779,null,D);
     if(l===2&&!peak&&r()<.693){
       const x=r(.018,.139);
       const f=lerp(d[i],d[j],x);
       const base=lerp(c[i],d[i],r(-.4,.362));
       b.tri(d[i],f,base,blend(D,rind,.424),.797);
     }
   }
 }
 let topEdge=rows[4];
 if(peak){
   let q=section(1.052,.007);
   b.band(topEdge,q,snow,.162);b.cap(q,snow,.1);
   return;
 }
 const wide=section(.956,top*1.166,.42,1),rim=section(1.031,top*1.13,.399,1),pack=section(1.083,top*.828,.374,1),mid=section(1.13,top*.35,.26,.504);
 const profile=[topEdge,wide,rim,pack,mid];
 const shades=[0x436995,0x8dbfdc,0xdaeeff,snow,snow];
 for(let i=0;i<profile.length-1;i++)b.band(profile[i],profile[i+1],shades[i],.125,true,null,null,shades[i+1]);
 b.cap(mid,snow,.125,false,axisY);
 if(!dripping)return;
 for(let j=0;j<n;j++){
   const c=wide[j],d=wide[(j+1)%n];
   const count=Math.floor(c.distanceTo(d)/r(1,2.161));
   if(count===0||(c.x-p.x)*dripping>X*.313)continue;
   for(let k=0;k<count;k++){
     const q=lerp(c,d,(k+r(.067,.922))/count);
     let h=r(.666,1.15)+r()**2*min(H*.558,8.52);
     pendant(b,r,q,min(.644,h*r(.104,.211)),h);
   }
 }
}
function spear(b,r,p,w,h,x,z){
 let a=r(-.166,1.84),m=r.int(4,7),n=r(-.3,.3),skew=r(-.13,.248);
 const foot=[],shoulder=[],head=[];
 const cap=place(p,x,h,z),c=r.pick([0x125391,0x1696cf,0x3db9dd,0x227caf,0x005eb7]);
 for(let j=0;j<m;j++){
   let t=a+j*TAU/m,u=cos(t),v=sin(t),q=.663+skew*u+.121*v;
   foot.push(place(p,w*1.074*u,-h*.24,w*.8*v));
   shoulder.push(place(p,w*.663*u+x*q,h*q,w*.521*v+z*q));
   head.push(place(cap,w*.178*u,-w*(.291+.21*u+.127*v),w*.145*v));
 }
 for(let i=0;i<m;i++){
   const j=(i+1)%m;
   let t=r(.0,.78),rim=blend(c,rind,t);
   b.quad(foot[i],foot[j],shoulder[j],shoulder[i],blend(c,deep,.27),.814,null,rim);
   b.quad(shoulder[i],shoulder[j],head[j],head[i],rim,.854,null,blend(rim,0xdcffff,.49));
   b.tri(head[i],head[j],cap,rind,.755);
 }
}
// Fans of fractured ice project from the edges of wind-cut drifts.
function fan(land,b,r,s,x,scale){
 const k=x>0?1:-1;
 // The patrol clears the drift around the four buildings each winter.
 if(x<0&&x>-22&&nearRefuge(s))x-=18.712;
 const count=r.int(5,11);
 for(let j=0;j<count;j++){
   const u=j/(count-1)-.5;
   const dist=x+r(-1,1)*min(1.6,scale*.114);
   const p=onBank(land,s+u*min(8,scale*1.188),dist,-.489);
   const h=scale*r(.747,1.218)*(1-.99*abs(u));
   const lean=k*max(r(-.23,.35)*h,-abs(dist)+(k===-1?5.614:15.713));
   spear(b,r,p,scale*r(.084,.211),h,lean,u*h*.783);
 }
}
export function* glacier(land){
 const r=rng(land.seed+67);
 // Curvature and leaning, rotated slabs can put a corner inside the pass
 // even when the base is outside. Reserve a smooth corridor in world space.
 const clearance=(b,k,first=0,far=false)=>{
   const baseWidth=far?23.7:k>0?16.815:5.719;
   let route=land.route;
   for(let j=first;j<b.pos.length;j+=3){
     const axis=route.atZ(b.pos[j+2]),center=axis.x;
     const width=k<0?baseWidth+(28-baseWidth)*shelfSpace(axis.s):baseWidth;
     const q=(b.pos[j]-center)*k-width;
     if(q<1.34)b.pos[j]=center+k*(width+max(0,q+1.34)**2/5.36);
   }
 };
 for(let i=0;i<7;i++){
   const b=new Shape();
   for(let k of [-1,1]){
     const first=b.pos.length;
     for(let j=0;j<6;j++){
       const s=-102+99*i+j*16+r(-8,8);
       const x=k*r(58,137);
       serac(b,r,onBank(land,s,x,-25),r(15,43),r(19,39),r(35,119),r(-16,16),r(-18,21),false,true);
     }
     for(let j=0;j<3;j++){
       const s=-87+97*i+j*33+r(-9,9);
       const x=k*r(31,62);
       serac(b,r,onBank(land,s,x,-9),r(8,14),r(9,24),r(22,52),k*r(-4,9),r(-12,8),k);
     }
     clearance(b,k,first,true);
   }
   b.mesh(land.view.terrain,land.ground);yield;
 }
 // Alternate blue narrows with sheltered pockets of firs and polar cabins.
 for(let [k,start,stop,inner,height] of [
   [-1,-89,-33,8,22],[1,-58,26,16,14],[-1,23,68,7,19],
   [1,77,133,16,34],[-1,118,177,7,28],[1,154,213,16,23],
   [-1,179,215,6,28],[1,229,262,17,19],[-1,258,305,8,27],
   [1,286,340,15,34],[-1,312,332,6,19],[-1,394,440,7,26],[1,382,437,17,38]]){
   let b=new Shape();
   for(let s=start;s<stop;s+=r(6,12)){
     const X=r(4.911,9.642),Z=r(6.542,13.616);
     const h=height*r(.715,1.26);
     const x=inner+X*1.26+r(-.37,2.9);
     const p=onBank(land,s,k*x,-r(3.42,7.4));
     serac(b,r,p,X,Z,h,k*r(-1.167,3.653),r(-3.765,3.113),k);
   }
   clearance(b,k);
   b.mesh(land.view.terrain,land.ground);
   yield;
 }
 for(let k of [-1,1]){
   let b=new Shape();
   for(let s=-67;s<462;s+=r(8.365,23.6)){
     const x=k===1?r(16.8,26.3):r(8.782,17.947);
     fan(land,b,r,s,k*x,r(3.11,16.567));
     if(r()<.57)fan(land,b,r,s+1.86,k*r(22,36),r(12.877,24.846));
     if(s>0&&s<439&&k===-1&&r()<.443)fan(land,b,r,s+3.831,-6.473,r(2.052,4.274));
     if(b.count>9500){clearance(b,k);b.mesh(land.view.terrain,land.ground);b=new Shape();yield}
   }
   if(b.count){clearance(b,k);b.mesh(land.view.terrain,land.ground)}
 }
}
