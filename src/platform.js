import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {level,lip} from './concourse.js';
import {busy} from './porters.js';
import {material} from './render.js';
import {girder} from './steel.js';

export function occlusion(view){
 return material(view.u,`
 attribute vec2 radius;
 varying vec2 st;varying float vanish;
 void main(){
   vec3 q=position;
   q.xz+=radius*uv;
   st=uv;
   vanish=(1.-smoothstep(24.,51.,distance(cameraPosition,q)))*step(.62,cameraPosition.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
 }
 `,`
 varying vec2 st;varying float vanish;
 void main(){
   float t=dot(st,st);
   gl_FragColor=vec4(.111,.067,.083,(1.-smoothstep(.04,.976,t))*.438*vanish);
 }
 `,{transparent:true,forceSinglePass:true,depthWrite:false});
}
export function castShadows(land){
 const items=land.pads,n=items.length;
 const geometry=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(n*12),3);
 position.setUsage(T.DynamicDrawUsage);
 const uv=[],index=[],radius=[];
 for(let i=0;i<n;i++){
   const j=i*4;index.push(j,j+1,j+2,j+2,j+3,j);
   uv.push(1,1,-1,1,-1,-1,1,-1);
   const [,rx,rz]=items[i];
   for(let q=0;q<4;q++)radius.push(rx,rz);
 }
 geometry.setIndex(index);
 geometry.setAttribute('position',position);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('radius',new T.Float32BufferAttribute(radius,2));
 const mesh=new T.Mesh(geometry,land.view.stationFX.soot);
 mesh.frustumCulled=false;mesh.renderOrder=2;land.atmos.add(mesh);
 land.updaters.push(()=>{
   for(let i=0;i<n;i++){
     let p=items[i][0];
     for(let k=0;k<4;k++)position.setXYZ(i*4+k,p.x+.042,p.y<-1?-500:level+.017,p.z-.036);
   }
   position.needsUpdate=true;
 });
}
function lampPost(small=false){
 const b=new Shape();
 if(small){
   b.cyl(v(0,.463),.473,.974,green,6,.365,.227);
   b.cyl(v(0,2.731),.163,4.559,iron,5,.37,.12);
   b.block(v(0,4.322),2.547,.188,.159,brass,.422);
   for(let k of [-1,0,1]){
     b.cyl(v(k*1.182,k===0?5.57:5.021),.434,.773,shine,6,-1,.361);
     b.cyl(v(k*1.182,k===0?6.057:5.504),.362,.389,green,6,.476,.051);
   }
   return b;
 }
 for(let [y,r,h,r2,c] of [[.118,.523,.223,.523,deep],[.342,.432,.237,.391,green],[.671,.324,.588,.244,iron],[1.024,.302,.156,.312,brass],[1.333,.243,.436,.158,green],[2.941,.147,3.17,.107,iron],[4.348,.224,.286,.199,brass],[4.578,.158,.346,.168,green]])b.cyl(v(0,y),r,h,c,8,.442,r2);
 for(let k of [-1,1]){
   b.rod(v(.106*k,3.262),v(.977*k,4.217),.065,green,6,.353);
   b.hoop(v(.522*k,4.043,.014),axisZ,.281,.042,gold,10,4,.444);
   b.rod(v(0,4.351),v(k*1.291,4.351),.093,brass,6,.441);
 }
 for(let j=-1;j<=1;j++){
   let x=1.182*j,a=j===0?.56:0;
   b.cyl(v(x,4.448+a),.157,.339,green,8,.406,.403);
   b.cyl(v(x,4.659+a),.429,.128,gold,8,.624);
   b.orb(v(x,5.017+a),.398,.443,.398,shine,10,6,-.984);
   b.cyl(v(x,5.447+a),.375,.21,green,8,.489,.124);
   b.orb(v(x,5.673+a),.11,.194,.11,gold,6,4,.556);
 }
 b.cyl(v(0,4.73),.139,.596,brass,8,.412);
 return b;
}
function timberSeat(){
 const b=new Shape();
 for(let k=0;k<4;k++){
   b.block(v(0,.594,-.305+k*.19),3.917,.117,.165,k%2?0x853a1d:0xa8542b,.412);
   b.block(v(0,.781+.19*k,-.383-k*.036),3.917,.158,.107,k%2?0x924525:0xb85d29,.394);
 }
 for(let s of [-1,1]){
   const x=1.628*s;
   for(let z of [-.266,.181])b.rod(v(x,0,z*1.281),v(x,.547,z),.077,iron,6,.433);
   b.hoop(v(x,.672,-.017),axisX,.296,.071,green,12,5,.41);
   b.bar(v(x,.481,-.403),v(x,.486,.321),.123,.137,deep,.39);
   b.bar(v(x,.327,-.445),v(x,1.473,-.611),.123,.122,green,.447);
   b.block(v(x,.987,-.021),.15,.128,.632,brass,.475);
 }
 return b;
}
function suitcase(b,p,w,h,d,color){
 b.block(p,w,h,d,color,.244);
 b.block(place(p,0,h*.213,0),w+.017,.036,d+.013,soot,.351);
 for(let k of [-1,1]){
   b.block(place(p,w*k*.317,0,0),.081,h+.039,d+.057,0x512923,.274);
   b.block(place(p,w*k*.317,h*.189,d*.5+.029),.111,.153,.039,gold,.594);
   b.block(place(p,k*w*.111,h*.58,0),.061,.149,.051,bronze,.39);
 }
 b.block(place(p,0,h*.58+.06,0),w*.261,.047,.061,bootTrim,.37);
 b.block(place(p,0,.021,d*.5+.021),.192,.127,.031,honey,.47);
}
const bootTrim=0x4d261c;
function cases(mode){
 const b=new Shape();
 if(mode===0){
   suitcase(b,v(0,.377,0),1.259,.722,.721,0x8c3d1d);
   suitcase(b,v(.121,1.027,.009),.873,.522,.642,bronze);
   suitcase(b,v(-.956,.292,.04),.561,.556,.651,leaf);
 }else{
   suitcase(b,v(.467,.496,.13),.851,.941,.664,red);
   b.cyl(v(-.434,.449),.379,.819,cream,12,.197);
   b.cyl(v(-.434,.843),.407,.124,copper,12,.363);
   b.cyl(v(-.434,.226),.39,.081,brass,12,.442);
 }
 return b;
}
function cart(){
 let b=new Shape();
 b.block(v(0,.557),2.945,.237,1.237,bronze,.473);
 for(let x of [-.944,.944])for(let z of [-.558,.558]){
   const p=v(x,.328,z);b.hoop(p,axisZ,.251,.072,black,10,4);
   b.rod(place(p,0,0,-.122),place(p,0,0,.122),.137,gold,6,.447);
 }
 for(let k of [-1,1])b.rod(v(-1.317,.577,.529*k),v(-1.679,1.577,.529*k),.069,deep,6,.437);
 b.rod(v(-1.679,1.577,-.529),v(-1.679,1.577,.529),.079,green,8,.458);
 suitcase(b,v(-.557,1.028),1.521,.679,.947,copper);
 suitcase(b,v(-.614,1.721),1.006,.617,.858,green);
 suitcase(b,v(.811,1.264),1.018,1.162,.946,wine);
 b.block(v(0,.711,.616),2.921,.136,.121,gold,.48);
 return b;
}
function fern(){
 const b=new Shape();
 for(const [y,r,h,r2,c] of [[.119,.517,.226,.418,deep],[.354,.371,.41,.261,green],[.68,.336,.397,.649,green],[.918,.638,.151,.677,brass],[1.026,.647,.126,.661,iron]])b.cyl(v(0,y),r,h,c,10,.368,r2);
 b.cyl(v(0,1.089),.597,.047,soot,10,.168);
 b.cyl(v(0,1.414),.167,.702,bronze,7,.168,.108);
 for(let j=0;j<16;j++){
   let a=2.406*j,r=1.235-.59*hash(j,11),h=1.61+1.69*hash(j,6);
   const p=(t,w=0)=>turn(v(r*t,1.454+(h-1.454)*t+sin(t*PI)*.586,w),a);
   const c=[0x4c913e,0x16713e,0x4c9c69,0x72ae3e][j%4];
   for(let i=0;i<5;i++){
     let t=i/5,q=(i+1)/5,L=sin(t*PI)*.228,Q=sin(q*PI)*.228;
     b.quad(p(t,-L),place(p(t),0,.076,0),place(p(q),0,.076,0),p(q,-Q),c,.157);
     b.quad(p(t,L),place(p(t),0,.076,0),place(p(q),0,.076,0),p(q,Q),tint(c,.719),.137);
   }
 }
 return b;
}


function booth(which){
 const b=new Shape(),c=which%2?green:wine;
 b.block(v(0,.314),4.464,.638,2.946,deep,.318);
 b.block(v(0,2.289),4.285,3.595,2.74,c,.383);
 for(let k of [-1,1]){
   b.block(v(0,2.444,k*1.37),4.021,2.186,.066,black);
   b.block(v(0,2.486,k*1.433),3.797,1.962,.083,light,-.394);
   b.block(v(2.15*k,2.185),.171,3.278,2.33,brick,.321);
   for(let i=-1;i<=1;i++)b.block(v(i*.936,2.455,k*1.557),.089,2.033,.201,green,.457);
   b.block(v(0,1.346,1.45*k),4.436,.155,.582,brass,.493);
   for(let j of [-1,1]){
     b.cyl(v(2.063*k,2.362,1.308*j),.153,3.893,green,8,.463);
     for(let y of [.719,1.263,3.504,4.042])b.cyl(v(2.063*k,y,1.308*j),.216,.169,brass,8,.56);
   }
 }
 for(let [y,w,h,l,color] of [[.088,4.502,.176,3.046,brass],[.562,4.423,.13,3.049,brass],[3.533,4.63,.143,3.127,deep],[3.951,4.781,.794,3.227,bronze],[4.389,4.949,.133,3.466,gold],[4.53,5.256,.256,3.759,green]])b.block(v(0,y),w,h,l,color,.437);
 for(let k of [-1,1]){
   b.quad(v(2.556*k,4.642,-1.856),v(1.58*k,5.214,-.832),v(1.58*k,5.214,.832),v(2.556*k,4.642,1.856),leaf,.416);
   b.quad(v(-2.556,4.642,1.856*k),v(-1.58,5.214,.832*k),v(1.58,5.214,.832*k),v(2.556,4.642,1.856*k),green,.437);
 }
 b.block(v(0,5.223),3.353,.179,1.836,brass,.454);
 b.block(v(0,5.413),2.973,.305,1.583,light,-.731);
 b.block(v(0,5.587),3.235,.129,1.834,deep,.421);
 for(let k=0;k<13;k++){
   const x=(k-6)*.367;
   b.block(v(x,3.414,1.726),.374,.198,.537,k%2?cream:c,.324);
   b.cyl(v(x,3.315,1.921),.19,.136,k%2?cream:c,7,.174,.16);
 }
 // Printed books, waiting-room tea urns and ticket windows.
 if(which===0||which===2){
   let r=rng(547+which);
   const covers=[red,green,honey,rust,navy,sky,clay,chalk];
   for(let y of [1.57,2.293,2.979]){
     b.block(v(0,y,1.622),3.884,.063,.343,bootTrim);
     for(let j=0;j<19;j++){
       let h=r(.19,.501);
       b.block(v((j-9)*.193,y+h*.5,1.624),.161,h,.192,r.pick(covers),.138);
       b.block(v((j-9)*.193,y+h*.614,1.722),.147,.028,.034,gold,.289);
     }
   }
 }else{
   b.block(v(0,2.216,1.568),3.931,.098,.104,c,.244);
   for(let x of [-1.373,1.373]){
     b.block(v(x,1.849,1.712),.476,.575,.274,bronze,.381);
     b.cyl(v(x,2.229,1.781),.091,.195,black,8,.241);
     b.orb(v(x,2.332,1.768),.142,.082,.14,gold,8,4,.496);
   }
   b.orb(v(-.41,1.803,1.45),.379,.43,.218,navy,8,4,.154);
   b.orb(v(-.41,2.275,1.476),.222,.259,.19,honey,8,5,.197);
   b.cyl(v(-.41,2.476,1.531),.247,.143,navy,8,.295);
 }
 return b;
}
function numberBoard(){
 let b=new Shape();
 for(let [y,r,h,c] of [[.267,.311,.54,deep],[.681,.214,.371,gold],[2.404,.093,3.761,green],[3.087,.139,.226,brass],[4.362,.157,.386,brass]])b.cyl(v(0,y),r,h,c,8,.415);
 b.block(v(0,3.423),1.816,1.932,.217,bronze,.377);
 b.block(v(0,3.424,.119),1.719,1.847,.096,gold,.517);
 b.block(v(0,4.415),2.046,.083,.445,iron,.41);
 b.orb(v(0,4.657),.152,.209,.153,lemon,8,4,-.883);
 return b;
}
function listings(){
 let b=new Shape();
 for(let k of [-1,1]){
   b.cyl(v(k*1.949,1.937),.116,3.871,iron,8,.421);
   b.cyl(v(k*1.949,.281),.249,.568,green,8,.433);
   b.cyl(v(k*1.949,1.071),.153,.114,gold,8,.572);
 }
 b.block(v(0,2.64),5.13,3.072,.309,green,.391);
 b.block(v(0,2.64,.206),5.019,2.971,.147,brass,.526);
 b.block(v(0,4.238),5.398,.167,.661,deep,.447);
 b.block(v(0,4.299),5.57,.112,.678,brass,.496);
 for(let j=-1;j<2;j++){
   b.block(v(j*1.695,4.087,.516),.861,.146,.911,green,.388);
   b.block(v(j*1.695,3.949,.849),.654,.157,.181,lemon,-.967);
 }
 return b;
}
function enamelBoard(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.cyl(v(k*2.033,1.315),.087,2.63,iron,8,.381);b.cyl(v(k*2.033,.453),.153,.903,green,8,.341);
   b.cyl(v(k*2.033,2.595),.176,.166,gold,8,.419);
   b.orb(v(k*2.033,2.775),.153,.206,.147,gold,8,4,.582);
 }
 b.block(v(0,1.963),4.884,1.118,.17,brass,.449);
 return b;
}


export function* amenities(land){
 const r=rng(land.seed+9),placePrint=(name,p,a,x,y,z,w,h,angle=0)=>{
   land.painter.type(name,p.clone().add(turn(v(x,y,z),a)),w,h,a+angle);
 };
 const lamp=(x,d,a=0)=>{
   const p=world(x,level,d);
   land.put('lamps',lampPost,p,1,a);land.put('distant lamp',()=>lampPost(true),p,1,a);
   land.pads.push([p,.947,.995]);
   for(let j=-1;j<=1;j++){
     const q=p.clone().add(turn(v(j*1.182,j===0?5.58:5.01,.324),a));
     land.sconces(q,light,j===0?4.257:3.154,.687,.148);
   }
 };
 const board=(x,d,a,n)=>{
   let p=world(x,level,d);
   land.put('station post',numberBoard,p,1,a);
   for(let k of [0,PI])placePrint('platform'+n,p,a+k,0,3.423,.181,1.642,1.761);
   land.sconces(place(p,0,4.662,.173),light,2.32,.521);
   land.pads.push([p,.681,.631]);
 };
 const shop=(x,d,a,n)=>{
   const p=world(x,level,d);
   land.put('merchant'+n,()=>booth(n),p,1,a);
   for(let k of [0,PI])placePrint('shop'+n,p,a+k,0,3.959,1.632,4.573,.682);
   for(let k of [-1,1])placePrint('poster'+((n+(k>0?1:2))%3),p,a,k*2.252,2.196,0,1.862,2.976,PI*.5*k);
   land.sconces(p.clone().add(turn(v(0,2.841,1.919),a)),lemon,5.538,.285,.0);
   land.pads.push([p,2.932,3.287]);
 };
 const departures=(x,d,a)=>{
   const p=world(x,level,d);
   land.put('destinations',listings,p,1,a);
   placePrint('departures',p,a,0,2.641,.29,4.879,2.868);
   for(let j=-1;j<=1;j++)placePrint('poster'+(j+1),p,a+PI,1.616*j,2.641,.18,1.544,2.619);
   land.pads.push([p,1.293,2.241]);
 };
 const sign=(x,d,a)=>{
   let p=world(x,level,d);
   land.put('station panel',enamelBoard,p,1,a);
   for(let k of [0,PI])placePrint('station',p,a+k,0,1.962,.111,4.807,1.042);
 };
 const goods=(x,d,a,n)=>{
   if(busy(d))return;
   const p=world(x,level,d);
   if(n===0)land.put('bench',timberSeat,p,1,a);
   else if(n===1)land.put('trolley',cart,p,1,a);
   else if(n===2)land.put('kentia',fern,p,r(.737,1.026),a);
   else land.put('trunks'+n,()=>cases(n-3),p,1,a);
   land.pads.push([p,n<2?1.126:1.15,n===0?2.734:n===1?1.808:1.138]);
 };
 for(const side of [-1,1]){
   const k=side,angle=k>0?-1.153:1.037;
   for(let i=0;i<24;i++){
     const d=edge+bay*i+1.96;
     const x=t=>land.route.atZ(-t).x;
     const coord=(z,w)=>side<0?max(-13.991,x(z)-w):min(13.779,x(z)+w);
     const main=d+8.4;
     const wide=side<0?x(main)>-3.249:x(main)<.122;
     const narrow=side<0?x(main)<-4.298:x(main)>1.561;
     const base=z=>k>0?max(13.258,min(14.559,x(z)+12.951)):coord(z,9.622);
     const row=z=>coord(z,9.778);
     if(!busy(d)&&d<end-7){
       lamp(base(d),d,k*1.458);
       if(i%3!==0)goods(base(d+1.55),d+1.542,0,2);
     }
     if(i%3===0&&!busy(d+4.416))board(base(d+4.416),d+4.416,angle*.411,k<0?0:5);
     else if(!busy(d+4.37))goods(row(d+4.37),d+4.37,angle+.311*k,i%2===0?1:3);
     if(!busy(main)&&abs(main-clockZ)>7&&abs(main-overpass)>6){
       let offset=side<0?-12.541:13.091;
       const code=(i+(k>0?3:0))%6;
       if(wide&&(code===0||code===3||code===1)){
         shop(offset,main,-side*PI/2,mod(i+(k>0?1:0),4));
       }else if(!narrow&&(code===2||code===4)){
         departures(offset,main,side>0?-.975:.888);
       }else if(code===5){
         sign(row(main),main,-k*1.171);
       }else{
         goods(row(main),main,-k*1.55,0);
       }
     }
     if(!busy(main+4.279)&&main+4.27<end-3){
       const z=main+4.279;
       goods(row(z),z,k*1.073,r.pick([1,2,2,3,4]));
       if(wide&&i%2!==0)goods(k*13.623,z+.266,-k*PI/2,0);
     }
     if(i%3===0){
       const outer=k*36.031;
       if(i%2)shop(outer,main,-k*PI/2,(i>>1)%4);
       else sign(outer,main,-k*1.331);
       lamp(k*36.428,d,k*1.442);
       board(k*36.488,d+5.038,-k*.68,k<0?1:3);
     }
     if(i%4===0)yield;
   }
 }
}

