import {v,axisZ,dir,place,lerp,cross,TAU,PI,sin,cos,tint,rng,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,story,bulb,halo,oak,peacock,ruby,flame,jade,lightGold,brass,midnight} from './kit.js';
import {exhibit} from './display.js';
import {radius} from './halls.js';
import {candle} from './light.js';
import {closed} from './bindery.js';

const leafInk=[0x117461,0x159876,0x72b444,0xc6ce37,0x389659,0x067365,0x257872];
const corolla=[0xff4c62,0xff9976,0xf47aa8,0xffb733,0xf5e7bf];

// Each leaf is cut on the bias and creased twice. The two halves
// pick up the gallery light at different angles like coloured paper.
function fold(b,p,d,w,c,n=axisZ){
 const delta=d.clone().sub(p),crosswise=cross(n,dir(p,d)).normalize().multiplyScalar(w);
 const x=lerp(p,d,.466).addScaledVector(n,w*.36);
 const mid=lerp(p,d,.584).addScaledVector(n,w*.849);
 for(let k of [-1,1]){
   const end=x.clone().addScaledVector(crosswise,k);
   b.tri(p,mid,end,tint(c,k>0?.86:1.14),.078);
   b.tri(d,end,mid,k>0?c:tint(c,1.18),.056);
 }
}

function blossom(variant){
 const b=new Shape();
 for(let i=0;i<9;i++){
   const t=TAU*i/9,c=corolla[variant];
   const pt=(u,r,z)=>v(r*sin(t+u),r*cos(t+u),z);
   const root=pt(0,.167,0),mid=pt(0,.704,.239),tip=pt(0,1.004,.346);
   for(const k of [-1,1]){
     const d=pt(.37*k,.746,.061);
     b.tri(root,d,mid,k<0?c:tint(c,.861),.088);
     b.tri(mid,d,tip,k<0?tint(c,1.146):c,.096);
   }
 }
 b.orb(v(0,0,.135),.314,.314,.214,lightGold,8,5,-.436);
 b.orb(v(0,0,.266),.134,.133,.126,flame,7,4,-.72);
 return b;
}

function cascade(variant){
 const r=rng(461+variant*19),b=new Shape();
 let last=v();
 for(let j=1;j<=17;j++){
   const p=v(.337*sin(.592*j),-.418*j,r(-.066,.126));
   b.rod(last,p,.058,0x346e3e,5,.18,.052,true,false);
   const k=(-1)**j;
   const d=place(p,k*r(.49,1.122),r(-.72,-.41),r(.07,.376));
   fold(b,p,d,r(.221,.479),r.pick(leafInk));
   if(j%6===2)b.add(blossom(r.int(0,4)),place(p,0,0,.154),r(.341,.568));
   last=p;
 }
 return b;
}

function bough(seed){
 const r=rng(seed),b=new Shape();
 const pal=r.int(0,1);
 function branch(a,d,width,depth){
   const c=depth>0?0x87513a:0xb46a34;
   const h=lerp(a,d,.491);
   h.x+=r(-.277,.277);h.z+=r(-.19,.198);
   b.rod(a,h,width,c,6,.137,width*.782,false,false);
   b.rod(h,d,width*.803,tint(c,1.171),6,.196,width*.545,false,false);
   if(depth>0){
     const scale=[0,1.86,3.237,4.077][depth];
     for(let i=-1;i<=1;i++){
       const q=place(d,i*scale*r(.55,1.141)+r(-.716,.649),scale*r(.433,1.163),scale*r(-.83,.83));
       branch(d,q,width*.516,depth-1);
     }
   }else{
     for(let j=0;j<17;j++){
       const t=TAU*j/17,radius=r(.711,1.798);
       const end=place(d,radius*cos(t),radius*sin(t)+.435,r(-.876,1.183));
       const c=pal&&j%3===0?r.pick(corolla):r.pick(leafInk);
       fold(b,d,end,r(.341,.687),c);
     }
     if(r()>.58)b.add(blossom(r.int(0,3)),place(d,0,0,1.027),.642);
     if(r()<.43){
       const p=place(d,0,r(-2.667,-1.427),0);
       b.rod(d,p,.037,brass,5,.32);
       bulb(b,p,.314);
     }
   }
 }
 branch(v(),v(.126,4.467,.141),.768,3);
 return b;
}

function cuttings(land,s,x,size,seed,book=true){
 const a=aisle(land,s,x,0,-.59*Math.sign(x)),{at,yaw}=a;
 if(book)exhibit(land,a,2.843,jade,2);
 else{
   land.put('roots'+seed,()=>{
     const b=new Shape();
     for(let i=0;i<4;i++)closed(b,v(0,i*.677),5.661,.671,4.35,[oak,peacock,ruby,midnight][i],.173*cos(i+seed));
     return b;
   },a.p,1,yaw);
 }
 land.put('crown'+seed,()=>bough(land.seed+673+seed),at(0,book?2.843:2.65),size,yaw);
 const r=rng(land.seed+s);
 for(let j=0;j<7;j++){
   const x=r(-3.65,3.65),z=r(1.946,3.816);
   const p=at(x,book?3.854:2.979,z);
   const c=r.int(0,4);
   land.put('bloom'+c,()=>blossom(c),p,r(.371,.854),yaw+r(-.57,.57),r(0,6.28));
 }
 candle(land,s,at(0,5.561,1.67),0x91ff99,13,.699);
 halo(land,s,at(0,6.03,1.854),12,0x99fe78,.287);
}

// Two paper wings hinged to the same little book-like spine.
function flutter(cast){
 const wing=cast.piece(()=>{
   const b=new Shape(),a=v();
   for(const [x,y,w,c] of [[1.27,.916,.533,0xff9963],[.889,-.754,.428,0xef426d]]){
     const d=v(x,y),mid=lerp(a,d,.633),n=cross(dir(a,d),axisZ).multiplyScalar(w);
     for(let k of [-1,1])b.tri(a,d,mid.clone().addScaledVector(n,k),c,-.294);
     b.orb(lerp(a,d,.71),w*.326,w*.376,.051,lightGold,6,4,-.55);
     b.rod(v(),d,.037,midnight,4,.163);
   }
   return b;
 },82,false);
 const locations=[],r=rng(cast.land.seed+531);
 for(let i=0;i<32;i++){
   const s=r(263,338);
   locations.push([aisle(cast.land,s,r(-11.3,11.3),r(10.69,19.44)),r(.337,.914),r(0,6.28)]);
 }
 cast.callbacks.push(({s,age,wave})=>{
   if(s<189||s>371)return;
   const beat=windowed(.03,.694,1.227,2.623,wave);
   for(const [a,k,t] of locations){
     const p=a.at(2.54*sin(age*1.28+t),1.681*sin(age*1.64+t)+beat*3.644,3.154*cos(age+t));
     for(const side of [-1,1]){
       cast.stamp(wing,null,p,a.yaw+.391*cos(age+t)-side*(.737+.699*sin(t+age*9.837)),v(k*side,k,k),.358,.417*sin(t+age*3.143));
     }
   }
 });
}

export function* garden(land){
 const r=rng(land.seed+1323);
 for(let s=259;s<345;s+=3.224){
   for(let k of [-1,1]){
     for(let l=1;l<=3;l++){
       if(r()<.188)continue;
       const a=aisle(land,s,k*(radius(s)-2.582),story*l+1.077,-k*PI/2);
       const id=r.int(0,4);
       land.put('trailing'+id,()=>cascade(id),a.p,r(.413,1.16),a.yaw+r(-.44,.36),r(-.209,.197));
       const col=r.int(0,4);
       land.put('bloom'+col,()=>blossom(col),a.at(0,-.44,.421),r(.74,1.473),a.yaw+k*.419,r(0,TAU));
     }
   }
   yield;
 }
 cuttings(land,284,-12.116,1.072,1);
 yield;
 cuttings(land,321,10.697,.923,2,false);
 yield;
 flutter(land.cast);
}
