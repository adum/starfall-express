import {v,PI,TAU,sin,cos,place,windowed,smooth,rng} from '../math.js';
import {Shape} from '../shape.js';
import {star,arc,gold,mint,cream,ivory,sun} from './kit.js';
import {lift,releaseAt,plateScale} from './motion.js';

function chip(){
 const b=new Shape();
 b.tri(v(-.471,.15),v(.331,-.652),v(.416,.453),gold,-.487);
 b.tri(v(-.471,.15),v(.331,-.652),v(-.292,-.144,.359),cream,-.803);
 return b;
}
function letter(){
 const b=new Shape();
 for(let i=0;i<12;i++){
   const a=i*PI/6;
   const p=v(.999*cos(a),.999*sin(a));
   star(b,p,i%3?.046:.119,i%3?cream:mint,4,-.758,a);
   arc(b,v(),.994,.0074,gold,a+.109,a+PI/6-.108,6,-.726);
 }
 return b;
}

export function sparks(land,draws){
 const {cast}=land;
 const fleck=cast.piece(chip,96,false),reply=cast.piece(letter,4,false);
 const bright=[];
 const add=(p,q,col,strength,star=.325,spin=0)=>bright.push([p,q,q,col,strength,star,spin]);
 // Curl, glint, then leave the wall. Each chip has its own flight time
 // measured from contact with the roll, not from the start of the mural.
 function releasePaint({pose,plate,figure}){
   const {fold,basis,t}=pose;
   if(t<=0||t>2.445)return;
   for(let i=0;i<plate.fringe.length;i++){
     const {x,y}=plate.fringe[i];
     const released=t-releaseAt(x,y,fold);

     if(released<-.027||released>1.266)continue;
     const dye=i%3===1?figure.accent:i%3===2?sun:ivory;
     const f=windowed(-.026,.044,.183,.344,released)*(1-smooth(1.054,1.341,t));
     if(f>.001){
       const p=lift(x,y,fold);p.z+=.146;
       p.applyMatrix4(basis);
       add(p,i%6?1.04:2.276,dye,f*.966,i%4?.389:1.392,t*1.673+i);
     }
     if((i&1)||released<.094)continue;
     const life=released*(1+.349*cos(i*25.337))-.134;
     const strength=windowed(0,.159,.453,.932,life);
     if(!strength)continue;
     const p=plate.at(plateScale*x+2.477*life*cos(i*1.883),plateScale*y+life*(4.621*sin(i*1.453)+1.793)-life*life*1.97,
       .416+(4.29+3.611*cos(i*13.557))*life);
     if(i%4===0)cast.stamp(fleck,null,p,5.196*life+i,.303*strength,life*3.571,life*7.123);
     add(p,i%8?1.177:2.527,dye,.845*strength,.819,life*4.59+i);
   }
   const flash=windowed(.991,1.277,1.441,1.907,t);
   if(flash>0){
     const p=plate.at(.716,.132,6.321);
     add(p,12.514,figure.accent,flash*.574,.038);
   }
 }

 function waveBack({pose,plate,figure}){
   const {t,scaleOut,fly,wave,p,hello}=pose;
   const pop=windowed(.042,.326,.789,1.392,wave);
   const power=pop*(1-scaleOut)*(1-smooth(2.781,5.69,pose.leave*5));
   if(!power||t< -1.608)return;
   if(t>1.197){
     const size=(3.848+2.236*smooth(.051,1.266,wave))*power;
     const q=place(p,0,.181,-1.271);
     cast.stamp(reply,null,q,-.164*plate.side,size,0,plate.side*wave*.761);
   }
   const radius=(5.312+1.216*sin(wave*PI*.61))*pose.scale;
   for(let i=0;i<21;i++){
     const a=i*2.39996+wave*.576,r=radius*(.98+.227*cos(i*6.419));
     const x=cos(a)*r,y=sin(a)*r*.867;
     const q=plate.at(x,y,1.096);
     q.lerp(place(p,x,y,.76*sin(3*a)),fly);
     add(q,i%3?1.296:2.774,i%2?figure.accent:cream,power*.821,.817,a);
   }
 }

 // A few slowly falling specks in the shafts of light between frames.
 const rnd=rng(land.seed+4282);
 const dust=Array.from({length:168},()=>({
   x:rnd.sign()*rnd(4.376,15.142),y:rnd(3.213,19.322),s:rnd(-17,429),r:rnd(.449,1.33),phase:rnd(0,TAU)
 }));
 cast.callbacks.push(({age,s})=>{
   bright.length=0;
   for(const rec of draws){
     releasePaint(rec);
     waveBack(rec);
   }
   for(const mote of dust){
     const alpha=windowed(-78,-41,0,18,s-mote.s);
     if(alpha===0)continue;
     const a=age*1.472+mote.phase;
     const p=v(mote.x+.674*sin(a),mote.y+1.151*cos(a*.824),-mote.s);
     add(p,mote.r,mote.x<0?gold:mint,alpha*(.393+.282*sin(2*a)),.735,a);
   }
 });
 return lights=>{
   for(const args of bright)lights.add(...args);
 };
}
