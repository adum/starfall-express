import {TAU,sin,cos} from '../math.js';
import {press,ink,cream} from './ink.js';

function moon(c,awake=false){
 const {line,hatch,shape,wash,ellipse,clip,rouge,r,strand}=press(c,331);
 const full=ellipse(308,307,290,291,wash(80,476,506,111,'#c38150','#fed886','#ffedb4','#ffe5a6'),4);
 clip(full,()=>{
   const limb=shape('M263 8 C19 134 8 477 339 590 L-4 639 L-12 -12Z','#cf9058',2);
   hatch(limb,136,291,416,686,.629,5.5,.637,19);
   hatch(limb,110,386,371,419,-.644,5,.673,15);
   for(let i=0;i<28;i++){
     const a=r(0,TAU),d=r(207,291);
     const x=308+d*cos(a),y=301+d*sin(a),w=r(3,29);
     const q=ellipse(x,y,w*.72,w,'#e3ad68',1.77,a);
     hatch(q,x,y,w*2,w*1.81,.776,4,.54,4);
   }
   for(let i=0;i<840;i++)ellipse(r(8,601),r(11,609),r(.37,2.6),r(.63,1.92),'rgba(84,53,36,.38)',0);
 });
 for(const [x,y,s] of [[172,275,.831],[417,243,1]]){
   c.save();c.translate(x,y);c.scale(s,s);
   if(awake&&x===417){
     const eye=ellipse(0,-15,73,74,cream,3.61);
     hatch(eye,0,-72,156,98,.43,4,.389);
     ellipse(-16,6,37,47,'#493042',2.63);
     ellipse(-27,-13,9,11,cream,0);
     line('M-75 -21 Q-19 -138 77 -34 M-69 -45 L-77 -61 M62 -57 L79 -71',4.1);
   }else{
     const lid=shape('M-75 15 C-58 -108 41 -126 75 -34 Q85 -11 70 3 Q21 62 -75 15Z','#edbd7d',2.58);
     hatch(lid,0,-52,172,84,.51,4.9,.566,19);
     hatch(lid,-56,-25,106,136,-.894,4.43,.56,9);
     line('M-77 14 Q-17 70 95 -12 M-54 -1 Q-14 29 39 6',4);
     for(let i=0;i<13;i++){
       const x=-37+i*8;
       strand(x,33-(x+19)**2*.0041,x+r(4,17),r(43,52)-(x+19)**2*.003,2,ink,.913,4);
     }
   }
   const brow=shape('M-78 -32 Q-18 -164 102 -78 Q50 -145 -31 -105 Q-52 -98 -78 -32Z','#a46839',3);
   hatch(brow,12,-97,257,94,1.171,4,.753);
   line('M-68 51 Q-36 86 57 48 M22 68 Q60 58 83 40',2.41);
   c.restore();
 }
 rouge(166,366,63,36);rouge(437,331,65,37);
 const nose=shape('M293 224 C328 323 233 309 245 362 Q255 401 301 368 Q349 391 350 353 Q347 338 326 339',wash(276,282,315,372,'#f6cc80','#f5c68c','#ca8049'),2.822);
 hatch(nose,310,367,138,38,.541,4,.633,5);
 line('M330 351 Q343 369 318 368 M249 336 Q255 322 268 321',2.749);
 const smile=shape('M193 420 Q271 457 410 392 Q290 508 193 420Z','#b46238',3.66);
 hatch(smile,286,430,237,61,.89,4.48,.91,6);
 line('M190 419 Q298 482 411 389 M181 430 Q185 407 214 412 M389 387 Q413 376 431 402',4.356);
 line('M243 466 Q289 491 340 460 M274 510 Q320 526 367 494 M211 157 Q275 116 351 122',2.2);
 hatch(full,314,547,187,53,.81,5.29,.557,7);
 ellipse(308,307,284,285,null,1.45);
}
function spark(which){
 return c=>{
   const {shape,eye,ellipse,line,hatch,rouge,wash}=press(c,53+which);
   const star=shape('M118 16 Q126 -2 137 20 L168 83 Q171 88 233 84 Q262 80 241 103 L191 153 Q183 158 210 222 Q221 250 195 236 L132 196 Q124 193 66 236 Q38 253 48 217 L67 157 Q68 150 13 108 Q-9 88 16 87 L89 86Z',
     which===2?wash(37,47,135,217,'#7a7555','#ccb069','#9b6243'):wash(26,67,156,226,'#fff3ac','#ffd453','#de8737'),4.26);
   hatch(star,131,206,274,80,.69,4,.735,9);
   hatch(star,58,146,185,55,-.879,4.721,.572,6);
   line('M117 44 L100 91 L60 94 M178 139 L221 101',4.16,cream,.844);
   if(which===1)line('M78 113 Q93 132 110 113 M142 110 Q160 129 175 109',4.25);
   else{
     eye(97,114,13,19,3,which?-4:3);eye(152,112,13,18,3,which?-4:3);
   }
   rouge(77,142,17,9);rouge(177,139,17,9);
   if(which===2)line('M109 162 Q130 142 145 160',3.816);
   else if(which===1)ellipse(126,153,10,13,'#743829',2.9);
   else shape('M102 147 Q128 156 150 144 Q123 183 102 147Z','#914334',3.74);
 };
}
function glint(c){
 const {shape}=press(c);
 shape('M35 3 Q41 32 67 35 Q43 37 36 68 Q32 39 4 36 Q33 32 35 3Z',cream,1.948);
}
function cloud(c){
 const {shape,line,hatch,wash,ellipse}=press(c,172);
 const q=shape('M8 183 Q98 167 164 166 Q120 135 164 118 Q182 109 206 120 C178 76 242 53 273 94 C285 6 376 8 410 56 Q449 9 511 46 Q542 68 540 108 Q591 69 603 123 Q670 122 628 155 Q703 175 788 159 Q730 212 8 183Z',
   wash(334,42,337,184,'#f2cb99','#c5a999','#77848a'),2.68);
 hatch(q,374,155,723,97,.86,5,.617,16);
 hatch(q,266,175,411,69,-.82,4,.653,8);
 line('M172 155 Q187 126 237 147 C207 83 285 63 309 135 Q322 170 372 149 M448 136 Q470 57 525 113 M480 102 Q509 98 524 129 Q552 131 579 111 M386 70 Q413 80 400 114 M71 199 L536 197',2.478);
 line('M281 146 Q280 96 247 112 M520 50 Q573 83 532 129 M199 220 L698 209 M511 222 L665 219',1.94);
}
export const heavens=[
 ['moon',616,618,c=>moon(c)],['awake',616,618,c=>moon(c,true)],['cloud',800,229,cloud],['glint',72,72,glint],
 ...[0,1,2].map(i=>['star'+i,256,256,spark(i)])
];
