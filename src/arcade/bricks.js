import {T,v} from '../math.js';

// Pixel tiles wrap actual solid blocks. Adjacent faces use identical
// texel density, including when the camera can see the end of a ledge.
export function terrainProgram(atlas){
 return {
   uniforms:{page:{value:atlas.texture}},
   vs:`
   attribute float level;
   varying vec2 pixel;
   varying float bright,range;
   void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     pixel=uv;
     bright=level;
     range=length(p.xyz);
     gl_Position=projectionMatrix*p;
   }
   `,
   fs:`
   varying vec2 pixel;
   varying float bright,range;
   uniform sampler2D page;
   uniform vec4 arcade;
   void main(){
     vec2 d=clamp(fwidth(pixel),vec2(.01),vec2(1.));
     vec2 f=fract(pixel);
     vec2 pos=floor(pixel)+min(f/d,.5)+max((f-1.)/d+.5,0.);
     vec3 c=texture2D(page,pos/vec2(textureSize(page,0))).rgb;
     c*=bright;
     float warm=smoothstep(5.,8.,arcade.x)*(1.-smoothstep(13.,16.,arcade.x));
     c*=mix(vec3(.269,.269,.486),mix(vec3(1.),vec3(1.,.873,.876),arcade.z),warm);
     vec3 fog=mix(vec3(.071,.031,.212),vec3(.544,.597,.913),warm);
     gl_FragColor=vec4(mix(c,fog,.7*smoothstep(46.,172.,range)),1.);
   }
   `,
   options:{side:T.FrontSide}
 };
}

export class Blocks {
 constructor(land){
   this.tiles=land.view.arcadeAtlas.tiles;
   this.mat=land.view.arcadeFX.bricks;
   this.p=[];this.uv=[];this.light=[];this.index=[];
 }
 face(name,c,x,y,k){
   const i=this.light.length;
   const a=this.tiles.get(name);
   if(!a)throw Error('Unknown tile '+name);
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     this.p.push(c.x+u*x.x+v*y.x,c.y+u*x.y+v*y.y,c.z+u*x.z+v*y.z);
     this.uv.push(a.x+(u+1)*.5*a.w,a.y+(1-v)*.5*a.h);
     this.light.push(k);
   }
   this.index.push(i,i+1,i+2,i,i+2,i+3);
 }
 // x is the width across the track. The +x side faces the chase camera.
 box(p,width,height,length,front,top=front,end=front,lit=1){
   const w=width/2,h=height/2,l=length/2;
   const {x,y,z}=p;
   for(const k of [-1,1]){
     this.face(front,v(x+k*w,y,z),v(0,0,-k*l),v(0,h),lit*(k>0?1:.64));
     this.face(end,v(x,y,z+k*l),v(k*w),v(0,h),lit*(k>0?.743:.584));
     this.face(k>0?top:end,v(x,y+k*h,z),v(w),v(0,0,-l*k),lit*(k>0?1.107:.391));
   }
 }
 mesh(parent){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setAttribute('level',new T.Float32BufferAttribute(this.light,1));
   g.setIndex(this.index);
   const m=new T.Mesh(g,this.mat);
   if(parent)parent.add(m);
   return m;
 }
}
