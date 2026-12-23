import {T,v,turn} from '../math.js';
import {creditTime} from './round.js';

// Flat opening with the glass curvature applied to the raster. The
// first missing cells radiate from the locomotive's headlight.
export function tubeProgram(atlas){
 const salute=atlas.tiles.get('salute'),early=atlas.tiles.get('early');
 return {
   uniforms:{page:{value:atlas.texture},paid:{value:0}},
   vs:`
   attribute vec4 crop;
   attribute float game;
   varying vec2 tc;
   varying vec4 bounds;
   varying float screen,fog;
   void main(){
     tc=uv; bounds=crop; screen=game;
     vec4 p=modelViewMatrix*vec4(position,1.);
     fog=smoothstep(80.,235.,length(p.xyz));
     gl_Position=projectionMatrix*p;
   }
   `,
   fs:`
   varying vec2 tc;
   varying vec4 bounds;
   varying float screen,fog;
   uniform sampler2D page;
   uniform vec4 arcade;
   uniform float high,paid;
   void main(){
     if(arcade.x< -3.24){
       vec2 tile=floor(tc*vec2(26.,18.));
       float blink=fract(sin(dot(tile,vec2(11.3,71.)))*1246.);
       if(arcade.x< -4.27+.716*blink+.26*tc.y)discard;
     }
     vec2 bulb=tc*2.-1.;
     vec2 uv=(tc-.5)*(1.+.051*bulb.yx*bulb.yx)+.5;
     vec2 v=vec2(uv.x,1.-uv.y);
     vec2 q=vec2(tc.x*1.5-.75,tc.y-.258);
     vec2 cell=floor(q*26.);
     float seed=fract(sin(dot(cell,vec2(35.189,23.127)))*41459.);
     // Clear the whole loading gauge on contact. The outer rows
     // break away in irregular tiles after the nose is through.
     float reach=length((cell+.5)/26.);
     float front=reach+.132*seed*smoothstep(.086,.301,reach);
     float radius=1.42*smoothstep(-1.69,.088,arcade.x);
     radius+=.121*smoothstep(-1.684,-1.505,arcade.x)*(1.-smoothstep(-1.51,-.85,arcade.x));
     float mode=floor(screen+.5);
     if(mode==0.&&radius>front)discard;
     vec2 art=clamp(v,0.,1.)*bounds.zw;
     float tick=floor(arcade.x*13.);
     float chase=sin(tick*.236);
     if(mode==1.){
       if(art.y>11.&&art.y<60.)art.x+=floor(4.37*chase);
       if(art.y>=60.)art.x+=floor(13.*sin(tick*.36));
     }
     if(mode==2.&&art.y>=62.&&art.x<56.)art.x+=floor(5.*chase);
     vec2 pixel=bounds.xy+clamp(art,vec2(.5),bounds.zw-.5);
     vec2 d=clamp(fwidth(pixel),vec2(.01),vec2(1.));
     if(mode==0.){
       // Zip salutes as the quarter lands. Early players already have
       // their first star when the scores on the two screens cross over.
       if((arcade.x>${creditTime}||paid>0.)&&art.x>=15.&&art.x<99.&&art.y>=21.&&art.y<95.)
         pixel=vec2(${salute.x}.0,${salute.y}.0)+art-vec2(15.,21.);
       if(paid>0.&&art.x>=5.&&art.x<40.&&art.y>=14.&&art.y<21.)
         pixel=vec2(${early.x}.0,${early.y}.0)+art-vec2(5.,14.);
     }
     vec2 f=fract(pixel);
     vec2 pos=floor(pixel)+min(f/d,.5)+max((f-1.)/d+.5,0.);
     vec3 col=texture2D(page,pos/vec2(textureSize(page,0))).rgb;
     if(mode==0.){
       if(v.x>.56&&v.y>.421&&v.y<.657)col*=.865+.161*chase;
       col+=arcade.w*.231*col.g*vec3(.53,.88,1.);
     }else if(mode==2.){
       if(art.y>=40.&&art.y<60.&&mod(art.y-tick,9.)<1.5)col+=.289;
     }else if(mode==3.){
       vec2 ball=vec2(69.+39.*chase,69.-32.*abs(sin(.399*tick)));
       if(abs(art.x-ball.x)<14.&&abs(art.y-74.5)<2.)col=vec3(.21,.96,.91);
       if(distance(floor(art),ball)<2.42)col=vec3(1.,.993,.576);
     }else if(mode==4.){
       if(abs(art.x-62.5)<.84&&abs(art.y-38.+mod(tick*4.,23.))<3.5)
         col=vec3(1.,.984,.433);
     }
     col*=1.-.15*smoothstep(.32,1.28,dot(bulb,bulb));
     col*=1.-.134*(1.-smoothstep(.31,.91,d.y))*smoothstep(.213,.495,abs(fract(pixel.y)-.5));
     float roll=abs(fract(uv.y-.473*arcade.x)-.5);
     col+=.025*(1.-smoothstep(.01,.064,roll));
     vec2 profile=abs(bulb)-.887;
     float curve=length(max(profile,0.))+min(max(profile.x,profile.y),0.);
     col=mix(col*(.746+.347*(1.-step(.5,screen))),vec3(.026,.012,.063),smoothstep(.081,.104,curve));
     float shine=smoothstep(.36,.84,bulb.y-.436*bulb.x);
     col+=vec3(.144,.138,.266)*shine*shine;
     if(mode==0.){
       float flash=smoothstep(-1.662,-1.273,arcade.x);
       col=mix(col,vec3(.108,.566,1.)*(.57+.63*seed),flash*(1.-smoothstep(.05,.16,front-radius)));
       col+=flash*(1.-smoothstep(.0,.066,front-radius))*vec3(.692,.964,.614);
     }
     gl_FragColor=vec4(mix(col,vec3(.104,.044,.192),.86*max(fog,high)),1.);
   }
   `
 };
}

export function tube(land,base,yaw,scale,index){
 const {tiles}=land.view.arcadeAtlas;
 const g=new T.BufferGeometry();
 const {x,y,w,h}=tiles.get('tube'+index);
 const p=[],rect=[],full=[];
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const q=turn(v(a*27.46,11.721+18.307*b,.082),yaw).multiplyScalar(scale).add(base);
   p.push(q.x,q.y,q.z);
   rect.push(x,y,w,h);
   full.push(index);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
 g.setAttribute('crop',new T.Float32BufferAttribute(rect,4));
 g.setAttribute('game',new T.Float32BufferAttribute(full,1));
 g.setIndex([0,1,2,0,2,3]);
 const mesh=new T.Mesh(g,land.view.arcadeFX.tube);
 land.atmos.add(mesh);
 return mesh;
}
