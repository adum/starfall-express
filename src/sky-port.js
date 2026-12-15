import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {outer,order,bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {girder,wheelArch,endTruss} from './steel.js';
import {gear} from './timepiece.js';

// A mail packet beneath a fabric hull. Longitudinal seams, brass hoops,
// a suspended car, retractable docking fins and two outboard propellers.
const hull=(t,a)=>v(23.574*sin(t),7.237*cos(t)*cos(a),7.237*cos(t)*sin(a));
function airship(index){
 const b=new Shape(),color=index?green:wine,c=index?sky:red;
 const bands=24,N=28;
 for(let j=0;j<N;j++){
   const m=PI*(j/N-.5),n=PI*((j+1)/N-.5);
   const end=j<6||j>=N-6,goldLine=j===6||j===N-7;
   const r=m=>7.237*cos(m);
   for(let k=0;k<bands;k++){
     const a=TAU*k/bands,d=TAU*(k+1)/bands;
     const belt=k===4||k===5||k===6||k===7||k===16||k===17||k===18||k===19;
     let cloth=k%2===0?honey:0xe9b16c;
     if(belt&&!end)cloth=k===4||k===7||k===16||k===19?color:deep;
     if(end)cloth=k%2?color:c;
     if(goldLine)cloth=gold;
     if(j===0||j===N-1)cloth=bronze;
     const p=hull(m,a),q=hull(m,d),u=hull(n,d),w=hull(n,a);
     if(!j)b.tri(p,u,w,cloth,.213);
     else if(j===N-1)b.tri(p,q,w,cloth,.213);
     else b.quad(p,q,u,w,cloth,.266);
     if(j>2&&j<N-3&&k%2===0)b.rod(p,w,.073,bronze,4,.423,.073,false,false);
   }
   if(j>2&&j<N-2&&j%3===0)b.hoop(v(23.574*sin(m)),axisX,r(m),.099,gold,bands,5);
 }
 for(let k of [-1,1]){
   const p=v(0,0,7.192*k);
   b.hoop(p,axisZ,2.869,.173,gold,24,6,.634);
   b.rod(v(0,0,k*7.091),v(0,0,k*7.314),2.682,color,24,.273);
   for(let j=0;j<8;j++){
     let r=TAU*j/8;
     b.tri(v(cos(r-.724)*.783,sin(r-.724)*.783,7.358*k),v(cos(r+.724)*.783,sin(r+.724)*.783,7.358*k),v((2.37-.617*(j%2))*cos(r),(2.37-.617*(j%2))*sin(r),7.358*k),j%2?gold:lemon,-.668);
   }
   b.orb(v(0,0,7.471*k),.794,.788,.266,gilt,8,5,-.439);
   for(let i=0;i<2;i++)for(let s of [-1,1]){
     const pt=(x,h)=>v(x,i?0:h*s,i?h*s:0);
     const poly=[pt(-13.31,3.574),pt(-20.868,10.711),pt(-25.133,10.983),pt(-23.636,.191)];
     if(k>0){
       b.quad(...poly,c,.365);
       for(let j=0;j<4;j++)b.rod(poly[j],poly[(j+1)%4],.154,brass,6,.39);
       b.bar(pt(-20.366,2.348),pt(-22.48,10.834),.242,.298,gold,.41);
     }
   }
   // Rigging and swing-cabin.
   for(let j=-3;j<=3;j++){
     const a=v(j*4.336,-3.046,5.69*k),p=v(j*2.355,-8.596,1.582*k);
     b.rod(a,p,.078,bronze,5,.581);
     if(j%2===0)b.rod(a,place(p,j>0?-2.712:2.712,0,0),.036,black,4,.326);
   }
   b.bar(v(-10,-9.738,1.392*k),v(-11.86,-9.716,4.116*k),.641,.359,gold,.467);
   b.rod(v(-13.317,-9.724,4.131*k),v(-9.939,-9.724,4.131*k),.817,color,12,.411,.539);
   b.rod(v(-13.466,-9.724,4.131*k),v(-12.785,-9.724,4.131*k),.967,brass,12,.581);
 }
 b.block(v(-.733,-9.983),17.397,3.258,3.336,copper,.324);
 b.block(v(-.733,-8.472),17.912,.669,3.822,color,.415);
 b.block(v(-.726,-8.89),17.726,.177,3.649,brass,.625);
 b.block(v(-.733,-10.177),17.522,2.421,3.439,trim(color),.511);
 b.block(v(-.773,-11.542),18.051,.361,3.873,gold,.459);
 for(let j=0;j<11;j++)b.block(v(-8.264+j*1.523,-9.947),1.137,1.223,3.566,j%4===2?stone:lemon,-.719);
 for(let k of [-1,1]){
   b.block(v(-.669,-11.049,k*1.841),17.6,.228,.225,gilt,.433);
   b.rod(v(k*23.168,0,0),v(k*24.981,0,0),1.712,brass,14,.443,.451);
   b.orb(v(k*25.041,0,0),.588,.593,.599,light,10,6,-.89);
 }
 b.rod(v(-8.447,-11.173),v(8.439,-11.173),1.483,bronze,12,.384);
 return b;
}
const trim=c=>blend(c,iron,.349);
function propeller(){
 const b=new Shape();
 for(let k=0;k<4;k++){
   let a=PI*k*.5;
   const p=(r,h)=>v(0,r*sin(a)+h*cos(a),r*cos(a)-h*sin(a));
   b.bar(p(.143,0),p(2.535,.093),.341,.287,deep,.513,axisX);
   b.bar(p(2.519,.092),p(3.08,.111),.351,.287,gilt,.487,axisX);
 }
 b.rod(v(-.518),v(.482),.618,brass,10,.43);
 return b;
}
function packet(land,i,x,y,d,size,yaw,speed,col,dock=null){
 const ship=land.actor('sky packet'+col,()=>airship(col),world(x,y,d),size,yaw);
 const props=[];
 for(let k of [-1,1]){
   const m=new T.Mesh(land.model('screw',propeller),land.view.surface);
   m.position.set(-13.916,-9.724,4.131*k);ship.add(m);props.push(m);
 }
 const axis=turn(v(1),yaw),origin=world(x,y,d);
 land.updaters.push(({age})=>{
   const t=age-(dock??(d>200?23:-2));
   ship.visible=dock===null?abs(t)<11:land.view.camera.position.z>-d-24;
   // Traverse the clear space between two bays. A slow vertical trim
   // keeps the propellers and keel clear of the overhead post.
   ship.position.copy(origin).addScaledVector(axis,dock===null?speed*t:55*Math.tanh(speed*t/55));
   if(dock!==null)ship.position.y+=5.231*sin(.197*t+i);
   ship.position.y+=1.66*sin(.53*t+i*7.311);
   ship.rotation.z=.048*sin(.493*t+i*1.634);
   props[0].rotation.x=t*15.75;props[1].rotation.x=-t*15.75;
 });
 land.ornaments.push(({age},lights)=>{
   if(!ship.visible||ship.position.distanceToSquared(land.view.camera.position)>56728)return;
   const p=ship.position.clone().addScaledVector(axis,size*25.34);
   lights.add(p,size*9.12,size*9.12,lemon,.724+.239*cos(age*5.53),.225);
 });
}


function terrace(i){
 let b=new Shape(),c=[brick,clay,0x563736,0x645051,0x693828][i%5];
 b.block(v(0,-28.5),17,57,15,c);
 b.block(v(0,-1.021),17.872,1.163,15.849,sand);
 b.block(v(0,-.277),17.696,.836,15.637,slate);
 if(i%3===1){
   for(let k of [-1,1]){
     b.quad(v(8.651*k,0,7.559),v(k*5.721,5.041,0),v(k*5.721,5.041,-.381),v(8.651*k,0,-7.559),slate,.247);
     b.quad(v(-8.656,0,k*7.697),v(-5.736,5.041,0),v(5.736,5.041,0),v(8.656,0,k*7.697),k>0?0x374753:slate,.223);
   }
   b.block(v(0,5.065),11.96,.26,.496,iron,.37);
   b.block(v(4.154,4.241),1.649,4.307,1.418,c);
   b.block(v(4.154,6.537),1.923,.437,1.789,honey);
 }else if(!i){
   b.block(v(0,1.216),10,2.693,8,c);
   b.block(v(0,2.546),10.956,.693,8.713,slate);
   b.cyl(v(-2.176,4.18),1.82,7.58,copper,8,.34,1.281);
   b.cyl(v(-2.176,7.927),1.594,.911,bronze,8,.418);
 }
 for(let k of [-1,1]){
   for(let j=0;j<6;j++){
     const x=j*2.823-7.026;
     b.block(v(x,-12.76,7.524*k),1.64,20.231,.109,rust,.246);
     for(let u=0;u<4;u++){
       const y=-4.298-4.343*u;
       const lightOn=hash(i+j,u,k)>.499;
       b.block(v(x,y,7.632*k),1.307,2.524,.134,lightOn?light:deep,lightOn?-.668:.14);
     }
   }
   for(let j=0;j<4;j++){
     b.block(v(k*8.558,-11.946,3.5*(j-1.497)),.132,17.544,1.897,i%3===2?rust:soot);
     b.block(v(k*8.716,-5.046,3.5*(j-1.497)),.258,2.496,1.355,i%2===0?honey:sky,-.48);
   }
   for(let j=0;j<3;j++)b.block(v(0,-6.347-j*5.619,k*7.622),17.214,.363,.497,sand);
 }
 return b;
}
function tower(){
 const b=new Shape();
 b.block(v(0,-17.371),11.526,44.372,12.636,brick);
 b.block(v(0,3.623),12.346,.92,13.114,sand);
 b.block(v(0,5.953),10.818,3.381,11.672,clay);
 b.block(v(0,7.53),11.597,.965,12.524,honey);
 b.cyl(v(0,10.03),6.052,4.38,iron,8,.413);
 b.cyl(v(0,10.281),5.671,3.442,light,8,-.484);
 b.cyl(v(0,12.347),6.391,.766,brass,12,.431);
 b.orb(v(0,12.857),6.178,6.849,6.178,green,16,8,.452,true,.54);
 for(let i=0;i<8;i++){
   let a=TAU*i/8;
   b.cyl(v(6.041*cos(a),10.172,6.043*sin(a)),.386,4.726,bronze,8,.387);
   b.hoop(v(0,12.818),v(cos(a),0,sin(a)),6.287,.118,brass,16,5,.54,0,PI);
 }
 b.cyl(v(0,18.832),3.074,1.266,bronze,12,.514,1.855);
 b.cyl(v(0,20.854),1.396,3.546,light,8,-.668);
 b.cyl(v(0,24.49),2.543,4.157,green,8,.355,.218,false);
 b.orb(v(0,26.648),.602,.71,.608,gold,8,4,.551);
 b.cyl(v(0,28.636),.147,3.146,brass,6,.457,.041);
 for(let k of [-1,1]){
   b.block(v(k*5.404,-1.462,6.159),1.534,19.597,1.816,clay);
   for(let y of [-8.987,-.849,4.084,7.114])b.block(v(k*5.477,y,6.311),2.024,.612,2.031,sand);
   b.cyl(v(k*5.296,9.251,5.547),1.653,4.168,green,8,.383,.046,false);
   for(let j=0;j<3;j++){
     b.block(v((j-1)*3.047,-4.746,6.417*k),2.287,13.54,.219,rust);
     b.block(v((j-1)*3.047,-4.746,6.649*k),1.704,12.641,.274,light,-.58);
     b.block(v((j-1)*3.047,-4.746,6.832*k),.178,12.663,.247,deep,.423);
     b.block(v(5.754*k,-5.39,(j-1)*3.482),.163,12.714,1.832,deep,.357);
     for(let s=0;s<3;s++)b.block(v(k*5.97,-9.447+s*4.161,(j-1)*3.482),.221,2.577,1.318,honey,-.588);
   }
 }
 for(let y of [1.977,-1.067,-6.097,-11.468])b.block(v(0,y,0),12.36,.451,13.864,sand);
 return b;
}
function chimney(){
 const b=new Shape();
 b.cyl(v(0,-22),3.752,44,brick,12,.142,1.718,false);
 for(let i=0;i<7;i++)b.cyl(v(0,-1.049-i*5.971),1.924+i*.27,1.329,i%2===0?cream:rust,12,.223);
 b.cyl(v(0,-.406),2.229,1.177,soot,12,.433);
 b.hoop(v(0,.182),axisY,2.113,.229,brass,16,6,.391);
 return b;
}
function undercroft(){
 const b=new Shape();
 b.block(v(0,-36.479,-6.74),119,65.311,14,0x5a302a);
 b.block(v(0,-4.84),121,2.123,2.964,clay);
 b.block(v(0,-3.226),122.56,1.173,4.636,sand);
 b.block(v(0,-1.723),122,1.569,4.073,deep);
 for(let j=0;j<9;j++){
   const x=(j-4)*13.251;
   b.block(v(x,-26.781,.355),9.314,32.136,.331,deep);
   const R=4.653;
   b.rod(v(x,-10.834,.115),v(x,-10.834,.567),R,deep,16,.13);
   wheelArch(b,x,-10.834,-.666,R,.916,sand,12,R,1.369);
   for(let s of [-1,1]){
     b.block(v(x+s*R,-28.659,.912),.926,35.846,1.176,clay);
     b.block(v(x+s*R,-10.711,.929),1.664,1.209,1.91,honey);
     b.cyl(v(x+s*2.669,-20.773,1.277),.365,21.393,copper,8,.472);
   }
   b.block(v(x,-6.344,1.117),1.426,2.212,1.585,cream);
   for(let i=0;i<4;i++)b.block(v(x,-18.554-4.772*i,.821),10.333,.667,1.271,brass,.397);
 }
 return b;
}
function viaduct(land,from,to){
 const b=new Shape(),r=land.route;
 for(let t=from;t<to;t+=3){
   const a=r.frame(t),c=r.frame(t+3);
   const span=(x,y,w,h,col)=>{
     const pts=f=>[f.xyz(x-w/2,y-h/2),f.xyz(x-w/2,y+h/2),f.xyz(x+w/2,y+h/2),f.xyz(x+w/2,y-h/2)];
     b.band(pts(a),pts(c),col,.429);
   };
   span(0,-1.124,6.878,.773,deep);
   if(t<0)span(0,-.712,5.683,.511,soot);
   for(let s of [-1,1]){
     span(3.503*s,-1.199,.304,1.087,green);
     span(3.528*s,-.599,.514,.188,brass);
     span(3.431*s,-3.819,.425,.413,iron);
     b.bar(a.xyz(3.43*s,-3.884),c.xyz(3.43*s,-1.471),.336,.238,leaf,.377);
     b.bar(a.xyz(3.43*s,-3.819),a.xyz(3.43*s,-1.31),.296,.371,copper,.438);
     b.rod(a.xyz(s*3.269,-.562),a.xyz(s*3.269,.211),.073,gold,6,.453);
     b.orb(a.xyz(s*3.269,.235),.173,.166,.176,lemon,6,4,-.932);
   }
   if(t%15===0){
     b.bar(a.xyz(-3.626,-3.849),a.xyz(3.626,-3.849),.596,.527,iron,.381);
     b.cyl(place(a.p,0,-41.7,0),1.997,76.315,brick,10,.113,1.476);
     b.cyl(place(a.p,0,-5.02,0),1.921,2.05,sand,10,.136,2.869);
   }
 }
 b.mesh(land.view.surface,land.ground);
}
export function* cityOfCopper(land){
 const r=rng(3328+land.seed);
 const b=new Shape(),chimneys=[];
 // Below the platforms a second city descends into warm haze.
 b.block(v(0,-76,-201),1123,8,1358,0x925e45);
 b.block(v(0,-41,-192),2*outer-1.5,70.62,430,0x572c28);
 b.mesh(land.view.surface,land.ground);
 for(let [d,a] of [[edge,0],[end,PI]])land.put('arches below',undercroft,world(0,0,d),v(order,1,1),a);
 viaduct(land,-72,0);viaduct(land,408,468);
 yield;
 for(let s of [-1,1]){
   for(let k of [-1,1]){
     const d=s===1?end:edge;
     for(let [dx,dz,y,q] of [[32.66,2.378,5.114,1.458],[55.61,1.92,3.472,1.136],[24.988,44.672,-7.5,1.13],[37.984,98.747,-8.857,1.641],[61.47,51.713,1.942,1.443],[61.55,169.41,1.473,1.746],[103.441,46.11,7.423,1.88]]){
       let x=k*dx;
       land.put('cupola',tower,world(x,y,d+s*dz),q,0);
     }
     for(let j=0;j<14;j++){
       let d1=d+s*(21+j*19)+r(-2.054,2.054);
       for(let i=0;i<10;i++){
         let x=k*(20.816+20.644*i)+r(-1.362,1.369),t=r.int(0,5);
         let y=r(-37.4,-17.9)+i*2.067,jitter=r(-3.02,3.023);
         if(i===0)y-=6.717;
         land.put('terrace'+t,()=>terrace(t),world(x,y,d1+jitter),v(r(.811,1.1),1.377,r(.761,1.126)),r.pick([0,PI*.5,PI]));
         if(i===1&&j%3===2||i>1&&r()<.112){
           let h=y+r(19.91,38.11),p=world(x,h,d1+jitter);
           land.put('stack',chimney,p,r(.881,1.232));chimneys.push(p);
         }
       }
     }
     yield;
   }
 }
 packet(land,6,-12.118,59.113,102,1.173,PI+.057,6.68,0,.197);
 yield;
 packet(land,7,-15.133,62.816,318,.98,-.05,7.468,1,12.6);
 packet(land,0,-49.933,31.711,475.468,1.211,.053,4.541,0);
 packet(land,1,49.793,39.051,504.552,.943,PI-.127,3.722,1);
 packet(land,2,-42.166,72.321,583.218,1.466,.462,4.081,1);
 packet(land,3,47.114,102.713,629.36,1.792,PI-.173,6.068,0);
 packet(land,4,-74.691,42.882,-57.603,.951,.517,4.366,1);
 packet(land,5,65.917,52.623,-65.213,1.082,PI+.112,2.578,0);
 yield;
 land.ornaments.push(({age},lights,steam)=>{
   if(age>-.059&&age<18.477)return;
   const cam=land.view.camera.position;
   let count=0;
   for(let p of chimneys){
     if(p.z>cam.z+12||cam.distanceToSquared(p)>17821)continue;
     for(let j=0;j<5;j++){
       const t=mod(.331*age+p.x+j*.196,1);
       const q=place(p,-11.716*t*t,21.734*t,.453*t);
       steam.add(q,3.521+13.83*t,5.29+15.752*t,0xffdfb8,.666*(1.-t),j*.119,t);
     }
     if(++count===5)break;
   }
 });
}

