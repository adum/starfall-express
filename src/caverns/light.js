import {T,v,turn,rgb,sin,windowed} from '../math.js';

export const lamps=10;
export const caveLight=`
 uniform vec4 lamps[${lamps}],vigil;
 uniform vec3 lampTint[${lamps}];
`;
// The falls throw a thin low cloud across the water, lit green in the
// beds, copper in the pit and violet in the procession chamber.
export const caveFog=`
 if(biome==32.&&high<.999){
   float work=smoothstep(114.,164.,-p.z);
   float nave=smoothstep(252.,307.,-p.z);
   vec3 tone=mix(vec3(.049,.185,.21),vec3(.21,.106,.113),work);
   tone=mix(tone,vec3(.129,.073,.245),nave);
   float wet=1.-smoothstep(-1.,17.,p.y);
   float dFog=d*(1.-nave*.419);
   float air=1.-exp(-max(0.,dFog-10.)*(.0052+.000074*dFog+.0048*wet));
   vec3 layer=mix(haze*.47,tone,.37+.53*wet);
   layer=mix(layer,vec3(.019,.034,.076),smoothstep(76.,151.,dFog));
   float k=1.-smoothstep(.28,.992,high);
   fog=mix(fog,layer,k);
   amount=mix(amount,mix(air,1.,smoothstep(101.,162.,dFog)),k);
 }
`;

export const caveLit=`
 if(biome==32.&&high<.999){
   float rim=pow(1.-sat(dot(n,E)),2.17);
   vec3 tint=base;
   vec3 norm=n;
   float glaze=gloss;
   float metal=gloss;
   float rough=.47;
   float ctr=1.;
   float shade=.39+.61*visibility;
   float pit=smoothstep(121.,158.,-P.z)*(1.-smoothstep(256.,291.,-P.z));
   float choir=smoothstep(263.,326.,-P.z);
   vec3 bounce=mix(vec3(.083,.372,.366),vec3(.45,.148,.073),pit);
   bounce=mix(bounce,vec3(.356,.151,.535),choir);
   #ifdef ROCK
     // Wet, fluted limestone. Bend strata in a separate, broad field and
     // advect the thin sheen vertically through the cracks in the rock.
     vec2 sheet=vec2(P.x+P.z*.824,P.y+.32*P.z-.19*P.x);
     vec4 broad=texture2D(grain,sheet*.012);
     vec4 grainA=texture2D(grain,sheet*.056+.014*broad.rg);
     vec4 grainB=texture2D(grain,sheet*.348+.033*grainA.aa);
     vec2 vein=vec2(sheet.x,P.y*.24+P.x*.013-P.z*.01);
     vec4 wet=texture2D(grain,vein*.054+.019*broad.ar+vec2(0.,now*.017));
     rough=.28*grainA.g+.27*grainB.r+.45*broad.a;
     float seam=.5+.5*sin(P.y*2.61+7.3*grainA.r+25.*broad.a+P.x*.14);
     float lime=smoothstep(.531,.785,.366*seam+.274*grainA.a+.36*broad.r);
     tint*=.51+.65*rough+.31*grainB.g+.18*lime;
     tint+=vec3(.04,.13,.09)*smoothstep(.37,.628,broad.r)*smoothstep(.4,.93,n.y);
     norm=normalize(n+vec3(grainA.a+grainB.g-1.,grainB.a-.5,grainA.g+grainB.r-1.)*.297);
     glaze=.42+.65*smoothstep(.26,.64,wet.g*.534+grainB.r*.31+.22*lime);
     ctr=.82;
     metal=0.;
   #elif !defined(RAIL)
     // Broken films of water creep through the grain of the walkways.
     // The smooth metal and emissive surfaces keep their own finishes.
     if(gloss>.13&&gloss<.43&&P.y<4.2&&n.y>.86){
       vec4 water=texture2D(grain,P.xz*vec2(.047,.128));
       vec4 pores=texture2D(grain,P.xz*vec2(.13,.62)+.026*water.ba);
       float wet=smoothstep(.36,.59,.27*pores.a+.73*water.r);
       tint*=.846+.26*pores.g-.219*wet;
       norm=normalize(norm+vec3(pores.r-.5,0.,pores.b-.5)*(.057+.172*wet));
       glaze+=wet*.523;
     }
   #endif
   // Violet bounce from above and reflected lamplight from below.
   vec3 look=reflect(-E,norm);
   float sheen=pow(sat(dot(look,normalize(vec3(.4,.79,-.342)))),16.);
   vec3 key=normalize(vec3(-.48,.67,.58));
   float diffuse=sat(dot(norm,key));
   vec3 soft=vec3(.41,.485,.692)*(.23+.32*diffuse+.194*shade+.081*n.y);
   soft+=bounce*(.13+.37*sat(-n.y)+.19*rim);
   vec3 coat=tint*soft+glaze*(vec3(.121,.183,.253)*rim+.25*sheen);
   vec3 radiance=vec3(0.);
   for(int i=0;i<${lamps};i++){
     vec3 delta=lamps[i].xyz-P;
     float d2=dot(delta,delta);
     float q=d2*lamps[i].w;
     if(q>=1.)continue;
     vec3 L=delta*inversesqrt(max(.001,d2));
     float power=(1.-q)*(1.-q)/(1.+14.*q);
     float hl=sat(dot(look,L));
     float specular=glaze*(.285*pow(hl,9.)+1.17*pow(hl,58.));
     radiance+=lampTint[i]*power*(tint*(.247+1.25*sat(dot(norm,L)))+specular);
   }
   vec3 under=coat*ctr+radiance;
   #ifdef ROCK
     under+=vec3(.16,.39,.46)*smoothstep(.32,.82,rough)*rim*.49;
     under*=.816+.3*smoothstep(sea,sea+3.,P.y);
   #else
     // The coach lamps and the inhabitants' gills carry their own light.
     float cap=step(.71,glow);
     under+=metal*(.24*rim+.095*diffuse+.064)*vec3(.66,.78,.88);
     under+=base*(.152+.169*shade)*(.52+.48*diffuse);
     float pulse=.63+.37*sin(.287*P.z+6.4*vigil.y);
     float flicker=1.+cap*(.061*sin(2.88*vigil.y+.333*P.z+.18*P.y)+pulse*(vigil.w*.318+choir*.173*vigil.z));
     vec3 hot=base*(.967+.18*rim+.17*glow)*flicker+.09*radiance;
     under=mix(under,hot,glow);
     #ifdef RAIL
       under+=vec3(.071,.098,.119)*gloss;
     #endif
   #endif
   color=mix(color,under,1.-smoothstep(.22,.972,high));
 }
`;

export const blackwater=`
 if(biome==32.){
   vec3 pool=mix(deep,shallows,.49*n.a+.26*n.r);
   vec2 drift=offset*vec2(.458,.626);
   if(useMirror>.5){
     vec3 image=texture2D(reflection,clamp(reflected.xy/reflected.w+drift,.002,.998)).rgb;
     pool=mix(pool,image,.51+.398*fres);
   }
   vec3 R=normalize(vec3(-V.x,V.y,-V.z)+vec3(.036*(n2.r-.5),.233*rip,.068*(n.a-.5)));
   for(int i=0;i<${lamps};i++){
     vec3 delta=lamps[i].xyz-P;
     float q=dot(delta,delta)*lamps[i].w;
     if(q<1.){
       float a=sat(dot(R,normalize(delta)));
       float trail=.236*pow(a,26.)+.726*pow(a,167.);
       pool+=lampTint[i]*(trail+.023)*(.4+flecks.g)*(1.-q)*(1.-q)/(1.+4.*q);
     }
   }
   gl_FragColor=vec4(fogged(pool,P),1.);
   return;
 }
`;

// Keep a moving window of lights in the shader. Sources fade to zero at
// either edge of the window, even on the tightest bend by the workshop.
export function lighting(land){
 const spots=[],u=land.view.u;
 land.lantern=(s,p,color,r,power=1,pulse=0)=>{
   const item={s,p,hue:rgb(color),radius:r,power,pulse};
   spots.push(item);
   return item;
 };
 return ({age,s,wave})=>{
   const beat=windowed(17.58,19.81,21.695,23.9,age);
   const hello=windowed(.015,.294,1.12,2.19,wave);
   u.vigil.value.set(s,age,beat,hello);
   let k=0;
   for(const {s:d,p,hue,radius,power,pulse} of spots){
     const f=windowed(-50,-19,68,103,d-s);
     if(!f||k>=lamps)continue;
     u.lamps.value[k].set(p.x,p.y,p.z,1/(radius*radius));
     u.lampTint.value[k++].copy(hue).multiplyScalar(f*power*(1+pulse*sin(3.9*age+d*.377)+.18*hello));
   }
   for(;k<lamps;k++)u.lamps.value[k].set(0,-1e4,0,1);
 };
}

// Soft contact underneath the workers, baskets and grounded carts.
// Filled once, in world space, so even the very wide assembly platforms
// cost one translucent draw and have no z-fighting with adjacent boards.
export function footprints(land){
 const positions=[],uv=[],index=[];
 land.shade=(p,yaw,w,d)=>{
   const first=positions.length/3;
   for(const [x,z] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
     const q=turn(v(x*w,.037,z*d),yaw).add(p);
     positions.push(q.x,q.y,q.z);
     uv.push(x,z);
   }
   index.push(first,first+1,first+2,first,first+2,first+3);
 };
 return ()=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(index);
   const ink=new T.ShaderMaterial({
     transparent:true,depthWrite:false,
     vertexShader:`
       varying vec2 oval;
       varying float opacity;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         gl_Position=projectionMatrix*p;
         oval=uv;
         opacity=.74*(1.-smoothstep(34.,78.,-p.z));
       }`,
     fragmentShader:`
       varying vec2 oval;
       varying float opacity;
       void main(){
         float k=1.-smoothstep(.05,1.,dot(oval,oval));
         gl_FragColor=vec4(.009,.008,.028,opacity*k*k);
       }`
   });
   ink.userData.owned=true;
   land.atmos.add(new T.Mesh(g,ink));
   delete land.shade;
 };
}
