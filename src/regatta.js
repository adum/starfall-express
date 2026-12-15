import {T,v,axisY,PI,TAU,sin,cos,place,min,smooth,tint} from './math.js';
import {Shape} from './shape.js';
import {quay,gold,lemon,red,pearl,ink,sea,blue,brass} from './bellavia.js';
import {players} from './fete.js';
import {balloon} from './settlement.js';

const sailcloth=[0xf33121,0x0278a0,0xff920a,0xe22863];
function yacht(i,cloth=false){
 const b=new Shape(),flag=sailcloth[i];
 if(!cloth){
   // Keel, lapstrakes and gunwales, with a slight sheer towards the bow.
   const half=z=>.016+1.677*(1-((z-.921)/6.938)**2)*(z<3.487?1:1-(z-3.487)*.461);
   let prev;
   for(let j=0;j<=18;j++){
     const z=-6+11.517*j/18,w=half(z),h=1.125+.383*(z/6)**2;
     let ring=[v(0,-1.144,z*.774)];
     for(let k of [-1,1]){
       let q=[v(k*w,-.11,z*.907),v(k*w*1.096,h*.474,z*.961),v(k*w*1.132,h*.618,z*.974),v(k*w*1.132,h*.941,z),v(k*w*1.144,h,z)];
       if(k>0)q.reverse();
       ring.push(...q);
     }
     if(prev)for(let k=0;k<11;k++){
       let col=[ink,flag,gold,ink,pearl,0xdd8f49][min(k,10-k)];
       let u=(k+1)%11;
       b.quad(prev[k],prev[u],ring[u],ring[k],col,.251);
     }
     prev=ring;
   }
   b.cap(prev,flag);
   b.block(v(0,1.475,1.179),2.338,1.079,3.672,pearl);
   b.block(v(0,2.057,1.242),2.511,.187,3.843,flag);
   for(let k of [-1,1]){
     for(let j=0;j<3;j++)b.rod(v(k,1.587,j*.957+.16),v(k*1.21,1.587,j*.957+.16),.311,ink,7,.149);
     b.rod(v(0,1.382,5.493*k),v(0,k===1?12.991:11.262,-.541),.033,ink,4);
   }
   b.cyl(v(0,7.422,-.541),.102,12.714,0x984921,8,.177,.066);
   b.rod(v(0,2.557,-.56),v(0,2.535,4.958),.071,brass,6,.358);
   b.tri(v(0,13.788,-.53),v(.541,13.165,1.764),v(0,12.886,-.53),flag,-.24);
   b.orb(v(0,13.795,-.54),.165,.158,.158,gold,6,4,.281);
   b.cyl(v(.619,1.741,3.886),.308,.929,sea,7);
   b.orb(v(.619,2.425,3.893),.362,.356,.342,0xffb06c,7,4);
   b.cyl(v(.619,2.688,3.883),.461,.187,pearl,8);
   return b;
 }
 // The cloth is cut along radial seams. The forward jib leans against
 // the stay and the mainsail carries the same sun as the train.
 for(let k of [-1,1]){
   const pos=(u,t,x=0)=>{
     let z=k<0?-(.734+4.817*u*(1-t)):-.341+5.32*u*(1-t);
     return v(x+(.078+.974*sin(PI*u)*cos(t*PI*.5))*(1-t*.605),k<0?1.851+8.635*t+.41*u:2.682+10.11*t-.121*u,z);
   };
   for(let j=0;j<10;j++)for(let w=0;w<8;w++){
     let u=w/8,q=(w+1)/8,t=j/10,s=(j+1)/10;
     let c=k<0?(j===1||j===7?flag:pearl):j===0||j===8?pearl:flag;
     b.quad(pos(u,t),pos(q,t),pos(q,s),pos(u,s),tint(c,.957+.05*(w%2)),c===pearl?-.27:-.233);
   }
   if(k===1)for(let sign of [-1,1]){
     for(let j=0;j<16;j++){
       const p=a=>pos(.497+(.221+.144*(a%2===0))*cos(TAU*a/16),.373+(.066+.087*(a%2===0))*sin(TAU*a/16),.096*sign);
       b.tri(pos(.497,.373,.102*sign),p(j),p(j+1),j%2?lemon:pearl,-.457);
     }
   }
 }
 return b;
}
function trail(){
 const b=new Shape();
 for(let k of [-1,1]){
   const p=(x,z)=>v(k*x,.097,z);
   let last;
   for(let i=0;i<=28;i++){
     let t=i/28,z=22*t-4.162,x=.941+sqrt(t)*2.277+3.119*t*t;
     let row=[p(x,z),p(x+.681*(1-t)+.153*sin(t*37.7),z),p(x+.996,z),p(x+1.181,z)];
     if(i){
       if(i<18||i%3!==0)b.quad(row[0],row[1],last[1],last[0],0xe2ffff,-.491);
       if(i<16&&i%4)b.quad(row[2],row[3],last[3],last[2],0xcbfff2,-.231);
     }
     last=row;
   }
 }
 return b;
}
const sqrt=Math.sqrt;

// Festival balloons have scalloped ropework, a tassel at every other
// seam and a two-person basket hanging from a gold burner ring.
function gondola(i){
 let b=balloon(i);
 b.hoop(v(0,3.148),axisY,2.817,.066,gold,32,5);
 b.hoop(v(0,3.319),axisY,2.901,.036,ink,32,5);
 for(let j=0;j<16;j++){
   let a=TAU*j/16,prev;
   for(let k=0;k<7;k++){
     let t=k/6,w=a+TAU*t/16,y=4.158-.757*sin(t*PI),r=3.551-.532*sin(t*PI);
     const q=v(r*sin(w),y,r*cos(w));
     if(k)b.rod(prev,q,.052,gold,5,.32);
     else{
       b.orb(q,.192,.253,.182,gold,7,4,.41);
       if(j%2===0){
         let lower=v(3.474*sin(w),2.334,3.474*cos(w));
         b.rod(q,lower,.023,brass,5,.118);
         b.rod(lower,place(lower,.214*sin(w),-.646,.214*cos(w)),.224,sailcloth[(i+2)%4],7,-.288,.045);
       }
     }
     prev=q;
   }
 }
 for(let k of [-1,1]){
   const p=v(k*.422,-1.052,.233);
   b.cyl(place(p,0,-.513,0),.256,.711,k===1?red:blue,7);
   b.orb(p,.248,.251,.257,k===1?0xfda76e:0xe3a064,8,5,-.144);
   b.cyl(place(p,0,.194,0),.33,.09,pearl,9);
   b.orb(place(p,0,.256,0),.226,.129,.219,k===1?red:blue,8,5);
   b.rod(place(p,k*.171,-.372,0),place(p,.418*k,.139,.233),.075,pearl,6);
   b.orb(place(p,k*.418,.173,.243),.093,.116,.102,0xffbc68,6,4);
 }
 return b;
}
export function* skyRegatta(land){
 const vessels=[
   // station, distance off the route, altitude at lift-off, size, colour
   [423,33,8,1.282,1],[441,62,17,1.159,2],[413,53,3,1.002,3],
   [455,-50,14,1.068,1],[481,-65,25,1.211,2],[522,-82,11,1.179,0],
   [507,26,10,1.466,0],[543,66,15,1.431,2],[572,106,37,1.57,3],
   [593,95,66,1.861,1],[592,-71,51,1.863,0],[557,-113,40,2.147,2]
 ];
 const list=[],o=new T.Object3D();
 for(let n=0;n<4;n++){
   let set=vessels.filter(v=>v[4]===n).map(([s,x,h,k])=>({p:quay(land.route,s).point(x),h,k,s,phase:x*.941}));
   list.push([players(land,gondola(n),set.length),set]);yield;
 }
 land.updaters.push(({age:t,s})=>{
   const up=smooth(18.1,27.574,t);
   for(let [m,set] of list){
     let j=0;
     for(let {p,h,k,s:mark,phase} of set){
       if(mark-s>358||mark-s< -128)continue;
       o.position.copy(p);
       o.position.x+=2.057*cos(t*.264+phase);
       o.position.y=h+(up-.613)*(12.958+2.363*k)+1.145*sin(t*.399+phase);
       o.rotation.set(.042*cos(t*.42-phase),.476+phase+.128*cos(t*.434),.068*sin(.578*t+phase),'YXZ');
       o.scale.setScalar(k*smooth(358,294,mark-s));o.updateMatrix();
       m.setMatrixAt(j++,o.matrix);
     }
     m.visible=j>0;m.count=j;m.instanceMatrix.needsUpdate=true;
   }
 });
}

export function* regatta(land){
 const poses=[
   // station, offset, point in the parade, scale, hull paint, speed
   [40,15.8,.19,.874,0,3.1],[57,24,.753,.68,1,2.16],
   [55,10,1.08,.743,2,4.137],[46,-15,.31,.903,1,3.417],
   [63,-6.628,2.752,.666,0,.742],[205,-19,8.044,1.109,0,2.65],
   [212,18,8.749,1.126,2,2.476],[225,26,9.436,.891,1,3.418],
   [232,14,10.544,1.147,0,3.981],[248,-18,11.718,1.077,2,4.345],
   [262,-31,12.47,.914,3,4.567],[278,-48,12.95,1.153,0,4.811],
   [276,13,13.079,.838,1,2.286],[304,19,14.487,1.24,3,4.672],
   [316,37,15.151,1.442,2,3.419],[332,24,16.168,1.02,0,3.974],
   [359,18,17.27,1.016,1,4.3],[386,25,18.31,1.156,0,3.277],
   [404,14,20.169,1.267,2,3.168],[433,-8.98,21.735,1.07,0,1.988],
   [476,-25,22.353,.942,2,2.661],[465,-43,22.911,1.178,3,2.566],
   [479,41,23.085,1.263,1,3.733],[487,56,23.542,1.347,0,4.163],
   [518,44,23.778,1.331,2,3.734],[448,64,22.13,1.522,3,4.1]
 ];
 DEBUG: {land.course=poses}
 const o=new T.Object3D(),sail=new T.Matrix4(),wake=players(land,trail(),poses.length,land.atmos);
 const boats=[];
 for(let i=0;i<4;i++){
   const list=poses.filter(p=>p[4]===i);
   boats.push({list,hull:players(land,yacht(i),list.length),canvas:players(land,yacht(i,true),list.length)});yield;
 }
 land.updaters.push(({age:t,s})=>{
   let n=0;
   for(let {list,hull,canvas} of boats){
     let k=0;
     for(let [mark,x,when,scale,i,speed] of list){
       let a=t-when,flow=Math.tanh(a*.169);
       let d=mark+speed*flow*5.932;
       if(d<s-25||d>s+(land.view.tile?181:278))continue;
       const curve=quay(land.route,d),yaw=curve.yaw;
       let h=t*2+mark,y=.092*cos(h*1.456),q=scale*(1-.468*smooth(119,330,d-s));
       o.position.copy(curve.point(x+1.366*sin(.459*a+mark)));
       o.position.y=land.level;
       o.rotation.set(0,yaw+.061*cos(h*.5),0);
       o.scale.set(q,1,q*(.819+.072*sin(h*3.667)));
       o.updateMatrix();wake.setMatrixAt(n++,o.matrix);
       o.position.y+=y;
       o.rotation.set(.036*cos(h),yaw+.092*sin(h*.369),.059*sin(h*1.13)-.08,'YXZ');
       o.scale.setScalar(q);o.updateMatrix();hull.setMatrixAt(k,o.matrix);
       sail.makeScale(.886+.241*cos(2.147*a+mark),1,1).premultiply(o.matrix);
       canvas.setMatrixAt(k++,sail);
     }
     for(let m of [hull,canvas]){m.visible=k>0;m.count=k;m.instanceMatrix.needsUpdate=true}
   }
   wake.visible=n>0;wake.count=n;wake.instanceMatrix.needsUpdate=true;
 });
}
