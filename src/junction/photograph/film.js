import {T,clamp,smooth} from '../../math.js';
import {shutter,reply,studio,passenger} from './shutter.js';

export const filmV=`
 varying vec2 frame;
 void main(){
   frame=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
export const filmF=`
 uniform sampler2D shot;
 uniform float develop;
 varying vec2 frame;
 void main(){
   vec2 p=frame-.5;
   vec3 image=texture2D(shot,frame).rgb;
   image=(image-.42)*1.143+.446;
   image*=vec3(1.04,1.02,.98)*(1.-.358*dot(p,p));
   gl_FragColor=vec4(mix(vec3(1.,.965,.84),image,develop),1.);
 }
`;

// One exposure through the coach window, after the current poses and
// shadows have been set. The image lives solely in this world's small
// render target. The normal eye pass selects its own draw list next.
export function instant(station){
 const {ground,atmos,route}=station.land;
 const print=station.view.junctionFX.print;
 const paper=new T.Mesh(new T.PlaneGeometry(3.08,2.2),print);
 paper.visible=false;paper.matrixAutoUpdate=false;paper.layers.set(1);
 atmos.add(paper);
 const camera=new T.PerspectiveCamera(16.6,1.4,3.392,2100);
 camera.layers.enable(1);
 let negative,exposed=false;
 ground.userData.picture={
   due(state){
     const t=state.age-shutter;
     return !exposed&&t>=-.011&&t<=2.496;
   },
   expose(view,state){
     const t=state.age-shutter;
     if(t<-.011){exposed=false;return}
     if(!this.due(state))return;
     // A seek into the returning flash would record a white frame.
     // Let it clear before revealing a late print.
     if(Math.abs(state.age-reply)<.175){print.uniforms.develop.value=0;return}
     if(!negative)negative=new T.WebGLRenderTarget(490,350);
     // Compensate a late frame (or a manual skip) by sliding the
     // viewpoint alongside the same seat, keeping the window in view.
     const subject=passenger(route,state.s);
     camera.position.copy(studio);
     camera.position.x-=1.433;
     camera.position.y-=.024;
     camera.position.z=subject.z+clamp(studio.z-subject.z,-.579,-.074);
     camera.lookAt(subject);camera.updateMatrixWorld();
     const {renderer,u}=view,previous=renderer.getRenderTarget();
     const show=paper.visible,mirror=u.useMirror.value;
     try{
       paper.visible=false;u.useMirror.value=0;
       renderer.setRenderTarget(negative);
       view.select(camera,71);
       renderer.render(view.scene,camera);
       print.uniforms.shot.value=negative.texture;
       exposed=true;
     }finally{
       renderer.setRenderTarget(previous);
       u.useMirror.value=mirror;paper.visible=show;
     }
   },
   release(){
     if(!negative)return;
     if(print.uniforms.shot.value===negative.texture)print.uniforms.shot.value=null;
     negative.dispose();negative=null;exposed=false;
   }
 };
 return (m,t)=>{
   paper.visible=!!m;
   if(!m)return;
   paper.matrix.copy(m);paper.matrixWorldNeedsUpdate=true;
   print.uniforms.develop.value=smooth(.217,.581,t-shutter);
 };
}
