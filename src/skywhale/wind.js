import {T,v,cos,sin,TAU,rng} from '../math.js';

// The clouds far out to sea sit on the horizon. The nearer banks
// occupy the valleys between the stacks and stream under the flippers.
export const bank={
 vs:`
  attribute vec3 anchor;
  attribute vec4 detail;
  varying vec3 tc;
  varying vec4 light;
  void main(){
    float t=whale.x;
    float width=detail.x;
    vec3 p=anchor;
    float k=detail.w;
    p.z+=t*(1.73+.68*k);
    p.x+=width*.043*sin(.32*t+p.z*.031);
    p.y+=1.08*sin(.48*t+anchor.x);
    float flip=sign(sin(anchor.x));
    vec3 u=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
    vec3 w=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    float depth=-(mat3(viewMatrix)*(p-eye)).z;
    vec3 dir=normalize(p-eye);
    float shadow=1.-smoothstep(.3,.81,abs(dir.y));
    vec3 P=p+width*(u*position.x+w*(position.y*detail.y*.5-.031*position.x*flip));
    vec2 uv=position.xy;uv.x*=flip;
    float n=detail.z;
    tc=vec3((mod(n,2.)+uv.x+.5)/2.,(3.-floor(n*.5)+uv.y+.5)/4.,depth);
    float alpha=smoothstep(25.,71.,depth)*(1.-smoothstep(910.,1430.,depth));
    alpha*=mix(.58,.98,shadow)*(1.-smoothstep(.08,.88,high))*(1.-stratus);
    float scatter=max(0.,dot(dir,sunDir));
    light=vec4(alpha*k,smoothstep(95.,956.,depth),scatter*scatter,uv.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
 `,
 fs:`
  varying vec3 tc;
  varying vec4 light;
  uniform sampler2D vapor;
  void main(){
    vec4 puff=texture2D(vapor,tc.xy);
    float wisps=texture2D(grain,tc.xy*1.71-whale.x*.0026).r;
    float opacity=puff.a*light.x*smoothstep(-.5,-.12,light.w+.15*(wisps-.51));
    if(opacity<.006)discard;
    float luminance=sat(puff.r*.745+puff.g*.207+.17*light.w+.129*(wisps-.49));
    vec3 shadow=mix(cloudLow,sky,.116);
    vec3 tint=mix(shadow,cloudHigh,luminance);
    vec3 shine=mix(vec3(1.,.844,.651),vec3(1.,.528,.366),whale.z);
    tint=mix(tint,shine,.411*light.z*luminance);
    tint+=sun*.117*smoothstep(.817,1.,luminance);
    tint=mix(tint,haze,.58*light.y);
    tint+=sun*light.z*smoothstep(.12,.97,puff.a)*.082;
    gl_FragColor=vec4(tint,opacity);
  }
 `,
 options:{defines:{ON_LAND:'38.0'},transparent:true,depthWrite:false,forceSinglePass:true}
};

export function cloudBanks(land){
 const r=rng(land.seed+37),small=land.view.tile;
 const banks=[];
 function cluster(x,y,z,width,height,k){
   banks.push([x,y,z,width,height,r.int(0,7),k]);
 }
 for(let i=0;i<52;i++){
   const a=TAU*i/52+r(-.06,.06),D=r(625,864);
   cluster(D*cos(a),r(-63,34),-231+D*sin(a),r(291,541),r(.68,1.21),r(.39,.83));
 }
 for(let i=0;i<(small?45:78);i++){
   const x=r(-521,387),z=r(-856,370);
   const size=r(146,318);
   cluster(x,r(-168,-108),z,size,r(.59,1.31),r(.63,.99));
 }
 for(const sign of [-1,1]){
   for(let i=0;i<17;i++){
     const x=sign*r(213,539),z=-750+i*68;
     cluster(x,r(-98,-28),z,r(127,338),r(.74,1.27),r(.62,.97));
   }
   for(let i=0;i<17;i++){
     const x=sign*r(29,128),z=-637+53*i;
     const w=r(64,153);
     cluster(x,r(-93,-63),z,w,r(.54,.91),r(.58,.93));
     if(!small)cluster(x+w*.39,r(-81,-52),z+19,w*.63,r(.38,.71),r(.36,.777));
   }
 }
 for(let i=0;i<30;i++){
   const x=r(19,62)*r.sign(),z=r(-628,92);
   cluster(x,r(-63,-43),z,r(28,71),r(.171,.487),r(.136,.51));
 }
 // Draw the distant layer first. The atlas has eight cloud shapes.
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));
 g.setIndex([0,1,2,0,2,3]);
 const count=banks.length;
 g.instanceCount=count;
 const origin=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
 const detail=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('anchor',origin);g.setAttribute('detail',detail);
 const mesh=new T.Mesh(g,land.view.whaleFX.bank);
 mesh.frustumCulled=false;mesh.renderOrder=9;land.atmos.add(mesh);
 const dir=v();
 land.updaters.push(({age})=>{
   land.view.camera.getWorldDirection(dir);
   for(const b of banks)b[7]=dir.x*b[0]+dir.y*b[1]+dir.z*(b[2]+age*(1.73+.68*b[6]));
   banks.sort((a,b)=>b[7]-a[7]);
   for(let i=0;i<count;i++){
     const b=banks[i];
     origin.setXYZ(i,b[0],b[1],b[2]);
     detail.setXYZW(i,b[3],b[4],b[5],b[6]);
   }
   origin.needsUpdate=detail.needsUpdate=true;
 });
}
