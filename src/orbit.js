import {T,TAU,sin,cos,rng,disposeTree} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {wakeMaterial} from './wakes.js';
import {encounter,shoal,observatory,comets,flotilla,umbra,express,reef,garden,wormhole,fold,greatComet} from './starline.js';
import {foldedRailway} from './fold.js';
import {throat,throatMaterial} from './wormhole.js';
import {Passage,spaceMaterial} from './astronomy.js';
import {whalePod} from './leviathan.js';
import {orrery} from './clocktower.js';
import {cometMaterials,greatFlyby} from './comet.js';
import {cometGarden} from './icefall.js';
import {sunFleet} from './sunfleet.js';
import {embers} from './cinder.js';
import {midnightLimited} from './limited.js';
import {migration} from './migration.js';
import {arcadia} from './arcadia.js';

const passages={
 [shoal]:whalePod,[observatory]:orrery,[comets]:cometGarden,[flotilla]:sunFleet,
 [umbra]:embers,[express]:midnightLimited,[reef]:migration,[garden]:arcadia,[wormhole]:throat,[fold]:foldedRailway,
 [greatComet]:greatFlyby
};

const streamV=`
 ${atmosphere}
 uniform vec2 resolution;
 attribute vec3 tangent;
 attribute vec3 seed;
 varying vec2 coord;
 varying vec3 light;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   vec3 f=mat3(viewMatrix)*tangent;
   float dist=-p.z;
   vec2 direction=f.xy+p.xy*f.z/max(.5,dist);
   vec2 side=normalize(vec2(direction.y,-direction.x)+.000001);
   float width=(.023+.035*seed.y)*(1.+.001*dist);
   width=max(width,dist*1.03/resolution.y);
   p.xy+=(uv.x*2.-1.)*width*side;
   p.xyz+=f*(uv.y-.05)*(.48+seed.x*3.77)*high;
   gl_Position=projectionMatrix*p;
   coord=uv;
   float fade=smoothstep(.22,1.,high)*(1.-smoothstep(82.,160.,dist))*smoothstep(0.,4.,dist);
   vec3 tone=mix(vec3(.16,.68,1.),vec3(1.),smoothstep(.04,.75,seed.z));
   tone=mix(tone,vec3(1.,.47,.15),smoothstep(.72,.971,seed.z));
   light=tone*fade*(.27+.63*seed.y)*smoothstep(0.,.28,length(direction));
 }
`;
const streamF=`
 varying vec2 coord;varying vec3 light;
 void main(){
   float a=1.-smoothstep(.016,.5,abs(coord.x-.5));
   float t=pow(1.-coord.y,2.07);
   gl_FragColor=vec4(light,a*t);
 }
`;
function stream(route,mat){
 const pos=[],dir=[],attr=[],uv=[],idx=[];
 for(let side of [-1,0]){
   let rand=rng((route.index+side)*19215+3411);
   for(let j=0;j<2540;j++){
     let z=rand(463,1274)+1200*side;
     let f=route.frame(z),a=rand(0,TAU),r=rand(9,89);
     let p=f.xyz(cos(a)*r,sin(a)*r+2.76);
     let x=rand(),y=rand(),k=rand(),t=pos.length/3;
     for(let [u,w] of [[0,0],[1,0],[1,1],[0,1]]){
       pos.push(p.x,p.y,p.z);dir.push(f.f.x,f.f.y,f.f.z);attr.push(x,y,k);uv.push(u,w);
     }
     idx.push(t,t+1,t+2,t,t+2,t+3);
   }
 }
 const g=new T.BufferGeometry();
 for(let [key,arr,n] of [['position',pos,3],['tangent',dir,3],['seed',attr,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
 g.setIndex(idx);
 let m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=18;
 return m;
}
export class Transit {
 constructor(view){
   this.view=view;
   this.spaceMat=spaceMaterial(view);
   this.streamMat=material(view.u,streamV,streamF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
   this.wakeMat=wakeMaterial(view);
   this.throatMat=throatMaterial(view);
   this.comet=cometMaterials(view);
 }
 create(route,root){
   const mesh=stream(route,this.streamMat);
   root.add(mesh);return mesh;
 }
 // Build one scene in small steps while the train travels on the ground.
 prepare(route,state){
   const id=state.flight;
   if(!this.scene){
     this.scene=new Passage(this.view,route,id,encounter(id),this.spaceMat);
     this.scene.wakeMat=this.wakeMat;
     this.scene.throatMat=this.throatMat;
     this.scene.comet=this.comet;
     this.scene.root.visible=false;
     this.work=passages[this.scene.kind](this.scene);
   }
   if(this.work&&this.work.next().done)this.work=null;
 }
 lights(layer,state){
   if(this.scene?.root.visible)this.scene.lights(layer,this.view.camera.position,state);
 }
 update(route,state,starMesh){
   const {raw,high}=state;
   if(this.scene&&(this.scene.id!==state.flight||raw>1110)){
     disposeTree(this.scene.root);this.scene=null;this.work=null;
   }
   if(state.space>.099){
     if(!this.scene)this.prepare(route,state);
     while(this.work)this.prepare(route,state);
     this.scene.step(route,state);
   }else{
     if(this.scene)this.scene.root.visible=false;
     if(raw>104&&raw<510)this.prepare(route,state);
   }
   starMesh.visible=high>.198;
 }
}
