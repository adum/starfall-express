import {v,axisX,axisY,axisZ,abs,max,TAU,PI,cos,sin,mix,dir,lerp,place,cross,blend,tint} from './math.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';

export const snow=0xfffcf1,fleece=0xe4f3ff,shade=0xa4caed,polar=0x78b3d9,whisker=0xcaeaff;
export const slate=0x20466b,ink=0x0b1230,skin=0x3478a2,rose=0xff8275;
export const red=0xf4381c,garnet=0x99132a,amber=0xffad2d,brass=0xb7551d,lemon=0xffe795;

export function keeperPaint(view){
 if(view.keeper)return;
 // Normals are transformed by the inverse transpose so a flexing arm,
 // eyelid and scarf pick up the same moving light as the rigid horns.
 view.keeper=material({...view.u,blink:{value:0}},`
   attribute vec4 ink;
   varying vec4 hue;
   varying vec3 P,N,objectP;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     mat3 m=mat3(modelMatrix);
     N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
     P=p.xyz;objectP=position;
     hue=ink;
     gl_Position=projectionMatrix*viewMatrix*p;
   }
 `,`
   ${atmosphere}
   uniform float blink;
   varying vec4 hue;
   varying vec3 P,N,objectP;
   void main(){
     vec3 n=normalize(N),v=normalize(eye-P);
     float finish=(hue.a*255.-128.)/127.;
     bool iris=finish>.676&&finish<.912;
     if(iris)finish=finish<.72?.206:finish<.766?-.49:finish<.827?.25:-.98;
     float gloss=max(0.,finish),glow=max(0.,-finish);
     float soft=1.-smoothstep(.08,.27,gloss);
     float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.2);
     vec3 base=hue.rgb;
     vec3 key=normalize(vec3(.35,.78,.68));
     vec3 blue=normalize(vec3(-.85,.41,.18));
     vec3 L=keeperLamp.xyz-P;
     float distanceL=max(.05,length(L));
     L/=distanceL;
     float heat=keeperLamp.w/(1.+.119*distanceL*distanceL);
     float sunlit=smoothstep(-.56,.91,dot(n,key));
     float frost=pow(max(0.,dot(n,blue)),1.6);
     vec3 shade=mix(vec3(.24,.403,.725),vec3(1.034,.993,.959),sunlit);
     shade+=vec3(.076,.369,.461)*frost;
     shade+=vec3(.178,.211,.293)*max(0.,-n.y);
     vec3 hueLight=base*shade;
     hueLight+=vec3(.129,.371,.461)*rim*(.18+.661*soft+.52*gloss)*(.5+.5*frost);
     hueLight+=vec3(.87,.92,1.)*gloss*pow(max(0.,dot(n,normalize(key+v))),35.);
     float glowAngle=smoothstep(-.16,.93,dot(n,L));
     hueLight+=vec3(1.,.467,.108)*heat*((.23+1.38*base)*glowAngle+1.21*rim);
     hueLight+=vec3(1.,.598,.22)*heat*gloss*pow(max(0.,dot(n,normalize(L+v))),16.);
     if(gloss>.933){
       // Crystal veins answer the lantern with a wave of internal light.
       float d=length((P-den)*vec3(1.,.73,1.));
       float arc=d-10.*(winter.w-8.864);
       float wave=exp(-.056*arc*arc)+.39*exp(-.013*pow(abs(arc+21.),2.));
       float flare=pow(.5+.5*sin(4.*now+dot(P,vec3(1.57,.81,1.176))+5.*n.x),9.);
       float edge=pow(max(0.,dot(n,normalize(vec3(-.28,.52,.81)))),4.);
       hueLight=mix(hueLight,base,.43)+base*(.18+.62*wave);
       hueLight+=vec3(.18,.327,.421)*edge+vec3(.63,.581,.762)*rim*rim*.55;
       hueLight+=vec3(.348,.371,.481)*flare*(.24+.39*wave);
     }
     if(gloss<.094&&glow<.1){
       // Frost picks up a violet half-tone. Preserve the ridges of the
       // brighter side of the coat even with the lantern right beside it.
       float fur=smoothstep(.49,.882,base.b);
       vec2 st=vec2(objectP.x+.51*objectP.z,objectP.y+.21*objectP.z);
       float fibre=texture2D(grain,st*vec2(.884,.132)).g;
       float k=clamp((P.y-den.y)*.329,.26,1.);
       vec3 fabric=hueLight*(vec3(.889,.869,.923)+.129*(fibre-.5));
       fabric+=vec3(.054,.092,.176)*rim;
       vec3 knee=max(vec3(0.),fabric-vec3(.822));
       fabric-=knee*knee/(knee+.188);
       hueLight=mix(hueLight,fabric*(.624+.376*k),fur);
     }
     hueLight=mix(hueLight,base*(.985+.137*keeperLamp.w),glow);
     if(iris&&blink>.001){
       // A curved, independent upper and lower lid closes over the
       // catchlights. Leave a smiling crescent at the end of the blink.
       float x=objectP.x;
       float y=objectP.y-(.098-.537*x*x)*blink;
       float open=.825*(1.-blink);
       float d=max(y-open*.979,-y-open);
       float mask=smoothstep(-.122,-.062,d);
       float line=smoothstep(.045,.109,d+.147*x*x);
       vec3 lid=mix(vec3(.024,.056,.14),vec3(.128,.283,.431),line);
       lid+=vec3(.041,.084,.109)*max(0.,.62+y)*line;
       hueLight=mix(hueLight,lid,mask);
     }
     vec3 mist=fogged(hueLight,P);
     float fade=mix(.154,1.,smoothstep(32.,76.,length(eye-P)));
     gl_FragColor=vec4(mix(hueLight,mist,fade),1.);
   }
 `);
}

// Swept, tapered locks. Parallel transport the section axes around each
// bend so that a curling wisp or horn has no sudden half twist.
export function curl(b,points,radii,colors,finish=0,n=10,flatten=1,up=axisZ){
 const N=points.length;
 let prev,prevN,tangent,side;
 for(let j=0;j<N;j++){
   const p=points[j],r=max(.004,radii[j]),a=max(0,j-1),w=Math.min(N-1,j+1);
   tangent=dir(points[a],points[w]);
   if(!j)side=cross(abs(tangent.dot(up))>.966?axisX:up,tangent).normalize();
   else side.addScaledVector(tangent,-tangent.dot(side)).normalize();
   const vertical=cross(tangent,side);
   const slope=(radii[a]-radii[w])/max(.001,points[a].distanceTo(points[w]));
   const ring=[],norm=[];
   for(let i=0;i<n;i++){
     const t=TAU*i/n;
     ring.push(p.clone().addScaledVector(side,r*cos(t)).addScaledVector(vertical,r*flatten*sin(t)));
     norm.push(side.clone().multiplyScalar(cos(t)).addScaledVector(vertical,sin(t)/flatten).addScaledVector(tangent,slope).normalize());
   }
   if(prev)b.band(prev,ring,colors[j-1],finish,true,prevN,norm,colors[j]);
   else if(r>.01)b.cap(ring,colors[j],finish,true,tangent.clone().negate());
   if(j===N-1&&r>.01)b.cap(ring,colors[j],finish,false,tangent);
   prev=ring;prevN=norm;
 }
}
export function tuft(b,p,q,e,r,col=fleece,tip=snow,squash=.711,n=8){
 const line=t=>lerp(lerp(p,q,t),lerp(q,e,t),t);
 curl(b,[p,line(.293),line(.627),line(.858),e],[.76*r,r,r*.66,r*.302,.003],[tint(col,.788),col,blend(col,tip,.571),tip,tip],.043,n,squash);
}
export function star(b,p,r,c,d,fn=.4,twist=0,count=4){
 const n=count*2,f=place(p,0,0,r*.258);
 const ring=[];
 for(let j=0;j<n;j++){
   const a=PI*j/count+twist,k=j%2?.389:1;
   ring.push(place(p,r*k*sin(a),r*k*cos(a),0));
 }
 for(let j=0;j<n;j++)b.tri(ring[j],f,ring[(j+1)%n],j%2?c:d,fn);
}

