import {T,v} from '../math.js';
import {Shape} from '../shape.js';
import {sheetWidth,sheetHeight,imprint} from './imprint.js';
import {plateScale,release,curlLimit} from './motion.js';
import {maximumJoints} from './figure.js';
const vertex=`
 attribute float joint;
 attribute vec4 ink;
 uniform vec2 roll;
 uniform mat4 joints[${maximumJoints}];
 uniform vec4 fold;
 uniform float layer;
 varying vec3 world,N;
 varying vec4 dye;
 varying vec2 st;
 varying float volume,delta;
 void main(){
   st=position.xy/vec2(${sheetWidth},${sheetHeight})+.5;
   dye=ink;
   vec2 axis=roll;
   delta=dot(axis,position.xy)-fold.x;
   float len=layer<0.?0.:max(0.,delta);
   // Only inflate parts whose paint has already lifted. Roll the flat
   // print and the vertices of the real figure around the same axis.
   float u=fold.z;
   volume=smoothstep(0.,1.,u+2.43*dot(roll,st-.5)*u*(1.-u));
   vec3 p=position;
   N=normal;
   if(layer>0.){
     int i=int(joint);
     mat4 rig=joints[i];
     float bend=fract(joint);
     if(bend>0.)rig+=(joints[min(i+1,${maximumJoints-1})]-rig)*bend;
     p=(rig*vec4(position,1.)).xyz;
     p.z*=volume;
     N=mat3(modelMatrix)*mat3(rig)*normal;
   }
   if(fold.y>.0001&&len>0.){
     float a=min(${curlLimit},len*fold.y);
     float tail=len-a/fold.y;
     p.xy-=axis*(len-sin(a)/fold.y-tail*cos(a)+p.z*sin(a));
     p.z=(1.-cos(a))/fold.y+tail*sin(a)+p.z*cos(a);
   }
   vec4 q=modelMatrix*vec4(p,1.);
   world=q.xyz;
   gl_Position=projectionMatrix*viewMatrix*q;
 }
`;
const fragment=`

 uniform sampler2D printMap;
 uniform float layer;
 uniform vec4 fold;
 uniform vec3 accent;
 varying vec3 world,N;
 varying vec4 dye;
 varying vec2 st;
 varying float volume,delta;
 void main(){
   vec4 transfer=texture2D(printMap,st);
   float edge=1.-smoothstep(.032,.216,abs(delta));
   float peel=step(.01,fold.w)*(1.-smoothstep(1.13,1.35,fold.w));
   vec3 color;
   if(layer<0.){
     if(transfer.a<.226)discard;
     // A vacant outline stays in the lacquer where the paint once was.
     vec3 ghost=mix(vec3(.044,.074,.162),accent*.39,.46+.29*sin(36.*st.y+st.x*9.));
     color=mix(ghost,accent*.91+.153,1.-smoothstep(.685,.81,transfer.a));
     color+=edge*peel*vec3(1.,.713,.348);
   }else if(layer<.5){
     if(transfer.a<.307||volume>.053)discard;
     float curl=smoothstep(.12,3.14,delta)*peel;
     float flash=exp(-7.*abs(delta-2.32))*peel;
     color=transfer.rgb*(.98+.08*texture2D(grain,st*1.49).g);
     color*=1.-.44*sin(min(3.14159,max(0.,delta*fold.y)))*peel;
     if(!gl_FrontFacing){
       vec2 p=st*vec2(16.,12.);
       vec2 q=abs(fract(p)-.5);
       float hatch=1.-smoothstep(.011,.063,abs(q.x+q.y-.46));
       float star=1.-smoothstep(.018,.039,q.x*q.y+.09*length(q));
       vec3 foil=mix(vec3(.602,.27,.077),vec3(.992,.755,.371),transfer.g);
       vec3 shine=mix(vec3(1.,.769,.368),vec3(1.,.945,.672),star);
       color=mix(foil,shine,.45*hatch+.84*star);
       color+=vec3(.275,.252,.217)*(1.-smoothstep(.061,.296,abs(delta*fold.y-2.437)));
     }
     color+=vec3(.926,.747,.386)*(edge*.81+flash*.628)*peel;
   }else{
     if(volume<.024)discard;
     vec3 E=normalize(eye-world),n=normalize(N);
     if(dot(n,E)<0.)n=-n;
     vec3 L=normalize(vec3(.32,.893,.538));
     float ndl=max(0.,dot(n,L));
     float rim=pow(max(0.,1.-dot(n,E)),3.);
     float glint=max(0.,dot(reflect(-E,n),L));
     float f=(255.*dye.a-128.)/127.;
     vec3 light=vec3(.556,.527,.678)+vec3(.724,.593,.411)*ndl;
     light+=vec3(.047,.16,.207)*max(0.,dot(n,vec3(-.32,-.66,.66)));
     light+=.134*accent*dynamo.w;
     vec3 coat=dye.rgb*light+max(f,0.)*(.313*pow(glint,8.)+.99*pow(glint,56.));
     color=mix(coat,dye.rgb*1.243+.033,max(-f,0.));
     color+=rim*(.064+.244*accent)*smoothstep(.064,.751,volume);
     color=mix(mix(dye.rgb,transfer.rgb,step(.72,transfer.a)),color,smoothstep(.03,.518,volume));
     color+=vec3(.357,.273,.136)*exp(-18.*abs(volume-.166));
   }

   color=mix(color,fogged(color,world),max(smoothstep(24.,59.,length(eye-world)),stratus));
   gl_FragColor=vec4(color,1.);
 }
`;
export const transferProgram=[vertex,fragment];

function paper(flat=false){
 const g=new T.PlaneGeometry(sheetWidth,sheetHeight,flat?1:Shape.tile?44:84,flat?1:Shape.tile?20:40);
 const n=g.attributes.position.count;
 g.setAttribute('ink',new T.Uint8BufferAttribute(new Uint8Array(n*4),4,true));
 g.setAttribute('joint',new T.Float32BufferAttribute(new Float32Array(n),1));
 return g;
}

export function* transfer(land,plate,figure){
 const g=figure.finish();
 yield;
 plate.fringe=[];
 const map=yield* imprint(g,plate.fringe);
 const {u,v:w}=release(0,plate.id);
 const fold=new T.Vector4();
 const tint=figure.accent;
 const common={...land.view.u,fold:{value:fold},roll:{value:new T.Vector2(u,w)},printMap:{value:map},joints:{value:figure.joints},
   accent:{value:v((tint>>16)/255,(tint>>8&255)/255,(tint&255)/255)}};
 const {vertexShader,fragmentShader,defines}=land.view.magitechFX.transfer;
 const build=(geometry,layer)=>{
   const mat=new T.ShaderMaterial({uniforms:{...common,layer:{value:layer}},
     vertexShader,fragmentShader,defines,side:T.DoubleSide});
   mat.userData.owned=true;
   const mesh=new T.Mesh(geometry,mat);
   mesh.layers.set(1);
   mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
   mesh.visible=false;mesh.userData.mobile=true;
   land.ground.add(mesh);
   return mesh;
 };
 const trace=build(paper(true),-1),leaf=build(paper(),0),body=build(g,1);
 trace.matrix.makeBasis(plate.x,plate.y,plate.z).scale(v(plateScale,plateScale,plateScale));
 trace.matrix.setPosition(plate.at(0,0,.081));
 trace.matrixWorldNeedsUpdate=true;
 const node=new T.Object3D();land.atmos.add(node);
 const target={node,radius:4,voice:plate.kind};
 return state=>{
   const {s,t,scale,basis,p,fold:sheet}=state;
   const seen=s>plate.s-151&&s<plate.s+35;
   const flying=t>0&&state.scaleOut<.998;
   trace.visible=seen&&t>0;
   leaf.visible=(seen||flying)&&sheet.depth<.56;
   body.visible=sheet.depth>.041&&flying;
   if(!trace.visible&&!body.visible&&!leaf.visible)return;
   fold.set(sheet.edge,sheet.curl,sheet.depth,t);
   if(leaf.visible){leaf.matrix.copy(basis);leaf.matrixWorldNeedsUpdate=true}
   if(body.visible){
     figure.update(state);
     body.matrix.copy(basis);body.matrixWorldNeedsUpdate=true;
   }
   if((leaf.visible||body.visible)&&s>plate.s-63&&scale>.23){
     node.position.copy(p);
     target.radius=3.698*scale;
     land.targets.push(target);
   }
 };
}
