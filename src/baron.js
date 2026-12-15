import {T,v,sin,cos,PI,TAU,sqrt,axisX,axisY,axisZ,place,tint,blend,rng,min,max,clamp,mix,lerp,smooth,windowed,mod,dir,cross} from './math.js';
import {Shape} from './shape.js';
import {W,water,green,brass,gold,red,wine,copper,rust,coal,iron,black,cream,teal,patina,glass,sides,tube,group,moving,disc,polar} from './wick-iron.js';
import {rate} from './wick-route.js';
const hide=0x4a9c4c,leaf=0x77c450,shadow=0x29663f,mustard=0xc4e46c,tan=0xeacc72,
 chin=0xffed9d,teeth=0xfff6db,navy=0x162438,silk=0x283449,ink=0x170f21,blush=0xe4844e,
 pink=0xe33644,carmine=0x8e1424,inside=0x5d172a,tongue=0xff8186,white=0xfff9df;
function tail(){
 const b=new Shape(),points=[];
 for(let j=0;j<=31;j++){
   const t=j/31;
   let p=v(-3.083*sin(5.424*t),-.823+1.74*sin(t*PI*2.587+1.38),-1.874-17.4*t);
   points.push(p);
   let r=1.621*(1.-.93*t);
   if(j%2===0&&j<31){
     b.cyl(place(p,0,r*.93,0),r*.479,r*1.075,0x598630,5,.378,0,false);
   }
 }
 tube(b,points,(j,n)=>1.621*(1.-.93*j/(n-1)),hide,12,.32);
 return b;
}
function chest(){
 const b=new Shape();
 b.orb(v(0,3.726),2.312,2.618,2.25,0xbcd96c,16,10,.286,true,.61);
 b.orb(v(0,.436,0),3.473,5.69,2.743,hide,20,13,.373,true,.701);
 b.orb(v(0,.612,.147),2.573,4.297,2.567,tan,21,14,.279,true,.781);
 b.orb(v(0,1.13,2.415),1.091,1.748,.477,0xffe9ac,16,11,.237);
 // Satin waistcoat, brass buttons and a very large bow.
 for(let s of sides){
   b.orb(v(s*1.842,.33,.48),1.729,3.446,2.314,navy,16,11,.361);
   b.bar(v(s*2.874,2.931,1.071),v(s*.52,.271,2.764),.881,.269,silk,.528,axisZ);
   b.bar(v(s*2.3,2.38,2.348),v(s*.491,.297,2.923),.098,.117,brass,.62);
   b.orb(v(s*1.102,2.582,2.699),1.041,.68,.461,carmine,14,8,.251);
   b.orb(v(s*1.212,2.711,2.936),.956,.556,.418,pink,16,9,.458,true,.726);
   b.bar(v(s*.5,2.698,3.349),v(s*1.731,2.453,3.165),.082,.116,carmine,.369);
 }
 b.orb(v(0,2.636,3.151),.641,.593,.461,0xee2931,13,9,.498,true,.66);
 for(let y of [.126,1.137])disc(b,.233,3.019,.184,gold,.776,11,v(0,y));
 return b;
}
// A lofted muzzle with a flattened bottom. Elliptic sections keep the
// smile high near the cheeks, then swell at the tip of the snout.
function snout(b,rows,lower=false){
 const m=28;
 let last;
 for(let j=0;j<rows.length;j++){
   const [z,rx,y,top,base]=rows[j];
   const section=[];
   for(let i=0;i<m;i++){
     const a=i*TAU/m,x=Math.sign(cos(a))*Math.abs(cos(a))**.783,u=sin(a);
     section.push(v(x*rx,y+(u>0?top:base)*Math.sign(u)*Math.abs(u)**.786,z));
   }
   if(last){
     for(let i=0;i<m;i++){
       const k=(i+1)%m;
       let col=lower?chin:i>m*.5?mustard:leaf;
       if(lower&&i<m/2)col=i>2&&i<12?inside:tan;
       if(!lower&&i>m*.5+2&&i<m-2)col=inside;
       b.quad(last[i],last[k],section[k],section[i],col,.348);
     }
   }
   last=section;
 }
 b.cap(last,lower?chin:leaf,.31);
}
function upper(){
 const b=new Shape();
 b.orb(v(0,1.217,-.14),3.361,2.277,2.677,hide,22,14,.344,true,.806);
 for(let s of sides){
   b.orb(v(s*2.137,.91,.601),1.471,1.389,1.769,leaf,16,11,.35,true,.727);
   b.orb(v(s*1.365,2.687,.381),1.468,1.418,1.44,hide,18,12,.341);
   b.orb(v(s*1.362,2.721,1.267),1.19,1.21,.669,0x74b248,16,10,.191);
   for(let j=0;j<3;j++){
     const x=s*(3.45-j*.267);
     b.orb(v(x,1.102-.291*j,1.073+.498*j),.24,.159,.165,j===1?mustard:hide,9,5,.257);
   }
   for(let i=0;i<3;i++)b.cyl(v(s*(1.948-.081*i),2.811-i*.156,-1.086-.696*i),.48,.966,shadow,5,.227,.027);
 }
 snout(b,[[.26,2.606,1.101,1.15,.536],[1.18,2.927,.894,1.271,.67],[2.036,2.763,.668,1.136,.671],[2.897,2.384,.473,1.125,.49],
 [3.707,2.268,.337,1.068,.433],[4.619,2.339,.244,1.177,.364],[5.265,2.503,.287,1.391,.412],[5.933,2.414,.357,1.464,.408],
 [6.531,1.944,.445,1.162,.436],[6.896,1.161,.556,.864,.481],[7.006,.282,.632,.467,.273]]);
 for(let s of sides){
   b.orb(v(s*1.297,1.571,5.67),.618,.611,.787,leaf,14,9,.345,true,.781);
   b.orb(v(s*1.355,1.972,5.978),.315,.201,.471,0x153433,11,7,.151);
   for(let i=0;i<5;i++){
     const z=2.472+.717*i,x=s*[2.356,2.17,2.074,2.117,2.189][i],length=i===2?.721:.484;
     b.rod(v(x,.238,z),v(x*.974,.11-length,z+.106),.228,teeth,9,.281,.034);
   }
   for(let [x,z,h] of [[1.596,6.386,.477],[.676,6.829,.646]]){
     b.rod(v(s*x,.338,z),v(s*(x-.046),.083-h,z+.111),.243,teeth,9,.249,.045);
   }
   for(let i=0;i<7;i++){
     b.orb(v(s*(1.09+.81*sin(i*17.4)),1.265+.112*cos(i),4.139+.932*sin(i*2.57)),.124,.074,.167,hide,7,4,.247);
   }
   b.orb(v(s*2.71,1.161,1.969),.361,.222,.291,blush,9,6,.189);
 }
 // An oversize gold monocle, double bevel and linked curb chain.
 const c=v(1.421,2.894,2.263);
 b.hoop(c,axisZ,1.241,.087,gold,32,8,.821);
 b.hoop(place(c,0,0,.009),axisZ,1.171,.024,brass,30,4,.681);
 b.hoop(place(c,0,0,.055),axisZ,1.095,.052,0xffffe3,8,5,-.357,.42,1.188);
 b.orb(v(2.748,2.477,2.118),.136,.18,.111,brass,9,5,.698);
 let path=[];
 for(let j=0;j<18;j++){
   let u=j/17;
   const p=v(2.734+1.264*sin(u*PI*.717),2.457-3.693*sin(u*PI*.891),2.121-2.38*u*u);
   b.hoop(p,j%2===0?axisZ:v(.882,0,.616),.147,.037,brass,8,4,.743);
   path.push(p);
 }
 tube(b,path,.034,gold,5,.732);
 return b;
}
function jaw(){
 const b=new Shape();
 snout(b,[[.064,2.246,.28,.738,.622],[1.481,2.753,-.14,.461,.913],[2.286,2.492,-.386,.326,.941],[3.66,2.193,-.551,.311,.764],
 [4.954,2.126,-.592,.321,.714],[5.854,2.092,-.483,.287,.654],[6.46,1.511,-.399,.231,.506],[6.784,.663,-.311,.129,.353]],true);
 b.orb(v(0,-.04,1.422),2.4,.65,1.617,inside,17,10,.13);
 b.orb(v(0,-.266,3.957),1.687,.347,2.277,tongue,16,8,.264);
 b.rod(v(0,.062,3.81),v(0,.051,5.621),.054,0xc53957,7,.346,.026);
 for(let s of sides){
   for(let j=0;j<4;j++){
     const z=2.82+j*.746,x=s*(2.267-.089*j);
     b.rod(v(x,-.597,z),v(x*.99,j%2?.291:.042,z+.071),.226,teeth,8,.16,.037);
   }
   b.rod(v(s*1.894,-.654,6.011),v(s*1.821,.196,6.134),.206,teeth,9,.185,.041);
   b.rod(v(s*1.084,-.616,6.527),v(s*1.042,.046,6.61),.17,teeth,9,.217,.041);
 }
 return b;
}
function eyeball(){
 const b=new Shape();
 b.orb(v(),1.108,1.13,.836,white,18,12,.231);
 return b;
}
function blinkLine(){
 const b=new Shape();
 b.hoop(v(0,.792,0),axisZ,.954,.084,ink,16,6,.284,PI*1.167,PI*1.833);return b;
}
function pupil(){
 const b=new Shape();
 b.orb(v(),.735,.761,.361,0x795025,19,11,.311);
 b.orb(v(0,.034,.122),.553,.647,.346,ink,18,11,.116);
 b.orb(v(-.195,.236,.467),.208,.222,.099,white,10,7,-.715);
 b.orb(v(.208,-.213,.416),.088,.097,.087,gold,9,6,-.447);
 return b;
}
function brow(){
 const b=new Shape();
 b.orb(v(),1.018,.184,.259,0x285539,13,6,.293);
 return b;
}
function hat(){
 const b=new Shape(),n=32;
 b.cyl(v(),3.143,.248,navy,n,.499,3.203);
 b.hoop(v(0,.012,0),axisY,3.168,.088,brass,n,6,.767);
 b.cyl(v(0,1.451),1.927,2.822,navy,n,.451,2.291);
 b.cyl(v(0,.576),2.062,.823,pink,n,.412,2.124);
 b.cyl(v(0,.99),2.143,.114,gold,n,.656);
 b.cyl(v(0,2.861),2.333,.147,silk,n,.661,2.268);
 b.hoop(v(0,2.929),axisY,2.289,.047,gold,n,6,.623);
 disc(b,.512,2.126,.183,brass,.789,19,v(0,.614));
 disc(b,.393,2.248,.104,green,.373,19,v(0,.614));
 b.rod(v(0,.409,2.354),v(0,.948,2.354),.041,gold,6,.753);
 b.rod(v(-.171,.698,2.354),v(.171,.698,2.354),.037,gold,6,.748);
 b.hoop(v(0,.649,2.364),axisZ,.282,.044,gold,10,5,.673,PI,TAU);
 return b;
}
function paw(){
 const b=new Shape();
 b.orb(v(),.831,.811,.746,hide,14,9,.227,true,.707);
 for(let i=-1;i<=1;i++){
   b.orb(v(.329*i,.446,.118),.308,.572,.411,leaf,10,7,.301);
   b.orb(v(.302*i,.799,.346),.148,.241,.142,chin,10,6,.349);
 }
 return b;
}
function arm(){
 const b=new Shape();
 b.rod(v(),v(0,1.034,0),.609,hide,12,.319,.502);
 b.orb(v(0,.052,0),.639,.123,.639,hide,12,6,.268);
 b.cyl(v(0,.889,0),.596,.231,silk,12,.477);
 b.cyl(v(0,.969,0),.615,.059,gold,12,.627);
 return b;
}
function link(m,a,b){
 m.position.copy(a);
 m.quaternion.setFromUnitVectors(axisY,dir(a,b));m.scale.y=a.distanceTo(b);
}
export function* theBaron(land){
 const X=-9.24,D=237.92;
 const base=group(land.ground,W(X,water,D)),body=group(base);
 const lower=group(body,v(0,5.519,.366));
 const croc=moving(land,'city councillor',chest,body);
 const train=moving(land,'baron tail',tail,base);
 yield;
 const head=moving(land,'baron smile',upper,lower),mouth=moving(land,'baron jaw',jaw,lower);
 yield;
 const topper=moving(land,'baron silk',hat,lower);
 const blinkers=sides.map(s=>[s,moving(land,'pupil',pupil,lower),moving(land,'eyebrow',brow,lower),moving(land,'whites',eyeball,lower),moving(land,'wink',blinkLine,lower)]);
 const arms=sides.map(s=>[s,moving(land,'forearm',arm,body),moving(land,'forearm',arm,body),moving(land,'paw',paw,body)]);
 const hit=[{node:head,radius:3.641,y:1.67},{node:topper,radius:2.646,y:1.11}];
 yield;
 land.updaters.push(({age:t,wave})=>{
   const depth=rate(8.055,11.363,t)*rate(18.345,15.2,t);
   base.visible=t>7.531&&t<18.592;
   if(!base.visible)return;
   const greet=windowed(.0,.269,1.424,2.009,wave);
   const salute=rate(11.254,12.421,t)*rate(14.741,13.327,t);
   const snort=windowed(10.13,10.679,11.39,11.968,t)+windowed(13.568,13.985,14.953,15.94,t);
   const lift=max(greet,salute),down=1.-depth;
   base.position.set(X+.28*sin(t*1.794),water-.34+ .201*sin(t*3.07)-15.781*down,-D+1.657*sin(2.471+t*.669));
   base.rotation.y=.597-.343*rate(10.67,12.36,t)+1.261*rate(13.146,15.814,t);
   body.rotation.z=.045*sin(2.417*t)-.08*lift;
   body.position.y=.712*lift+.287*snort;
   train.rotation.y=-.434+.098*sin(t*2.848);
   train.position.y=-.306+.446*sin(t*4.05);
   lower.rotation.set(-.057+.049*sin(t*3.91)+.034*salute-.142*snort+.166*greet*sin(9.166*wave),.041+.082*sin(2.613*t),.052*sin(t*1.57)+lift*.067,'YXZ');
   mouth.rotation.x=.056+.061*(.5+.5*sin(7.353*t))+.282*snort+.083*greet;
   topper.position.set(-lift*.77,3.979+lift*1.274, .038+lift*.854);
   topper.rotation.z=.052+lift*.262;
   topper.rotation.x=.034+lift*.284;
   for(let [s,p,b,w,line] of blinkers){
     const k=mod(t+1.842,3.74);
     const blink=windowed(.0,.063,.101,.207,k);
     const wink=s<0?max(windowed(12.55,12.706,13.032,13.19,t),greet*.73):0;
     const a=1-.958*max(blink,wink);
     w.position.set(s*1.36,2.784,1.366);
     w.scale.y=a;
     line.position.set(s*1.36,2.747,2.204);line.visible=a<.187;
     p.visible=w.visible=!line.visible;
     p.position.set(1.356*s+.197+.158*lift-s*.058,2.783+.112*sin(3.557*t)*a,2.077);
     p.scale.y=a;
     b.position.set(s*1.55,3.899+.134*sin(4.23*t+s)+.28*snort-.323*wink,1.573);
     b.rotation.z=s*(.093-.244*lift);
   }
   for(let [s,m,n,paw] of arms){
     const elbow=v(s*(4.247+.31*sin(t*2.38+s)),1.135+.824*lift,1.556);
     const shoulder=v(s*2.466,1.77,.682);
     const tip=v(s*(3.844+.388*cos(t*3.44)),.858+.242*sin(3.214*t),3.381);
     if(s<0){
       let k=max(lift,windowed(10.628,11.544,14.224,15.298,t));
       const hand=v(-2.814,.061,1.38).applyQuaternion(topper.quaternion).add(topper.position).applyQuaternion(lower.quaternion).add(lower.position);
       tip.lerp(hand,k);elbow.lerp(v(-4.613,5.094,1.886),k);
     }else{
       const k=windowed(10.36,11.266,14.871,15.69,t);
       tip.y+=k*(3.537+.549*sin(6.633*t)+.617*greet);
       tip.x+=k*(.708+.849*sin(8.231*t));elbow.y+=k*.867;
     }
     link(m,shoulder,elbow);link(n,elbow,tip);
     paw.position.copy(tip);paw.rotation.z=s*.406*sin(t*8.234);
   }
   const loc=v(0,.569,6.912).applyQuaternion(lower.quaternion).add(lower.position).applyQuaternion(body.quaternion).add(body.position).applyQuaternion(base.quaternion).add(base.position);
   land.view.u.barge.value.z=loc.x;land.view.u.barge.value.w=loc.z;
   land.view.u.canal.value.z=windowed(9.15,10.47,14.511,16.22,t);
   land.view.u.canal.value.w=max(greet,snort);
   if(t>9.936&&t<15.389)land.view.keeperTarget=hit;
 });
 land.fx(({age:t},lights,steam)=>{
   if(t<8.365||t>15.79)return;
   const plume=windowed(8.482,9.899,10.873,12.07,t)+windowed(13.813,14.583,14.826,15.617,t);
   for(let j=0;j<31;j++){
     const a=mod(t*1.031+.681*j,1),w=1.064+2.32*a;
     const z=j*2.373;
     let p=place(base.position,cos(z)*(4.15+1.854*a),water-base.position.y+.24+3.043*plume*a*(1.-a),sin(z)*(3.977+3.71*a));
     steam.add(p,w,w*(.447+plume*.32),0xccfff4,(.341+.61*plume)*(1-a)*.859,j*.38);
   }
 });
}
