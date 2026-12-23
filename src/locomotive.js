import {T,v,axisX,axisY,axisZ,place,dir,lerp,cross,sin,cos,mix,PI,TAU,tint,rng,smooth,orient,clamp} from './math.js';
import {Shape} from './shape.js';
import {coach,tender,paint} from './stock.js';
const {red,cherry,wine,glaze,gold,sun,bronze,ivory,bone,navy,silk,dark,charcoal,steel,window:amber,honey,aqua,ink}=paint;
const signs=[-1,1];
function engine(){
 const b=new Shape(),c=(x,y,z)=>v(x,y,z);
 b.block(v(0,.939),2.12,.55,10.8,dark,.38);
 b.block(v(0,1.325),3,.225,10.87,cherry,.48);
 b.block(v(0,1.473),3.14,.068,10.921,gold,.67);
 b.block(v(0,1.556),3.19,.112,10.99,navy,.33);
 for(let z of [-4.39,-3.14,4.38])for(let side of signs){
   b.rod(v(side*.81,.539,z),v(side*1.176,.539,z),.539,ink,18,.32);
   b.rod(v(side*1.176,.539,z),v(side*1.20,.539,z),.456,steel,18,.5);
   b.rod(v(side*1.20,.539,z),v(side*1.27,.539,z),.372,navy,18,.36);
   b.rod(v(side*1.27,.539,z),v(side*1.29,.539,z),.149,gold,10,.8);
 }
 // Firebox, riveted boiler and smokebox.
 const drum=(a,d,r,col,finish=.48,r2=r)=>b.rod(v(0,2.612,a),v(0,2.612,d),r,col,30,finish,r2);
 drum(2.85,-2.667,1.21,red,.53);
 drum(-2.625,-4.824,1.218,navy,.43,1.18);
 for(let z of [2.111,.956,-.55,-2.13,-2.713,-4.64]){
   drum(z+.077,z-.077,1.233,bronze,.58);
   drum(z+.047,z-.047,1.25,gold,.81);
 }
 drum(-4.718,-4.922,1.193,gold,.63,1.09);
 drum(-4.918,-5.235,1.089,navy,.43,.784);
 drum(-5.235,-5.301,.793,red,.57);
 drum(-5.301,-5.369,.644,gold,.61);
 drum(-5.369,-5.412,.52,honey,-.91);
 for(let s of signs){
   for(let y of [2.44,3.039]){
     b.rod(v(s*1.241,y,-4.614),v(s*1.241,y,2.393),.062,y===2.44?ivory:gold,9,.81);
     for(let i=0;i<5;i++)b.rod(v(s*.943,y,1.56-i*1.423),v(s*1.25,y,1.56-i*1.423),.087,bronze,7,.55);
   }
   b.rod(v(s*1.315,1.114,-4.41),v(s*1.315,1.114,-2.762),.356,red,13,.42);
   for(let z of [-4.296,-2.912])b.rod(v(s*1.315,1.114,z),v(s*1.315,1.114,z+.095),.377,gold,13,.73);
   b.block(v(s*1.542,1.694,.49),.184,.145,7.99,red,.47);
   b.rod(v(s*1.542,1.78,-3.519),v(s*1.542,1.78,4.494),.048,gold,9,.77);
   b.orb(v(s*1.1,1.83,-5.144),.214,.224,.205,gold,10,5,.48);
   b.orb(v(s*1.1,1.83,-5.232),.167,.196,.18,honey,10,5,-.96);
 }
 for(let j=-5;j<=5;j++){
   b.bar(v(j*.236,.96,-5.415),v(j*.332,.255,-6.15+.076*Math.abs(j)),.11,.11,red,.44);
 }
 b.bar(v(-1.752,.24,-5.727),v(0,.24,-6.181),.139,.129,gold,.51);
 b.bar(v(1.752,.24,-5.727),v(0,.24,-6.181),.139,.129,gold,.51);
 // Bell, pair of pressure domes, and brass-tipped black chimney.
 for(let z of [1.451,-.842]){
   b.cyl(v(0,3.664,z),.55,.56,cherry,18,.51);
   b.cyl(v(0,3.985,z),.6,.137,gold,18,.73);
   b.orb(v(0,4.009,z),.57,.366,.57,red,18,8,.64);
   b.cyl(v(0,4.357,z),.195,.086,gold,10,.75);
 }
 b.cyl(v(0,4.009,-2.096),.355,.443,gold,13,.78,.198);
 b.orb(v(0,4.235,-2.096),.21,.14,.21,bronze,11,5,.53);
 b.hoop(v(0,4.153,-2.096),axisZ,.496,.048,gold,20,5,.78,0,PI);
 const pipe=(y,h,r,R,col,finish=.48)=>b.cyl(v(0,y,-3.697),r,h,col,26,finish,R);
 pipe(3.802,.348,.748,.483,bronze);pipe(3.97,.127,.525,.522,gold);
 pipe(4.045,.091,.524,.546,navy);pipe(4.108,.042,.548,.541,gold,.756);
 // High driving cab.
 b.block(v(0,2.192,3.839),3.089,1.335,3.12,red,.4);
 b.block(v(0,2.717,3.831),3.174,.122,3.215,gold,.71);
 b.block(v(0,3.486,2.367),3.055,1.445,.096,ivory,.28);
 b.block(v(0,2.848,3.858),3.097,.139,3.071,ivory,.316);
 b.block(v(0,4.052,3.858),3.097,.117,3.071,ivory,.316);
 b.block(v(0,3.482,5.317),.317,1.231,.122,ivory,.299);
 b.block(v(0,4.175,3.839),3.254,.224,3.194,cherry,.42);
 b.block(v(0,4.341,3.839),3.427,.161,3.57,gold,.69);
 b.block(v(0,4.473,3.839),3.518,.127,3.716,navy,.56);
 for(let s of signs){
   for(const z of [2.509,3.818,5.161])b.block(v(s*1.446,3.461,z),.181,1.235,.324,ivory,.236);
   for(let z of [3.168,4.507]){
     for(let k of signs){
       b.block(v(s*1.545,3.448,z+k*.503),.107,1.161,.072,navy,.461);
       b.block(v(s*1.551,3.452+k*.523,z),.118,.092,1.076,navy,.461);
       b.block(v(s*1.606,3.452+k*.523,z),.043,.041,1.088,gold,.746);
     }
     b.block(v(s*1.585,3.862,z),.062,.034,.992,bronze,.47);
   }
   b.block(v(s*1.354,3.481,5.308),.317,1.202,.134,ivory,.3);
   for(let k of signs){
     b.block(v(s*.705,3.452+k*.523,5.398),1.149,.097,.079,navy,.514);
     b.block(v(s*.705,3.452+k*.523,5.444),1.153,.033,.03,gold,.688);
     b.block(v(s*.705+k*.545,3.454,5.398),.079,1.117,.061,navy,.484);
   }
   b.block(v(s*.705,3.874,5.437),1.117,.04,.045,bronze,.61);
   b.rod(v(s*1.061,4.345,1.482),v(s*1.061,4.345,2.393),.181,gold,10,.72,.085);
 }
 let A=[],B=[],N=[];
 for(let i=0;i<=20;i++){
   let a=i/20*PI,x=1.806*cos(a),y=4.529+.44*sin(a);
   A.push(v(x,y,1.94));B.push(v(x,y,5.738));N.push(v(cos(a)*.44,sin(a)*1.806,0).normalize());
 }
 b.band(A,B,red,.54,false,N,N);
 b.cap(A,red,.54,true);b.cap(B,red,.54);
 b.block(v(0,4.986,3.818),1.644,.124,1.28,navy,.57);
 b.block(v(0,5.089,3.818),1.515,.099,1.184,gold,.71);
 return b;
}
function drivingWheel(s){
 const b=new Shape(),R=.966;
 const drum=(x,w,r,c)=>b.rod(v(s*x),v(s*(x+w)),r,c,24,.54);
 drum(.80,.278,R,dark);drum(1.075,.047,R*.934,steel);drum(1.117,.041,R*.827,cherry);
 drum(1.149,.041,R*.725,navy);drum(1.183,.131,.251,gold);
 for(let i=0;i<12;i++){
   let a=TAU*i/12;
   b.bar(v(s*1.211),v(s*1.211,R*.78*cos(a),R*.78*sin(a)),.093,.068,red,.53);
 }
 return b;
}
export const cars=[
 {z:5.13,span:6.44,make:()=>coach(true)},
 {z:15.11,span:6.44,make:()=>coach(false)},
 {z:22.78,span:3.4,make:tender},
 {z:31.456,span:7.8,make:engine}
];
export class RollingStock {
 constructor(view){
   this.groups=cars.map(c=>{
     let root=new T.Group();
     c.make().mesh(view.surface,root);
     view.solid.add(root);
     return root;
   });
   const loco=this.groups[3];
   const chimney=new Shape();
   const pipe=(y,h,r,R,col,finish=.48)=>chimney.cyl(v(0,y,-3.697),r,h,col,26,finish,R);
   pipe(4.27,.593,.445,.458,navy);pipe(4.612,.155,.479,.712,gold);
   pipe(4.856,.372,.736,.771,red);pipe(5.069,.166,.806,.79,gold,.68);
   pipe(5.157,.03,.656,.656,dark,.12);pipe(5.181,.03,.536,.536,ink,.1);
   this.stack=chimney.mesh(view.surface,loco);
   this.wheels=[];this.cranks=[];
   for(let s of signs){
     let geo=drivingWheel(s).geometry();
     for(let j=0;j<3;j++){
       const wheel=new T.Mesh(geo,view.surface);
       wheel.position.set(0,.966,(j-1)*2.078+.093);
       loco.add(wheel);this.wheels.push(wheel);
     }
     let b=new Shape();
     b.block(v(s*1.374,0,-.372),.122,.161,5.33,steel,.65);
     for(let i=-1;i<=1;i++)b.rod(v(s*1.297,0,i*2.078),v(s*1.519,0,i*2.078),.156,gold,10,.62);
     this.cranks.push(b.mesh(view.surface,loco));
   }
   this.couplers=[];
   for(let i=0;i<3;i++){
     let b=new Shape();
     b.block(v(),.791,.34,1.98,dark,.32);b.block(v(0,.131),1.099,.09,2.022,steel,.41);
     // Flexible gangways sit behind the glass gaskets on each coach.
     const h=i===0?2.116:1.389;
     b.block(v(0,.317+h*.5,0),1.677,h,1.49,dark,.279);
     for(let j=-3;j<=3;j++){
       b.block(v(0,.344+h*.5,j*.191),1.762,h+.114,.079,j===0?bronze:navy,.434);
     }
     this.couplers.push(b.mesh(view.surface,view.solid));
   }
 }
 update(route,state){
   const {s,t,space}=state;
   this.stack.position.y=-.401*smooth(.907,1.749,state.cam);
   for(let i=0;i<this.groups.length;i++){
     const car=cars[i],d=car.z+s,span=car.span*.5;
     const a=route.at(d-span),b=route.at(d+span),f=dir(a,b);
     const p=lerp(a,b,.5);p.y+=.012*sin((s+car.z+state.world*1200)*.9);
     orient(this.groups[i],p,f,.006*sin(d*.6)*(1-space));
   }
   // The deck moves under the drivers as the whale catches up to the train.
   let theta=-(s+state.world*1200-(state.ferry?.travel??0))/.966;
   for(let wheel of this.wheels)wheel.rotation.x=theta;
   for(let k=0;k<2;k++){
     let a=theta+k*PI*.5;
     this.cranks[k].position.set(0,.966+.346*cos(a),.093+.346*sin(a));
   }
   for(let j=0;j<3;j++){
     const {p,u,f}=route.frame(s+[10.12,20.08,25.52][j]);
     orient(this.couplers[j],p.addScaledVector(u,1.01),f);
   }
 }
}
