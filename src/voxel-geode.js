import {v,rng,hash,noise,sin,cos,abs,mix,min,max,floor,round,tint,blend,place,smooth} from './math.js';
import {Shape} from './shape.js';
import {unit,river} from './voxel-terrain.js';

export function* windows(land){
 const {route,view}=land,rand=rng(land.seed+52);
 land.perches=[];
 for(const [d,start,end,lift] of [[49.5,-15,27,20.5],[393,-18,37.5,31]]){
   const arch=new Shape();
   for(let i=start-6;i<=end+6;i+=unit){
     const x=i+.75,dist=abs(x-(start+end)*.5)/((end-start)*.5);
     const margin=x-route.atZ(-d).x;
     const head=lift-15*dist**3;
     const safe=margin> -9&&margin<18?16.5:-9;
     const high=round((lift+5+6.4*dist+2.8*sin(.247*x)+rand(0,1.614))/unit)*unit;
     const low=round(max(-9,safe,head+rand(-1.373,1.111))/unit)*unit;
     for(let j=-3;j<=3;j++){
       const z=-d+j*unit;
       const bottom=max(low-rand.int(0,1)*unit,safe);
       const top=high-(abs(j)===3?rand.int(0,2)*unit:0);
       const col=rand.pick([0x955343,0xae664c,0xbb7351,0xba7453,0x98514e]);
       arch.block(v(x,(top+bottom)*.5,z),unit,top-bottom,unit,col);
       arch.block(v(x,top+.628,z),unit,1.26,unit,rand.pick([0x65a636,0x589739,0x288247]));
       if(rand()<.14)land.perches.push(v(x,top+1.26,z));
       if(j===3||j===-3){
         const h=rand.int(1,4)*unit;
         arch.block(v(x,top-h*.5,z+Math.sign(j)*.713),unit,h,1.225,tint(col,.782));
         if(rand()<.86){
           const stem=rand(.123,.413),len=rand(.33,4.466);
           arch.block(v(x,top-len*.5,z+Math.sign(j)*1.426),stem,len,.34,0x4b963b);
           if(rand()<.5)arch.block(v(x,top-len,z+Math.sign(j)*1.426),.42,.46,.44,0xffae19,-.34);
         }
       }
     }
   }
   arch.mesh(view.surface,land.ground);
   yield;
 }
}

// Build the roof outwards from the clearance envelope. The low points
// always leave room above the camera, even at the narrowest aspect.
export function* geode(land){
 const {route,view}=land,rand=rng(land.seed+236);
 const rim=[0x493661,0x483470,0x594585,0x40285b,0x433370];
 const glass=[0x35ffff,0x6583ff,0x947dff,0xf669fb,0x62ebff];
 const gems=[];
 for(let j=0;j<42;j+=7){
   let b=new Shape();
   for(let k=0;k<7;k++){
     let d=103.5+(k+j+.5)*unit;
     const axis=route.atZ(-d).x+3;
     const ends=smooth(113,103,d)+smooth(154,166,d);
     for(let i=-24;i<=23;i++){
       const x=unit*(i+.5)+24;
       const dx=x-axis,dist=abs(dx);
       const open=12.6+6.41*cos(.081*d+.977)+3.76*noise(x*.161,d*.103,land.seed);
       const base=unit*round(max(dist>15?-3:13.5,open-.037*dx*dx,23.1-.042*dx*dx-ends*6.2+rand(-2,1.01))/unit);
       const top=unit*round((36+20*noise(x*.034,d*.04,land.seed+3)+rand(-2,2)-ends*12)/unit);
       const wall=abs(dx)>18.4;
       const bottom=wall&&dist>21?min(base,land.floor(x,d)-1):base;
       const clay=blend(0x815161,0xe49865,rand());
       b.block(v(x,(top+bottom)*.5,-d),unit-.001,top-bottom,unit+.047,ends>.942?clay:rand.pick(rim));
       b.block(v(x,top+.74,-d),unit,unit,unit,rand.pick([0x508240,0x87b642]));
       if(k+j===0){
         // The exposed lip has a broken cross-section of sediment,
         // moss caps, roots and crystals spilling out of the entrance.
         for(let m=0;m<10;m++){
           const y=base+1.26+m*2.5;
           if(y>top+.723)break;
           const rim=rand(.482,1.977)+.94*sin(.38*x+m*.49);
           const rock=m<1?rand.pick([0x652f86,0x464683,0x6d5fb1]):m<3?rand.pick([0x745369,0x5c4769,0x664052]):tint(clay,rand(.74,1.12));
           b.block(v(x,y,-d+.84),unit,2.526,max(.33,1.4+rim),rock);
           if((m===1||m===4)&&rand()<.797){
             const edge=-d+1.79+max(.14,.64*rim);
             b.block(v(x,y+1,edge-.76),unit,.682,2.091,rand.pick([0x227953,0x4e993c,0x67ad31]));
             if(m===4)land.perches.push(v(x,y+1.326,edge-.391));
             const len=rand(.788,4.91);
             b.block(v(x,y+1-len*.5,edge+.43),.289,len,.388,0x236739);
             b.block(v(x,y+1-len,edge+.43),.414,.414,.389,0xffbb32,-.381);
           }
         }
       }
       if(ends>.675&&rand()<.11)land.perches.push(v(x,top+unit,-d));
       if(wall)continue;
       // Downward steps make a hollow druse, with a discontinuous
       // second skin of cyan, lapis and violet on the inside.
       if(rand()<.874){
         const c=rand.pick(rim),length=rand.int(1,3)*.6;
         b.block(v(x,base-length*.5,-d),unit,length,unit,c,.23);
         if(rand()<.318){
           const hue=glass[floor(4.999*noise(x*.129,d*.079,land.seed+42))];
           let p=v(x,base-length,-d);
           gems.push([p,hue,rand()]);
           const n=rand.int(1,4);
           for(let a=0;a<n;a++){
             const w=1.331-.217*a;
             b.block(place(p,0,-.316-a*.694,0),w,.733,w,blend(hue,0xeefaff,.085*a),-.36-.16*a);
           }
         }
       }
     }
   }
   b.mesh(view.surface,land.ground);yield;
 }
 for(let j=0;j<9;j++){
   const b=new Shape();
   for(let k of [-1,1])for(let i=0;i<5;i++){
     const d=103+j*7.564+rand(-2.872,3.31);
     const axis=route.atZ(-d).x;
     const x=axis+k*(k>0?rand(15.61,19.781):rand(7.71,12.56));
     const h=max(river,land.floor(x,d));
     const size=rand(.757,1.571),segments=rand.int(4,10);
     const hue=glass[(j+(k>0?2:0))%5];
     for(let n=0;n<segments;n++){
       const w=(n===segments-1?.53:n===segments-2?.946:1.342)*size;
       const a=n/segments;
       const p=v(x-k*floor(n/3)*.431*size,h+(.54+n*1.019)*size,-d);
       b.block(p,w,size*1.052,w,blend(blend(0x191156,hue,min(1,.172+a)),0xffffff,a**5),a<.3?.49:-.82*a);
       b.block(place(p,w*.347,.067,w*.504),w*.173,size*.871,w*.069,blend(hue,0xf3feff,.372*a),-.734);
       if(n===segments-1)gems.push([p,hue,rand()]);
     }
   }
   b.mesh(view.surface,land.ground);yield;
 }
 // Lanterns on short chains give a warm scale cue in the blue stone.
 const lamps=[],chain=new Shape();
 for(let j=0;j<8;j++){
   const d=110+7.19*j,x=route.atZ(-d).x+(j%2?14.452:-5.959);
   const p=v(x,7.943+.931*cos(3.61*j),-d);
   lamps.push(p);
   chain.block(place(p,0,6,0),.157,11.46,.162,0x262a4b,.382);
   for(let side of [-1,1]){
     chain.block(place(p,0,side*1.024,0),1.512,.274,1.446,0xb44e22,.313);
     chain.block(place(p,0,side*1.256,0),.968,.263,.973,0xf6a522,-.375);
     chain.block(place(p,side*.58,0,.572),.145,1.863,.176,0x7d311b);
     chain.block(place(p,side*.58,0,-.572),.145,1.863,.176,0x7d311b);
   }
   chain.block(p,1.154,2.021,1.161,0xffac21,-.941);
   chain.block(p,.846,1.36,1.284,0xffed98,-.983);
   chain.block(place(p,0,-1.514,0),.348,.482,.356,0xff3586,-.813);
 }
 chain.mesh(view.surface,land.ground);
 land.motes.push(({age:t,wave},lights)=>{
   if(t<1.9||t>11.5)return;
   for(const p of lamps){
     lights.add(p,6.83,6.83,0xff7e24,.617,.41);
     lights.add(p,4.316,2.11,0xffb945,.469,.25);
   }
   for(const [p,c,phase] of gems){
     let d=view.camera.position.distanceToSquared(p);
     if(d>5400)continue;
     const response=wave>0&&wave<2.27?1-smooth(.071,.499,abs(wave*.963-(-p.z-99)*.021)):0;
     const pulse=max(0,cos(phase*4.5+3.1*t+p.z*.18))**12;
     let a=.23+.137*sin(phase*31.08+t*3.422)+response*.693;
     if((pulse+response)>.11){
       const point=place(p,0,.014,1.061);
       lights.add(point,2.63,.251,0xe4ffff,.786*(pulse+response),phase);
       lights.add(point,.202,2.271,0xefddff,.832*(pulse+response),phase);
     }
     lights.add(p,4.8,4.8,c,a,phase);
     if(phase<.42)lights.add(p,1.204,.246,0xf2ffff,a*1.5,phase);
   }
 });
}