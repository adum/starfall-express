import {press,ink,cream,gold,peach} from './ink.js';

function sash(p,x,y,w,h,lit){
 const {c,r,shape,line,ellipse,hatch,wash,strand}=p;
 c.save();c.translate(x,y);c.scale(w/53,h/91);
 shape('M-6 0 L1 -9 L52 -9 L59 1 L56 89 L-4 89Z','#34313a',2.84);
 const pane=shape('M1 1 L49 0 L51 86 L3 86Z',lit?wash(9,10,23,87,'#e78853','#ffe491','#fff5bb'):'#283341',1.746);
 if(lit){
   if(r()>.32){
     shape('M1 0 L24 0 Q20 31 4 49 L21 85 L1 85Z M50 0 L30 0 Q28 29 49 45 L32 85 L50 85Z',r()<.5?'#b95a48':'#8a795a',1.436);
     line('M3 37 L12 4 M47 31 L42 7',1.712);
   }
   if(r()<.21){
     ellipse(26,68,7,9,ink,1);
     shape('M12 86 Q25 59 37 86Z',ink,1);
   }
 }else{
   hatch(pane,32,34,48,62,.56,4,.854,3,'#596d79');
   line('M10 36 L25 15 M14 36 L21 25',1.612,'#788087');
 }
 line('M26 0 L27 88 M2 42 L49 40',3.213);
 shape('M-9 85 L61 86 L58 94 L-8 93Z M-9 -4 L2 -12 L51 -12 L61 -3 L59 1 L-8 2Z','#cda77c',2.612);
 line('M-6 90 L52 90 M-3 -3 L55 -4',1.6);
 c.restore();
}

function facade(i){
 return c=>{
   const p=press(c,41+i),{shape,hatch,wash,line,strand,ellipse,r}=p;
   const [a,b]=[['#bd7352','#814035'],['#869696','#46566a'],['#caa26e','#8d5b43'],['#7f7867','#4b5350']][i];
   const wall=shape('M0 0 H328 V517 H0 Z',wash(29,0,47,438,a,b,'#3b3740'),5.8);
   for(let j=0;j<41;j++){
     const y=j*13+r(-1,1);
     strand(0,y,328,y+r(-2,2),1.47,ink,.613,r(-2,2));
     for(let k=0;k<12;k++){
       const x=k*29+(j%2)*14.5;
       if(r()<.33)continue;
       strand(x,y,x+1,y+11.7,1.331,ink,.623);
       if(r()<.52)strand(x+1,y+2,x+r(8,25),y+2,1.28,'#ffdeb0',.559);
     }
   }
   hatch(wall,66,240,153,604,.162,4,.852,3);
   hatch(wall,163,444,451,246,.86,5,.872,7);
   const n=i%2?3:4;
   for(let j=0;j<4;j++)for(let a=0;a<n;a++){
     const x=13+a*(302/n),w=i%2?59:49;
     sash(p,x+8,44+j*127,w,84,r()>(i===1?.326:.608));
   }
   if(i===0||i===3)for(let j=0;j<3;j++){
     const y=124+j*126;
     c.save();c.translate(0,y);
     shape('M14 -4 L315 -4 L319 7 L10 8Z','#735347',3.68);
     line('M12 -32 L315 -32 M11 -25 L316 -26',3.48);
     for(let k=0;k<26;k++)strand(16+k*11.74,-3,14+k*11.74,-32,2.26);
     c.restore();
   }
   shape('M0 0 H328 V26 L0 24Z',b,3.51);
   for(let x=0;x<329;x+=18){
     shape('M'+x+' 6 l6 2 2 15 -7 3 -3 -8Z',a,2.17);
   }
   line('M0 8 L328 8 M0 23 L328 24',3);
 };
}
function roof(c){
 const {r,line,shape,hatch,wash,strand}=press(c,101);
 const slab=shape('M0 0 H388 V302 H0Z',wash(110,0,128,281,'#2d3547','#586172','#373749'),5.25);
 for(let j=-1;j<22;j++){
   const d=j*15;
   strand(0,d,388,d,1.628,ink,.914,1.8);
   for(let i=0;i<17;i++){
     const x=i*24-(j%2)*13;
     line('M'+x+' '+d+' l1 10 q5 8 24 1',2,ink,.872);
     if(r()<.62)strand(x+4,d+4,x+17,d+4,1.35,cream,.52);
   }
 }
 hatch(slab,197,211,458,190,.68,4.5,.68);
}
function chimney(c){
 const {shape,line,hatch,strand,wash,r}=press(c,2);
 const q=shape('M18 35 L113 35 L111 235 L19 231Z',wash(24,124,113,124,'#783f3b','#b57056','#8d5040'),4.729);
 for(let i=0;i<14;i++){
   const y=38+i*14;
   strand(17,y,113,y,2,ink,.874);
   for(let j=0;j<3;j++){
     const x=24+32*j+14*(i%2);
     strand(x,y,x,y+14,1.961,ink,.77);
   }
 }
 hatch(q,41,112,88,232,.637,4,.733,3);
 shape('M8 14 Q48 -4 125 14 L126 51 Q72 44 7 52Z','#be8259',4.528);
 line('M8 24 Q67 10 126 24 M12 43 L117 37',2.13);
}
function tank(c){
 const {shape,wash,hatch,strand,ellipse,line,r}=press(c,318);
 for(let i=0;i<4;i++){
   const x=43+i*56;
   line('M'+x+' 149 L'+(x+i*13-19)+' 332',12);
   line('M'+x+' 149 L'+(x+i*13-19)+' 332',6,'#876e55');
 }
 line('M32 315 L215 201 M217 322 L33 200',7);
 const q=shape('M25 73 L236 78 L230 237 Q147 262 29 239Z',wash(28,153,221,120,'#623f36','#ab6546','#d0905d','#855244'),4);
 for(let j=0;j<18;j++){
   const x=37+10.925*j;
   strand(x,80,x-1,240,1.832);
   strand(x+3,r(84,151),x+4,r(189,233),1.27,cream,.724);
 }
 for(let j=0;j<3;j++){
   const y=118+j*49;
   const s='M27 '+y+' q112 24 203 1';
   line(s,10);line(s,3.5,'#888073');
 }
 hatch(q,67,156,73,246,.48,3.86,.781,11);
 hatch(q,87,229,197,121,-.81,4,.69);
 const lid=shape('M5 84 L133 10 L253 87 Q163 112 5 84Z','#45556a',4.65);
 hatch(lid,134,80,236,71,.544,4,.817,11);
 for(let i=0;i<10;i++)strand(133,17,22+i*24,89+i%3*3,1.61);
 line('M6 86 Q151 118 251 90',2.76);
 ellipse(133,11,7,8,peach,2.18);
}
function spire(c){
 const p=press(c,128),{shape,hatch,wash,line,ellipse,strand}=p;
 shape('M53 242 L197 242 L208 492 L34 492Z','#8c6753',3.317);
 sash(p,64,330,56,124,true);sash(p,137,330,49,124,false);
 const q=shape('M6 266 C94 226 113 109 127 46 Q149 215 247 267 L213 280 L38 281Z',wash(22,209,233,224,'#35435a','#6d8486','#344554'),4);
 hatch(q,90,189,168,262,.87,4,.797,16);
 for(let i=0;i<6;i++)line('M127 76 Q127 195 '+(38+i*34)+' 268',2.121);
 line('M24 266 L238 265 M127 85 L127 13',4);
 ellipse(127,64,12,11,gold,2.87);
 shape('M126 11 L210 31 L130 40Z','#b44d38',2);
}
export const roofs=[
 ...[0,1,2,3].map(i=>['wall'+i,328,517,facade(i)]),
 ['roof',388,302,roof],['chimney',134,237,chimney],['tank',258,341,tank],
 ['spire',251,494,spire]
];
