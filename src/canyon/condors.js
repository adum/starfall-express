import {T,v,dir,cross,orient,cos,sin,lerp,tint,clamp} from '../math.js';
import {Shape} from '../shape.js';
import {greeting} from './line.js';
import {evening} from './light.js';

const coal=0x221d21,ink=0x15151e,soot=0x3a2f2d,bone=0xf1e7d1;
function vane(b,p,q,w,c){
 const d=v(q.z-p.z,0,p.x-q.x).normalize().multiplyScalar(w);
 const a=lerp(p,q,.38).add(d),l=lerp(p,q,.46).addScaledVector(d,-.8);
 const spine=lerp(p,q,.536);spine.y+=.027;
 const tip=lerp(p,q,.856);
 b.quad(p,a,tip.clone().addScaledVector(d,.618),spine,c);
 b.quad(l,p,spine,tip.clone().addScaledVector(d,-.578),tint(c,.812));
 b.tri(tip.clone().addScaledVector(d,.618),q,spine,c);
 b.tri(spine,q,tip.clone().addScaledVector(d,-.578),tint(c,.72));
}

function trunk(){
 const b=new Shape();
 for(let k=-5;k<=5;k++){
   const a=k*.082;
   vane(b,v(.033*k,.003,.159),v(.408*sin(a),.047,.211+.447*cos(a)),.041,k%2?coal:ink);
 }
 b.orb(v(0,.02,.031),.154,.141,.386,coal,12,7);
 b.orb(v(0,.036,-.194),.128,.119,.179,soot,10,6);
 b.orb(v(0,.002,-.285),.112,.115,.137,0x19161c,10,6);
 b.orb(v(0,.023,-.398),.077,.076,.107,0xd16a41,10,6);
 b.orb(v(0,.024,-.46),.069,.068,.087,0xeb8b54,10,6);
 b.rod(v(0,.021,-.495),v(0,-.008,-.573),.047,bone,7,.04,.027);
 b.rod(v(0,-.008,-.573),v(0,-.052,-.584),.028,0xb59873,6,.04,.006);
 for(const side of [-1,1]){
   b.orb(v(side*.061,.031,-.479),.012,.014,.015,ink,6,4);
   b.rod(v(side*.061,-.099,.121),v(side*.071,-.091,.328),.024,0x897670,5);
 }
 return b;
}

// White triangular underwing, dark trailing edge and slotted primaries.
// Both shoulder and wrist rotate, but most of a condor's flight is a glide.
function wing(side,outer){
 const b=new Shape(),p=(x,y,z)=>v(side*x,y,z);
 if(outer){
   for(let k=0;k<9;k++){
     const u=k/8,l=.748-.58*u*u+.12*sin(5.9*u);
     vane(b,p(-.044,.013,-.17+.33*u),p(l,.082+.063*cos(u*6.4),-.276+.817*u),.074,k%2?coal:ink);
   }
   b.quad(p(-.038,.036,-.197),p(.369,.073,-.206),p(.455,.061,.157),p(-.05,.026,.326),soot);
   b.tri(p(-.062,-.048,-.173),p(.395,-.009,-.151),p(-.046,-.032,.268),bone);
 }else{
   for(let k=0;k<12;k++){
     const u=k/11,dx=.118+u*.745;
     vane(b,p(dx,.019,-.161),p(dx+.078,-.012,.454-.093*u),.065,k%2?coal:ink);
     vane(b,p(dx,.062,-.169),p(dx+.093,.034,.214-.107*u),.063,k%3?soot:coal);
   }
   b.orb(p(.427,.022,-.114),.449,.066,.113,coal,13,5,.078);
   b.quad(p(.116,-.053,-.146),p(.869,-.054,-.165),p(.839,-.047,.144),p(.137,-.049,.061),bone);
   for(let k=0;k<9;k++){
     const x=.14+.081*k;
     b.tri(p(x,-.057,.057),p(x+.12,-.056,.081),p(x+.089,-.033,.113+.17*x),k%2?0xbebab7:bone);
   }
 }
 return b;
}

// Cubic flight lines in the canyon frame. A pass arcs over the river
// while two distant birds spiral on the rising air beyond the first arch.
const tracks=[
 [[-5,-36,22,-76],[-2,-19,16,-30],[0,-10,10,2],[1.6,-10,11.3,28],[3.3,-24,15,51],[6,-64,24,74],[11,-133,57,100]],
 [[-4,-24,28,45],[1,-39,24,117],[5.5,-6,30,159],[8,9,24,167],[10,22,21,149],[14,69,33,87],[20,89,54,-9]],
 [[6,118,87,188],[10,72,47,210],[13,45,32,236],[15,31,28,255],[16.43,31,28,275],[18.1,22,21,298],[20,17,15,326],[22,22,14,357],[26,24,34,426],[29,-5,51,470]]
];
function spline(line,t){
 let i=0;
 while(i<line.length-2&&line[i+1][0]<t)i++;
 const b=line[i],c=line[i+1],a=line[i-1]??b,d=line[i+2]??c;
 const duration=c[0]-b[0],u=(t-b[0])/duration;
 function at(j){
   const left=(c[j]-a[j])*duration/(c[0]-a[0]);
   const right=(d[j]-b[j])*duration/(d[0]-b[0]);
   return b[j]+(c[j]-b[j])*u*u*(3-2*u)+u*(1-u)*(left*(1-u)-right*u);
 }
 return v(at(1),at(2),-at(3));
}
export function condorPosition(i,t,late){
 if(i<3){
   const p=spline(tracks[i],t);
   if(late){
     p.x+=3.561*sin(t*.475+i);
     p.y+=2.061+2.584*cos(t*.63);
   }
   return p;
 }
 const a=t*.227+2.16*(i-3);
 const r=i===3?58:42;
 return v(-89+r*cos(a),79+6*sin(t*.267+i)+t*.89,-220+r*sin(a));
}

export function condors(land){
 const late=evening(land.route.index);
 const model=(key,build)=>new T.Mesh(land.model(key,build),land.view.surface);
 const flock=[];
 for(let i=0;i<5;i++){
   const body=model('condor',trunk);
   body.userData.mobile=true;
   const wings=[];
   for(let side of [-1,1]){
     const arm=model('shoulder'+side,()=>wing(side,false));
     const hand=model('primaries'+side,()=>wing(side,true));
     hand.position.set(.818*side,0,0);
     arm.add(hand);body.add(arm);
     wings.push({arm,hand,side});
   }
   land.ground.add(body);
   const size=i>2?1.15:1.12+.056*i;
   body.scale.setScalar(size);
   flock.push({body,wings,target:{node:body,radius:1.48*size,kind:'condor'}});
 }
 const span=[[-3.45,11],[-3.7,15],[8.6,26.5],[-4.1,26.7],[-4.1,26.7]];
 land.updaters.push(({age:t,wave})=>{
   const hail=greeting(t,wave);
   for(let i=0;i<flock.length;i++){
     const {body,wings,target}=flock[i],on=span[i];
     body.visible=t>=on[0]&&t<on[1];
     if(!body.visible)continue;
     const p=condorPosition(i,t,late);
     const a=condorPosition(i,t-.18,late),b=condorPosition(i,t+.18,late);
     const turn=cross(dir(a,p),dir(p,b)).y;
     const tilt=clamp(4.31*turn+.16*sin(t*1.95+i)+hail*.616,-.88,.88);
     p.y+=.279*sin(1.929*t+i)+1.71*hail;
     orient(body,p,dir(a,b),tilt);
     for(const {arm,hand,side} of wings){
       const billow=sin(t*2.18+.73*i);
       const beat=hail?hail*sin(wave*8.29):0;
       arm.rotation.z=side*(.073+.044*billow+beat*.294)+.021*cos(t*1.759);
       hand.rotation.z=side*(-.136+.077*sin(t*2.18+.73*i-.74)+(hail?.156*sin(wave*8.29-1.04)*hail:0));
     }
     land.targets.push(target);
   }
 });
}
