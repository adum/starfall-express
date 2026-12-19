export const T=Rail3D;
export const {sin,cos,sqrt,exp,abs,pow,atan2,min,max,floor,ceil,round,PI}=Math, TAU=PI*2;
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const axisX=v(1), axisY=v(0,1), axisZ=v(0,0,1);
export const clamp=(t,a=0,b=1)=>max(a,min(t,b)),mix=(a,b,t)=>a+(b-a)*t;
export const lerp=(a,b,t)=>a.clone().lerp(b,t);
export const step=t=>t*t*(3-2*t);
export const smooth=(a,b,t)=>step(clamp((t-a)/(b-a)));
export const windowed=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t);
export const mod=(a,b)=>a-b*floor(a/b);
export const fract=t=>t-floor(t);
export const dir=(u,w)=>w.clone().sub(u).normalize();
export const place=(p,x,y,z)=>v(p.x+x,p.y+y,p.z+z);
export const cross=(u,w)=>v().crossVectors(u,w);
export const turn=(p,phi)=>v(cos(phi)*p.x+sin(phi)*p.z,p.y,cos(phi)*p.z-sin(phi)*p.x);
export const rgb=(c)=>v((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
export const tint=(c,r,g=r,b=g)=>(min(255,round((c>>16)*r))<<16)|(min(255,round((c>>8&255)*g))<<8)|min(255,round((c&255)*b));
export const blend=(c,b,t)=>(round(mix(c>>16,b>>16,t))<<16)|(round(mix((c>>8)&255,(b>>8)&255,t))<<8)|round(mix(c&255,b&255,t));
export function rng(seed) {
 let state=seed|0;
 function rand(a=0,b=1){
   let n=state=(state+0x6D2B79F5)|0;
   n=Math.imul(n ^ n>>>15,n|1);
   n^=n+Math.imul(n^n>>>7,n|61);
   return mix(a,b,((n^n>>>14)>>>0)/4294967296);
 }
 rand.int=(a,b)=>floor(rand(a,b+1));
 rand.pick=list=>list[floor(rand(0,list.length))];
 rand.sign=()=>rand()<.5?-1:1;
 return rand;
}
export function hash(x,z,k=0){
 let n=Math.imul(x,0x6c07ab2d)^Math.imul(z,0x5941b617)^Math.imul(k,0x9e3779b9);
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^n>>>16)>>>0)/4294967295;
}
export function noise(x,z,k){
 const i=floor(x),j=floor(z),a=step(x-i),b=step(z-j);
 return mix(mix(hash(i,j,k),hash(i+1,j,k),a),mix(hash(i,j+1,k),hash(i+1,j+1,k),a),b);
}
export function fbm(x,z,k){
 return noise(x,z,k)*.54+noise(x*2.07+40,z*2.07,k+1)*.27+noise(x*4.19,z*4.19+80,k+2)*.13+noise(x*8.28,z*8.28,k+3)*.06;
}
export function orient(obj,pt,forward,bank=0){
 const r=cross(forward,axisY).normalize(),u=cross(r,forward);
 obj.position.copy(pt);
 obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,u,forward.clone().negate()));
 if(bank)obj.rotateZ(bank);
}
export function disposeTree(obj) {
 const materials=new Set();
 obj.traverse(node=>{
   if(node.isInstancedMesh)node.dispose();
   if(node.geometry && !node.geometry.userData.shared)node.geometry.dispose();
   if(node.material?.userData.owned)materials.add(node.material);
 });
 for(const material of materials)material.dispose();
 obj.removeFromParent();
 obj.clear();
}
export function noiseTile() {
 const w=256, data=new Uint8Array(w*w*4);
 const sample=(x,y,n,s)=>{
   let u=x*n/w,j=y*n/w,X=floor(u),Y=floor(j),p=step(u-X),q=step(j-Y);
   let x1=(X+1)%n,y1=(Y+1)%n;
   return mix(mix(hash(X,Y,s),hash(x1,Y,s),p),mix(hash(X,y1,s),hash(x1,y1,s),p),q);
 };
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   let i=4*(x+y*w);
   data[i]=255*(.5*sample(x,y,8,1)+.255*sample(x,y,16,2)+.14*sample(x,y,32,3)+.07*sample(x,y,64,4)+.035*sample(x,y,136,5));
   data[i+1]=255*sample(x,y,32,8);
   data[i+2]=255*hash(x,y,9);
   data[i+3]=255*(.59*sample(x,y,7,37)+.26*sample(x,y,14,44)+.1*sample(x,y,33,33)+.05*sample(x,y,71,33));
 }
 const tex=new T.DataTexture(data,w,w);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
