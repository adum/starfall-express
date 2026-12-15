import {T,v,axisY,axisX,axisZ,sin,cos,TAU,PI,sqrt,abs,max,min,mix,clamp,lerp,place,blend,tint,rng,hash} from './math.js';
import {Shape} from './shape.js';

// Asymmetric rings taper from root to crown. The shadowing at the roots and
// underneath the foliage is painted into the vertices, even on distant islands.
export function tuft(b,p,rx,ry,rz,col,rand,n=7,rough=.22,lean=0){
 let ax=rand(-1,1),az=rand(-1,1);
 let rings=[[.04,-1,.33],[.81,-.57,.59],[1,.09,.87],[.66,.67,1.03],[.05,1,1.1]],prev;
 for(let [scale,y,bright] of rings){
   let points=[];
   for(let j=0;j<n;j++){
     let a=TAU*j/n+.35*y,mag=scale*rand(1-rough,1+rough);
     points.push(place(p,rx*(mag*cos(a)+lean*y*ax),ry*(y+scale*rand(-rough,rough)*.44),rz*(mag*sin(a)+lean*y*az)));
   }
   if(prev)for(let j=0;j<n;j++){
     let k=(j+1)%n;let c=tint(col,rand(.96,1.039));
     b.quad(prev.p[j],prev.p[k],points[k],points[j],tint(c,prev.b*.94),0,null,tint(c,bright));
   }
   prev={p:points,b:bright};
 }
 b.cap(prev.p,col);
}
export function boulder(i,col){
 const rand=rng(i*71+101),b=new Shape();
 let base=[];
 for(let j=0;j<7;j++){
   let a=TAU*j/7,rad=rand(.73,1.21);
   base.push(v(rad*cos(a),rand(-.09,.046),rad*sin(a)));
 }
 let last;
 for(let [w,y] of [[.82,-.47],[1,.27],[.71,.84],[.31,1]]){
   let ring=base.map(p=>place(p.clone().multiplyScalar(w),y*.15,y*rand(.86,1.12),-y*.14));
   if(last)for(let j=0;j<7;j++){
     let k=(j+1)%7;
     b.tri(last[j],last[k],ring[k],tint(col,rand(.79,1.039)));
     b.tri(last[j],ring[k],ring[j],tint(col,rand(.85,1.05)));
   }
   last=ring;
 }
 b.cap(last,tint(col,1.04));
 return b;
}
export function cypress(i){
 let b=new Shape(),rand=rng(i+88);
 const col=[0x50812e,0x206944,0x356333,0x6e9936][i%4];
 b.cyl(v(0,.6),.13,1.32,0x6a3a24,5,0,.094,false);
 tuft(b,v(0,3.58),.78,3.13,.77,col,rand,8,.12,.23);
 for(let j=0;j<3;j++){
   let a=rand(0,TAU),x=.33*cos(a),z=.33*sin(a);
   tuft(b,v(x,rand(2.44,3.37),z),.44,rand(1.22,2.33),.50,tint(col,rand(.7,.94)),rand,5,.16,.13);
 }
 return b;
}
export function crownTree(i,palette,bark=0x79412c,low=false){
 let b=new Shape(),rand=rng(1132+i*3);
 let trunk=v(.25,3.42,-.12);
 b.rod(v(0,-.47,0),trunk,.38,bark,7,0,.214,false);
 const N=low?4:8;
 for(let j=0;j<N;j++){
   let angle=TAU*(j/N+rand(-.025,.024)),r=rand(1.13,2.557);
   let h=rand(4.15,5.67)-r*.34,p=v(r*cos(angle),h,r*sin(angle));
   b.rod(v(.143,rand(1.54,2.75),0),p,.15,tint(bark,.86),5,0,.068,false,false);
   tuft(b,p,rand(1.425,2.04),rand(1,1.513),rand(1.315,2.02),rand.pick(palette),rand,low?5:7,.23,.085);
   if(!low && j%2===0)tuft(b,place(p,.637,.869,-.29),1.04,.79,.982,tint(rand.pick(palette),1.119),rand,6,.184,.09);
 }
 tuft(b,v(-.094,5.718,-.20),2.26,1.52,1.936,tint(palette[0],1.046),rand,low?6:8,.2);
 return b;
}
export function shrub(i,palette,blossom=false){
 let b=new Shape(),rand=rng(2083+i);
 for(let j=0;j<4;j++){
   let p=v(rand(-1,1),rand(.18,.458),rand(-.64,.69));
   tuft(b,p,rand(.62,1.01),rand(.53,.83),rand(.53,.93),rand.pick(palette),rand,6,.15);
   if(blossom)for(let k=0;k<6;k++){
     b.orb(place(p,rand(-.59,.55),rand(.32,.71),rand(-.55,.52)),.14,.11,.13,rand.pick([0xffdb75,0xff6b55,0xffecb9]),4,2,-.18,false);
   }
 }
 return b;
}
export function grasses(i,palette,flower=null){
 let rand=rng(722+i),b=new Shape();
 for(let j=0;j<18;j++){
   let x=rand(-1,1),z=rand(-.7,.7),h=rand(.161,.56),c=rand.pick(palette);
   let first=v(x-.119,-.067,z),tip=v(x+rand(-.25,.27),h,z+.136);
   b.tri(first,tip,v(x+.132,-.034,z-.23),c);
   if(flower&&j%3===0){
     const y=h*.085;
     b.tri(place(tip,-.088,-y,0),place(tip,.129,y,.10),place(tip,-.012,y,-.13),rand.pick(flower),-.31);
   }
 }
 return b;
}
export function spruce(i,snow=false,low=false){
 const rand=rng(i*14653+788),b=new Shape();
 b.cyl(v(0,1.05),.239,2.88,0x513237,6,0,.132,false);
 const n=low?6:9,h=rand(6.5,9.9),tiers=low?3:5;
 const col=rand.pick(snow?[0x1f5260,0x315d68,0x375765,0x1e4558]:[0x295044,0x527135,0x32672e]);
 for(let j=0;j<tiers;j++){
   const t=j/tiers,y=h*(.136+t*.79),H=(h-y)*.437+.47,R=h*(.244-.164*t);
   let a=[],d=[],e=[];
   for(let k=0;k<n;k++){
     const x=TAU*(k+j*.39)/n,w=R*rand(.81,1.18),z=rand(-.15,.02)*H;
     a.push(v(w*cos(x),y+z,w*sin(x)));
     d.push(v(w*cos(x)*.974,y+H*rand(.051,.22)+z*.76,w*sin(x)*.974));
     e.push(v(w*cos(x)*.519,y+H*.54+z*.27,w*sin(x)*.519));
   }
   const c=tint(col,.68+.44*t);
   b.band(a,d,c);
   if(snow)b.band(d,e,0xe8f6ff,0,true,null,null,0xffffff);
   for(let k=0;k<n;k++){
     const ring=snow?e:d;
     b.tri(ring[k],ring[(k+1)%n],v(.063,y+H),snow?0xfffaff:c);
   }
 }
 return b;
}
