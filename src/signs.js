import {T,TAU,PI,cos,sin} from './math.js';

// The municipal warning boards and the neighbourhood signs share one
// mipmapped sheet. Every pictogram is drawn in the sign's native proportions.
export function makeSigns(unit){
 const margin=unit/128,canvas=document.createElement('canvas');
 canvas.width=canvas.height=unit*4;
 const c=canvas.getContext('2d',{alpha:false});
 const pink='#ff206c',red='#ff4326',snow='#fff9ef',gold='#ffba31',ice='#58faff',
       navy='#091129',ink='#040516',berry='#360933',blue='#1643cc',mint='#10ffc8';
 const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const path=(d,color,width=0)=>{
   let p=new Path2D(d);
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
   else{c.fillStyle=color;c.fill(p)}
 };
 const circle=(x,y,r,color,width=0)=>{
   c.beginPath();c.arc(x,y,r,0,TAU);
   if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
   else{c.fillStyle=color;c.fill()}
 };
 const text=(word,x,y,w,h,color,weight=900)=>{
   c.save();c.font=weight+' 100px Arial, sans-serif';c.textAlign='center';c.textBaseline='alphabetic';
   const met=c.measureText(word);
   c.translate(x+w/2,y+h);c.scale(w/met.width,h/(met.actualBoundingBoxAscent||74));
   c.fillStyle=color;c.fillText(word,0,0);c.restore();
 };
 const stripes=(x,y,w,h,n,color,dir=1)=>{
   let d=w/n;
   for(let j=0;j<n;j++){
     let x0=x+j*d,x1=x0+d*dir*.51;
     path('M'+x0+' '+y+'h'+d*.51+'L'+(x1+d*.51)+' '+(y+h)+'H'+x1+'Z',color);
   }
 };
 const tile=(i,w,h,bg,draw)=>{
   const x=i%4*unit,y=(i>>2)*unit;
   c.save();c.beginPath();c.rect(x,y,unit,unit);c.clip();
   fill(bg,x,y,unit,unit);
   c.translate(x+margin,y+margin);c.scale((unit-2*margin)/w,(unit-2*margin)/h);draw();c.restore();
 };
 const frame=(w,h,col,r=5)=>{
   c.strokeStyle=col;c.lineWidth=r;c.strokeRect(6,6,w-12,h-12);
 };
 // The iris is tracked and animated by the display shader.
 tile(0,420,330,'#160520',()=>{
   for(let j=0;j<25;j++)fill('#3c0b2c',0,j*10,420,2);
   frame(420,330,pink,4);
   for(let x of [15,371]){
     fill(red,x,15,33,6);fill(red,x,225,33,6);
     fill(red,x===15?15:398,15,6,30);fill(red,x===15?15:398,204,6,26);
   }
   fill(red,13,247,394,70);
   text('OBEY',100,255,220,53,ink);
   stripes(22,259,55,45,5,ink);stripes(350,259,51,45,5,ink,-1);
   text('C I V I C    V I S I O N',87,18,246,12,snow);
 });
 for(let k=0;k<2;k++)tile(k+1,600,100,ink,()=>{
   const a=k?red:ice,b=k?gold:mint;
   frame(600,100,a,4);
   for(let x of [20,516]){
     fill(a,x,15,64,70);text(k?'09':'13',x+6,28,52,44,ink);
   }
   for(let j=0;j<3;j++){
     let l=100+j*26,r=600-l;
     path('M'+l+' 28l16 22-16 22M'+r+' 28l-16 22 16 22',b,9);
   }
   text(k?'FOUNDRY':'TRANSIT',194,19,212,40,snow);
   text(k?'E A S T    S H A F T':'C E N T R A L   L I N E',203,67,194,13,a);
 });
 // Hand-painted katakana, with a bowl of hot noodles.
 tile(3,116,480,berry,()=>{
   frame(116,480,pink,6);
   c.lineCap='round';c.lineJoin='round';
   path('M32 40H83M24 65H89Q82 105 46 113M56 150V214M29 263L90 306M87 244Q75 294 24 325M28 359L49 374M90 358Q72 407 26 416',snow,10);
   fill(gold,19,443,78,8);
   fill(gold,38,458,40,4);
 });
 tile(4,112,480,navy,()=>{
   frame(112,480,ice);
   for(let i=0;i<5;i++)text('HOTEL'[i],24,30+i*88,64,62,i===0?pink:ice);
   fill(pink,24,460,64,6);
 });
 // A little black alley cat on the local night market sign.
 tile(5,360,396,ink,()=>{
   frame(360,396,pink,4);
   c.lineJoin='round';
   for(let j=0;j<8;j++)circle(179,159,144-14*j,j%2?pink:'#b50e69');
   const d='M47 173L47 44L126 99Q180 76 229 99L312 43L311 165C340 306 51 318 47 173Z';
   path(d,navy);path(d,snow,8);
   path('M65 76L65 133L100 108M294 76L293 133L259 108',pink);
   for(let x of [121,239]){
     circle(x,174,30,ice);circle(x+3,174,18,ink);circle(x-5,165,7,snow);
   }
   path('M164 201H195L180 215Z',pink);
   path('M139 214Q149 242 180 216Q209 242 221 214M72 211L18 201M72 223L17 232M288 211L342 201M288 223L343 232',snow,6);
   text('NEKO',34,302,292,49,snow);text('N I G H T   M A R K E T',55,360,250,16,pink);
 });
 tile(6,266,363,'#230c26',()=>{
   fill(red,0,0,266,232);
   circle(133,117,96,gold);circle(133,117,74,'#ffe69b');
   for(let i=0;i<8;i++)fill(red,0,123+i*13,266,3+i);
   path('M145 34L67 127H125L104 197L194 92H133Z',ink);
   text('SHIFT',16,245,234,58,gold);text('2 4    H O U R S',20,322,225,21,snow);
 });
 tile(7,840,82,ink,()=>{
   fill(pink,0,2,840,5);fill(pink,0,75,840,5);
   for(let j=0;j<4;j++){
     const x=28+43*j;
     path('M'+x+' 20l26 21-26 21',pink,13);
   }
   text('STAY  IN  LINE',246,20,473,42,snow);
   fill(pink,767,18,24,46);
 });
 tile(8,118,460,ink,()=>{
   frame(118,460,'#df6cff');
   for(let j=0;j<3;j++){
     const y=72+j*127;
     path('M59 '+(y-38)+'l35 43-35 43-35-43Z',j===1?pink:ice,7);
     circle(59,y+5,9,snow);
   }
   text('ARC',16,403,86,29,snow);
 });
 // Night bazaar seal, hand-drawn to work without CJK fonts on the host.
 tile(9,142,338,navy,()=>{
   frame(142,338,mint,5);c.lineCap='square';c.lineJoin='bevel';
   path('M65 27L74 38M24 49H117M53 63L27 97M42 85V140M89 62L65 95M80 75H111Q96 123 61 143M72 96Q91 132 119 141M93 90L96 94',mint,8);
   circle(71,167,7,pink);
   path('M67 197L76 207M22 222H120M71 223V309M33 288V247H108V288H94',mint,9);
 });
 tile(10,254,334,navy,()=>{
   fill(ice,0,0,254,196);
   circle(127,97,78,navy);
   path('M128 33L194 148H60Z',ice);
   path('M128 65L164 129H91Z',navy);
   circle(127,108,9,ice);
   text('A I R',19,212,216,66,snow);
   text('P U R I F I E D',20,294,214,20,ice);
 });
 tile(11,424,138,'#170934',()=>{
   frame(424,138,pink,6);
   text('ARCADE',28,27,369,61,'#ff6ac3');
   for(let j=0;j<16;j++)fill(j%2?pink:ice,32+j*23,106,16,10);
 });
 tile(12,286,408,ink,()=>{
   frame(286,408,gold,5);
   text('SECTOR',18,24,250,43,gold);
   fill(gold,15,83,256,233);
   text('13',23,113,239,171,ink);
   stripes(26,342,220,39,14,gold);
 });
 tile(13,116,464,'#0d0e26',()=>{
   fill(pink,0,0,116,80);path('M24 16L58 55L92 16',snow,13);
   text('N',20,112,76,73,pink);text('O',20,199,76,73,pink);text('X',20,286,76,73,pink);
   fill(pink,0,386,116,78);path('M24 398L58 437L92 398',snow,13);
 });
 tile(14,460,216,'#ff5728',()=>{
   frame(460,216,ink,7);
   text('CURFEW',21,22,418,54,ink);
   fill(ink,18,87,424,113);text('22:00',67,102,329,76,gold);
 });
 tile(15,390,290,'#2c1134',()=>{
   frame(390,290,red,5);c.lineCap='round';
   path('M66 137Q98 235 189 230Q283 233 314 137ZM48 137H333M140 249H230',gold,12);
   for(let j=0;j<3;j++)path('M'+(131+44*j)+' 106c33-24 -31-44 3-73',snow,9);
   path('M233 135L329 47M260 137L351 76',pink,10);
 });
 const map=new T.CanvasTexture(canvas);
 map.flipY=false;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.anisotropy=unit===384?8:4;map.generateMipmaps=true;return map;
}
