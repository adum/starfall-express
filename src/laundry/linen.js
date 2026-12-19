import {press,ink,cream,paper,red,brown,navy,teal} from './ink.js';
import {sin} from '../math.js';

function cloth(i){
 return c=>{
   const p=press(c,54+i),{shape,line,hatch,clip,dots,flower,strand,wash}=p;
   const cloth=[
    'M93 14 L173 20 Q124 162 146 186 Q157 216 139 233 Q122 254 86 253 L34 279 Q5 271 5 242 Q5 214 54 209 Q89 200 82 165Z',
    'M38 6 Q120 25 209 7 Q199 79 216 167 L189 269 L123 255 L131 125 L104 126 Q99 223 81 264 L8 252 L21 113Z',
    'M92 13 Q113 49 150 12 L223 53 Q232 96 215 147 L178 134 L185 248 Q85 277 42 251 L49 143 L9 161 Q6 72 26 51Z',
    'M23 17 Q98 26 222 9 Q206 119 233 262 Q105 246 16 271 Q-4 134 23 17Z'
   ][i];
   const q=shape(cloth,wash(32,110,187,134,'#b3a78d',cream,paper,'#b9a482'),4.68);
   clip(q,()=>{
     if(i===0){
       for(let j=0;j<10;j++){
         const y=22+26*j;
         line('M9 '+y+' q62 -21 191 21',14,red);
       }
       shape('M-5 281 L8 208 Q51 204 47 285Z M104 265 Q103 192 163 195 L159 237 Z',red,3);
       line('M83 34 L171 41 M78 27 L168 36',2.696);
     }else if(i===1){
       for(let j=0;j<9;j++)strand(42+j*19,11,12+j*23,271,8,teal,.88,7);
       shape('M102 26 L141 33 L126 101 L106 106Z',cream,3.811);
       for(const y of [47,73,92])p.ellipse(118,y,4,4,brown,2);
       line('M95 236 L4 223 M120 233 L221 246 M115 201 L129 88 M37 24 Q121 45 209 20',3);
     }else if(i===2){
       for(let j=0;j<6;j++)for(let k=0;k<4;k++)flower(32+56*k+11*sin(j),35+j*40,13,j%2?red:teal);
       line('M46 237 Q98 250 182 232 M53 219 Q123 237 172 214',5,red);
       line('M60 88 L38 149 M172 143 L154 67 M112 41 Q138 84 125 137',2.637);
     }else{
       for(let j=0;j<9;j++){
         const x=20+j*28;
         strand(x,0,x-7,279,11,red,.622,8);
         strand(1,x+8,266,x-1,12,red,.643,9);
       }
     }
   });
   hatch(q,61,183,95,191,-.442,4.76,.656,9);
   hatch(q,156,253,193,76,.793,4,.747);
   line(q,4.723);
 };
}
function peg(c){
 const {shape,line,ellipse,hatch}=press(c,128);
 const q=shape('M13 4 L51 6 L44 122 L31 124 L27 88 L20 124 L5 119Z','#d89c53',4.112);
 hatch(q,13,62,31,111,.575,3.83,.711);
 line('M31 6 L25 86 M9 63 L47 65 M11 72 L46 73',2.75);
 ellipse(29,68,9,9,'#89744b',2.16);
}
function pole(c){
 const {shape,hatch,line,r,strand,wash}=press(c,7);
 const q=shape('M8 4 L81 6 L85 477 L4 475Z',wash(9,111,85,110,'#7d4835','#e19350','#ac6a42'),5.5);
 hatch(q,21,237,60,511,.65,4,.755);
 for(let i=0;i<21;i++){
   const x=r(17,74),y=r(12,383);
   strand(x,y,x-3,y+r(16,73),1.529);
 }
}
function cord(c){
 const {line}=press(c);
 line('M7 0 Q9 83 7 166',9);line('M7 0 L7 166',2.781,paper);
}
function ladder(c){
 const {line,strand,ellipse,shape,hatch,wash}=press(c,46);
 for(const k of [-1,1]){
   const x=152+k*87;
   const q=shape('M'+(x-17)+' 8 l34 0 l'+(k*37)+' 541 h-43Z',wash(x-13,137,x+14,137,'#9e5034','#e39f56'),4.592);
   hatch(q,x,281,83,549,.68,4,.732);
 }
 for(let j=0;j<7;j++){
   const w=102+5*j,y=36+j*78;
   strand(154-w,y,151+w,y+3,26,ink);strand(154-w,y,151+w,y+3,18,'#d98f50');
   for(const k of [-1,1])ellipse(152+k*(88+5*j),y,5,5,navy,1.936);
 }
}
export const linen=[
 ...['sock','pants','gown','gingham'].map((key,i)=>[key,i?241:182,286,cloth(i)]),
 ['peg',56,130,peg],['pole',89,483,pole],['cord',15,166,cord],['ladder',307,555,ladder]
];
