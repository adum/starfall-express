import {v,cos,sin,TAU} from '../math.js';
import {Shape} from '../shape.js';
import {gold,cream} from './tile.js';

// Coordinate system of the loom. Lengthwise waves vanish under the
// saddle cushion, then roll through the loose ends and the trailing knots.
export const halfWidth=2.14,halfLength=3.29;
export function heightAt(x,z,t){
 const u=x/halfWidth,w=z/halfLength;
 return .12*u*u+.27*w*w+.21*w*w*sin(3.5*w-t)+.245*(.67*u*u+.33*w*w)*cos(2.9*w+.92*u-t);
}
export function corner(x,z,t){
 return v(x*halfWidth,heightAt(x*halfWidth,z*halfLength,t),z*halfLength);
}

export function weave(){
 const b=new Shape(),nx=Shape.tile?8:16,nz=Shape.tile?14:28;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=halfWidth*(2*i/nx-1),z=halfLength*(2*j/nz-1);
   const k=b.vert(v(x,0,z),v(0,1),0);
   if(i&&j)b.idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
 }
 for(const sign of [-1,1]){
   // The selvedge, fringe, and four thick knotted tassels are part of
   // the bent mesh, so they even follow the cloth upside down.
   const z=halfLength*sign;
   for(let j=0;j<27;j++){
     const x=(j-13)*.15;
     const q=v(x+.054*sin(j),sign<0?-.227:-.06,z+(sign<0?-.12:.332)+.042*cos(j));
     b.quad(v(x-.044,0,z),v(x+.044,0,z),q.clone().add(v(.032)),q.sub(v(.032)),j%2?gold:cream);
   }
   for(let j=0;j<nz;j++){
     const at=(k,y)=>v(halfWidth*sign,y,halfLength*(2*k/nz-1));
     b.quad(at(j,0),at(j+1,0),at(j+1,-.071),at(j,-.071),gold);
   }
   for(const side of [-1,1]){
     const x=side*halfWidth;
     const a=v(x,0,z),k=v(x+.153*side,-.154,z+.183);
     b.rod(a,k,.05,cream,6);
     b.orb(k,.105,.105,.105,gold,6,4);
     b.rod(k,v(x+.326*side,-.44,z+.597),.065,gold,7,.54,.169);
     for(let j=0;j<6;j++){
       const a=j*TAU/6;
       const p=v(x+.303*side+.12*cos(a),-.411+.09*sin(a),z+.52);
       const q=v(x+.356*side+.175*cos(a),-.538+.128*sin(a),z+.714);
       b.rod(p,q,.042,j%2?0xe76023:cream,4,.41,.012,true,false);
     }
   }
 }
 return b;
}

export const silk={
 vs:`
   attribute vec4 ink;
   attribute vec2 loom;
   varying vec2 st;
   varying vec3 P;
   varying vec3 thread;
   varying float dye;
   void main(){
     st=clamp(position.xz/vec2(${halfWidth},${halfLength}),-1.,1.);
     vec2 k=st*st;
     vec3 p=position;
     p.y+=.12*k.x+.27*k.y+.21*k.y*sin(3.5*st.y-loom.x)
       +.245*(.67*k.x+.33*k.y)*cos(2.9*st.y+.92*st.x-loom.x);
     p.y+=position.y*.36*sin(loom.x+2.*st.x);
     thread=ink.rgb;
     dye=loom.y;
     P=(instanceMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec2 st;
   varying vec3 P;
   varying vec3 thread;
   varying float dye;
   float star8(vec2 uv){
     vec2 p=abs(uv);
     return min(max(p.x,p.y),(p.x+p.y)*.7071);
   }
   float line(float x,float size,float aa){
     return 1.-smoothstep(size-aa,size+aa,abs(x));
   }
   vec3 rug(vec2 uv){
     vec3 bg=vec3(.72,.029,.14),edge=vec3(.067,.078,.254),gem=vec3(.068,.94,.785);
     if(dye>.5){bg=vec3(.023,.566,.524);gem=vec3(1.,.293,.141);}
     if(dye>1.5){bg=vec3(.319,.024,.576);edge=vec3(.12,.057,.226);gem=vec3(.82,.38,.76);}
     if(dye>2.5){bg=vec3(.892,.29,.056);edge=vec3(.508,.037,.162);gem=vec3(.26,.853,1.);}
     vec3 gilt=vec3(1.14,.719,.163),ivory=vec3(1.,.923,.598);
     vec2 w=abs(uv);
     float aa=min(.069,.54*max(fwidth(w.x),fwidth(w.y)));
     vec2 p=w*vec2(1.,1.53);
     vec2 outer=vec2(1.,1.53)-p;
     float border=min(outer.x,outer.y);
     vec3 color=mix(edge,bg,smoothstep(.24-aa,.24+aa,border));
     color=mix(color,gilt,line(border-.047,.017,aa)+line(border-.231,.017,aa));
     color=mix(color,ivory,line(border-.014,.009,aa));
     float repeat=outer.x<outer.y?p.y:p.x;
     float braid=abs(fract(repeat*4.1+.5)-.5)*.242;
     float ribbon=braid+abs(border-.142);
     color=mix(color,gem,line(ribbon,.052,aa));
     color=mix(color,gilt,line(ribbon-.083,.014,aa));
     float diamond=p.x+p.y*.6;
     color=mix(color,edge,line(diamond,.689,aa)*.8);
     color=mix(color,gilt,line(diamond-.646,.018,aa));
     vec2 grid=abs(fract(p*3.3+.5)-.5)/3.3;
     color=mix(color,ivory,.74*line(grid.x+grid.y,.056,aa)*smoothstep(.268,.299,border));
     float flower=star8(uv*vec2(1.,1.53));
     color=mix(color,bg,line(flower,.454,aa));
     color=mix(color,gilt,line(flower-.441,.04,aa));
     color=mix(color,gem,line(flower,.302,aa));
     color=mix(color,ivory,line(flower-.266,.025,aa));
     float corner=star8(p-vec2(.487,1.04));
     color=mix(color,gilt,line(corner,.162,aa));
     color=mix(color,edge,line(corner,.112,aa));
     color=mix(color,gem,line(corner,.054,aa));
     return color;
   }
   void main(){
     vec3 N=normalize(cross(dFdx(P),dFdy(P)));
     float fold=.704+.34*abs(dot(N,normalize(vec3(.48,.81,.74))));
     vec3 color=rug(st);
     color=mix(color,thread,step(.1,thread.r));
     color*=fold;
     color+=vec3(.129,.044,.02)*pow(max(abs(st.x),abs(st.y)),4.);
     gl_FragColor=vec4(fogged(color,P),1.);
   }
 `
};
