import {T,v,clamp,smooth,min,max} from './math.js';
import {foldLens} from './fold-lens.js';
import {heatLens} from './sun-heat.js';

// Three small light buffers. Downsample bright, saturated sources once, then
// soften the close halo and the broader scatter separately in the fog.
const vertexShader=`
 varying vec2 tc;
 void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const down=`
 uniform sampler2D source;
 uniform vec2 stepUV;
 uniform float threshold,canalTone;
 uniform vec4 arcade;
 varying vec2 tc;
 vec3 glow(vec2 p){
   vec3 c=texture2D(source,p).rgb;
   float peak=max(max(c.r,c.g),c.b);
   float t=smoothstep(.46+.119*min(1.,canalTone),.957+.036*min(1.,canalTone),peak);
   if(canalTone>5.5)t=smoothstep(.739,1.,peak);
   else if(canalTone>4.5)t=smoothstep(.381,.959,c.g+.144*c.b);
   if(canalTone>14.5){
     t=smoothstep(.57,.976,peak);
   }else if(canalTone>13.5){
     t=smoothstep(.659,1.,peak)*(.56+.44*c.r);
   }else if(canalTone>12.5){
     t*=1.-.82*min(c.r,min(c.g,c.b));
   }else if(canalTone>11.5){
     float day=smoothstep(6.72,7.91,arcade.x)*(1.-smoothstep(13.08,14.88,arcade.x));
     t*=1.-day*.837-.127*min(c.r,min(c.g,c.b));
   }
   return mix(c,c*c*t,threshold);
 }
 void main(){
   vec2 d=stepUV;
   vec3 c=glow(tc+d)+glow(tc-d)+glow(tc+vec2(d.x,-d.y))+glow(tc+vec2(-d.x,d.y));
   gl_FragColor=vec4(c*.25,1.);
 }
`;
const blur=`
 uniform sampler2D source;
 uniform vec2 stepUV;
 varying vec2 tc;
 void main(){
   vec2 a=stepUV*1.444,b=stepUV*3.382;
   vec3 x=.216*texture2D(source,tc).rgb;
   x+=.313*(texture2D(source,tc+a).rgb+texture2D(source,tc-a).rgb);
   x+=.079*(texture2D(source,tc+b).rgb+texture2D(source,tc-b).rgb);
   gl_FragColor=vec4(x,1.);
 }
`;
const resolve=`
 uniform sampler2D source,nearLight,broadLight,mistLight;
 uniform float amount,canalTone,now;
 uniform sampler2D grain;
 varying vec2 tc;
 void main(){
   vec3 image=texture2D(source,tc).rgb;
   vec3 near=texture2D(nearLight,tc).rgb;
   vec3 wide=texture2D(broadLight,tc).rgb;
   vec3 haze=texture2D(mistLight,tc).rgb;
   vec3 flux=near*.857+wide*.781+haze*.691;
   float edge=dot(tc-.5,tc-.5);
   // Gentle film shoulder keeps the graphic edges of the boards and glass.
   vec3 sharp=clamp((image-.033)*1.1,0.,1.);
   vec3 c=1.-(1.-sharp)*exp(-flux*1.03);
   c+=.071*near;
   c*=1.-smoothstep(.06,.571,edge)*.237;
   if(canalTone>14.5){
     // A dark-field halo around the transparent cell walls.
     vec3 base=clamp((image-.014)*1.057,0.,1.);
     c=1.-(1.-base)*exp(-(.284*near+.316*wide+.322*haze));
     c*=1.-.287*smoothstep(.064,.536,edge);
   }else if(canalTone>13.5){
     vec3 warm=near*.54+wide*.47+haze*.63;
     c=1.-(1.-clamp((image-.013)*1.058,0.,1.))*exp(-warm*vec3(1.07,1.,.93));
     c*=1.-.214*smoothstep(.066,.58,edge);
   }else if(canalTone>12.5){
     // Lift only specular glints and the blue light of the markings.
     c=pow(clamp((image-.013)*1.019,0.,1.),vec3(1.038,1.032,1.009));
     c=1.-(1.-c)*exp(-.203*near-.154*wide-.123*haze);
     c*=1.-.147*smoothstep(.073,.568,edge);
   }else if(canalTone>11.5){
     // Phosphor bloom with a fine stationary shadow mask. Keep the
     // outline of each sprite crisp and the deep blue blacks intact.
     vec3 lamp=.52*near+.463*wide+.588*haze;
     c=1.-(1.-clamp((image-.008)*1.027,0.,1.))*exp(-lamp);
     c*=1.-.223*smoothstep(.092,.571,edge);
     c*=1.-.058*mod(floor(gl_FragCoord.y),2.);
   }else if(canalTone>10.5){
     vec3 metal=clamp((image-.014)*1.062,0.,1.);
     vec3 light=amount*(near*.581+wide*.54+haze*.682);
     c=mix(image,1.-(1.-metal)*exp(-light),amount);
     c*=1.-.232*smoothstep(.052,.57,edge);
   }else if(canalTone>9.5){
     vec3 ink=clamp((image-.026)*1.084,0.,1.);
     c=1.-(1.-ink)*exp(-(.425*near+.402*wide+.535*haze));
     c*=1.-.265*smoothstep(.06,.564,edge);
   }else if(canalTone>8.5){
     // Irregular vertical refraction above the flats. Leave the near
     // carriage and ties sharp as they pass under the camera.
     vec2 st=vec2(tc.x*.696,tc.y*1.871)+vec2(.009,-.049)*now;
     vec2 heat=texture2D(grain,st).ga-.5;
     float band=exp(-103.*(tc.y-.514)*(tc.y-.514));
     float amount=band*(.58+.42*smoothstep(.043,.266,abs(tc.x-.5)));
     vec3 plate=texture2D(source,tc+amount*heat*vec2(.00164,.00414)).rgb;
     vec3 pigment=clamp((plate-.026)*1.064,0.,1.);
     c=1.-(1.-pigment)*exp(-(.218*near+.177*wide+.195*haze)*vec3(1.,.849,.734));
     c*=1.-.261*smoothstep(.079,.592,edge);
   }else if(canalTone>7.5){
     vec3 deep=clamp((image-.016)*1.047,0.,1.);
     c=1.-(1.-deep)*exp(-(.48*near+.526*wide+.64*haze));
     c*=1.-.33*smoothstep(.035,.542,edge);
   }else if(canalTone>6.5){
     vec3 coat=clamp((image-.024)*1.072,0.,1.);
     c=1.-(1.-coat)*exp(-(.47*near+.423*wide+.412*haze)*vec3(.978,1.025,1.071));
     c*=1.-.249*smoothstep(.069,.56,edge);
   }else if(canalTone>5.5){
     vec3 coat=clamp((image-.01)*1.028,0.,1.);
     c=1.-(1.-coat)*exp(-(.51*near+.273*wide+.202*haze));
     c*=1.-.265*smoothstep(.062,.55,edge);
   }else if(canalTone>3.5){
     vec3 deep=clamp((image-.027)*1.078,.0,1.);
     vec3 body=pow(deep,vec3(1.04,1.055,1.012))+vec3(.006,.01,.019);
     c=1.-(1.-body)*exp(-(near*.481+wide*.49+haze*.514)*vec3(.924,1.05,1.118));
     c*=1.-smoothstep(.051,.585,edge)*.319;
   }else if(canalTone>2.5){
     vec3 dark=clamp((image-.024)*1.056,0.,1.);
     dark=pow(dark,vec3(1.053,1.044,1.034))+vec3(.005,.009,.019);
     c=1.-(1.-dark)*exp(-(near*.548+wide*.488+haze*.43)*vec3(1.02,.87,1.096));
     c*=1.-smoothstep(.039,.57,edge)*.314;
   }else if(canalTone>1.5){
     vec3 deep=clamp((image-.027)*1.023,0.,1.);
     vec3 body=pow(deep,vec3(1.078,1.065,1.04))+vec3(.008,.011,.021);
     vec3 light=near*.625+wide*.56+haze*.45;
     c=1.-(1.-body)*exp(-light*vec3(1.03,.873,.742));
     c*=1.-smoothstep(.056,.525,edge)*.313;
   }else if(canalTone>.5){
     // Gas light pools in a cold vault. Let the pale reflections and sparks
     // bloom into the mist without clipping the red paint or the enamel.
     vec3 deep=clamp((image-.041)*1.014,0.,1.);
     deep=pow(deep,vec3(1.084,1.058,1.04))*vec3(.917,.952,1.039)+vec3(.009,.016,.028);
     vec3 light=near*.473+wide*.369+haze*.292;
     c=1.-(1.-deep)*exp(-light*vec3(1.068,.96,.816));
     c*=1.-smoothstep(.038,.521,edge)*.345;
   }
   gl_FragColor=vec4(mix(image,c,amount),1.);
 }
`;
export class Radiance {
 constructor(view){
   const R=T.WebGLRenderTarget;
   const samples=view.tile?0:min(4,view.renderer.capabilities.maxSamples||0);
   this.scene=new T.Scene();
   this.color=new R(1,1,{samples,depthBuffer:true,stencilBuffer:false});
   this.levels=[4,10,25].map(ratio=>({ratio,
     front:new R(1,1,{depthBuffer:false}),back:new R(1,1,{depthBuffer:false})}));
   const [a,b,c]=this.levels;
   const u=this.uniforms={source:{value:null},stepUV:{value:new T.Vector2()},
    nearLight:{value:a.front.texture},broadLight:{value:b.front.texture},mistLight:{value:c.front.texture},
    amount:{value:1},canalTone:{value:0},threshold:{value:1}};
   const program=fragmentShader=>new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
   this.down=program(down);this.blur=program(blur);this.resolve=program(resolve);
   this.lens=program(foldLens);this.heat=program(heatLens);
   u.arcade=view.u.arcade;u.now=view.u.now;u.grain=view.u.grain;u.solar=view.u.solar;u.flare=view.u.flare;
   u.resolution=view.u.resolution;u.passTime=view.u.passTime;
   u.spine={value:new T.Vector4()};
   const plane=this.mesh=new T.Mesh(new T.PlaneGeometry(2,2),this.down);
   plane.frustumCulled=false;this.scene.add(plane);
 }
 start(view,fold=false){
   const {x:w,y:h}=view.u.resolution.value;
   this.color.setSize(w,h);
   if(!fold)for(const {ratio,front,back} of this.levels){
     const x=max(1,Math.ceil(w/ratio)),y=max(1,Math.ceil(h/ratio));
     front.setSize(x,y);back.setSize(x,y);
   }
   this.ready=true;view.renderer.setRenderTarget(this.color);
 }
 projectTrain(camera,route,state){
   const tail=route.frame(state.s+1).xyz(0,2.6).project(camera);
   const head=route.frame(state.s+36).xyz(0,2.6).project(camera);
   this.uniforms.spine.value.set(tail.x,tail.y,head.x,head.y).multiplyScalar(.5).addScalar(.5);
 }
 // Between worlds the radiance pass is idle. Borrow just its colour
 // buffer and fullscreen triangle pair for the brief orbital distortion.
 distort(view,route,state){
   const u=this.uniforms,{camera,renderer}=view;
   this.projectTrain(camera,route,state);
   u.source.value=this.color.texture;u.amount.value=state.fold;
   this.mesh.material=this.lens;
   renderer.setRenderTarget(null);renderer.render(this.scene,camera);
 }
 finish(view,state,route){
   const u=this.uniforms,r=view.renderer,source=this.color;
   const render=(target,input,mat,x=0,y=0)=>{
     u.stepUV.value.set(x/input.width,y/input.height);
     u.source.value=input.texture;
     this.mesh.material=mat;r.setRenderTarget(target);r.render(this.scene,view.camera);
   };
   u.canalTone.value=route.petri?15:route.lanterns?14:route.skywhale?13:route.arcade?12:route.magitech?11:route.library?10:route.oilfield?9:route.caverns?8:route.junction?7:route.moon?6:route.sun?5:view.u.biome.value===19?4:view.u.biome.value===18?3:view.u.biome.value===17?2:view.u.biome.value===16?1:0;
   let prev=source;
   for(const {ratio,front,back} of this.levels){
     u.threshold.value=prev===source?1:0;
     const spread=prev===source?1.036:.709;
     render(front,prev,this.down,spread,spread);
     render(back,front,this.blur,1.17,0);
     render(front,back,this.blur,0,.92);
     prev=front;
   }
   u.amount.value=(view.u.biome.value===24?.68:view.u.biome.value===22?.48:1)*(1-smooth(.07,.975,state.high));
   if(route.sun)this.projectTrain(view.camera,route,state);
   render(null,source,route.sun?this.heat:this.resolve);
 }
 release(lost=false){
   if(this.ready){
     this.color.dispose();
     for(let {front,back} of this.levels){front.dispose();back.dispose()}
     this.ready=false;
   }
   if(lost){
     this.down.dispose();this.blur.dispose();this.resolve.dispose();this.lens.dispose();this.heat.dispose();
     this.mesh.geometry.dispose();
   }
 }
}
