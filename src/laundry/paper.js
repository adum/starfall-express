import {T,windowed} from '../math.js';

// The train and rails pass through the same ink and paper as the drawings.
// All coordinates here are in paper pixels, independent of train position.
const print=`
 uniform sampler2D proof,grain;
 uniform vec2 resolution;
 uniform float amount;
 varying vec2 pos;
 float grey(vec3 color){return dot(color,vec3(.277,.583,.14));}
 void main(){
   vec2 pixel=1./resolution;
   vec2 p=pos*resolution;
   float scale=clamp(resolution.y/844.,.84,2.);
   vec2 u=p/scale;
   vec4 fibers=texture2D(grain,u/256.);
   vec4 wash=texture2D(grain,u/872.);
   vec2 drift=(fibers.ag-.5)*.71+.29*(wash.ra-.5);
   vec2 q=pos+drift*pixel*scale;
   vec3 source=texture2D(proof,pos).rgb;
   vec3 litho=texture2D(proof,q).rgb;
   vec2 x=vec2(1.,0.)*pixel*scale,y=vec2(0.,1.)*pixel*scale;
   vec3 r=texture2D(proof,q+x).rgb,l=texture2D(proof,q-x).rgb;
   vec3 t=texture2D(proof,q+y).rgb,b=texture2D(proof,q-y).rgb;
   float edge=max(length(r-l),length(t-b));
   float contour=smoothstep(.15,.933,edge)*(.451+.23*fibers.g);
   float value=grey(litho);
   vec3 stock=vec3(1.,.93,.785);
   vec3 ink=vec3(.104,.085,.125);
   vec3 pigment=mix(litho,vec3(value),.079);
   // The warm plate prints a fraction of a millimetre to the left.
   pigment.r=mix(pigment.r,l.r,.179);
   pigment.b=mix(pigment.b,r.b,.14);
   pigment=pow(pigment,vec3(.943,.952,.956));
   vec3 color=pigment*vec3(1.036,.985,.924)+vec3(.024,.014,.026);
   color=mix(color,ink,contour*smoothstep(.07,.46,value)*.71);
   float stroke=sin((u.x+.61*u.y)*1.21+wash.a*9.+fibers.r*1.37);
   float cut=sin((u.x-.92*u.y)*.944+wash.r*11.+fibers.a*2.85);
   float hatch=(smoothstep(.045,.18,value)-smoothstep(.174,.457,value));
   color*=1.-(.069*smoothstep(.63,.96,stroke)+.044*smoothstep(.721,.94,cut))*hatch;
   float grainy=fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;
   float noise=.071*grainy+.047*(fibers.b-.5)+.064*(wash.r-.52)+.032*(fibers.a-.5);
   vec2 margin=min(pos,1.-pos)*resolution/scale;
   float frame=min(margin.x,margin.y);
   float width=clamp(min(resolution.x,resolution.y)/scale*.0127,3.,11.);
   float line=frame-width+(fibers.r-.5)*1.9+.75*sin(u.x*.037+u.y*.019)+.711*(wash.r-.5);
   color=mix(stock,color,smoothstep(-.6,.6,line));
   float nib=(1.-smoothstep(.58,1.751,abs(line)))+(1.-smoothstep(.12,.886,abs(line+2.731)))*.61;
   color=mix(color,ink,nib);
   color+=noise;
   gl_FragColor=vec4(mix(source,color,amount),1.);
 }
`;

export class PrintedPage{
 constructor(view){
   const target=this.target=new T.WebGLRenderTarget(1,1,{samples:view.preview?0:4});
   const {grain,resolution}=view.u;
   this.strength={value:0};
   this.plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     uniforms:{grain,resolution,amount:this.strength,proof:{value:target.texture}},
     vertexShader:`varying vec2 pos;
       void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
     fragmentShader:print,depthTest:false,depthWrite:false
   }));
   this.plane.frustumCulled=false;
 }
 start(view,state){
   const strength=windowed(-2.96,-1.741,24.01,26.221,state.age);
   if(!strength)return false;
   this.strength.value=strength;
   const {x,y}=view.u.resolution.value;
   this.target.setSize(x,y);
   view.renderer.setRenderTarget(this.target);return true;
 }
 finish({renderer,camera}){
   renderer.setRenderTarget(null);
   renderer.render(this.plane,camera);
 }
 dispose(){
   this.target.dispose();this.plane.geometry.dispose();this.plane.material.dispose();
 }
}
