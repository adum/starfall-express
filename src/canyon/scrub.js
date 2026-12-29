import {v,rng,TAU,sin,cos,noise,tint,place,abs} from '../math.js';
import {Shape} from '../shape.js';
import {breadth,river,waterline,spans} from './valley.js';

// Wind-combed sage and rabbitbrush. Dark woody centres and small light
// edges keep the masses legible on the far side of the river.
function shrub(seed,wet){
 const b=new Shape(),r=rng(seed);
 const color=r.pick(wet?[0x6e792c,0x4e6428,0x6e8224,0x9a9627]:
   [0x777846,0x554f2c,0x717756,0x737447,0x5b6849]);
 const n=wet?15:14;
 for(let i=0;i<n;i++){
   const a=i*2.399,q=.455*Math.sqrt(i/n);
   const dx=cos(a),dz=sin(a);
   const y=(.87-q)*r(.44,1.15),p=v(q*dx,y,q*dz);
   const leaf=tint(color,r(.69,1.19));
   const stem=v(q*dx*.32,-.09,q*dz*.32);
   b.tri(stem,place(stem,-.038*dz,0,.038*dx),p,0x5b422c);
   const crown=v(p.x+.078*dx,y+.106,p.z+.078*dz);
   const bottom=place(p,0,-.127,0);
   const ring=[];
   for(let j=0;j<5;j++){
     const angle=a+j*1.257;
     ring.push(place(p,.219*cos(angle)*r(.53,1.28),r(-.093,.128),.164*sin(angle)));
   }
   for(let j=0;j<5;j++){
     const a=ring[j],d=ring[(j+1)%5];
     b.tri(a,d,crown,tint(leaf,r(.71,1.02)));
     b.tri(d,a,bottom,tint(leaf,r(.41,.68)));
   }
   // Silvery sprays radiate out of a darker woody centre.
   for(let j=0;j<(wet?3:6);j++){
     const phi=a+j*2.4,nx=cos(phi),nz=sin(phi);
     const t=place(p,nx*r(.139,.323),r(.112,.295),nz*r(.149,.326));
     const k=place(p,nx*.091,0,nz*.083);
     b.tri(k,place(k,.086*nz,.024,-.086*nx),t,tint(leaf,.86));
     const high=r()>.972&&!wet?0xc08e2b:tint(leaf,r(.87,1.39));
     for(let side of [-1,1]){
       const sprig=place(t,.089*side*nz,.02,-.089*side*nx);
       b.tri(k,place(t,nx*.057,-.087,nz*.057),sprig,high);
     }
   }
 }
 return b;
}

function tree(seed){
 const b=new Shape(),r=rng(seed);
 for(let i=0;i<4;i++){
   const angle=i*1.88,dx=cos(angle),dz=sin(angle);
   const p=v(.63*dx,r(.75,1.58),.63*dz);
   b.rod(v(0,-.46),p,.129,0x544331,5,0,.078,false,false);
   for(let j of [-1,1]){
     const t=angle+j*.825;
     const tip=place(p,.63*cos(t),r(.33,1.23),.63*sin(t));
     b.rod(p,tip,.081,0x544331,4,0,.038,false,false);
     const green=r.pick([0x727527,0x7b832e,0x768639,0x596530]);
     for(let k=0;k<4;k++){
       const loc=place(tip,r(-.54,.54),r(-.21,.46),r(-.59,.59));
       b.orb(loc,r(.49,.721),r(.43,.626),r(.53,.803),tint(green,r(.75,1.22)),6,3,0,false,.496);
     }
   }
 }
 return b;
}

function agave(seed,flower){
 const b=new Shape(),r=rng(seed);
 for(let i=0;i<35;i++){
   const a=i*2.399,w=r(.046,.116);
   const l=.13+.68*i/35;
   const dx=cos(a),dz=sin(a);
   const y=(1.12-l*.87)*r(.674,1.2);
   const p=v(.064*dx,-.154,.064*dz),end=v(dx*l,y,dz*l);
   const mid=v(.38*dx*l,.532*y,.38*dz*l);
   const edge=place(mid,-dz*w,.024,dx*w);
   const other=place(mid,dz*w,.024,-dx*w);
   const leaf=r.pick([0x749157,0x52754f,0x637e54,0x729868,0x96a76a]);
   b.quad(p,other,end,mid,tint(leaf,.61),0,null,tint(leaf,1.23));
   b.quad(p,mid,end,edge,tint(leaf,.48),0,null,leaf);
 }
 if(flower){
   b.rod(v(),v(.159,2.96,.089),.038,0x886327,5,0,.023);
   for(let j=0;j<9;j++){
     const a=j*1.91,p=v(.11,j*.125+1.74,.063);
     const t=place(p,.274*cos(a),.162,.274*sin(a));
     b.bar(p,t,.032,.034,0x96733f);
     b.orb(t,.126,.115,.111,0xe0a62a,5,3,0,false,.76);
   }
 }
 return b;
}

function pear(seed){
 const b=new Shape(),r=rng(seed);
 for(let i=0;i<4;i++){
   const dx=(i-1.5)*.194;
   let p=v(.24*dx,-.121,r(-.131,.131));
   for(let j=0;j<3;j++){
     const tip=place(p,dx+r(-.086,.095),r(.286,.405),r(-.09,.09));
     const side=v(tip.y-p.y,-tip.x+p.x,0).multiplyScalar(.355);
     const mid=p.clone().lerp(tip,.621);
     const green=r.pick([0x6f8634,0x758641,0x486332,0x7a9345]);
     for(let k of [-1,1]){
       const edge=mid.clone().addScaledVector(side,k);
       for(let h of [-1,1]){
         const body=place(mid,0,0,.062*h);
         b.tri(p,edge,body,tint(green,.712));
         b.tri(edge,tip,body,green);
       }
     }
     p=tip;
   }
   if(r()>.31)b.orb(p,.075,.081,.069,r()>.36?0xd24b3b:0xeeb93e,5,3);
 }
 return b;
}

function tuft(seed){
 const b=new Shape(),r=rng(seed);
 for(let i=0;i<25;i++){
   const a=r(0,TAU),h=r(.13,.446),l=r(.12,.371);
   const x=r(-.16,.16),z=r(-.117,.117),dx=cos(a),dz=sin(a);
   const d=r(.029,.074);
   b.tri(v(x,-.082,z),v(x+d*dz,-.083,z-d*dx),v(x+dx*l,h,z+l*dz),r.pick([0xa8844c,0xb9944f,0x7e7133,0xdfb773,0x826035]));
 }
 return b;
}

export function* scrub(land){
 const {route,elevation:height}=land,r=land.rand;
 function put(name,fn,x,t,k,range){
   const geo=land.model(name,fn);
   const y=height(x,t);
   geo.userData.cull=[0,range];
   land.props.put(geo,v(x,y-.046*k,-t),k,r(0,TAU),r(-.083,.084));
 }
 const gentle=(x,t)=>{
   const a=height(x-.44,t)-height(x+.44,t),b=height(x,t-.44)-height(x,t+.44);
   return a*a+b*b<.545;
 };
 for(let i=0;i<645;i++){
   const s=r(-107,469);
   if(spans.some(([lo,hi])=>s>lo-1&&s<hi+1))continue;
   const x=r.sign()*(2.91+24*r()**2.3);
   const q=route.frame(s).xyz(x),t=-q.z;
   const density=noise(q.x*.103,t*.07,9);
   if(r()>.396+density*.76||!gentle(q.x,t)||height(q.x,t)<waterline+.3)continue;
   const k=r.int(0,4),size=r(.417,1.35),kind=r();
   if(kind<.12&&abs(x)>4.16)put('pear'+k,()=>pear(420+k),q.x,t,size,89);
   else if(kind<.33)put('agave'+k,()=>agave(220+k,k===0),q.x,t,size,146);
   else if(kind<.84)put('blackbrush'+k,()=>shrub(332+k,false),q.x,t,size*r(.743,1.62),197);
   for(let j=r.int(1,6);j>0;j--){
     const dx=r(-1.43,1.43),dt=r(-1.44,1.44);
     if(abs(x+dx)<2.49)continue;
     put('grass'+k,()=>tuft(321+k),q.x+dx,t+dt,r(.52,1.29),73);
   }
   if(!(i%17))yield;
 }
 // Isolated stands of willow and cottonwood occupy sandy pockets only.
 for(let i=0;i<135;i++){
   const t=r(-153,624),side=r.sign();
   for(let j=0;j<12;j++){
     const e=t+r(-9.3,9.3),x=river(e)+side*(breadth(e)+r(.87,7.61));
     const y=height(x,e),k=r.int(0,3);
     if(y<waterline+.18||y>waterline+5||!gentle(x,e))continue;
     if(j===1||j===4)put('willow'+k,()=>tree(760+k),x,e,r(.674,1.46),343);
     else put('bank'+k,()=>shrub(247+k,true),x,e,r(1.05,2.87),317);
   }
   if(!(i%14))yield;
 }
}
