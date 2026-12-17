import {v,place,rng,sin,cos,TAU,PI,tint,blend} from './math.js';
import {Shape} from './shape.js';

// Broad limestone shelves, with an undercut and a lighter living rim.
// One small palette of outcrops is reused at very different scales.
export function outcrop(seed){
 const r=rng(581+seed),b=new Shape(),n=11;
 const ridges=Array.from({length:n},()=>r(.78,1.17));
 const stone=r.pick([0x315269,0x435977,0x344168,0x3c5765,0x365680]);
 const crust=r.pick([0x538989,0x67858a,0x639ba0,0x39858a]);
 let last;
 for(const [y,radius,col] of [[-.32,.94,tint(stone,.57)],[.16,1,stone],[.55,.81,stone],[.72,.96,blend(stone,crust,.26)],[.88,.91,crust],[1,.49,crust]]){
   const row=ridges.map((width,j)=>{
     const a=TAU*j/n+y*.13,w=radius*width*r(.89,1.09);
     return v(w*cos(a)+.13*y,y+r(-.065,.065),-w*sin(a));
   });
   if(last)for(let j=0;j<n;j++){
     const k=(j+1)%n;
     b.quad(last[j],last[k],row[k],row[j],tint(col,r(.81,1.09)));
   }
   last=row;
 }
 b.cap(last,crust);
 return b;
}

// Fan coral built in a branching plane. Each growing end splits outward
// and carries a rounded, brighter polyp.
function antler(seed){
 const r=rng(531+seed),b=new Shape();
 const [base,tip]=[[0xc51f52,0xff889b],[0xe43f25,0xffae46],[0x9c3688,0xff87dd],[0xd95728,0xffda61]][seed];
 function limb(p,a,length,width,level){
   const q=place(p,sin(a)*length,cos(a)*length,length*r(-.33,.33));
   const c=blend(base,tip,(3-level)*.28);
   b.rod(p,q,width,c,4,.12,width*.79,true,false);
   if(!level)b.rod(q,place(q,0,width*.73,0),width*.85,tip,4,-.34,.001,true,false);
   if(!level)return;
   for(const side of [-1,1]){
     const turn=a*.69+side*r(.36,.93);
     limb(q,turn,length*r(.54,.89),width*.694,level-1);
   }
   if(level===2&&r()<.65)limb(q,a*.27,length*.93,width*.65,level-1);
 }
 for(let i=-1;i<=1;i++)limb(v(),i*.92,r(.3,.49),.084,3);
 return b;
}
function pipes(seed){
 const b=new Shape(),r=rng(612+seed);
 const [base,lip]=[[0x712db5,0xf392ff],[0xe4551c,0xffda57],[0x246faf,0x74fff5]][seed];
 for(let i=0;i<7;i++){
   const a=i*2.4,d=i?.36:0,x=cos(a)*d,z=sin(a)*d,h=i?r(.48,.99):1.16;
   const foot=v(x*.59,0,z*.59),top=v(x*1.14,h,z*1.14),radius=r(.122,.203);
   const ring=(p,w)=>Array.from({length:9},(_,j)=>place(p,w*cos(j*TAU/9),0,-w*sin(j*TAU/9)));
   const rim=ring(top,radius),inside=ring(top,radius*.69);
   const neck=ring(place(top,0,-.068,0),radius*.93);
   b.band(ring(foot,radius*.67),neck,tint(base,.61),.15,true,null,null,base);
   b.band(neck,rim,base,.21,true,null,null,lip);
   b.band(rim,inside,lip,-.31);
   const dark=ring(place(top,0,-.16,0),radius*.52);
   b.band(inside,dark,base,0,true,null,null,0x241347);
   b.cap(dark,0x1d1447);
 }
 return b;
}
function plates(seed){
 const b=new Shape(),r=rng(57+seed);
 const [c,tip]=[[0xdf6135,0xffc072],[0x9f338c,0xff9fdb],[0x2465a2,0x62f5ff]][seed];
 for(let j=0;j<8;j++){
   const x=j?cos(2.4*j)*.47:0,z=j?sin(2.4*j)*.47:0;
   const p=v(x,.16+j*.086,z),w=r(.3,.63);
   b.rod(v(x*.74,-.17,z*.74),p,w*.23,c,5,.14,w*.18,true,false);
   let last;
   for(let [t,y,ink] of [[.18,-.1,c],[1,0,c],[.99,.054,tip]]){
     const row=Array.from({length:11},(_,k)=>{
       const a=k*TAU/11,d=t*w*(1+.11*sin(3*a+j)+.068*cos(5*a));
       return place(p,d*cos(a),y+t*.065*sin(4*a+j),d*sin(a));
     });
     if(last)b.band(last,row,ink,.17);
     last=row;
   }
   for(let i=0;i<last.length;i++)b.tri(last[i],last[(i+1)%last.length],p,i%2?c:blend(c,tip,.42),.24);
 }
 return b;
}
function grass(seed,long){
 const b=new Shape(),r=rng(seed*52+224);
 const [c,tip]=long?[[0x067576,0x46e299],[0x086364,0xbded47],[0x155b78,0x49ddd1]][seed]:[0x147365,0x89e36c];
 // The ribbon turns around its central vein, presenting both faces in
 // the current. The vertex shader displaces both edges together.
 const finish=4/127;
 for(let j=0;j<(long?7:15);j++){
   const a=j*2.4,w=long?r(.032,.067):r(.055,.105),h=long?r(.54,1.18):r(.39,1.16);
   const lean=r(.093,long?.29:.74),steps=long?13:4;
   let last;
   for(let k=0;k<=steps;k++){
     const t=k/steps,bend=a+sin(t*6+j)*.62;
     const reach=.037+lean*t+.051*sin(t*8+j)*t;
     const p=v(reach*cos(bend),h*t,reach*sin(bend));
     const phi=a+.82+sin(t*8+j)*1.24,span=w*(.11+.91*sin(PI*t)**.68);
     const pt=x=>place(p,x*span*cos(phi),0,x*span*sin(phi));
     const row=[pt(-1),place(p,-.26*span*sin(phi),0,.26*span*cos(phi)),pt(1)];
     if(last){
       const ink=blend(c,tip,t*.94);
       b.quad(last[0],last[1],row[1],row[0],ink,finish);
       b.quad(last[1],last[2],row[2],row[1],tint(ink,.78),finish);
     }
     last=row;
   }
 }
 return b;
}
function star(){
 const b=new Shape();
 for(let j=0;j<5;j++){
   const a=TAU*j/5,p=(d,y,k=0)=>v(d*cos(a+k),y,d*sin(a+k));
   const l=p(.395,.015,-PI/5),r=p(.395,.015,PI/5),tip=p(1,.018),m=p(.37,.163);
   b.quad(v(0,.21),l,tip,m,0xff7535,.22);
   b.quad(v(0,.21),m,tip,r,0xf34934,.22);
   for(let i=0;i<3;i++)b.orb(p(.228+i*.185,.208-i*.038),.055,.039,.055,0xffdc67,5,3,-.35);
 }
 return b;
}

// A fluted shell with two scalloped valves and a luminous pearl.
function oyster(){
 const b=new Shape();
 for(const top of [false,true]){
   let last;
   for(let i=0;i<=24;i++){
     const a=PI*(i/24-.5),x=sin(a),y=cos(a),row=[];
     for(let j=0;j<=6;j++){
       const t=j/6,ripple=(1+.093*cos(a*16))*t;
       const d=(1.36+.41*y)*ripple;
       const w=.34*sin(PI*t)*y;
       row.push(top?v(1.51*x*t,.18+y*d+.31*t,-.66+.32*d-w):v(1.51*x*t,.18+.31*t-w,-.66+y*d));
     }
     if(last){
       for(let j=0;j<6;j++){
         const c=j===5?0xffb6ae:i%3===0?0xb966ba:0x824e9f;
         b.quad(last[j],row[j],row[j+1],last[j+1],c,.41);
       }
     }
     last=row;
   }
 }
 b.orb(v(0,.69,.23),.588,.588,.588,0xdffff8,16,10,-.73,true,.66);
 b.orb(v(-.172,.971,.71),.115,.115,.066,0xffffff,8,5,-.97);
 return b;
}

export function gardens(land,bed){
 const {rand:r,route}=land;
 const placeModel=(key,build,p,size,range,yaw=r(0,TAU),tilt=0)=>{
   const g=land.model(key,build);
   if(!g.userData.ranges){
     const large=range>90;
     g.userData.ranges={eye:[0,range],shadow:[0,Math.min(large?56:31,range)]};
     // A nonzero start skips the distant bake in Instances.select.
     // Only large rocks and kelp need shadows at that resolution.
     if(!large)g.userData.ranges.bake=[1,range];
   }
   land.props.put(g,p,size,yaw,tilt);
 };
 function rock(p,w,h,d=w){
   const k=r.int(0,5);
   placeModel('reef'+k,()=>outcrop(k),p,v(w,h,d),158);
 }
 function coral(p,size,kind=r.int(0,9)){
   if(kind<4)placeModel('antler'+kind,()=>antler(kind),p,size,70,r(-1.05,.93),r(-.34,.34));
   else if(kind<7)placeModel('pipe'+kind,()=>pipes(kind-4),p,size,79);
   else placeModel('plate'+kind,()=>plates(kind-7),p,size,85,r(0,TAU),r(-.19,.19));
 }
 function kelp(p,size){
   const k=r.int(0,2);
   // Leave room on the right for the chase camera, including the full
   // sweep of a tall blade. Replant displaced tufts on the sand.
   const center=route.atZ(p.z).x,limit=center+13.5+.42*size;
   if(p.x>center&&p.x<limit)p=v(limit,bed(limit,p.z)-.15,p.z);
   placeModel('kelp'+k,()=>grass(k,true),p,size,111);
 }
 return {rock,coral,kelp,
   weed:(p,size)=>placeModel('grass',()=>grass(0,false),p,size,63),
   star:(p,size)=>placeModel('star',star,p,size,48),
   shell:(p,size,yaw)=>placeModel('shell',oyster,p,size,74,yaw)
 };
}
