import {sin} from '../math.js';
import {press,ink,sepia,paper,cream,gold,red,teal,navy} from './ink.js';

function fabric(p,q,x,y,w,h,type){
 const {clip,dots,line,flower,strand}=p;
 clip(q,()=>{
   if(type===3){
     for(let j=0;j<13;j++)for(let i=0;i<18;i++){
       const z=x+i*42+(j%2)*21,t=y+j*38;
       line('M'+z+' '+t+' q0 33 16 33 q14 -2 18 -29 M'+(z+4)+' '+(t+3)+' l11 16 15 -16',2.1,ink,.796);
     }
   }else if(type===1){
     for(let j=-1;j<h/37+1;j++){
       const d='M'+(x-20)+' '+(y+j*37)+' q'+w*.536+' 38 '+(w+39)+' 0';
       line(d,14.73,'#ab483c');line(d,1.4,sepia,.664);
     }
   }else if(type===2){
     dots(q,x,y,w,h,34,5.62,'#ecd5a1');
   }else{
     for(let j=-1;j<w/36+1;j++){
       const u=x+j*36;
       strand(u,y,u,y+h,12,'#efd6ac',.47,21);
     }
     for(let j=0;j<h/36;j++){
       const u=y+j*36;
       strand(x,u,x+w,u,12,'#ffeac9',.498,-12);
     }
   }
 });
}
const colors=[[teal,navy],['#f7deb7','#d9996e'],['#b95943','#7c3e40'],['#a38250','#593d39']];

function shirt(type){
 return c=>{
   const p=press(c,48),{shape,ellipse,line,clip,hatch,wash,flower,fur}=p;
   const [a,b]=colors[type];
   const q=shape('M108 32 Q185 -4 303 22 Q381 54 396 193 L412 432 L387 471 Q222 513 9 467 Q51 332 27 194 Q13 70 108 32Z',
     wash(12,317,384,114,b,a,a,b),4.72);
   fabric(p,q,0,0,414,502,type);
   hatch(q,64,280,183,456,.443,5,.813,12);
   hatch(q,56,297,126,398,-.476,5,.744,12);
   hatch(q,341,384,199,353,.578,4.6,.633,19);
   clip(q,()=>{
     line('M41 372 Q96 389 128 366 M87 389 Q116 399 137 382 M325 352 Q352 361 380 324 M296 401 Q377 395 392 364',3.1);
   });
   if(type===0){
     const apron=shape('M116 41 L149 37 L179 126 Q250 147 302 109 L323 51 L344 57 L329 160 Q317 249 384 284 L398 456 Q220 491 61 452 L96 278 Q143 243 148 151Z',
       wash(107,334,374,266,'#baa684',cream,paper,'#c49674'),4.47);
     hatch(apron,96,287,111,392,-.4,4,.721);
     hatch(apron,197,352,129,381,.38,4,.556);
     for(let i=0;i<6;i++)flower(140+i*39,327+21*sin(i*.704),13,red);
     line('M92 417 Q243 464 389 423 M154 136 Q231 167 311 128 M110 307 Q201 326 343 289',2.81);
     line('M90 430 Q224 479 389 436',7.5,red);
     flower(237,210,44,red);
   }else if(type===2){
     for(const k of [-1,1]){
       c.save();c.translate(k<0?94:314,0);c.scale(k,1);
       const belt=shape('M0 25 Q-46 213 -7 376 L-44 385 Q-88 253 -32 37Z','#808047',4.5);
       hatch(belt,-52,287,98,213,.78,4,.81);
       line('M-7 43 Q-51 218 -16 369',2,cream);
       ellipse(-28,355,18,21,gold,3);ellipse(-28,355,7,8,ink,1);
       c.restore();
     }
     shape('M33 368 Q228 401 398 363 L410 460 Q226 503 14 459 Z','#615948',4);
   }else if(type===1){
     const flap=shape('M195 41 L249 45 L229 256 L192 273 L162 245Z',paper,3.01);
     hatch(flap,208,227,90,113,.812,4,.666);
     for(let j=0;j<4;j++)ellipse(218-7*j,78+j*51,12.8,12.8,'#793d35',2.65);
   }else{
     const ruff=shape('M15 112 Q51 72 89 58 Q143 25 213 72 Q313 37 392 132 Q419 199 351 187 Q308 257 268 207 Q186 265 162 201 Q103 248 86 180 Q9 182 15 112Z',paper,4.8);
     hatch(ruff,258,209,335,122,.71,4,.832,14);
     fur(ruff,18,69,354,140,412,1.58,12);
     const knot=shape('M202 145 Q139 102 99 117 Q65 202 114 209 L208 171 Q321 236 326 194 L309 118 Q249 113 202 145Z',teal,4.762);
     hatch(knot,162,176,222,90,-.871,4,.79);
     ellipse(205,166,35,31,'#4a736a',3.625);
   }
 };
}
function sleeve(type){
 return c=>{
   const p=press(c,68+type),{shape,hatch,wash,line}=p;
   const [a,b]=colors[type];
   const q=shape('M33 26 Q69 -5 111 28 C163 62 121 189 122 232 Q143 251 107 274 L101 303 L26 304 Q2 275 14 245 Q0 219 12 208 Q33 178 19 122 Q3 58 33 26 Z',wash(9,156,119,168,b,a,a,b),4.178);
   fabric(p,q,1,1,149,321,type);
   line('M15 252 Q42 228 77 247 M60 204 Q108 191 125 222 M21 137 Q42 144 56 141',3.539);
   hatch(q,16,147,66,306,.38,4,.828,8);
   hatch(q,92,275,121,79,-.846,4,.734,18);
   const cuff=shape('M12 254 Q53 273 123 246 L128 300 Q76 333 17 314Z',paper,3.74);
   hatch(cuff,46,301,87,74,.71,4,.71);
   line('M21 270 Q60 284 119 261 M22 303 Q75 315 129 288',2.8,red);
 };
}
function hand(type){
 return c=>{
   const {shape,hatch,fur,line,wash,ellipse}=press(c,43);
   const [a,b]=[['#cf9155','#f7cb86'],['#6b737e','#adb6b6'],['#bc895f',paper],['#673e2f','#b7935f']][type];
   const q=shape('M67 19 C125 -17 168 33 171 89 Q184 134 162 175 Q151 192 135 182 Q109 205 92 188 Q68 195 58 176 Q38 176 34 148 L40 103 Q10 137 8 98 Q6 61 67 19Z',
      wash(55,172,124,53,a,b),4);
   hatch(q,78,162,173,78,.88,4,.762,18);
   fur(q,44,23,123,138,101,1.651,9);
   line('M58 173 Q52 145 63 114 M93 188 Q82 154 97 128 M134 183 Q126 152 131 119 M28 116 Q68 82 83 96 M41 102 L45 85 M52 74 Q62 56 92 67',3.15);
   for(const [x,y] of [[45,154],[72,166],[109,175],[148,162]]){
     ellipse(x,y,8,10,'#ead1aa',1.757,-.1);
   }
 };
}
export const costumes=[0,1,2,3].flatMap(i=>[
 ['shirt'+i,426,504,shirt(i)],['sleeve'+i,152,333,sleeve(i)],['paw'+i,193,209,hand(i)]
]);
