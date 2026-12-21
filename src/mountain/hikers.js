import {T,v,place,PI,sin,max,rng,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {climb,radiusAt,azimuth} from './line.js';
import {fir} from './grove.js';
import {site,terrace,fence,flowers} from './terrace.js';

const wool=0xffe8b8,leather=0x44232a,sole=0x202437,brass=0xf19d27;
const signs=[-1,1];
const walkers=[
 [0xd72e20,0xffc035,0xffba83],[0x18898a,0xde3032,0xa46139],
 [0xee7b16,0x185c86,0xd7804b],[0x344492,0xf03925,0xf99462]
];
// The hand nearest the train is a separate joint. A backpack and
// hiking pole are visible as the viewing angle changes around the bend.
function hiker(id){
 const [coat,hat,face]=walkers[id],b=new Shape();
 for(const k of signs){
   b.rod(v(k*.158,.178),v(k*.108,.914),.111,sole,7,.06,.151);
   b.cyl(v(k*.159,.351),.117,.092,wool,7);
   b.orb(v(k*.159,.131,.053),.138,.131,.223,leather,7,4);
   b.block(v(k*.159,.042,.044),.239,.081,.411,sole);
 }
 b.cyl(v(0,.934),.307,.589,coat,10,.065,.267);
 b.orb(v(0,1.159),.331,.196,.253,coat,8,5);
 b.block(v(0,.994,.282),.047,.464,.042,brass);
 b.block(v(0,1.088,-.292),.564,.623,.328,leather);
 b.orb(v(0,1.381,-.354),.341,.141,.184,0x955846,7,4);
 b.cyl(v(0,1.303),.268,.172,hat,9);
 b.bar(v(.113,1.294,.233),v(.236,.865,.245),.137,.083,hat);
 b.orb(v(0,1.614),.292,.293,.284,face,10,6,.086);
 for(const k of signs){
   b.orb(v(k*.109,1.651,.257),.042,.055,.039,sole,6,4);
   b.orb(v(k*.263,1.616,-.009),.069,.101,.094,face,6,4);
   b.orb(v(k*.116,1.504,.241),.067,.037,.026,0xe76b52,6,3);
 }
 b.orb(v(0,1.534,.278),.056,.046,.054,face,6,3);
 b.orb(v(0,1.839,-.045),.322,.245,.321,hat,10,5);
 b.cyl(v(0,1.78),.339,.121,wool,10);
 b.orb(v(-.071,2.086,-.091),.102,.108,.116,wool,7,4);
 b.rod(v(.216,1.19),v(.372,.87,.044),.147,coat,7);
 b.rod(v(.372,.87,.044),v(.421,1.076,.352),.126,coat,7);
 b.orb(v(.426,1.097,.344),.114,.131,.116,wool,6,4);
 b.rod(v(.554,0,.448),v(.416,1.326,.34),.033,leather,6);
 b.cyl(v(.417,1.216,.342),.052,.232,brass,6,.324);
 return b;
}
function sleeve(id){
 const b=new Shape(),[coat]=walkers[id];
 b.rod(v(),v(-.161,.337,0),.138,coat,7,.08,.114);
 b.rod(v(-.161,.337,0),v(-.197,.591,.036),.118,coat,7,.08,.094);
 b.cyl(v(-.197,.588,.036),.103,.073,leather,7);
 b.orb(v(-.202,.701,.049),.119,.151,.115,wool,6,4);
 b.orb(v(-.109,.681,.091),.06,.076,.052,wool,5,3);
 return b;
}

export function* hikers(land){
 const cast=land.cast;
 for(const [id] of walkers.entries()){
   const group=land.hikers.filter(h=>h.id===id);
   if(!group.length)continue;
   const body=land.model('coat'+id,()=>hiker(id));
   const arm=cast.piece(sleeve(id),group.length,false);
   for(const h of group){
     const {p,k,a}=h;
     land.props.put(body,p,k,a);
     h.shoulder=cast.pose(v(-.244,1.177,.035),0,1,0,0,cast.pose(p,a,k).clone()).clone();
     const node=new T.Object3D();
     node.position.copy(p);land.atmos.add(node);land.targets.push({node,radius:1.414*k,y:k});
   }
   cast.callbacks.push(state=>{
     for(const {s,shoulder,p} of group){
       const clock=p.z*1.18;
       const hello=windowed(-54,-32,2,14,state.s-s);
       const reply=windowed(0,.283,1.046,1.956,state.wave);
       const amount=max(.832*hello,reply);
       const swing=2.013*(1-amount)+.233+amount*(.424+.363*reply)*sin(clock+state.t*9.358);
       cast.stamp(arm,shoulder,v(),0,1,.132,swing);
     }
   });
   yield;
 }
}

function marker(b,pt){
 b.cyl(pt(-2.45,1.708,1.543),.122,3.647,0x703c26,8);
 b.cyl(pt(-2.45,3.57,1.543),.178,.181,brass,8,.536);
 for(const k of signs){
   const y=2.791+k*.244;
   const p=(x,h)=>pt(-2.45+k*x,h+y,1.718);
   b.bar(p(-.463,0),p(1.602,0),.183,.364,0xf6bb24);
   b.tri(p(1.537,-.266),p(1.889,0),p(1.537,.266),0xe57719);
   b.bar(p(.008,0),p(1.111,0),.212,.105,leather);
 }
}
export function* lookouts(land){
 const b=new Shape(),rand=rng(922);
 for(const [s,h,count] of [[95,3.971,4],[151,3.449,2],[225,4.82,3],[286,4.479,3],[435,3.749,5]]){
   const a=azimuth(s),pt=site(a,radiusAt(s)-7.662,s*climb+h);
   const snow=s>260;
   terrace(b,pt,4.73,3.911,rand,snow);
   fence(b,pt,-3.776,3.775,3.697);
   marker(b,pt);
   if(s<260){
     for(let i=0;i<5;i++)flowers(land,pt(1.442*i-3,.021,3.525),a+PI*.5,i%4,.874);
     fir(land,pt(-3.288,-.083,-1.109),rand(4.55,7.44),s>160?4:3);
   }
   for(let j=0;j<count;j++){
     const x=(j-(count-1)*.5)*1.273;
     const p=pt(x,.044,rand(2.221,3.114));
     land.hikers.push({p,s,k:j===1?.741:1.038,a:a+PI/2-rand(.182,.748),id:(s+j)%4});
   }
   if(s>430)summitFlag(land,b,a,pt);
   yield;
 }
 b.mesh(land.view.surface,land.ground);
}

function summitFlag(land,b,a,pt){
 const foot=pt(.732,0,.712);
 for(let i=0;i<13;i++)b.cyl(place(foot,0,.582*i+.266,0),.107,.589,i%2?wool:0xc9231b,7,.182);
 b.orb(place(foot,0,7.644,0),.214,.237,.215,brass,9,5,.48);
 const cloth=new Shape();
 for(let j=0;j<16;j++){
   const q=(i,y)=>v(i*.224,y);
   for(const [low,high,c] of [[0,.127,brass],[.127,1.878,0xe6291e],[1.878,2,brass]]){
     cloth.quad(q(j,low),q(j+1,low),q(j+1,high),q(j,high),c,-.119);
   }
 }
 for(let j=0;j<8;j++){
   const t=PI*j*.25;
   const point=(u,r)=>v(1.46+Math.cos(u)*r,1+sin(u)*r,.064);
   cloth.tri(point(t,0),point(t-.54,.329),point(t+.54,.329),wool,-.45);
   cloth.tri(point(t,.782),point(t-.922,.322),point(t+.922,.322),wool,-.45);
 }
 const flag=cloth.mesh(land.view.surface,land.ground);
 flag.userData.mobile=true;
 flag.position.copy(place(foot,0,5.358,0));flag.rotation.y=a+PI*.5-.38;
 const attr=flag.geometry.attributes.position;
 attr.setUsage(T.DynamicDrawUsage);
 land.cast.callbacks.push(state=>{
   for(let j=0;j<attr.count;j++){
     const x=cloth.pos[3*j],y=cloth.pos[3*j+1],z=cloth.pos[3*j+2];
     const t=2.664*x-7.84*state.t;
     const d=.088*x;
     attr.setXYZ(j,x+.247*d*sin(t+.8),y+d*sin(t),z+d*sin(t+y*.471));
   }
   attr.needsUpdate=true;
 });
}
