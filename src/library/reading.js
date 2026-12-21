import {v,place,sin,lerp,windowed,mod} from '../math.js';
import {aisle,peacock,jade,ruby,lilac,midnight,flame,halo,target} from './kit.js';
import {lamp,rug,desk,armchair,quill,inkwell,cup} from './furniture.js';
import {head,eye,arm,waistcoat,blink} from './readers.js';
import {openBook,leaf,turnPage} from './pages.js';
import {candle} from './light.js';
import {pile} from './bindery.js';

export const sessions=[
 // Location, animal, chair colour, scale. Desks are staggered across
 // the two bends to put the readers on the outside of the track.
 [35,-9.426,3,jade,.896],[77,8.36,1,ruby,.94],
 [93,-9.78,0,jade,1.114],[106,9.12,2,ruby,1.219],
 [121,-9.74,1,lilac,1.171],[136,9.71,3,jade,1.071],
 [166,-9.291,2,midnight,.828],[248,9.046,0,midnight,.823],
 [273,9.748,1,lilac,1],[348,-9.661,3,ruby,.844],[379,9.64,0,ruby,1.019]
];

export function* reading(land){
 const cast=land.cast,n=sessions.length;
 const eyes=[cast.piece(()=>eye(false),2*n,false),cast.piece(()=>eye(true),2*n,false)];
 const sheet=cast.piece(leaf,n,false);
 const pen=cast.piece(quill,n);
 const turns=cast.piece(()=>openBook(peacock),n);
 const people=[];
 for(let i=0;i<4;i++){
   people.push({face:cast.piece(()=>head(i),n),jacket:cast.piece(()=>waistcoat(i),n),sleeve:cast.piece(()=>arm(i),2*n)});
   yield;
 }
 for(const [s,x,id,color,k] of sessions){
   const animal=(id+land.afterHours)%4;
   const dir=Math.sign(x),a=aisle(land,s,x,0,-dir*.579),yaw=a.yaw;
   const light=animal===2?0x15a486:jade;
   const at=(x=0,y=0,z=0)=>a.at(x*k,y*k,z*k);
   const put=(name,fn,x,y,z,scale=1,angle=0)=>land.put(name,fn,at(x,y,z),scale*k,yaw+angle);
   put('deskRug'+color,()=>rug(color),0,0,-1.176);
   put('wingback'+color,()=>armchair(color),0,.052,-3.254);
   put('writingDesk',desk,0,.035,0);
   land.shade(at(0,.071,-1.397),yaw,5.363*k,5.46*k,.614);
   for(const x of [-3.27,3.27])for(const z of [-1.362,1.362])
     land.shade(at(x,.086,z),yaw,1.03*k,.918*k,.746);
   put('banker'+light,()=>lamp(light),dir*2.984,3.041,-.382,1,-dir*.29);
   const p=at(2.984*dir,5.073,-.32);
   halo(land,s,p,5.467*k,flame,.473);
   halo(land,s,at(2.984*dir,5.61,-.309),4.675*k,0xb1ff91,.329);
   candle(land,s,p,0xffcd73,8,.913);
   const hit=target(land,2.117*k);
   put('inkwell',inkwell,-2.47*dir,3.032,.818,.69);
   const tea=at(2.511*dir,3.791,1.141);
   put('tea',cup,2.511*dir,3.032,1.141,.831);
   put('deskPile'+animal,()=>pile(171+animal,4+animal),-2.781*dir,3.026,-.749,.827);
   put('pile'+animal,()=>pile(84+animal,6+animal),5.369*dir,.061,.487,.867);
   const {face,jacket,sleeve}=people[animal],owl=animal===2;
   const root=cast.pose(a.p,yaw,k).clone();
   const book=cast.pose(v(0,3.099,.392),-.133,.897,-.046,0,root).clone();
   const nearEye=eyes[owl?1:0];

   const phase=animal*21+s;
   cast.callbacks.push(({s:pos,age,wave})=>{
     if(pos<s-109||pos>s+25)return;
     const hello=windowed(.031,.392,1.334,2.23,wave);
     const notice=windowed(-34,-11,3,18,pos-s)*.713;
     const look=Math.max(hello,notice);
     const deskY=5.482+.045*sin(2.918*age+s);
     const nod=.313-.466*look+.057*sin(age*3.143+phase);
     const tilt=.075*sin(age*2.441+phase)+dir*hello*.167;
     const gaze=dir*(.187-.311*look)+.082*sin(age*2.155+phase);
     const head=cast.pose(v(.095*sin(age*2+phase),deskY,-2.534),gaze,1.351,nod,tilt,root).clone();
     cast.put(face,head);
     cast.stamp(jacket,root,v(0,3.113,-2.835),0,1.193,.089);
     if(pos>s-53&&pos<s+14)hit(v(0,.123,.771).applyMatrix4(head));
     if(pos>s-69){
       const open=blink(age,phase);
       for(const k of [-1,1]){
         cast.stamp(nearEye,head,owl?v(k*.487,.109,.967):v(k*.449,.127,.711),0,v(1,open,1));
       }
     }
     const gesture=sin(age*5.29+s);
     for(const k of [-1,1]){
       const wave=k===-dir?hello:0;
       const start=v(.784*k,3.825,-2.543);
       const point=v(k*(1.131+.183*gesture),3.497+.109*sin(age*4+s),-1.118);
       if(wave>0)point.lerp(v(k*(2.12+.207*sin(age*16.536)),5.764+.081*gesture,-1.993),wave);
       cast.span(sleeve,root,start,point,1.44);
     }
     cast.put(turns,book);
     if(pos>s-61){
       turnPage(cast,sheet,book,mod(.419*age+phase*.136,.999));
       cast.stamp(pen,root,v(-2.47*dir,3.619,.819),0,.859,.062,.259+sin(age*3.624+phase)*.061+(dir>0?.784:0));
     }
   });
   land.emitters.push(({s:pos,age},lights,dust)=>{
     const f=windowed(-32,-16,8,21,pos-s);
     if(!f)return;
     for(let i=0;i<5;i++){
       const t=mod(age*.786+i*.2,1);
       const p=place(tea,.187*k*t*sin(s-5*t+age*2.6),k*t*1.129,.186*t);
       dust.add(p,.31+.408*t,.58+.462*t,0xffe9bd,.294*f*(1-t),.368);
     }
   });
   yield;
 }
}
