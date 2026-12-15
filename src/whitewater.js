import {T,v,axisY,sin,cos,abs,sqrt,rng,blend,max,min,clamp,ceil,PI,TAU,lerp,place,mix,smooth} from './math.js';
import {material} from './render.js';
import {swellSurface} from './atlantic.js';
import {atmosphere} from './weather.js';
import {period,seaPhase} from './swell.js';

// The collision starts with a continuous fold of green water against the
// skerry. Its ragged crest expands into foam, slower mist and individual drops.
const washVS=`
 ${atmosphere}
 ${seaPhase}
 attribute vec4 origin,shape;
 varying vec3 P;
 varying vec4 mark;
 varying vec3 drift;
 void main(){
   float u=position.x,v=position.y;
   float power=shape.x,seed=shape.y,width=shape.z;
   float along=u*width;
   float ripple=sin(1.763*along+seed)+.423*cos(4.17*along+2.91*seed);
   float curve=sin(.628*along+seed*.421);
   float edge=1.-u*u;
   float start=origin.w+.0196*along+.146*u*u+.039*ripple-.167;
   float t=mod(soundings.x-start,swellCycle);
   float peak=1.019+.123*curve+.071*sin(seed)+.023*ripple;
   float age=t/peak;
   float lift=max(0.,age*(2.-age));
   float cone=(.672+.389*edge+.095*curve+.061*ripple);
   float H=power*lift*cone*(19.64+sin(seed*2.411)*2.649);
   float d=distance(eye,origin.xyz);
   if(d>217.){
     gl_Position=vec4(2.,2.,2.,1.);return;
   }
   t*=smoothstep(.0,.071,lift);
   float bush=sin(2.61*along-4.772*v+seed+.5*ripple);
   // Late sheets fold back on themselves and drain into the undertow.
   P=origin.xyz;
   P.z+=along*(.79+v*(.431+.355*t))-.848*v*t*t+lift*(.444*curve+.379*bush);
   P.x+=(shape.w-.976+curve+.434*ripple)*(.314+v*t);
   P.x+=power*lift*(3.672-4.477*v+.893*bush+1.031*sin(v*4.5+1.716*t));
   P.x+=1.927*t*t*v;
   P.y+=mix(-1.847+1.272*bush,3.008+H,v)+.467*lift*curve;
   mark=vec4(u,v,age,lift);
   drift=vec3(along,seed,t);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const washFS=`
 ${atmosphere}
 varying vec3 P;
 varying vec4 mark;
 varying vec3 drift;
 void main(){
   float u=mark.x,v=mark.y,age=mark.z;
   vec2 uv=vec2(drift.x*.134+drift.y,.378*v-.242*drift.z);
   vec4 rip=texture2D(grain,uv+vec2(.229*drift.z,.0));
   vec4 jets=texture2D(grain,uv*vec2(1.69,2.93)+.122*rip.ga);
   vec4 foamlet=texture2D(grain,uv*vec2(5.442,8.1)+.169*jets.ar);
   float dist=distance(P,eye);
   float froth=.281*rip.r+.326*jets.a+.245*foamlet.r+.148*foamlet.g;
   float streak=.61*jets.r+.288*rip.a+.102*foamlet.b;
   float edge=1.-smoothstep(.518,1.012,abs(u)+.42*(jets.a-.539)+.251*(foamlet.r-.47));
   float cap=smoothstep(.817,1.,v+.16*(jets.r-.5));
   float tear=froth+.646*(streak-.5)-.431*cap;
   float open=1.-smoothstep(.55,1.94,age);
   float density=smoothstep(.471-.326*open,.68-.416*open,tear);
   float coverage=edge*mix(density,.23,cap*.447)*(1.-smoothstep(.933,1.,v));
   vec3 seaSpray=mix(vec3(.062,.303,.42),vec3(.353,.726,.745),.284+.621*streak);
   vec3 white=mix(vec3(.327,.569,.688),vec3(.963,1.,.995),sat(.487*jets.r+v*.454+.663*foamlet.a));
   vec3 tone=mix(seaSpray,white,smoothstep(.303,.766,froth+.23*v+.154*streak));
   tone*=mix(vec3(1.),vec3(.575,.771,.985),smoothstep(.53,.865,night));
   tone+=vec3(1.,.67,.31)*min(1.,spill(P))*.151;
   tone+=vec3(.137,.149,.114)*smoothstep(.592,.853,foamlet.g)*v;
   float fade=(1.-smoothstep(136.,197.,dist))*smoothstep(2.14,12.49,dist)*(1.-high);
   gl_FragColor=vec4(fogged(tone,P),coverage*fade*smoothstep(.0,.29,mark.w));
 }
`;

// Constant acceleration along an impact fan. Each crest sheds a few coherent
// fingers of foam first. Wind carries the fine drops beyond the heavier water.
const foamVS=`
 ${atmosphere}
 ${seaPhase}
 attribute vec4 origin,impulse,body;
 varying vec2 tex;
 varying vec4 rgba;
 varying vec3 f;
 void main(){
   float t=mod(soundings.x-origin.w,swellCycle);
   float kind=body.z;
   bool drop=kind>1.5;
   float rate=t/impulse.x;
   float seed=body.y;
   float wet=rate*(2.-rate);
   float d=length(eye-origin.xyz);
   float limit=drop?116.:206.;
   if(t>impulse.x*2.071||d>limit){
     gl_Position=vec4(2.,2.,2.,1.);return;
   }
   float warm=smoothstep(.0,.137,rate);
   float fade=1.-smoothstep(drop?1.543:1.063,drop?2.018:1.918,rate);
   float gust=kind>.5&&kind<1.5?2.3:1.148;
   float r=t*t;
   vec3 p=origin.xyz;
   p.x+=t*impulse.z+r*gust;
   p.z+=t*impulse.w-.713*r;
   p.y+=wet*impulse.y;
   vec4 pt=viewMatrix*vec4(p,1.);
   float w=body.x;
   vec3 vel=vec3(impulse.z+2.*gust*t,(2.-2.*rate)*impulse.y/impulse.x,impulse.w-1.428*t);
   vec2 fly=(mat3(viewMatrix)*vel).xy;
   float speed=length(fly);
   vec2 up=fly/max(speed,.00001);
   vec2 side=vec2(up.y,-up.x);
   float longSide=max(.0,speed-4.91);
   tex=position.xy;
   if(drop){
     // For distant droplets conserve coverage as they approach subpixel size.
     w=w*.719+min(.058,d*.00057);
     vec2 stretch=side*tex.x*(w*.483)+up*tex.y*(w+.0053*longSide);
     pt.xy+=stretch;
   }else{
     float wind=seed*13.+t*(1.78*fract(seed*16.)-.921);
     vec2 turn=vec2(cos(wind),sin(wind));
     float rad=w*(.464+.483*t);
     vec2 v=vec2(turn.x*tex.x-turn.y*tex.y,turn.y*tex.x+turn.x*tex.y);
     pt.xy+=rad*v+up*dot(up,v)*rad*.031*longSide;
   }
   float a=body.w*(1.-smoothstep(limit*.61,limit,d))*warm*fade;
   a*=smoothstep(1.801,11.947,-pt.z)*(1.-high);
   // Sparse spindrift can blow in through a gallery window. The bulk remains
   // seaward, and the air under the two enclosed bores stays clear.
   a*=1.-.896*headland(p);
   float level=smoothstep(-9.,11.,p.y);
   float blue=smoothstep(.46,.889,night);
   float glint=pow(sat(dot(normalize(p-eye),sunDir)),9.);
   vec3 foot=vec3(.293,.542,.628),crest=mix(vec3(.882,.956,.966),vec3(.654,.864,1.012),blue);
   vec3 tone=mix(foot,crest,(.25+.66*level+.197*fract(seed*.91)));
   tone+=glint*vec3(.095,.052,.016)*(.311+level);
   tone+=min(1.,spill(p))*vec3(1.,.69,.318)*.154;
   rgba=vec4(fogged(tone,p),a);
   f=vec3(t,seed,kind);
   gl_Position=projectionMatrix*pt;
 }
`;
const foamFS=`
 ${atmosphere}
 varying vec2 tex;
 varying vec4 rgba;
 varying vec3 f;
 void main(){
   float radius=dot(tex,tex);
   if(radius>1.221)discard;
   vec3 c=rgba.rgb;
   float a=rgba.a;
   if(f.z>1.5){
     a*=1.-smoothstep(.024,1.,radius);
     c+=vec3(.292,.284,.266)*(1.-radius*.634);
   }else{
     vec2 st=tex*vec2(.136,.119)+vec2(f.y,.352*f.y-f.x*.079);
     vec4 noise=texture2D(grain,st);
     vec4 billow=texture2D(grain,st*2.464+.073*noise.gr-vec2(f.x*.017,.033));
     vec4 beads=texture2D(grain,st*5.977+.136*billow.ra);
     float rip=.421*noise.a+.292*billow.r+.187*beads.a+.1*beads.g;
     float soft=smoothstep(.064,1.081,radius+(rip-.465)*1.666+.314*(noise.x-.5));
     float tear=smoothstep(.218,.647,.55*billow.a+.221*beads.r+.229*noise.r);
     float mistWeight=f.z>.5?.614:.19;
     a*=(1.-soft)*mix(tear,1.,mistWeight);
     float roll=.727*rip+.37*beads.g+.269*noise.r;
     float hot=.29*max(.0,-tex.x+.78*tex.y)+.136*tear+.304*roll;
     c*=.676+hot*.742;
     c+=vec3(.198,.244,.239)*smoothstep(.677,1.38,roll+.296*radius);
   }
   gl_FragColor=vec4(min(c,vec3(1.)),a);
 }
`;
// The leading lip throws a cloud continuously into the wind. Follow its
// actual displaced geometry, then let each parcel coast after it detaches.
const driftVS=`
 ${atmosphere}
 ${seaPhase}
 ${swellSurface}
 attribute vec4 origin,impulse,body;
 varying vec2 tex;
 varying vec4 rgba;
 varying vec3 f;
 void main(){
   float s=origin.y;
   float age=fract(soundings.x*impulse.z+body.x);
   float t=soundings.x-age/impulse.z;
   float d=mod(13.+(arrive(s)-t)/swellCycle*spacing+4.,spacing)-4.+origin.w*spacing;
   float range=length(eye-vec3(origin.x-d,sea,origin.z));
   if(d<.1||range>227.){
     gl_Position=vec4(2.,2.,2.,1.);return;
   }
   vec2 height;
   vec3 p=vec3(origin.x-d,sea,origin.z)+surface(d,s,t,height);
   float energy=.387+.713*smoothstep(.66,1.161,height.x);
   p.x+=mix(-2.031,-6.846,body.y)*age+impulse.x;
   p.y+=.16+energy*impulse.y*age*(1.758-age)+.543*impulse.x;
   p.z-=age*body.w;
   float live=1.-smoothstep(138.,216.,range);
   float rise=sin(3.14159*age);
   float surf=smoothstep(.38,1.,height.y)*smoothstep(.1,13.8,d)*energy;
   float alpha=(.322+body.y*.361)*rise*surf*live*(1.-high);
   vec4 q=viewMatrix*vec4(p,1.);
   tex=position.xy;
   float a=impulse.w+1.886*age,rad=(.54+1.283*age)*body.z;
   q.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*tex*vec2(rad,rad*.813);
   float blue=smoothstep(.537,.87,night);
   vec3 tone=mix(vec3(.834,.978,.961),vec3(.571,.776,.948),blue);
   tone+=vec3(.15,.087,.02)*spill(p);
   rgba=vec4(fogged(tone,p),alpha);f=vec3(age,body.x,1.);
   gl_Position=projectionMatrix*q;
 }
`;
const transparent={transparent:true,depthWrite:false,forceSinglePass:true,blending:T.NormalBlending};
export function surfPaint(view){
 return {
   sheet:material(view.u,washVS,washFS,transparent),
   foam:material(view.u,foamVS,foamFS,transparent),
   drift:material(view.u,driftVS,foamFS,transparent)
 };
}

function group(land,paint,name,pool,order,nx=1,ny=1){
 const g=new T.InstancedBufferGeometry(),pos=[],ix=[];
 for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   let k=pos.length/3;
   pos.push(2*j/nx-1,ny===1?i*2-1:i/ny,0);
   if(i&&j)ix.push(k-nx-2,k-nx-1,k,k,k-1,k-nx-2);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setIndex(ix);
 for(let [key,data] of Object.entries(pool)){
   g.setAttribute(key,new T.InstancedBufferAttribute(Float32Array.from(data),4));
 }
 g.instanceCount=pool.origin.length/4;
 const mesh=new T.Mesh(g,paint);
 mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=order;
 land.atmos.add(mesh);
 return mesh;
}
export function* whitewater(land){
 const r=rng(land.seed+5627),tile=land.view.tile;
 const sheets={origin:[],shape:[]};
 const clouds={origin:[],impulse:[],body:[]};
 const spray={origin:[],impulse:[],body:[]};
 const sites=land.sites.slice().sort((a,b)=>b.s-a.s);
 for(let {s,d,p,when,width:W,power:H,type} of sites){
   const slides=type===1||type===3,isle=type===2;
   const strength=H*(isle?.778:1.);
   sheets.origin.push(p.x,p.y,p.z,when);
   sheets.shape.push(strength,r(0,87),W*.879,r(-1.148,1.154));
   const add=(x,y,z,h,vx,vz,delay,kind,size,alpha,reach)=>{
     let pool=kind===2?spray:clouds;
     pool.origin.push(p.x+x,p.y+y,p.z+z,when+delay);
     pool.impulse.push(reach,h,vx,vz);
     pool.body.push(size,r(0,58),kind,alpha);
   };
   const n=slides?6:isle?12:15;
   const per=tile?6:11;
   for(let k=0;k<n;k++){
     const u=r(-1,1),z=u*W;
     const x=r(-2.294,.838);
     const maxH=strength*(1.-.256*u*u)*r(13.78,25.28);
     const blast=r(-3.156,2.831);
     const spread=u*r(1.306,5.772)+r(-1.82,1.866);
     const start=.0163*z+.19*u*u+r(-.23,.077);
     const crest=r(.927,1.279)*(.653+.347*strength);
     for(let j=0;j<per;j++){
       const late=r();
       const delta=r(-.066,.13)+.284*late*late;
       const height=maxH*r(.691,1.196)*(1.-late*late*.461);
       add(x+r(-1.46,1.43),r(.984,4.719),z+r(-1.744,1.699),height,
         blast+r(-2.258,2.035),spread+r(-1.317,1.347),start+delta,
         0,r(.762,3.329)*(.684+.316*strength),r(.438,.842),crest*r(.861,1.129));
     }
     for(let j=0;j<(tile?2:4);j++){
       add(x+r(-3.411,1.419),r(-.244,4.477),z+r(-2.698,2.57),r(.199,.862)*maxH,
         r(-3.622,2.051),spread+r(-2.116,1.573),start+r(.116,.759),1,r(2.533,5.52),
         r(.128,.352),r(1.188,1.771));
     }
     let drops=tile?16:slides?35:67;
     for(let j=0;j<drops;j++){
       const t=r(),high=j%7===0;
       const vx=blast+r(-5.912,high?11.462:6.612),vz=spread+r(-4.42,4.132);
       add(x+r(-1.253,.968),r(1.433,4.219),z+r(-1.874,1.931),maxH*(high?r(.974,1.468):r(.491,1.193)),
         vx,vz,start+r(-.153,.201)+.265*t*t,2,.031+.124*t*t*t,r(.431,.958),crest*r(.917,1.32));
     }
   }
   yield;
 }
 const fx=land.view.seaFX;
 const drift={origin:[],impulse:[],body:[]};
 for(let s=-92,j=0;s<555;s+=tile?.874:.441,j++){
   const p=land.route.at(s);
   const n=tile?3:5;
   for(let k=0;k<n;k++){
     drift.origin.push(p.x,s,p.z,k%3);
     drift.impulse.push(r(-.721,.843),r(.16,2.624),r(1.163,1.936),r(0,TAU));
     drift.body.push(r(0,29),r(),r(.441,1.78),r(-.84,3.416));
   }
   if(j%344===121)yield;
 }
 group(land,fx.drift,'Spindrift',drift,11);
 group(land,fx.sheet,'The breakers',sheets,12,tile?29:48,tile?9:17);
 group(land,fx.foam,'Airborne foam',clouds,14);
 group(land,fx.foam,'Windblown spray',spray,15);yield;
}

