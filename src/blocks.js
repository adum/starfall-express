import {T,v,axisY,place,dir,cross,lerp,PI,TAU,sin,cos,abs,blend,tint,hash,max,min,round,floor,mix,smooth} from './math.js';
import {Shape} from './shape.js';
import {Faces,cityMaterial} from './facades.js';
export const black=0x101329,panel=0x283250,steel=0x394b69,silver=0x5b7995;
export const hot=0xff1556,gold=0xff9427,volt=0x35efff,mint=0x15ffc7,lilac=0x9b59ff,stop=0xff2715;
export const palette=[gold,stop,volt,volt,mint,hot,lilac,0x5792ff,0x2864ff,0xdc32ff];
const panes=[0x85c5ed,0x609efe,0x4af5ec,0x2fc2ff,0x9c99fe,0xdac19c,0xbb8ebf,0x71bdfc];
const signs=[-1,1];
const trims=[hot,volt,gold,hot,volt,0xf63998,gold,hot,lilac,mint,volt,hot,gold,hot,stop,gold];

// One group of solid details and one group of procedural display faces per
// block. Street furniture is static and the light animation is shader-driven.
export class Block {
 constructor(land,near=false){
   this.land=land;this.near=near;this.rand=land.rand;
   this.b=new Shape();this.f=new Faces();
 }
 place(){
   const {land,b,f}=this;
   if(b.count)b.mesh(land.view.surface,this.near?land.ground:land.atmos);
   if(f.count)f.mesh(cityMaterial(land.view),land.atmos);
 }
 ad(p,w,h,yaw,id,depth=.37,ornament=true){
   const {b,f}=this,light=trims[id];
   const r=v(cos(yaw),0,-sin(yaw)),n=v(sin(yaw),0,cos(yaw));
   const pt=(x,y,z)=>place(p,x*r.x+z*n.x,y,x*r.z+z*n.z);
   b.block(pt(0,0,-depth*.51),w+.41,h+.44,depth,black,.59,yaw);
   f.side(p,w,h,yaw,light,10+id,this.rand(.1,97));
   if(!ornament)return;
   for(const k of signs){
     b.block(pt(k*(w*.5+.117),0,.05),.132,h+.27,.117,light,-.73,yaw);
     b.block(pt(0,k*(h*.5+.118),.064),w+.21,.111,.128,steel,.54,yaw);
     b.block(pt(k*(w*.5+.27),-h*.34,-.19),.157,h*.19,.48,silver,.38,yaw);
     b.block(pt(k*(w*.5+.27),h*.29,-.19),.157,h*.31,.48,silver,.38,yaw);
   }
 }
 tower(x,z,w,d,top,tier=0,style=this.rand.int(0,4),base=-29,colour){
   const {rand:r,b,f}=this;
   const h=top-base,seed=r(.01,237),light=colour||r.pick(palette),glass=r.pick(panes);
   const a=w*.5,c=d*.5,cut=r(.038,.167)*min(w,d),corner=tier===0||r()<.48;
   let outline=corner?[
     [-a+cut,c],[a-cut,c],[a,c-cut],[a,-c+cut],[a-cut,-c],[-a+cut,-c],[-a,-c+cut],[-a,c-cut]
   ]:[[-a,c],[a,c],[a,-c],[-a,-c]];
   const plan=outline.map(q=>v(x+q[0],base,z+q[1]));
   const deck=plan.map(p=>place(p,0,h,0));
   let bays=r(1.33,1.92),storey=r(2.06,2.84);
   for(let i=0;i<plan.length;i++){
     const p=plan[i],q=plan[(i+1)%plan.length];
     let side=p.distanceTo(q);
     const flute=corner&&i%2===1;
     f.wall(p,q,h,flute?light:glass,flute?4:style,max(1,round(side/bays)),max(1,round(h/storey)),seed+i*.53);
     if(tier<2&&(!flute||tier===0)){
       const rim=r()<.35;
       b.block(place(p,0,h*.5,0),flute?.455:.559,h+.39,flute?.455:.54,flute?black:panel,.34);
       if(rim){
         let g=r(.43,.92)*h,l=top-r(.3,h-g);
         b.block(v(p.x+(p.x-x)*.025,l-g*.5,p.z+(p.z-z)*.029),.176,g,.174,light,-.792);
       }
     }
   }
   b.cap(deck,panel,.34,false,axisY);
   if(tier<=1){
     let part=top-r(8.5,18);
     for(;part>base+5;part-=r(16,29)){
       const thickness=r(.55,1.58);
       b.block(v(x,part,z),w+.63,thickness,d+.58,r.pick([panel,steel,black]),.32);
       if(r()<.59){
         let t=part+thickness*.56;
         b.block(v(x,t,z),w+.69,r(.091,.263),d+.629,r()<.78?light:volt,-.66);
       }
     }
   }
   // Crenellated mechanical decks, rooftop cooling stacks and radio masts.
   const cap=r(1.5,5.7);
   b.block(v(x,top+.215,z),w+.53,.586,d+.48,black,.63);
   if(r()<.67)b.block(v(x,top+.591,z),w+.462,.19,d+.44,light,-.78);
   b.block(v(x,top+.5+cap*.5,z),w*.827,cap,d*.785,panel,.53);
   if(tier<2||r()<.64){
     let h1=r(4,21),p=v(x+r(-.27,.27)*w,top+cap,z);
     b.block(place(p,0,h1*.17,0),w*.17,h1*.42,d*.18,steel,.4);
     b.block(place(p,0,h1*.54,0),.367,h1,.368,steel,.4);
     b.block(place(p,0,h1*1.05,0),.518,.862,.524,stop,-1);
     this.land.signalPoints.push(place(p,0,h1*1.05,0));
     if(tier===0){
       for(let j=0;j<3;j++){
         const pos=v(x-.27*w+j*.28*w,top+cap+.59,z+d*.26);
         b.cyl(pos,1.37,1.24,steel,8,.66);
         b.cyl(place(pos,0,.68,0),1.22,.28,black,8,.62);
       }
     }
   }
   if(tier===0){
     const col=x<0?1:-1;
     for(let j=0;j<2;j++){
       let xx=x+col*(a+.38),zz=z+d*(j===0?.23:-.23),rad=r(.24,.55);
       b.cyl(v(xx,base+h*.5,zz),rad,h,tint(steel,r(.61,1.14)),7,.78);
       for(let y=-17;y<min(55,top-2);y+=7.36)b.cyl(v(xx,y,zz),rad+.11,.315,black,7,.64);
     }
     // External service lifts set into the concrete shell.
     for(let j=0;j<3;j++){
       const x1=x+w*r(-.3,.28),z1=z+c+.407,ht=r(4,26),y=min(top-ht*.5,r(-14,32));
       b.block(v(x1,y,z1),1.539,ht,1.24,steel,.43);
       b.block(v(x1,y,z1+.639),.38,ht*.878,.09,j?black:light,j?.4:-.86);
     }
   }
 }
 // Elevated pedestrian corridors and service trusses with hanging cables.
 walk(a,z0,b,z1,y,ht,depth,glow,closed=true){
   const m=this.b,p=v(a,y,z0),q=v(b,y,z1);
   const axis=dir(p,q),normal=cross(axis,axisY);
   const at=(t,h,z)=>lerp(p,q,t).addScaledVector(axisY,h).addScaledVector(normal,z);
   for(const k of signs){
     m.bar(at(0,k*ht*.5,0),at(1,k*ht*.5,0),depth+.48,.535,panel,.61);
     m.bar(at(0,k*ht*.5,depth*.5+.3),at(1,k*ht*.5,depth*.5+.3),.15,.163,glow,-.81);
     if(closed){
       const width=axis.length()*p.distanceTo(q);
       this.f.wall(at(0,-ht*.5,k*depth*.5),at(1,-ht*.5,k*depth*.5),ht,0xffc27b,0,round(width/1.48),1,138.5);
     }
   }
   const steps=round(p.distanceTo(q)/5.3);
   for(let j=0;j<steps;j++){
     let h=ht*.5*(j%2===0?-1:1);
     m.bar(at(j/steps,h,depth*.5+.06),at((j+1)/steps,-h,depth*.5+.06),.29,.27,steel,.53);
   }
   for(let j=0;j<3;j++)this.wire(at(0,-ht*.65,j*.4),at(1,-ht*.61,j*.33),1.61+j*.72,.086-j*.013);
 }
 wire(a,c,sag,rad){
   let p=a;
   for(let j=1;j<=12;j++){
     let t=j/12,q=lerp(a,c,t);q.y-=sag*(4*t*(1-t));
     this.b.bar(p,q,rad,rad,black,.37);p=q;
   }
 }
}

