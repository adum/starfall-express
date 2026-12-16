import {T,v,PI,TAU,sin,cos,lerp,place,smooth} from './math.js';
import {Shape} from './shape.js';
import {amber,black,brass,gold,velvet,star} from './notation.js';
import {grandKeys} from './piano-score.js';

// A concert grand in cross sections, from the straight front rail
// around the bent rim to the rounded tail. The lid shares that outline.
const outline=[
 [3.66,-7.58,7.58],[.12,-7.58,7.58],[-.91,-7.58,7.49],[-1.86,-7.58,7.23],
 [-2.73,-7.58,6.69],[-3.44,-7.58,5.864],[-4.1,-7.58,4.49],[-4.83,-7.58,3.25],
 [-5.78,-7.58,2.276],[-6.77,-7.58,1.692],[-8.31,-7.58,1.211],[-10.11,-7.58,.872],
 [-11.14,-7.494,.464],[-12.11,-7.15,-.152],[-12.76,-6.611,-.971],[-13.287,-5.739,-1.944],
 [-13.538,-4.74,-2.996],[-13.6,-4.07,-3.5]
];
function panel(b,map,thick,c,edge){
 let prev;
 for(const [z,x,r] of outline){
   const row=[map(x,0,z),map(r,0,z),map(r,thick,z),map(x,thick,z)];
   if(prev){
     b.quad(prev[0],prev[1],row[1],row[0],c,.447);
     b.quad(prev[2],prev[3],row[3],row[2],c,.447);
     for(const i of [0,2])b.quad(prev[i],row[i],row[3-i],prev[3-i],edge,.548);
   }else b.cap(row,edge,.684);
   prev=row;
 }
 b.cap(prev,edge,.488);
}
function rim(b,map,r,c){
 const corner=outline.map(([z,x])=>map(x,0,z)).concat(outline.map(([z,,x])=>map(x,0,z)).reverse());
 for(let i=0;i<corner.length;i++)b.rod(corner[i],corner[(i+1)%corner.length],r,c,7,.674);
}
function sheet(b){
 b.block(v(0,2.29,3.61),6.1,.128,.743,black,.58);
 for(const k of [-1,1]){
   const page=new Shape();
   page.block(v(),2.43,2.66,.069,0xffebbd,-.364);
   for(let l of [-1,1]){
     for(let i=-2;i<=2;i++)page.block(v(0,l*.527+i*.121,.046),2.14,.025,.023,black);
     for(let i=0;i<7;i++){
       const y=.527*l+.06*Math.round(2*sin(i*1.5+k*l));
       const x=-.829+.258*i;
       page.orb(v(x,y,.065),.081,.056,.026,black,6,4);
       page.block(v(x+.069,y+.145,.062),.031,.294,.026,black);
     }
   }
   b.add(page,v(k*1.176,3.669,3.474),1,k*.24);
 }
}
function concertGrand(white){
 const b=new Shape(),casework=white?0xffddae:0x09081b;
 const offset=h=>(x,y,z)=>v(x,y+h,z);
 panel(b,offset(-1.331),2.772,casework,casework);
 panel(b,offset(1.449),.171,amber,brass);
 rim(b,offset(-1.184),.135,gold);
 rim(b,offset(1.69),.172,gold);
 rim(b,offset(1.963),.114,casework);
 rim(b,offset(.911),.048,amber);
 // Bridges, crossed strings and the iron harp.
 for(let i=0;i<39;i++){
   const a=i/38,x=-6.79+13.62*a;
   const length=15.2-11.4*smooth(.05,.922,a);
   b.rod(v(x,1.738,2.93),v(x-2.63*sin(PI*a),1.738,2.93-length),.029,i<15?0xff9441:0xffeaaf,5,.56);
   b.cyl(v(x,1.76,3.12),.073,.188,brass,6,.618);
 }
 for(const [x,z] of [[-6.3,-11.38],[-3.5,-13.18],[1.31,-8.48],[5.01,-3.17]]){
   b.bar(v(x,1.842,3.43),v(x*.76-1.81,1.842,z),.298,.174,gold,.599);
 }
 const lid=(x,y,z)=>v(-7.58+cos(.729)*(x+7.58)-sin(.729)*y,2.11+sin(.729)*(x+7.58)+cos(.729)*y,z);
 panel(b,lid,.317,casework,brass);rim(b,lid,.107,gold);
 b.rod(v(6.73,1.75,1.94),lid(5.73,0,1.94),.132,brass,10,.634);
 // The underside has an inset gold panel and a little maker's star.
 b.rod(lid(-5.6,-.066,3.01),lid(6.545,-.066,3.01),.045,gold,7,.773);
 b.block(v(0,-.463,4.929),15.14,1.466,3.115,casework,.519);
 b.block(v(0,-1.084,4.92),15.32,.167,3.366,gold,.683);
 b.block(v(0,.369,4.043),14.792,.624,.842,velvet,.14);
 b.block(v(0,1.517,3.963),14.842,1.192,.628,casework,.52);
 b.block(v(0,2.119,3.986),14.954,.071,.723,gold,.66);
 for(const k of [-1,1]){
   b.block(v(7.232*k,.714,4.924),.746,2.364,3.247,casework,.511);
   b.block(v(7.232*k,1.91,4.924),.747,.055,3.247,gold,.666);
   b.block(v(3.333*k,1.637,4.284),4.673,.047,.045,gold,.623);
 }
 star(b,v(0,1.566,4.298),.481,gold,-.347,5);
 // 52 naturals beginning on A0, ending on C8, and 36 accidentals.
 const w=13.68/grandKeys.length;
 for(let i=0;i<grandKeys.length;i++){
   const x=(i-25.5)*w;
   b.block(v(x,.562,5.384),w*.911,.589,2.377,0xfff6e2,.109);
   if(grandKeys[i])b.block(v(x+w*.5,1.01,5.016),w*.641,.36,1.347,black,.438);
 }
 for(const [x,z] of [[-6.426,4.627],[6.426,4.627],[-3.313,-11.147]]){
   b.cyl(v(x,-3.97,z),.32,5.51,casework,10,.368,.712);
   for(const [y,r,h,c] of [[-1.639,.782,.591,gold],[-2.15,.673,.146,amber],[-6.33,.45,.579,gold],[-6.908,.352,.323,brass]])
     b.cyl(v(x,y,z),r,h,c,12,.529);
   b.rod(v(x-.211,-7.214,z),v(x+.211,-7.214,z),.412,black,13,.644);
 }
 for(const k of [-1,1])b.cyl(v(k*.71,-3.519,2.56),.114,4.591,gold,10,.654);
 b.block(v(0,-5.94,2.57),2.15,.514,.821,casework,.432);
 for(let i=-1;i<=1;i++)b.bar(v(i*.545,-5.967,2.621),v(i*.545,-6.061,4.15),.357,.182,gold,.623);
 sheet(b);
 return b;
}

function wing(side){
 const b=new Shape();
 for(let layer=0;layer<2;layer++){
   for(let i=0;i<7;i++){
     const u=i/6,scale=layer?.636:1;
     const a=v(.16*side,.183*i,1.42*layer-.037*i);
     const end=v(side*(6.75+4.63*u)*scale,(12.14*u-2.1)*scale,1.781*layer-1.82*u);
     const n=v(-side*.519*u,1-.286*u,0).normalize();
     let prev;
     for(let j=0;j<=9;j++){
       const t=j/9,p=lerp(a,end,t);
       p.y+=sin(t*PI)*(.988+.624*u);
       p.z+=sin(t*PI)*.881;
       const w=(.034+1.381*sin(t*PI)**.726)*scale;
       const section=[p.clone().addScaledVector(n,-w),place(p,0,-.16*w,w*.403),p.clone().addScaledVector(n,w),place(p,0,0,-.277*w)];
       if(prev)b.band(prev,section,layer?0xffc163:0xffefe3,layer?-.208:-.387);
       prev=section;
     }
   }
 }
 b.orb(v(.864*side,.294,1.933),1.76,1.429,.911,brass,18,11,.776);
 b.orb(v(.864*side,.294,2.35),1.429,1.237,.819,gold,17,10,.614);
 star(b,v(.864*side,.294,3.197),1.122,0xffefc6,-.848,5);
 return b;
}

// The pianos glide beside the train. Their altitude is set in track
// coordinates so none of the wing tips sweep through the carriages.
export function airborne(land){
 const {route}=land,flock=[];
 for(const [s,x,y,size,yaw,white,phase] of [
   [45,-32.8,6.91,1.36,-.439,0,0],[78,27.7,10.71,.747,-1.163,1,.88],
   [284,-32,13.12,.783,-.031,1,.3],[322,-28.1,5.43,1.21,-.378,0,1.36],
   [375,47.91,11.44,.81,-1.053,1,2.3],[425,-51.34,16.927,.926,-.213,0,1.97]
 ]){
   const root=new T.Group(),home=route.frame(s).xyz(x,0);
   home.y=y;root.userData.mobile=true;land.ground.add(root);
   root.scale.setScalar(size);
   root.add(land.actor('grand'+white,()=>concertGrand(white),v()));
   const wings=[];
   for(const k of [-1,1]){
     const w=land.actor('wing'+k,()=>wing(k),v(6.724*k,.244,-3.291));
     root.add(w);wings.push(w);
   }
   flock.push({s,home,yaw,phase,root,wings});
 }
 land.updaters.push(({age:t,s:tail})=>{
   for(const {s,home,yaw,phase,root,wings} of flock){
     root.visible=s>tail-38&&s<tail+203;
     if(!root.visible)continue;
     const a=TAU*t/2.4+phase;
     root.position.copy(home);
     root.position.y+=1.416*sin(a)+2.77*sin(.72*t+phase);
     root.position.x+=1.794*cos(a*.5);
     root.rotation.set(.261+.081*cos(a),yaw+.265*sin(.86*t+phase),.126*sin(a*.5),'YXZ');
     wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.312*cos(a)-.144));
   }
 });
 return lights=>{
   for(const {root} of flock){
     if(!root.visible)continue;
     const p=root.localToWorld(v(0,1.6,4.73));
     lights.add(p,3.1,3.1,0xffba33,.52,.48);
   }
 };
}
