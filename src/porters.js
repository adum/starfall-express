import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {material} from './render.js';
import {level,lip} from './concourse.js';

// Rest-pose meshes and one per-vertex bone index. Each outfit is shared by
// everyone wearing it, including independent stride, glance and wave phases.
const jacket=0xe412cc,skin=0xeeaa73,boot=0x281d21,hair=0x35201d,satin=0x9b2766;
function traveller(outfit){
 const woman=outfit===1||outfit===3,driver=outfit===2,lad=outfit===4;
 const b=new Shape(),bone=[];
 let start=0;
 function tag(n){
   while(start<b.count){
     const i=start*4,c=b.ink[i]*65536+b.ink[i+1]*256+b.ink[i+2];
     const swatch=c===jacket?1:c===skin?2:c===hair?3:c===satin?4:0;
     bone.push(n,swatch);start++;
   }
 }
 const goldTrim=driver?gold:woman?ivory():0x956736;
 function ivory(){return 0xf6daaa}
 const fabric=driver?navy:jacket;
 // Waistcoat and collar
 b.cyl(v(0,1.077),.232,.429,fabric,8,.174,.281);
 b.cyl(v(0,1.312),.277,.143,fabric,8,.199,.115);
 b.cyl(v(0,1.379),.127,.18,skin,8,.143);
 b.cyl(v(0,1.363),.185,.075,cream,8,.123,.146);
 b.tri(v(-.119,1.352,.196),v(.119,1.352,.196),v(0,1.117,.291),chalk,.191);
 b.bar(v(0,1.307,.229),v(0,1.087,.292),.05,.036,driver?gold:woman?red:rust,.21);
 for(let j=0;j<3;j++)b.block(v(.028,1.128-j*.087,.261-j*.014),.034,.034,.033,driver?gold:gilt,.427);
 if(woman){
   b.cyl(v(0,.594),.416,.753,jacket,12,.199,.214,false);
   b.cyl(v(0,.289),.428,.052,satin,12,.286,.422);
   b.cyl(v(0,.222),.446,.068,cream,12,.074,.432);
   b.cyl(v(0,1.056),.254,.095,satin,10,.279);
   b.orb(v(0,.991,-.247),.216,.16,.181,satin,6,4,.176);
 }else{
   b.cyl(v(0,.881),.288,.249,fabric,8,.14,.235);
   b.cyl(v(0,1.012),.251,.054,driver?gold:boot,8,.336);
   b.block(v(0,1.011,.255),.109,.068,.047,brass,.513);
   if(!lad&&!driver)b.block(v(0,.75,-.165),.384,.344,.15,fabric,.183);
 }
 if(lad){
   b.block(v(0,1.09,-.271),.381,.496,.236,rust,.292);
   b.block(v(0,1.119,-.402),.391,.154,.057,brass,.383);
 }
 tag(0);
 b.orb(v(0,1.613,.024),.214,.235,.211,skin,10,7,.108);
 b.orb(v(0,1.675,-.069),.231,.218,.198,hair,8,5,.163);
 for(let k of [-1,1]){
   b.orb(v(.073*k,1.631,.216),.026,.038,.016,black,5,3,.095);
   b.orb(v(.202*k,1.552,.021),.048,.071,.046,skin,5,3,.124);
   b.orb(v(.18*k,1.711,.039),.066,.092,.105,hair,5,3,.146);
   if(woman)b.orb(v(.163*k,1.565,-.085),.082,.132,.109,hair,6,3,.165);
 }
 b.orb(v(0,1.567,.228),.036,.039,.034,skin,5,3,.139);
 b.bar(v(-.057,1.508,.205),v(.047,1.506,.206),.018,.017,0x8c3225,.073);
 if(outfit===0||outfit===5){
   if(outfit===5){
     for(let s of [-1,1])b.rod(v(0,1.542,.222),v(s*.132,1.518,.217),.034,hair,5,.1,.019);
   }
   b.cyl(v(0,1.802),.306,.055,black,12,.329);
   if(outfit===0){
     b.cyl(v(0,1.969),.209,.324,black,12,.191,.238);
     b.cyl(v(0,1.876),.227,.083,satin,12,.278);
   }else b.orb(v(0,1.835),.226,.194,.226,black,10,4,.252);
 }else if(woman){
   b.cyl(v(0,1.815,.038),.399,.051,outfit===1?cream:jacket,12,.216);
   b.cyl(v(0,1.911,.021),.264,.165,outfit===1?honey:jacket,10,.248,.211);
   b.cyl(v(0,1.861,.021),.279,.066,satin,10,.247);
   b.orb(v(-.238,1.92,.139),.107,.092,.1,red,6,4,.217);
   b.rod(v(-.215,1.947,.113),v(-.366,2.154,.045),.041,cream,6,.121,.068);
 }else{
   b.cyl(v(0,1.836),.239,.185,driver?navy:jacket,10,.265,.285);
   b.cyl(v(0,1.78),.243,.064,driver?gold:lemon,10,.451);
   b.cyl(v(0,1.77,.131),.226,.044,black,8,.292);
   b.block(v(0,1.862,.264),.09,.094,.028,gold,.492);
 }
 tag(1);
 for(let k of [-1,1]){
   const p=(x,y,z=0)=>v(x*k,y,z);
   b.rod(p(.136,.836),p(.144,.167,.012),woman?.083:.109,driver?navy:slate,7,.131,woman?.056:.081);
   b.orb(p(.15,.109,.092),.112,.106,.196,boot,7,4,.262);
   tag(k*2);
   b.orb(p(.281,1.256),.123,.134,.122,fabric,7,4,.237);
   b.rod(p(.284,1.25),p(.363,.761,.061),.102,fabric,8,.221,.077);
   b.rod(p(.358,.833,.052),p(.37,.763,.062),.087,goldTrim,8,.296,.086);
   b.orb(p(.372,.705,.076),.089,.107,.084,woman?cream:skin,7,4,.109);
   if(k<0&&!woman&&!lad){
     for(let s of [-1,1])b.block(p(.372,.622,.088+s*.091),.039,.188,.038,bronze,.437);
     b.block(p(.376,.428,.081),.211,.33,.516,driver?0x764023:rust,.295);
     for(let s of [-1,1])b.block(p(.376,.428,.081+s*.152),.226,.354,.033,gold,.442);
   }
   tag(3*k);
 }
 const g=b.geometry();g.setAttribute('rig',new T.Float32BufferAttribute(bone,2));return g;
}
export function porterPaint(view){
 return material(view.u,`
 uniform mat4 shadowMatrix;uniform vec4 meridian;
 attribute vec2 rig;
 attribute vec4 orbit;
 attribute vec4 cloth;
 attribute vec4 ink;
 varying vec4 hue;
 varying vec3 P,N,shadowUV;
 mat2 roll(float a){
   float c=cos(a),s=sin(a);return mat2(c,s,-s,c);
 }
 void main(){
   float t=meridian.x;
   float phase=orbit.x;
   float walk=orbit.z;
   float k=sign(rig.x);
   float p=abs(rig.x);
   float age=t-orbit.w;
   float wave=orbit.y*smoothstep(-1.37,-.41,age)*(1.-smoothstep(.741,1.729,age));
   wave=max(wave,orbit.y*meridian.z*.97*(1.-smoothstep(14.,52.,abs(meridian.y-orbit.w*18.))));
   float rhythm=t*7.51+phase;
   float step=sin(rhythm)*walk;
   float idle=sin(t*2.27+phase);
   vec3 q=position,n=normal;
   if(p==1.){
     float swivel=.393*sin(.899*t+phase)+.15*idle;
     mat2 r=roll(swivel);
     q.xz=r*q.xz;n.xz=r*n.xz;
     q.y+=.025*idle;
   }
   if(p==2.){
     mat2 r=roll(k*.411*step);
     q.y-=.823;
     q.yz=r*q.yz;n.yz=r*n.yz;
     q.y+=.823;
   }
   if(p==3.){
     vec3 pivot=vec3(k*.274,1.272,.006);
     q-=pivot;
     mat2 swing=roll(-k*.517*step-.207*(1.-walk)-.11*idle);
     q.yz=swing*q.yz;n.yz=swing*n.yz;
     mat2 raise=roll(k>0.?wave*(2.218+.397*sin(10.733*t+phase)):.0);
     q.xy=raise*q.xy;n.xy=raise*n.xy;
     q+=pivot;
   }
   q.y+=walk*.039*(.42+sin(2.*rhythm))+.012*idle*smoothstep(.512,1.298,q.y);
   q.x+=.032*sin(t*1.556+phase)*q.y;
   hue=ink;
   if(rig.y==1.)hue.rgb=cloth.rgb;
   if(rig.y==2.)hue.rgb=mix(vec3(.445,.213,.144),vec3(1.,.784,.611),cloth.a);
   if(rig.y==3.)hue.rgb=mix(vec3(.127,.069,.056),vec3(.53,.283,.144),fract(phase*.472));
   if(rig.y==4.)hue.rgb=mix(vec3(.848,.559,.251),cloth.bgr,.488);
   vec4 w=vec4(q,1.);
   #ifdef USE_INSTANCING
     w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   P=w.xyz;N=normalize(n);shadowUV=(shadowMatrix*w).xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }
 `,view.surface.fragmentShader);
}


const cloths=[wine,0x225155,navy,0x833834,0x37435e,0xb67e43,0x724177,0x2b786e,0x4f2d23,0x313348,0xbd4834,0x9e6434,0x442545];
function gather(land,list,kind){
 const g=traveller(kind);
 const mesh=new T.InstancedMesh(g,land.view.stationFX.visitors,list.length);
 const info=new T.InstancedBufferAttribute(new Float32Array(list.length*4),4);
 const colors=new T.InstancedBufferAttribute(new Float32Array(list.length*4),4);
 g.setAttribute('orbit',info);g.setAttribute('cloth',colors);
 const buffers=[mesh.instanceMatrix,info,colors];
 for(let b of buffers)b.setUsage(T.DynamicDrawUsage);
 const mat=new T.Matrix4();
 mesh.frustumCulled=false;mesh.userData.mobile=true;
 const cutoff=land.view.preview?68:92;
 mesh.select=(frustum,eye,limit)=>{
   let shown=0,far=min(limit,cutoff);
   for(let q of list){
     let p=q.sphere.center;
     if(p.distanceToSquared(eye)>far*far||!frustum.intersectsSphere(q.sphere))continue;
     mat.makeRotationY(q.angle).scale(q.scale);
     mat.setPosition(p.x,level+.008,p.z);
     mesh.setMatrixAt(shown,mat);
     let c=q.col;
     colors.setXYZW(shown,(c>>16)/255,(c>>8&255)/255,(c&255)/255,q.tone);
     info.setXYZW(shown,q.phase,q.wave,q.walk,q.t);
     shown++;
   }
   mesh.count=shown;mesh.visible=!!shown;
   if(shown)for(let b of buffers){
     b.clearUpdateRanges();b.addUpdateRange(0,shown*b.itemSize);b.needsUpdate=true;
   }
 };
 land.ground.add(mesh);
}
export const busy=d=>abs(d-clockZ+1.31)<4.12||abs(d-overpass)<3.71||d<edge+3.3||d>end-6.51;
export function* porters(land){
 const r=rng(land.seed+8612),walkers=[],guests=Array.from({length:6},()=>[]);
 function stand(kind,x,d,yaw,side,walk=0,mark=0){
   const p=world(x,1.657,d);
   const h=kind===4?r(.616,.788):r(.877,1.056);
   const waving=!walk&&(kind===4||kind===2||r()<.557);
   const q={angle:yaw,scale:v(h*r(.933,1.07),h,h),phase:r(0,36),wave:+waving,walk:+!!walk,d,mark,side,
    t:land.route.atZ(-d).s/18+r(-.449,.615),col:kind===4?r.pick([gold,red,leaf,blue]):r.pick(cloths),tone:r(.057,.983),sphere:new T.Sphere(p,1.64)};
   guests[kind].push(q);
   land.pads.push([p,.87*h,.879*h]);
   if(walk)walkers.push([q,walk]);
 }
 // Family groups near the lip, behind the running line's safety stripe.
 for(let side of [-1,1]){
   for(let i=0;i<24;i++){
     const d=edge+i*bay;
     const count=r.int(1,3);
     for(let j=0;j<count;j++){
       const z=d+bay*(j+.59)/count+r(-1.137,1.551);
       if(busy(z))continue;
       const x=land.route.atZ(-z).x;
       const group=r.pick([1,1,2,2,2,3]),first=i%4===0&&j===0?2:r.pick([0,1,3,5,3]);
       for(let k=0;k<group;k++){
         const a=z+k*1.23;
         if(busy(a))continue;
         const kind=k===0?first:k===1&&r()>.523?4:r.pick([0,1,2,3,5]);
         const each=land.route.atZ(-a).x;
         const offset=lip+r(1.253,2.198);
         stand(kind,each+side*offset,a,-side*r(.617,1.692),side);
       }
     }
     // An outer platform behind the other trains.
     if(!land.view.preview){
       for(let j=0;j<3;j++){
         const z=d+4+j*2.244;
         stand(r.int(0,5),side*r(33.182,34.589),z,-side*r(.642,1.92),side);
       }
     }
   }
   // Walking groups have an entire clear lane between the lamps and visitors.
   // Place the lane relative to the train path rather than the world origin.
   
   for(let i=0;i<=26;i++){
     let z=-18.572+i*16.377+r(-1.942,1.956);
     const speed=side>0?-r(.856,1.367):r(.854,1.271);
     if(busy(z))continue;
     stand(r.pick([0,2,5,1,5,3,2]),0,z,speed>0?PI:0,side,speed,r(6.543,6.981));
   }
 }
 land.updaters.push(({age})=>{
   for(const [q,step] of walkers){
     const d=q.d+(age-q.t)*step;
     let p=q.sphere.center;
     p.x=land.route.atZ(-d).x+q.side*q.mark;p.z=-d;
     if(d<edge+2.42||d>end-3.322)p.y=-453.;else p.y=1.625;
   }
 });
 for(let j=0;j<guests.length;j++){
   gather(land,guests[j],j);
   if(j%2)yield;
 }
}

