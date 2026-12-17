import {T,v,sin,cos,PI,mix,smooth,windowed,max} from './math.js';
import {Shape} from './shape.js';
import {axisHeight} from './maw-line.js';

export const shields=12,leaves=6,pitch=3.5;
const arc=PI/leaves,iron=0x162339,trim=0x526480,steel=0x8ba3b8,steelFinish=126/127;
const ice=0x52e1ff,gold=0xff9c1f;
export const offset=i=>.98+pitch*i;
export const radius=j=>4.02+.08*j;
const lag=i=>(shields-1-i)/(shields-1);
export const lockAt=i=>12.47+lag(i)*.54;
export const retractAt=i=>16.87+lag(i)*.74;
export function enclosure(t,i){
 return windowed(11.86+lag(i)*.62,lockAt(i),retractAt(i),17.62+lag(i)*.78,t);
}

// An extruded, bevelled sector of a cylinder. The radius increases from
// the underside to the keystone so six leaves can nest in each runner.
function leaf(j,collar=false){
 const b=new Shape(),r=radius(j);
 const normal=a=>v(sin(a),-cos(a),0);
 function band(a,z0,z1,lo,hi,color,finish,at=0,n=6){
   const N=[];
   const ring=(h,z)=>N.map(u=>v(h*u.x,h*u.y,z));
   for(let i=0;i<=n;i++)N.push(normal(at+a*(i*2/n-1)));
   const A=ring(lo,z0),B=ring(lo,z1),C=ring(hi,z1),D=ring(hi,z0);
   b.band(A,B,color,finish,false,N,N);
   b.band(C,D,color,finish,false,N,N);
   b.band(B,C,color,finish,false);
   b.band(D,A,color,finish,false);
   b.quad(A[0],B[0],C[0],D[0],color,finish);
   b.quad(A[n],B[n],C[n],D[n],color,finish);
 }
 const h=arc/2,w=pitch/2;
 if(collar){
   const lip=max(3.854,r-.375);
   band(h-.001,-.29,.29,lip,r+.254,iron,.57);
   band(h-.022,-.226,.226,r+.223,r+.319,trim,.68);
   for(let k of [-1,1]){
     const z=k*.27;
     band(h-.009,z-.056,z+.056,lip+.029,r+.199,steel,steelFinish);
     band(h-.038,z-.086,z+.086,r-.021,r+.15,j%2?gold:ice,-.781);
     const a=k*h*.82,x=(r+.016)*sin(a),y=-(r+.016)*cos(a);
     b.rod(v(x,y,-.379),v(x,y,.379),.113,iron,7,.4);
   }
   return b;
 }
 // The black backing runs a little past both sides of the silver face.
 band(h+.012,-w+.005,w-.005,r-.11,r-.056,iron,.38);
 band(h-.012,-w+.138,w-.138,r-.064,r,steel,steelFinish);
 for(let k of [-1,1]){
   const z=k*(w-.189);
   band(h-.002,z-.103,z+.103,r-.053,r+.038,trim,.49);
   band(h-.005,z-.025,z+.025,r+.032,r+.059,0xcbdcee,steelFinish);
   band(.014,-w+.176,w-.176,r-.049,r+.037,iron,.59,k*(h-.019),1);
 }
 // Continuous lights and the catches either side of each lock.
 if(j===3||j===1){
   band(.085,-w+.184,w-.184,r-.011,r+.023,iron,.47,0,3);
   band(.031,-w+.24,w-.24,r+.02,r+.05,ice,-.93,0,2);
   for(let k of [-1,1]){
     const z=k*(w-.501);
     band(.137,z-.171,z+.171,r-.024,r+.043,iron,.36,0,4);
     band(.077,z-.089,z+.089,r+.039,r+.066,gold,-.656,0,3);
   }
 }
 if(j===5||!j){
   band(.073,-w+.189,w-.189,r-.012,r+.08,trim,.48,0,3);
   band(.038,-w+.189,w-.189,r+.068,r+.094,0x91acbf,steelFinish,0,2);
   for(let k of [-1,1]){
     const z=k*(w-.39);
     band(.128,z-.149,z+.149,r,r+.136,iron,.48,0,3);
     band(.048,z-.091,z+.091,r+.123,r+.149,ice,-.941,0,2);
   }
 }else if(j===2){
   for(let k of [-1,1]){
     const a=k*.129;
     band(.023,-.99,.99,r-.003,r+.022,trim,.53,a,1);
     band(.011,-.88,.88,r+.021,r+.041,iron,.45,a,1);
   }
 }
 return b;
}

export function* guard(land){
 const group=new T.Group(),panels=[],ends=[];
 group.userData.mobile=true;
 land.ground.add(group);
 for(let j=0;j<leaves;j++){
   for(const collar of [false,true]){
     const mesh=new T.InstancedMesh(leaf(j,collar).geometry(),land.view.surface,collar?4:shields*2);
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     mesh.frustumCulled=false;
     group.add(mesh);
     (collar?ends:panels).push(mesh);
   }
   yield;
 }
 const m=new T.Matrix4(),radial=v(),opening=new Float32Array(shields);
 function update({age:t,s}){
   const runner=windowed(10.11,11.51,18.49,19.27,t);
   group.visible=runner>0;
   if(!group.visible)return;
   group.position.copy(land.route.at(s));
   group.position.y+=axisHeight;
   for(let i=0;i<shields;i++)opening[i]=enclosure(t,i);
   // Two banks of rigid arcs peel out of the track bed, just ahead of
   // each other. Each end remains locked to its own point on the train.
   const scale=mix(.674,1,runner);
   radial.set(scale,scale,1);
   for(let j=0;j<leaves;j++){
     const mesh=panels[j];
     for(let i=0;i<shields;i++){
       const angle=arc*(.5+j*opening[i]);
       for(let k=0;k<2;k++){
         m.makeRotationZ(k?angle:-angle);
         m.scale(radial);
         m.setPosition(0,0,-offset(i));
         mesh.setMatrixAt(2*i+k,m);
         if(i===0||i===shields-1){
           const dz=pitch/2+.058*j*(1-opening[i]);
           m.setPosition(0,0,(i===0?dz:-dz)-offset(i));
           ends[j].setMatrixAt(i===0?k:2+k,m);
         }
       }
     }
     mesh.instanceMatrix.needsUpdate=true;
     ends[j].instanceMatrix.needsUpdate=true;
   }
 }
 function effects({age:t},lights,steam){
   if(!group.visible)return;
   for(let i=0;i<shields;i++){
     const o=opening[i],a=arc+o*(PI-arc),z=-offset(i);
     const flashing=o>0&&o<1;
     for(const k of [-1,1]){
       if(flashing){
         const p=v(k*4.55*sin(a),-4.55*cos(a),z).add(group.position);
         lights.add(p,3.44,3,ice,.912,.135);
       }
     }
     const lock=t-lockAt(i);
     if(lock<0||lock>.473)continue;
     const p=v(0,4.56,z).add(group.position);
     lights.add(p,6.06,6.06,ice,.97*smooth(.461,.048,lock),.42,.86);
     steam.add(p,1+lock*9,.8+lock*7,0x98d1ff,.23*smooth(.47,.044,lock),i*.315);
   }
 }
 return {group,panels,update,effects};
}
