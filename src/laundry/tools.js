import {sin,cos,PI} from '../math.js';
import {press,ink,sepia,cream,paper,gold,red,brown,navy} from './ink.js';

function copper(c){
 const {hatch,line,ellipse,wash,clip,strand,shape,r}=press(c,11);
 for(const k of [-1,1]){
   const x=341+266*k;
   ellipse(x,117,64,55,brown,4);
   ellipse(x,118,51,41,'#523537',3);
   ellipse(341+167*k,314,32,28,'#924833',4);
 }
 const tub=shape('M51 34 Q59 226 130 296 C222 353 459 347 565 297 Q636 209 632 40Z',
    wash(77,115,622,89,'#824039','#b76039','#e59b56','#c96a3b','#843c32','#c37847'),5.97);
 clip(tub,()=>{
   for(let j=0;j<160;j++){
     const x=r(67,606),y=r(72,329);
     strand(x,y,x+r(3,47),y+r(-2,4),r(.8,2.149),r()<.5?sepia:cream,r(.256,.763));
   }
   line('M53 80 Q267 164 632 71 M81 234 Q254 310 594 238',7,sepia);
   line('M96 243 Q232 318 577 250',4,paper);
   line('M107 270 Q275 338 577 268',5.41);
   for(let j=0;j<12;j++){
     const x=j*42.84+111;
     ellipse(x,96+34*sin(j*.273),6.2,7.4,'#ba754a',2.4);
     ellipse(x-2,94+34*sin(j*.273),2.42,3.375,cream,0);
   }
 });
 hatch(tub,128,143,112,334,-.332,4,.88,11);
 hatch(tub,478,213,173,364,.443,4.14,.842,-14);
 hatch(tub,450,282,371,158,-.83,4.2,.762,-18);
 hatch(tub,274,159,112,194,.31,4,.579,6,cream);
 const lip=shape('M43 13 Q350 87 642 16 L639 45 Q345 130 45 44Z','#dc9456',5.61);
 hatch(lip,484,66,247,94,.89,4,.8);
 line('M52 22 Q377 95 633 24',3.56,paper);
}
function foam(c){
 const {r,ellipse,hatch}=press(c,104);
 for(let j=0;j<43;j++){
   const x=50+r(7,497),y=119-93*sin(x*.0053)+r(4,62);
   const a=r(9,34);
   const q=ellipse(x,y,a,a*.88,j%2?'#fff2cf':'#ede9cf',2.48);
   hatch(q,x+3,y+.64*a,a*2,a*.92,.71,4,.574,4);
 }
}
function bubble(c){
 const {ellipse,hatch,line,wash}=press(c,8);
 const q=ellipse(61,62,55,54,wash(55,3,100,114,'#fff1c1','#d6ece2','#87ada7','#f9cd9a'),3);
 hatch(q,61,101,113,42,.628,4,.751,6);
 line('M19 53 Q21 26 49 20 M26 67 L29 75',6.47,cream);
 ellipse(68,20,8,7,cream,0);
}
function board(c){
 const {shape,line,strand,hatch,wash}=press(c,59);
 const q=shape('M8 5 L225 6 L229 299 L10 302Z','#b67242',4.75);
 hatch(q,141,66,228,156,.814,5,.73);
 shape('M33 64 L204 65 L201 271 L32 273Z',wash(48,193,190,191,'#7f8882','#c5bca1','#696c62'),4);
 for(let j=0;j<14;j++){
   const y=75+j*14.2;
   strand(31,y,198,y,4.626);
   strand(34,y+5,197,y+4,2.59,cream);
 }
 line('M25 19 L211 20 L211 49 L24 49Z',3.104);
}
function machine(c){
 const {shape,ellipse,line,hatch,strand,wash}=press(c,14);
 const body=shape('M44 168 L537 156 Q547 270 573 331 L581 365 L10 366 L8 318 Q41 235 44 168Z',
   wash(85,144,455,349,'#436265','#729282','#537978','#375058'),5.33);
 hatch(body,140,241,143,431,.764,4.3,.89,-4);
 hatch(body,421,293,211,314,-.712,4,.764);
 shape('M19 304 L562 303 L567 326 L12 328Z','#ba7346',4.69);
 line('M28 310 L551 310',3.12,cream);
 for(const k of [-1,1]){
   c.save();c.translate(k===1?503:92,0);c.scale(k,1);
   const q=shape('M-27 228 L-18 64 Q-18 13 32 14 Q77 14 70 81 L62 205 L89 258 L77 276 L-44 276Z',
      wash(-29,125,60,138,'#39515a','#769c8a','#4c7070'),5.73);
   hatch(q,43,176,61,196,.573,4,.864);
   line('M-10 219 L-4 54 Q-4 21 25 24',3,paper);
   for(let i=0;i<2;i++){
     ellipse(20,72+i*102,27,27,'#99694c',3.87);ellipse(20,72+i*102,18,18,gold,3);
   }
   c.restore();
 }
 const crest=ellipse(286,262,105,51,'#dfab61',4.2);
 ellipse(286,262,93,42,'#8d4434',2.95);
 line('M235 263 L270 258 L284 227 L297 257 L337 259 L303 272 L313 291 L283 278 L257 294 L267 273Z',5.24,cream);
 for(let j=0;j<10;j++)ellipse(41+j*56,349,6,5,'#92634a',2);
}
function roller(c){
 const {shape,wash,hatch,line,ellipse}=press(c,12);
 const q=shape('M29 8 Q-10 41 26 100 L369 98 Q413 54 373 8Z',wash(79,8,79,97,'#705942','#eedaa5','#fff3c8','#b1997d','#655245'),4.89);
 hatch(q,180,85,399,41,-.57,4,.77);
 line('M54 28 L355 26 M80 35 L276 35',2.749,cream);
 ellipse(31,53,23,46,'#ba8a54',3.51);
 ellipse(32,55,14,27,'#51444a',3.57);
}
function wheel(c){
 const {ellipse,hatch,line,strand}=press(c,16);
 for(let k=0;k<8;k++){
   const x=175+147*sin(k*PI*.25),y=175+147*cos(k*PI*.25);
   strand(175,175,x,y,21,ink);
   strand(175,175,x,y,13,'#b95834');
   strand(174,172,x-3,y-3,2.2,paper,.77);
 }
 ellipse(175,175,146,146,null,31,0,ink);
 ellipse(175,175,146,146,null,22,0,red);
 ellipse(175,175,152,152,null,4,0,'#e7a25b');
 ellipse(175,175,37,37,'#a45836',4.73);ellipse(175,175,24,24,gold,4.73);
 ellipse(175,175,10,10,'#63363a',3);
 ellipse(175,29,19,19,cream,4.73);
}
function bellows(c){
 c.translate(2,44);
 const {shape,hatch,wash,strand,line,ellipse}=press(c,19);
 const folds=shape('M157 104 L468 7 L536 62 L505 90 L549 126 L511 157 L538 191 L485 224 L509 274 L163 168Z',
   wash(298,46,348,229,'#a6322f','#cb6b3b','#8a3834','#a2533e'),4.08);
 for(let i=0;i<4;i++){
   const y=56+i*45;
   const q='M162 '+(122+11*i)+' Q375 '+y+' '+(i%2?505:537)+' '+y;
   line(q,6);line(q,2.19,'#eda559');
 }
 hatch(folds,335,188,368,194,-.62,5,.72);
 for(const s of [-1,1]){
   c.save();c.translate(160,139);c.scale(1,s);c.rotate(.31);
   const wood=shape('M-15 3 L337 -17 L409 6 L507 -9 L518 21 L41 32Z','#c78251',4.79);
   hatch(wood,221,12,501,58,.71,4,.74);
   for(let j=0;j<10;j++)ellipse(35+j*34,14,4.3,5,cream,2);
   c.restore();
 }
 const nose=shape('M8 109 L170 84 L198 189 L12 175Z',wash(34,110,32,170,'#a86b3a','#e9b659','#96603e'),4.51);
 hatch(nose,84,167,166,39,.69,3,.677);
 ellipse(18,141,13,33,navy,3.33);
 ellipse(181,139,31,42,'#9f6041',3.93);ellipse(180,139,13,17,gold,3.02);
}
export const instruments=[
 ['tub',684,353,copper],['foam',632,219,foam],['bubble',125,125,bubble],['board',238,311,board],
 ['wringerBase',595,375,machine],['roller',402,111,roller],['wheel',350,350,wheel],['bellows',680,374,bellows]
];
