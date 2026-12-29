// All formations use one world-space bedding plane. The tilted mineral
// seams of the inner gorge stop at the foot of the horizontal sandstone.
const vs=`
 attribute vec3 grade;
 varying vec3 P,normalToBed,shadowUV;
 varying float hollow;
 uniform mat4 shadowMatrix;
 void main(){
   P=position;
   normalToBed=normalize(vec3(-grade.x,1.,-grade.z));
   hollow=grade.y;
   shadowUV=(shadowMatrix*vec4(P,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

const fs=`
 varying vec3 P,normalToBed,shadowUV;
 varying float hollow;
 uniform sampler2D cliff,fissures,talus;
 vec3 formation(float bed){
   // Gradual changes in the talus, sharper contacts on hard beds.
   vec3 c=mix(vec3(.348,.246,.222),vec3(.485,.313,.272),smoothstep(-32.,-10.,bed));
   c=mix(c,vec3(.657,.342,.209),smoothstep(-8.8,-7.2,bed));
   c=mix(c,vec3(.748,.427,.26),smoothstep(-4.4,-2.6,bed));
   c=mix(c,vec3(.594,.397,.276),smoothstep(2.4,6.2,bed));
   c=mix(c,vec3(.631,.348,.254),smoothstep(13.,19.,bed));
   c=mix(c,vec3(.681,.359,.244),smoothstep(24.,25.3,bed));
   // Redwall, terraced Supai beds, Hermit, light Coconino band and rim.
   c=mix(c,vec3(.681,.25,.155),smoothstep(33.,36.,bed));
   c=mix(c,vec3(.81,.422,.28),smoothstep(49.,52.,bed));
   c=mix(c,vec3(.712,.304,.217),smoothstep(54.,56.9,bed));
   c=mix(c,vec3(.81,.391,.241),smoothstep(69.,73.,bed));
   c=mix(c,vec3(.675,.285,.206),smoothstep(82.,93.,bed));
   c=mix(c,vec3(.882,.651,.451),smoothstep(96.,101.,bed));
   c=mix(c,vec3(.692,.464,.326),smoothstep(112.,116.,bed));
   c=mix(c,vec3(.797,.628,.468),smoothstep(125.,128.,bed));
   return c;
 }

 // Blend the two side projections by slope. Apply tangent-space normals
 // in each wall's own frame before blending, including on opposite banks.
 vec3 outcrop(vec3 n,vec3 p,float weight,out vec3 detail){
   vec3 a=texture2D(cliff,p.xy).rgb;
   vec3 b=texture2D(cliff,p.zy).rgb;
   vec2 u=texture2D(fissures,p.xy).rg*2.-1.;
   vec2 v=texture2D(fissures,p.zy).rg*2.-1.;
   detail=mix(vec3(u,0.),vec3(0.,v.yx),weight);
   detail-=n*dot(n,detail);
   return mix(a,b,weight);
 }

 void main(){
   vec3 eyeRay=cameraPosition-P;
   float range=length(eyeRay);
   vec3 n=normalize(normalToBed);
   if(mirrorPass>.5){
     if(P.y<sea-.05)discard;
     float light=max(dot(lightDir,n),0.);
     vec3 tint=ambient*(.56+.21*n.y)+direct*light*.8;
     gl_FragColor=vec4(fogged(formation(P.y)*tint,P),1.);
     return;
   }
   vec3 face=normalize(cross(dFdx(P),dFdy(P)));
   if(face.y<0.)face=-face;
   n=normalize(mix(n,face,.30));
   float ledge=smoothstep(.38,.92,n.y);
   vec4 terrain=texture2D(grain,P.xz*.00208);
   vec4 stone=texture2D(grain,P.xz*.0126+.13*terrain.ra);
   vec4 joint=texture2D(grain,P.xz*.039+stone.ag*.051);
   float bed=P.y+.014*P.x-.007*P.z+2.13*(terrain.a-.5)+.53*(stone.r-.5);
   float basement=1.-smoothstep(-11.,-7.5,bed);
   vec3 p=vec3(P.x,bed,P.z);
   p.y+=basement*(.148*P.x-.137*P.z+1.46*stone.a);
   float weight=smoothstep(-.64,.64,abs(n.x)-abs(n.z));
   vec3 grainA,grainB;
   vec3 wall=outcrop(n,p*vec3(.040,.066,.040),weight,grainA);
   vec3 fine=outcrop(n,p*vec3(.139,.176,.149)+.303*stone.rag,weight,grainB);
   vec3 scree=texture2D(talus,P.xz*.072+.17*joint.ra).rgb;
   vec3 gravel=texture2D(talus,mat2(.171,.122,-.122,.171)*P.xz).rgb;
   float nearField=1.-smoothstep(33.,237.,range);
   float dust=mix(.12,.86,ledge);
   float wallLight=dot(wall,vec3(.76,1.18,.37));
   float fineLight=dot(fine,vec3(.86,1.13,.37));
   float chip=dot(scree,vec3(.68,1.155,.41));
   float pebble=dot(gravel,vec3(.81,1.19,.43));
   float tone=mix(wallLight+.47*(fineLight-1.),chip+.7*(pebble-1.),dust);
   vec4 band=texture2D(grain,vec2(.248*bed,.253+.008*P.x-.005*P.z));
   float ledges=.165*(band.g-.5)+.187*(band.r-.5);
   float mottling=.32*(terrain.a-.5)+.28*(joint.g-.5)+.38*(stone.a-.5);
   float cracks=smoothstep(.554,.893,.58*joint.g+.42*stone.g);
   vec3 c=formation(bed+2.73*(terrain.g-.5));
   c*=clamp(1.+mottling+ledges*(1.-dust)-.23*cracks+1.09*(tone-1.),.34,1.55);
   c+=.49*(wall-wallLight*vec3(.579,.382,.225))*(1.-dust);
   float wet=1.-smoothstep(sea-.09,sea+.6,P.y);
   float beach=1.-smoothstep(sea+.32,sea+2.19,P.y+1.7*(joint.a-.5));
   c=mix(c,vec3(.798,.559,.359)*chip,beach*(.37+.58*ledge));
   c*=1.-.41*wet;
   float grass=smoothstep(.361,.72,.39*stone.r+.5*joint.r+.11*terrain.a);
   float shrubs=grass*smoothstep(.31,.74,.33*terrain.g+.88*(.825-scree.r));
   c=mix(c,vec3(.249,.234,.124)*chip,ledge*shrubs*.91*(1.-beach));
   vec3 bump=grainA*.93+grainB*(.48+.31*nearField);
   vec3 sand=texture2D(grain,P.xz*.389).rgb-.5;
   n=normalize(n+mix(bump,sand*.639,dust));
   float nl=max(0.,dot(n,lightDir));
   float vis=shadow(shadowUV,nl,P);
   float cloud=smoothstep(.747,1.079,texture2D(grain,P.xz*.00128+.00021*now).r+.29*terrain.r);
   float sunlit=(1.-.43*cloud)*vis;
   float ao=clamp(1.-hollow*.229,.49,1.14);
   float vault=.671+.32*n.y;
   float evening=smoothstep(.12,.32,night);
   vec3 blue=mix(vec3(.391,.483,.674),vec3(.345,.313,.508),evening);
   vec3 bounce=vec3(.141,.043,.018)*(1.-.65*n.y);
   vec3 shade=blue*vault*ao+bounce;
   vec3 key=direct*(nl*.914+.085*smoothstep(-.21,.12,dot(n,lightDir)))*(.69+.31*ao);
   vec3 color=c*(shade+sunlit*key);
   color+=vec3(.032,.044,.083)*ao*(1.-nl*sunlit);
   color+=.135*vec3(.922,.426,.109)*evening*sunlit*nl;
   vec3 white=max(vec3(0.),color-.814);
   color-=white*white/(.219+white);
   gl_FragColor=vec4(fogged(color,P),1.);
 }
`;
export const stone={vs,fs};
