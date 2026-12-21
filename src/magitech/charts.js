import {v,axisZ,PI,TAU,place,lerp,sin,cos,smooth,rng} from '../math.js';
import {Shape} from '../shape.js';
import {plume,gem} from './ornament.js';
import {arc,disk,star,diamond,ice,mint,teal,gold,brass,cream,luminous,tunnelWidth} from './kit.js';

const vellum=0x151c3a,bronze=0x845544,ink=0x203856,quartz=0x659ba3;
const inkLine=(x,i)=>1.244*sin(x*.49)+.376*sin(x*1.33+i*.57)-.648;

function rule(b,a,d,w,c,lit=0){
 const x=a.y-d.y,y=d.x-a.x;
 const k=.5*w/Math.max(.001,Math.hypot(x,y));
 const pt=(p,i)=>place(p,i*k*x,i*k*y,0);
 b.quad(pt(a,1),pt(a,-1),pt(d,-1),pt(d,1),c,lit,axisZ);
}

function compass(b,p,r,c,id){
 disk(b,p,r,vellum);
 const at=(d,a,z=.018)=>place(p,r*d*cos(a),r*d*sin(a),z);
 for(const [rad,w,color] of [[.99,.023,bronze],[.94,.014,c],[.77,.031,ink],[.463,.016,c]]){
   arc(b,place(p,0,0,.01),r*rad,w*r,color);
 }
 for(let i=0;i<36;i++){
   const a=i*PI/18;
   rule(b,at(i%3?.839:.778,a),at(.907,a),r*(i%3?.013:.026),i%3?ink:bronze);
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4+id*.61;
   const q=at(i%2?.493:.856,a);
   b.tri(at(0,a),at(.219,a-.499),q,c);
   b.tri(at(0,a),at(.219,a+.499),q,ink);
 }
 disk(b,place(p,0,0,.051),r*.207,bronze,16);
 star(b,place(p,0,0,.073),r*.19,quartz,4,-.177,id);
}

function chart(land,plate){
 const b=new Shape(),k=-plate.side,i=plate.id;
 const rand=rng(plate.s*134+land.seed);
 const c=[0x216481,0x753378,0x195e63,0x614084,0x295a78,0x823958][i];
 const w=19.859,h=4.793;
 b.quad(v(-w,-h),v(w,-h),v(w,h),v(-w,h),vellum);
 for(let j=-36;j<=36;j++){
   const u=j*.54;
   rule(b,v(u,-h,.009),v(u,h,.009),j%5?.017:.052,ink);
 }
 for(let j=-8;j<=8;j++){
   const y=j*.54;
   rule(b,v(-w,y,.009),v(w,y,.009),.019,ink);
 }
 const at=(x,y,d=.022)=>v(-k*x,y,d);
 for(let l=0;l<2;l++){
   // A panorama of islands with observatories along the horizon.
   const y=-3.617-.902*l;
   let last=at(-w,y,.024+.019*l);
   for(let j=-27;j<28;j++){
     const x=j*.721;
     const p=at(x,y+rand(0,1.355)+.491*cos(.719*x+l),last.z);
     b.quad(last,p,at(x,-h,p.z),v(last.x,-h,p.z),l?vellum:ink);
     if(j%3===1&&l===0){
       const d=rand(.319,.617),z=rand(.633,2.331);
       b.quad(place(p,-d,0,0),place(p,d,0,0),place(p,d,z,0),place(p,-d,z,0),ink);
       b.tri(place(p,-d,z,0),place(p,d,z,0),place(p,0,z+1.941*d,0),c);
       star(b,place(p,.024,z+2.246*d,.009),.189,bronze);
       for(let m=1;m<5;m++){
         const a=place(p,-d*.57,m*z/6,.007);
         rule(b,a,place(a,d*1.14,0,0),.093,c);
       }
     }
     last=p;
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<17;j++){
     const p=at(side*rand(4,18.89),rand(.317,4.381),.061);
     star(b,p,rand(.069,.217),j%3?bronze:quartz);
   }
   let prev=at(4.787*side,1.627,.072);
   for(let j=0;j<9;j++){
     const q=at(side*(6.111+j*1.475),rand(.092,3.952),.072);
     rule(b,prev,q,.043,c);
     const rad=rand(.082,.261);
     disk(b,place(q,0,0,.018),rad,quartz,11);
     arc(b,q,rad*1.516,.028,bronze,0,TAU,14);
     prev=q;
   }
   compass(b,at(side*11.038,1.912,.098),2.173,c,i+side);
   const y=side*4.449;
   rule(b,at(-19.8,y,.069),at(19.8,y,.069),.117,bronze);
   rule(b,at(-19.8,y*.943,.071),at(19.8,y*.943,.071),.043,c);
   for(let j=0;j<5;j++){
     const q=at(16.417*side,-2.127+1.028*j,.107);
     diamond(b,q,.33,.491,bronze);
     diamond(b,place(q,0,0,.026),.194,.357,c);
   }
 }
 compass(b,v(0,0,.149),4.096,c,i);
 // A reserved material value marks the stroke being written in real
 // time. The shader and the physical quill use the same progress.
 const pt=(j,y)=>{
   const x=-16+j*(32/150);
   return at(x,inkLine(x,i)+y,.286);
 };
 for(let j=0;j<150;j++){
   rule(b,pt(j,0),pt(j+1,0),.067,c,-1);
   rule(b,pt(j,-.133),pt(j+1,-.133),.032,bronze,-1);
 }
 return b;
}

function quill(){
 const b=new Shape();
 const end=v(.162,4.416,1.034),tip=v(),base=v(.041,1.228,.34);
 b.rod(tip,base,.027,gold,8,.583,.267);
 b.rod(v(.059,.686,.219),base,.102,brass,8,.49,.237);
 b.rod(base,end,.092,cream,7,.556,.031);
 for(let i=0;i<6;i++){
   const p=lerp(base,end,i*.133);
   for(const k of [-1,1]){
     const q=place(p,k*(.622-.056*i),.875+.028*i,.147);
     plume(b,[p,place(p,.491*k,.324,.176),q],.239,.063,i%2?teal:0x239b92,gold,axisZ,.323,6);
   }
 }
 plume(b,[lerp(base,end,.641),place(end,.256,-.614,.079),end],.363,.092,0x2bcdcd,gold);
 gem(b,place(base,0,0,.144),.267,ice);
 b.orb(tip,.117,.167,.108,mint,9,5,-.884);
 return b;
}

export function* charts(land,plates){
 const pen=land.cast.piece(quill,6,false);
 for(const plate of plates){
   if(plate.duet)continue;
   const k=-plate.side,yaw=-k*PI*.5,station=plate.s-4;
   const mesh=chart(land,plate).mesh(land.view.magitechFX.art,land.ground);
   mesh.layers.set(1);mesh.rotation.y=yaw;
   mesh.position.set(k*(tunnelWidth-.138),6.417,-station);
   const point=v();
   land.cast.callbacks.push(({age,s})=>{
     const d=s-station;
     if(d< -108||d>41)return;
     const x=-16+32*smooth(-43,16,d);
     point.set(k*(tunnelWidth-.474),6.417+inkLine(x,plate.id),-station-x);
     land.cast.stamp(pen,null,point,yaw,.989,.041,-k*(.519+.151*sin(age*5.36)));
   });
   luminous(land,station,point,4.181,ice,.553);
   yield;
 }
}
