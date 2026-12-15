import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {outer,bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {atmosphere} from './weather.js';
import {material,shadows} from './render.js';

export function marble(view){
 return material(view.u,`
 uniform mat4 reflectionMatrix,shadowMatrix;
 varying vec3 P,S;varying vec4 reflected;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   P=w.xyz;S=(shadowMatrix*w).xyz;reflected=reflectionMatrix*w;
   gl_Position=projectionMatrix*viewMatrix*w;
 }
 `,`
 ${atmosphere}
 ${shadows}
 uniform sampler2D reflection;
 uniform float useMirror;
 varying vec3 P,S;varying vec4 reflected;
 void main(){
   vec3 E=normalize(eye-P);
   float fres=pow(1.-max(E.y,0.),3.);
   float day=1.-smoothstep(.47,.86,night);
   float vis=shadow(S,.724,P);
   float dist=distance(P,eye);
   float detail=1.-smoothstep(12.,69.,dist);
   vec2 p=vec2((P.x+P.z)*.624,(P.x-P.z)*.624);
   vec2 m=abs(fract(p)-.5);
   float seam=1.-smoothstep(.473,.494,max(m.x,m.y));
   float oct=1.-smoothstep(.833,.861,m.x+m.y);
   vec4 grit=texture2D(grain,P.xz*.315);
   vec4 vein=texture2D(grain,P.xz*vec2(.021,.064)+.027*grit.ra);
   float tile=mod(floor(p.x)+floor(p.y),2.);
   float race=abs(fract((P.z+24.)/9.)-.5);
   float brass=1.-smoothstep(.003,.009,abs(race-.413));
   float band=step(.428,race);
   vec3 color=mix(vec3(.675,.507,.376),vec3(.858,.712,.536),mix(.5,tile,detail));
   color=mix(color,vec3(.171,.288,.281),detail*(1.-oct));
   color=mix(color,vec3(.185,.289,.273),.943*band);
   color=mix(color,vec3(.969,.651,.277),brass);
   color*=.817+.145*vein.x+.08*grit.r+.114*smoothstep(.39,.833,vein.w);
   color*=.71+.29*mix(1.,seam,detail);
   color*=mix(vec3(.516,.407,.366),vec3(.571,.651,.662),day)+vis*direct*.655;
   color+=vec3(.185,.081,.021)*(.663+.327*cos(P.z*.349+1.57));
   float gloss=(.23+.442*fres)*(.824+.213*grit.x);
   vec3 sheen=mix(vec3(.257,.177,.161),vec3(.577,.633,.66),day);
   if(useMirror>.5){
     vec2 uv=reflected.xy/reflected.w;
     vec2 off=(.021-.006*fres)*vec2(.472,1.);
     uv=clamp(uv+(vein.rg-.5)*off*.667+(grit.ga-.5)*off,.008,.992);
     vec3 image=texture2D(reflection,uv).rgb;
     image+=texture2D(reflection,uv-off*vec2(.431,.289)).rgb;
     image+=texture2D(reflection,uv+off*vec2(.697,.271)).rgb;
     image+=texture2D(reflection,uv+off*vec2(-.027,.749)).rgb;
     image+=texture2D(reflection,uv-off*vec2(.144,.793)).rgb;
     sheen=image*.204;
   }else{
     sheen*=.48+.47*abs(sin(P.z*.348+.46*P.x));
     sheen+=vec3(.224,.113,.046)*pow(abs(sin(P.z*.35+.327*P.x)),6.);
   }
   color=mix(color,sheen,gloss);
   gl_FragColor=vec4(fogged(color,P),1.);
 }
 `);
}
export const level=.62,lip=3.398,siding=18.74;
function branch(){
 const b=new Shape();
 b.block(v(0,-.741,-9),5.285,.442,18,soot,.154);
 for(const k of [-1,1]){
   b.block(v(k*1.087,-.193,-9),.161,.353,18,slate,.418);
   b.block(v(k*1.087,-.041,-9),.206,.089,18,stone,.684);
 }
 for(let j=0;j<17;j++)b.block(v(0,-.433,-(j+.5)*18/17),3.877,.228,.357,0x694333,.1);
 return b;
}
export function* floors(land){
 const floor=new Shape(),b=new Shape();
 b.block(world(0,-3.64,192),2*outer,5.934,432,soot,.113);
 for(let k of [-1,1]){
   for(let i=0;i<24;i++){
     let d=edge+i*bay;
     for(const x of [siding,25.49,41.94])land.put('side line',branch,world(k*x,0,d));
   }
   for(let [l,r] of [[28.62,38.551],[45.406,59.872]]){
     b.block(world((l+r)*k/2,-.413,192),r-l,1.622,432,brick);
     floor.quad(world(k*l,level,edge),world(k*r,level,edge),world(k*r,level,end),world(k*l,level,end),cream);
     for(let x of [l,r])b.block(world(k*x,.464,192),.473,.339,432,sand);
   }
   const start=edge+1.03,finish=end-1.03;
   for(let j=0,n=216;j<n;j++){
     const d=mix(start,finish,j/n),f=mix(start,finish,(j+1)/n);
     const a=land.route.atZ(-d).x+k*lip,h=land.route.atZ(-f).x+k*lip,outer=k*15.672;
     const A=(x,y)=>world(a+k*x,y,d),B=(x,y)=>world(h+k*x,y,f);
     const layer=(l,r,y,c,g)=>b.quad(A(l,y),A(r,y),B(r,y),B(l,y),c,g);
     floor.quad(A(.591,level),world(outer,level,d),world(outer,level,f),B(.591,level),cream);
     b.quad(A(0,-.92),A(0,level),B(0,level),B(0,-.92),soot,.156);
     b.quad(A(-.11,.382),A(-.11,.643),B(-.11,.643),B(-.11,.382),honey,.199);
     b.quad(A(-.028,-.117),A(-.028,.211),B(-.028,.211),B(-.028,-.117),rust,.357);
     b.quad(A(-.042,.189),A(-.042,.262),B(-.042,.262),B(-.042,.189),brass,.522);
     layer(-.111,.621,.646,j%2?cream:0xeed6ba,.259);
     layer(.076,.176,.655,0x936032,.514);
     layer(.606,1.181,.631,deep,.314);
     layer(.655,.734,.638,gold,.549);
     layer(.888,1.079,.638,honey,.182);
     layer(1.268,1.306,.634,bronze,.386);
     if(j%3===1){
       let p=lerp(A(-.123,.03),B(-.123,.03),.5);
       b.block(p,.121,.247,.761,black);
       b.block(place(p,-k*.066,0,0),.065,.126,.583,lemon,-.917);
     }
     if(!j||j===n-1){
       const p=!j?a:h,w=abs(p-outer),d0=!j?d:f;
       b.block(world((p+outer)/2,-.067,d0),w,1.371,.343,sand,.154);
     }
   }
   b.block(world(k*15.654,-.223,192),.431,1.734,430,sand,.164);
   b.block(world(k*15.19,.645,192),.249,.036,430,gold,.491);
   yield;
 }
 b.mesh(land.view.surface,land.ground);
 land.ground.userData.platform=floor.mesh(land.view.stationFX.floor,land.atmos);
 yield;
}

