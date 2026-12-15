import {T,v,axisY,axisZ,sin,cos,TAU,PI,place,lerp,tint,min,max,round} from './math.js';
import {Shape} from './shape.js';

export const coal=0x101827,black=0x172635,iron=0x2d4553,marine=0x236073,paint=0x297786,steel=0x728e96,
 edge=0xa4b6ad,bronze=0x884018,rust=0xaa4924,honey=0xd7802e,brass=0xf4b249,foil=0xffde80,
 crimson=0xb83119,red=0xe64a1d,glaze=0x254051,chalk=0xffebbc,sky=0x8edfff,hot=0xff7115,glow=0xffca44;
export const signs=[-1,1];
export function model(land,key,make,p,size=1,yaw=0,reach=275,shadow=0,roll=0){
 const geo=land.model(key,make);
 geo.userData.cull=[0,land.view.tile?min(reach,208):reach];
 geo.userData.ranges={shadow:[0,shadow],bake:[0,0],mirror:[0,0]};
 land.props.put(geo,p,size,yaw,roll);
}
export function part(parent,b,mat,p=v(),scale=1,yaw=0){
 let m=b.mesh(mat,parent);m.position.copy(p);m.scale.setScalar(scale);m.rotation.y=yaw;
 return m;
}
export function mount(parent,p=v(),yaw=0,size=1){
 const group=new T.Group();group.position.copy(p);group.rotation.y=yaw;group.scale.setScalar(size);
 group.userData.mobile=true;parent.add(group);return group;
}
export function section(b,x,y,z,h,r,c,n=20,f=.48,r2=r){
 b.cyl(v(x,y+h*.5,z),r,h,c,n,f,r2);
}
export function flange(b,p,r,d,c=iron,n=16){
 b.rod(p,place(p,0,0,d),r,c,n,.54,r*.969);
}
export function bolts(b,p,r,n,radius,c=brass,offset=0){
 for(let i=0;i<n;i++){
   const a=TAU*(i+offset)/n;
   flange(b,place(p,r*cos(a),r*sin(a),0),radius,.786*radius,c,6);
 }
}
// Cylindrical shell with an open centre. The front / rear faces keep
// their own chamfer so an edge catches the heat as a wheel turns.
export function rim(b,p,r,inner,depth,c,n=36,finish=.517,lip=0){
 const back=-depth*.5,front=-back;
 const ring=(w,z)=>Array.from({length:n},(_,i)=>place(p,w*cos(i*TAU/n),w*sin(i*TAU/n),z));
 const A=ring(r,back),B=ring(inner,back),C=ring(inner,front),D=ring(r-lip,front);
 b.band(A,B,c,finish);b.band(B,C,tint(c,.73),finish);
 b.band(C,D,c,finish);
 if(lip){
   const E=ring(r,front-lip);
   b.band(D,E,tint(c,1.23),finish);b.band(E,A,tint(c,.8),finish);
 }else b.band(D,A,c,finish);
}
export function axle(b,p,r,c,d=1){
 flange(b,p,r,d*.47,black,20);
 flange(b,place(p,0,0,d*.445),r*.827,d*.33,c,20);
 flange(b,place(p,0,0,d*.745),r*.552,d*.164,bronze,12);
 flange(b,place(p,0,0,d*.887),r*.393,d*.204,brass,8);
}
// Cast flywheel with curved spokes, turned tread, gilded bosses and teeth.
export function wheel(r,c=paint,trim=brass,teeth=32,spokes=8,style=0){
 const b=new Shape(),deep=style===1?.212:.122;
 let n=max(teeth,32);
 const tread=r*(teeth?.914:1),inner=tread-r*(style===1?.108:.132);
 rim(b,v(),tread,inner,deep*r,c,n,.561,.021*r);
 for(let k of signs){
   const z=k*r*deep*.493;
   rim(b,v(0,0,z),tread-r*.033,tread-r*.056,.023*r,trim,n,.625);
 }
 const point=(a,l,z=0)=>v(cos(a)*r*l,sin(a)*r*l,z*r);
 for(let i=0;i<teeth;i++){
   const a=TAU*i/teeth;
   b.bar(point(a,.886),point(a,1),r*2.92/teeth,r*deep*.913,c,.614,axisZ);
 }
 const K=style===1?1:3;
 for(let i=0;i<spokes;i++){
   let a=i*TAU/spokes;
   for(let j=0;j<K;j++){
     let u=j/K,w=(j+1)/K;
     const A=point(a+.119*sin(u*PI),.144+.728*u),B=point(a+.119*sin(w*PI),.144+.728*w);
     b.bar(A,B,r*(.129-.068*u),r*deep*.661,c,.578,axisZ);
     if(style!==1)b.bar(place(A,0,0,r*deep*.33),place(B,0,0,r*deep*.33),r*.021,r*.019,trim,.61,axisZ);
   }
   const P=point(a,inner/r-.037);
   b.bar(P,point(a,inner/r+.047),r*.153,r*deep*.893,c,.61,axisZ);
   flange(b,point(a,inner/r+.044,deep*.508),r*.029,r*.026,trim,7);
 }
 flange(b,v(0,0,-.109*r),r*.234,r*.205,c,n);
 axle(b,v(0,0,r*.079),r*.173,trim,r*.144);
 return b;
}
export function crown(b,p,r,c=brass,gem=hot){
 const at=(x,y,z=0)=>place(p,x*r,y*r,z*r);
 const gemloc=[-1,-.52,0,.52,1];
 for(let j=0;j<5;j++){
   const x=gemloc[j],h=j===2?.726:j%2?.518:.601;
   b.tri(at(-.824+.319*j,-.247),at(-.444+.319*j,-.247),at(x,h),c,-.294);
   b.orb(at(x,h,.021),.081*r,.089*r,.073*r,foil,7,4,-.486);
 }
 b.block(at(0,-.179),r*1.429,r*.282,r*.057,c,-.273);
 b.block(at(0,-.472),r*1.531,r*.096,r*.097,foil,-.381);
 for(let j=-2;j<=2;j++)b.orb(at(j*.306,-.194,.065),r*.071,r*.088,r*.054,j?gem:sky,7,4,-.789);
}
export function pipe(b,points,w,c=bronze,trim=honey,n=10){
 let prev;
 for(let p of points){
   if(prev){
     b.rod(prev,p,w,c,n,.584);
     for(let k of [.121,.884])b.rod(lerp(prev,p,k-.022),lerp(prev,p,k+.022),w*1.24,trim,n,.566);
   }
   b.orb(p,w*1.029,w*1.029,w*1.029,c,n,5,.514);prev=p;
 }
}
export function lattice(b,A,B,high=.927,step=2.666,c=iron,up=axisY,edge=.202){
 const N=max(1,round(A.distanceTo(B)/step));
 const at=(i,k)=>lerp(A,B,i/N).addScaledVector(up,k*high*.5);
 for(let k of signs)b.bar(at(0,k),at(N,k),edge*1.44,edge,c,.425);
 for(let j=0;j<N;j++){
   let s=j%2?1:-1;
   b.bar(at(j,s),at(j+1,-s),edge*.686,edge*.778,c,.399);
   if(!(j%2))b.bar(at(j,1),at(j,-1),edge*.816,edge*.971,c,.433);
 }
}
export function guard(b,A,B,h=1.276,c=brass,step=2.13){
 const N=max(1,round(A.distanceTo(B)/step));
 const at=(i,k)=>place(lerp(A,B,i/N),0,h*k,0);
 for(let j=0;j<=N;j++){
   b.bar(at(j,-.1),at(j,1.025),.091,.096,iron,.36);
   if(j%2===0)b.cyl(at(j,1.012),.112,.152,c,7,.582);
 }
 for(let k of [.37,1])b.bar(at(0,k),at(N,k),.088,.098,k===1?c:iron,.541);
}
export function bracket(b,A,B,h=.771,c=steel){
 const D=place(A,0,-h,0);
 b.bar(A,B,.219,.218,c,.52);
 b.bar(A,D,.23,.173,c,.51);
 b.bar(D,B,.144,.149,c,.51);
}
export function lantern(b,p,size=1,warm=true){
 const s=size;
 for(let [y,r,h,c,r2=r,fn=.331] of [[-.538,.189,.158,brass,.342],[-.39,.393,.796,warm?0xffdb78:0x8ef6ff,.325,-.993],[.392,.467,.173,black,.399],[.566,.37,.247,honey,.092]]){
   let bottom=place(p,0,y*s,0);b.rod(bottom,place(bottom,0,h*s,0),s*r,c,8,fn,s*r2);
 }
}
