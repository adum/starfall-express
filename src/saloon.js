import {T,v,axisX,axisY,axisZ,sin,cos,PI,TAU,max,min,lerp,dir,cross,place,clamp,smooth,tint,mod,windowed,mix,blend} from './math.js';
import {atRiver} from './canyon/line.js';
import {inMoon,inJunction,inPetri,inCanyon} from './line.js';
import {inDrop} from './petri/line.js';
import {replyTime,withinEarshot} from './skywhale/line.js';
import {atJunction,focus,hail} from './junction/hello.js';
import {flyby,onApproach} from './moon-plan.js';
import {pianoInput,shortcuts} from './piano-input.js';
import {Shape} from './shape.js';
import {atmosphere} from './weather.js';
import {rainLayers} from './storm-score.js';
import {material} from './render.js';
import {coachGlass,paint} from './stock.js';
import {observers} from './observers.js';
import {furnish} from './interior.js';
import {travelers} from './passengers.js';

// The cars follow different tangents. Transform each rigid piece by the
// corresponding joint's world matrix. Three floating point texels per pivot
// keep the animated people, lamps, and fittings in a single opaque draw.
const cabinV=`
 attribute vec4 ink;
 attribute float joint;
 uniform highp sampler2D pose;
 varying vec4 hue;
 varying vec3 P,N;
 void main(){
   int j=int(joint+.5);
   vec4 x=texelFetch(pose,ivec2(0,j),0);
   vec4 y=texelFetch(pose,ivec2(1,j),0);
   vec4 z=texelFetch(pose,ivec2(2,j),0);
   mat3 m=transpose(mat3(x.xyz,y.xyz,z.xyz));
   P=m*position+vec3(x.w,y.w,z.w);
   vec3 lengths=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(normal/max(lengths,vec3(.000001))));
   hue=ink;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const cabinF=`
 ${atmosphere}
 varying vec3 P,N;
 varying vec4 hue;
 void main(){
   if(mirrorPass>.5&&P.y<sea-.1)discard;
   vec3 E=normalize(cameraPosition-P),n=normalize(N);
   if(dot(n,E)<0.)n=-n;
   float f=(hue.a*255.-128.)/127.;
   float key=max(0.,dot(n,normalize(E*.58+vec3(.38,.86,-.04))));
   float bounce=.19*max(0.,dot(n,lightDir));
   float rim=1.-max(0.,dot(n,E));
   vec3 lamp=vec3(1.,.831,.665);
   vec3 warmth=mix(vec3(1.,.922,.855),lamp,night*.39);
   vec3 col=hue.rgb*(warmth*(.572+.509*key+bounce)+ambient*.102);
   col+=hue.rgb*vec3(.127,.102,.107)*max(-n.y,.0);
   col+=mix(vec3(.23,.135,.112),vec3(.052,.194,.255),space)*rim*rim;
   vec3 halfVec=normalize(E+vec3(.36,.8,.27));
   float spec=pow(sat(dot(n,halfVec)),32.);
   col+=max(0.,f)*(.517*spec+.136*rim*rim)*lamp;
   col=mix(col,hue.rgb*(1.18+.214*night),max(0.,-f));
   col+=hue.rgb*space*vec3(.006,.056,.151);
   if(biome==26.)col*=mix(vec3(.55,.388,.284),vec3(1.),high);
   gl_FragColor=vec4(col,1.);
 }
`;
const windowV=`
 varying vec3 P,N,local;
 void main(){
   local=position;P=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;
const windowF=`
 ${atmosphere}
 varying vec3 P,N,local;
 void main(){
   vec3 v=normalize(cameraPosition-P),n=normalize(N);
   if(dot(v,n)<0.)n=-n;
   vec3 r=reflect(-v,n);
   float edge=pow(1.-max(.0,dot(n,v)),3.);
   float t=r.y+.074*r.x-.123*r.z;
   float glint=(1.-smoothstep(.005,.039,abs(t-.381)))+.59*(1.-smoothstep(.01,.032,abs(t-.515)));
   vec3 env=mix(gradientSky(r),vec3(.09,.26,.566),space);
   vec3 c=mix(vec3(.069,.382,.567),env,.48)+.546*glint+vec3(.331,.472,.522)*edge;
   if(biome==26.)c*=mix(vec3(.31,.266,.24),vec3(1.),high);
   if(biome==12.)c+=cityShine(P,n,v,.62,edge)*(1.-high);
   float roof=smoothstep(.25,.7,abs(n.y));
   float alpha=.074+edge*.366+.213*roof+.178*glint+.14*roof*glint;
   if(biome==19.&&squall.y>.02){
     vec2 glass=vec2(mix(local.z,local.x,smoothstep(.559,.78,abs(n.z))),local.y);
     glass=mix(glass,vec2(local.x,-local.z),roof);
     float tick=squall.x;
     vec2 u=glass+vec2(glass.y*.198,0.);
     float wet=0.;
     for(int i=0;i<${rainLayers};i++){
       vec2 pt=u*vec2(11.,2.76)+float(i)*vec2(13.5,.443);
       float seed=fract(sin(floor(pt.x)*99.571)*291.13);
       pt.y+=seed*2.783+tick*(.316+seed*1.947+roof*1.89);
       vec2 g=fract(pt)-.5;
       g.x+=sin(pt.y*4.1)*.061+.129*sin(tick*1.76+seed*6.28);
       float bead=1.-smoothstep(.034,.271,length(g*vec2(1.,3.)));
       float trail=(1.-smoothstep(.01,.127,abs(g.x)))*smoothstep(-.08,.02,g.y)*(1.-smoothstep(.03,.41,g.y));
       wet=max(wet,(bead+.411*trail)*smoothstep(.09,.42,seed));
     }
     c+=vec3(.48,.731,.925)*(.068+.763*wet+.461*gale.w)*squall.y;
     alpha+=squall.y*(.037+.217*wet+.043*roof);
   }
   if(biome==13.){
     vec2 sheet=vec2(local.z+.152*local.x,local.y+.526*local.x);
     vec4 ice=texture2D(grain,sheet*.118);
     float rim=smoothstep(3.48,3.96,local.y)+1.-smoothstep(2.15,2.54,local.y);
     rim=mix(rim,.3,roof);
     float frost=(.66*rim+.47*smoothstep(.52,.76,ice.r))*(.2+ice.g+ice.a*.22)*winter.y;
     c=mix(c,vec3(.73,.882,1.)+ice.g*.173,min(1.,frost));
     alpha+=.629*frost;
   }
   gl_FragColor=vec4(c,min(.651,alpha));
 }`;
export class Saloon {
 constructor(view,stock){
   this.roots=stock.groups.map(()=>new T.Object3D());
   this.jobs=[];this.bones=[];this.halos=[];this.guests={};
   this.body=new Shape();this.joints=[];
   const glass=material(view.u,windowV,windowF,{transparent:true,depthWrite:false,forceSinglePass:true});
   this.panes=[];
   for(let i=0;i<2;i++){
     const pane=coachGlass(i===0).mesh(glass,view.misc);
     pane.renderOrder=12;this.panes.push(pane);
     furnish(this,this.roots[i],i);
   }
   const cab=new Shape();
   for(let k of [-1,1]){
     for(let z of [3.168,4.507]){
       const p=(a,b)=>v(k*1.52,a,z+b*.506);
       cab.quad(p(2.914,-1),p(3.996,-1),p(3.996,1),p(2.914,1),0,0,v(k,0,0));
     }
     const q=(a,b)=>v(.705*k+.534*b,a,5.351);
     cab.quad(q(2.914,-1),q(3.996,-1),q(3.996,1),q(2.914,1),0,0,axisZ);
   }
   this.panes[3]=cab.mesh(glass,view.misc);this.panes[3].renderOrder=12;
   observers(this,this.roots[0]);
   travelers(this,this.roots);
   const tex=this.palette=new T.DataTexture(new Float32Array(this.bones.length*12),3,this.bones.length,T.RGBAFormat,T.FloatType);
   tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
   const shade=material({...view.u,pose:{value:tex}},cabinV,cabinF);
   const m=this.interior=this.body.mesh(shade,view.misc);
   m.geometry.setAttribute('joint',new T.Float32BufferAttribute(this.joints,1));
   m.frustumCulled=false;m.renderOrder=3;
   this.body=null;this.joints=null;
 }
 guest(id,head,radius){
   this.guests[id]={id,head,radius,start:-32,end:-32,pulse:0,weight:0};
   return this.guests[id];
 }
 restart(){
   this.hail=null;
   for(const g of Object.values(this.guests)){
     g.start=g.end=-32;g.pulse=g.weight=0;
   }
 }
 // Project just the two moving heads into CSS pixels. Hits always follow
 // the current coach and camera, including portrait crops and banked turns.
 greet(canvas,view,audio){
   const guests=Object.values(this.guests),p=v();
   this.piano=pianoInput(view,audio,canvas);
   const hit=(x,y)=>{
     let best=1,nearest=null;
     for(const guest of guests){
       p.setFromMatrixPosition(guest.head.matrixWorld);
       const dot=max(20,guest.radius*view.camera.projectionMatrix.elements[5]*view.h/(2*p.distanceTo(view.camera.position)));
       p.project(view.camera);
       // A platform camera can be looking away from the Express.
       if(p.z< -1||p.z>=1)continue;
       const dx=x-(1+p.x)*view.w*.5,dy=y-(1-p.y)*view.h*.5-dot*.103;
       const dist=(dx*dx+dy*dy*.712)/(dot*dot);
       if(dist<best){best=dist;nearest=guest}
     }
     // A tap on the den's resident rings the same bell as the rear
     // traveler. The targets only exist while the keeper is in frame.
     if(!nearest&&view.keyboard)nearest=view.keyboard.hit(x,y);
     if(!nearest&&view.keeperTarget){
       // In the Junction several passengers can line up with a much
       // larger creature across the hall. Prefer a near, centred hit.
       let rank=Infinity;
       for(const contact of view.keeperTarget){
         const {node,radius,y:offset=0}=contact;
         p.set(0,offset,0).applyMatrix4(node.matrixWorld);
         const d=p.distanceTo(view.camera.position);
         const r=max(21,radius*view.camera.projectionMatrix.elements[5]*view.h/(2*d));
         p.project(view.camera);
         const dx=x-(1+p.x)*view.w*.5,dy=y-(1-p.y)*view.h*.5;
         const miss=(dx*dx+dy*dy)/(r*r);
         if(p.z< -1||p.z>=1||miss>=1)continue;
         if(!contact.voice)return this.guests.friend;
         const score=d*(.694+.306*miss);
         if(score>=rank)continue;
         rank=score;nearest=contact;
         contact.pan=clamp(p.x,-.87,.87);
         contact.rise=p.y;
       }
     }
     if(!nearest&&view.arcadePlay)return this.guests.friend;
     return nearest;
   };
   const signal=contact=>{
     const guest=contact?.voice?this.guests.friend:contact;
     if(!guest||this.time===undefined||document.hidden)return;
     if(guest.pitch!==undefined){this.piano.play(guest);return}
     const t=this.time;
     // The passenger can keep waving while another alien answers.
     // Copy the ticket number only. Targets are re-used every frame.
     const friend=guest===this.guests.friend;
     const play=view.arcadePlay&&friend;
     const pod=this.podAge!=null&&friend;
     const dish=this.dishAge!=null&&friend;
     const river=this.riverAge!=null&&friend;
     const reply=play||pod||dish||river;
     const call=this.atJunction&&friend;
     if(call){
       if(this.hail&&t-this.hail.time<.48)return;
       if(contact===guest&&this.stationVoice)contact=focus(this.stationVoice,view,this.stationPortrait);
       this.hail=hail(this.hail,t,contact);
     }else if(reply){
       if(play&&!view.arcadePlay(t))return;
       // A wave in orbit must not consume the first reply on landing.
       const since=t-guest.start;
       // Give the second whistle echo time to reach the train.
       if(river&&since<2.27&&atRiver(this.riverAge-since))return;
       // After division both daughters can answer during a single arm wave.
       if(dish&&since<.614&&inDrop(this.dishAge-since))return;
       if(pod&&since<replyTime&&withinEarshot(this.podAge-since))return;
       guest.start=t;
     }else if(t-guest.start<(guest.rearm||.264))return;
     if(!reply&&guest.end<t+.511)guest.start=t-.37*guest.weight;
     const chime=t>guest.end-.715;
     guest.end=t+2.136;
     if(reply||call||chime)audio.greeting(guest.id==='cat',contact.voice,contact.pan,this.hail);
   };
   canvas.setAttribute('aria-label','Starfall Express crossing planets. Select the traveler or press W to wave. Wave to Luce the sea dragon or ring the bells in Bellamar. Wave to the Whiteout Pass yeti, Storm Cape lighthouse, Grand Meridian clock, the crew and Baron in Gutterwick Sewers, the smith in Crown Ironworks, the radio moths in Lodestar Dunes, Pip in Thunderbell Isles, Maple the red panda in Voxel Vale, Oona the octopus in Pearl Reef, or Maestro Miso in Piano Palace. Press W or tap a giant in Rumble Rift to bounce the armies into the air. Tap the monster in Blackjaw Pass or press W to whistle at it. Tap Kingsmere Castle or press W for the royal fanfare and a flight of doves. Tap a campfire or press W in The Last Fires to call to the cloaked figures. Tap a solar flare or press W on the Sun to send up two fountains of plasma. Press W or tap an astronaut, rocket, rover or robot on the Moon for a jetpack flyby. Press W to greet Elsewhere Junction or tap a passenger, creature, train or portal for a reply. Tap a washer in The Star Laundry or press W to set the stars loose. Tap a stone face or press W in The Sleeping Court to stir the forest. In Glimmergill Caverns, tap a mushroom person or the fruit in the shrine, or press W to send tiny mushrooms floating up from the water. Tap a worker or press W at Redrock Oilfield for a wave and a burst of flame from the flare stacks. Tap a reader or press W in The Infinite Library to send a flock of books into the air. In The Mural Engine, tap a painting or press W to make the creatures dance alongside the train. On Mount Larkspur, press W or tap an eagle, hiker, cable car or the observatory to play a horn call and hear the echoes. In Quarter Moon Arcade, tap the game or press W to earn a bonus star on each of three stages. In Cloudback Crossing, tap a skywhale or press W for a song and a rainbow spout. In A Thousand Lanterns, tap a flying carpet or press W to send a spiral of lanterns into the sky. In Petri Passage, tap a microbe or press W to send a wave of fluorescence through the dish. In Grand Canyon, tap a raft, a condor or a bighorn sheep, or press W to hear the whistle echo and see the paddlers raise their oars. Tap the piano keys or play A through K, with 2, 3, 5, 6 and 7 for the black keys. You can also tap a Thunderbell tower to ring the bells. Select the cat or press C to greet it.');
   canvas.setAttribute('aria-keyshortcuts','W C');
   canvas.tabIndex=0;
   canvas.addEventListener('pointermove',e=>{
     if(e.pointerType!=='touch')canvas.style.cursor=hit(e.clientX,e.clientY)?'pointer':'';
   },{passive:true});
   canvas.addEventListener('pointerdown',e=>{
     if(e.button===0&&(e.isPrimary||view.keyboard))signal(hit(e.clientX,e.clientY));
   },{passive:true});
   addEventListener('keydown',e=>{
     if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.target!==canvas&&e.target!==document.body&&e.target!==audio.button&&!e.target.closest?.('#switcher,#piano,#station-views'))return;
     if(document.getElementById('worlds')?.hidden===false||document.getElementById('view-options')?.hidden===false)return;
     const k=e.key.toLowerCase();
     if(k==='c'||k==='w')signal(this.guests[k==='c'?'cat':'friend']);
     if(view.keyboard){
       const i=shortcuts.indexOf(k);
       if(i>=0)this.piano.play(60+i);
     }
   });
 }
 pivot(parent,x=0,y=0,z=0){
   let o=new T.Object3D();o.position.set(x,y,z);
   parent.add(o);return o;
 }
 bind(parent,shape){
   if(!shape.count)return;
   let n=this.bones.length;
   this.bones.push(parent);
   this.body.add(shape,v());
   for(let i=0;i<shape.count;i++)this.joints.push(n);
 }
 part(parent,b,x=0,y=0,z=0){
   let o=this.pivot(parent,x,y,z);
   this.bind(o,b);return o;
 }
 act(fn){this.jobs.push(fn)}
 light(node,p,size,color,alpha=.424,spark=.137){
   const h={node,p,size,color,alpha,spark};this.halos.push(h);return h;
 }
 update(view,stock,state){
   this.piano?.update();
   const t=this.time=state.t;
   this.atJunction=inJunction(state.world)&&atJunction(state.age);
   this.stationVoice=state.stationVoice;
   this.stationPortrait=state.stationPortrait;
   if(!this.atJunction)this.hail=null;
   this.podAge=state.ferry&&withinEarshot(state.age)?state.age:null;
   this.dishAge=inPetri(state.world)&&inDrop(state.age)?state.age:null;
   this.riverAge=inCanyon(state.world)&&atRiver(state.age)?state.age:null;
   // Let the whole jetpack pass finish before calling the pilot back.
   this.guests.friend.rearm=inMoon(state.world)&&onApproach(state.age)?flyby:0;
   for(const id in this.guests){
     const g=this.guests[id];
     g.weight=windowed(g.start,g.start+.402,g.end-.51,g.end,t);
     g.pulse=sin((t-g.start)*11.33)*g.weight;
   }
   for(let i=0;i<4;i++){
     const root=this.roots[i],car=stock.groups[i];
     root.position.copy(car.position);root.quaternion.copy(car.quaternion);
     if(this.panes[i]){
       const pane=this.panes[i];pane.position.copy(root.position);pane.quaternion.copy(root.quaternion);
     }
   }
   const root=this.roots[0],eye=view.camera.position.clone().sub(root.position).applyQuaternion(root.quaternion.clone().invert());
   const turn=cross(axisZ.clone().applyQuaternion(root.quaternion),axisZ.clone().applyQuaternion(this.roots[1].quaternion)).y;
   for(const fn of this.jobs)fn(t,state,eye,turn);
   for(const i of [0,1,3])this.roots[i].updateMatrixWorld(true);
   const dst=this.palette.image.data;
   let j=0;
   for(const o of this.bones){
     const m=o.matrixWorld.elements;
     for(let k=0;k<3;k++){
       dst[j++]=m[k];dst[j++]=m[4+k];dst[j++]=m[8+k];dst[j++]=m[12+k];
     }
   }
   this.palette.needsUpdate=true;
 }
 lights(layer,eye){
   for(const {node,p,size,color,alpha,spark} of this.halos){
     if(alpha<.002)continue;
     const pos=p.clone().applyMatrix4(node.matrixWorld);
     pos.lerp(eye,min(.19,.182*size/pos.distanceTo(eye)));
     layer.add(pos,size,size,color,alpha,spark);
   }
 }
}
