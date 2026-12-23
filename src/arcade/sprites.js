import {T,cos,sin,v} from '../math.js';

// A tiny local sprite sheet, authored as pixel maps. Each stamp has
// a transparent gutter. Filtering only the edge of a magnified pixel
// keeps diagonals legible without softening the artwork.
const sheetSize=512;
export function sheet(){
 const data=new Uint8Array(sheetSize*sheetSize*4);
 const tiles=new Map();
 let x=1,y=1,bottom=0;
 const add=(key,tile)=>{
   if(tiles.has(key))throw Error('Duplicate sprite '+key);
   const {w,h}=tile;
   if(x+w+1>sheetSize){x=1;y=bottom+2}
   if(y+h+1>sheetSize||w+2>sheetSize)throw Error('Arcade atlas full');
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const c=tile.get(i,j);
     if(c<0)continue;
     const a=((y+j)*sheetSize+x+i)*4;
     data[a]=c>>16;data[a+1]=c>>8;data[a+2]=c;data[a+3]=255;
   }
   tiles.set(key,{x,y,w,h});
   x+=w+2;bottom=Math.max(bottom,y+h);
 };
 const texture=new T.DataTexture(data,sheetSize,sheetSize);
 texture.minFilter=texture.magFilter=T.LinearFilter;
 texture.needsUpdate=true;
 return {add,texture,tiles};
}

const vs=`
 attribute vec3 center,across,rise;
 attribute vec4 tile,paint;
 varying vec2 pixel;
 varying vec4 ink;
 uniform vec2 resolution;
 void main(){
   vec3 p=center+across*position.x+rise*position.y;
   pixel=tile.xy+tile.zw*vec2(.5+position.x,.5-position.y);
   ink=paint;
   #ifdef COUNTER
     gl_Position=vec4(p.xy*2./resolution-1.,0.,1.);
   #else
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   #endif
 }
`;
const fs=`
 varying vec4 ink;
 varying vec2 pixel;
 uniform sampler2D page;
 void main(){
   vec2 w=clamp(fwidth(pixel),vec2(.0001),vec2(1.));
   vec2 d=fract(pixel);
   vec2 uv=floor(pixel)+min(d/w,.5)+max((d-1.)/w+.5,0.);
   vec4 rgba=texture2D(page,uv/${sheetSize}.);
   if(rgba.a<.45)discard;
   vec3 c=ink.rgb*rgba.rgb/max(.001,rgba.a);
   #ifdef COUNTER
     gl_FragColor=vec4(c,ink.a);
   #else
     // The backdrop sprites are opaque point-sampled drawings. Their
     // last channel describes how much paint shows through the haze.
     gl_FragColor=vec4(mix(vec3(.508,.515,.821),c,ink.a),1.);
   #endif
 }
`;

export function spritePrograms(atlas){
 const page={value:atlas.texture};
 return {
   sprites:{vs,fs,uniforms:{page}},
   counter:{vs,fs,uniforms:{page},options:{defines:{COUNTER:1},depthTest:false,depthWrite:false,transparent:true,forceSinglePass:true}}
 };
}

// One instanced draw for all the scenery sprites. The score is drawn
// in a second pass in integer display pixels, unaffected by the lens.
export class Sprites {
 constructor(land,tiles,counter=false){
   this.tiles=tiles;
   const g=this.geometry=new T.InstancedBufferGeometry();
   this.count=0;this.limit=counter?64:2048;
   g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));
   g.setIndex([0,1,2,0,2,3]);
   const attr=(name,n)=>{
     const a=new T.InstancedBufferAttribute(new Float32Array(n*this.limit),n);
     a.setUsage(T.DynamicDrawUsage);
     g.setAttribute(name,a);
     return a;
   };
   this.center=attr('center',3);this.across=attr('across',3);this.rise=attr('rise',3);
   this.tile=attr('tile',4);this.paint=attr('paint',4);
   this.attrs=[this.center,this.across,this.rise,this.tile,this.paint];
   const fx=land.view.arcadeFX;
   const mesh=this.mesh=new T.Mesh(g,counter?fx.counter:fx.sprites);
   mesh.visible=false;mesh.userData.mobile=true;
   mesh.frustumCulled=false;
   if(counter)mesh.renderOrder=1000;
   land.atmos.add(mesh);
   this.x=v(1);this.y=v(0,1);
 }
 begin(camera){
   this.count=0;
   if(camera){
     this.x.setFromMatrixColumn(camera.matrixWorld,0);
     this.y.setFromMatrixColumn(camera.matrixWorld,1);
   }
 }
 // Basis vectors in the camera plane by default. Pass a local basis
 // for murals, tilted coins, flat shadows or ground markings.
 put(key,p,size,angle=0,stretch=1,color=0xffffff,x=this.x,y=this.y,alpha=1){
   if(!size||!stretch||!alpha)return;
   const t=this.tiles.get(key);
   if(!t)throw Error('Missing sprite '+key);
   if(this.count===this.limit)throw Error('Too many arcade sprites');
   const i=this.count++,a=cos(angle),b=sin(angle),w=size*t.w*stretch,h=size*t.h;
   this.center.setXYZ(i,p.x,p.y,p.z);
   this.across.setXYZ(i,w*(a*x.x+b*y.x),w*(a*x.y+b*y.y),w*(a*x.z+b*y.z));
   this.rise.setXYZ(i,h*(a*y.x-b*x.x),h*(a*y.y-b*x.y),h*(a*y.z-b*x.z));
   this.tile.setXYZW(i,t.x,t.y,t.w,t.h);
   this.paint.setXYZW(i,(color>>16&255)/255,(color>>8&255)/255,(color&255)/255,alpha);
 }
 finish(){
   this.mesh.visible=this.count>0;
   this.geometry.instanceCount=this.count;
   if(!this.count)return;
   for(const a of this.attrs){
     a.clearUpdateRanges();a.addUpdateRange(0,this.count*a.itemSize);a.needsUpdate=true;
   }
 }
}
