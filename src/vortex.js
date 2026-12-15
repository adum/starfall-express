// The cloud deck and the funnel live in the same filtered density field.
// March only the section of each ray inside the bounds of the weather cell.
export const vortex=`
 vec2 whirl(vec2 q,float a){
   float s=sin(a),c=cos(a);
   return vec2(c*q.x+s*q.y,c*q.y-s*q.x);
 }
 vec3 funnelCloud(vec3 under,vec3 ray){
   if(funnel.w<.008)return under;
   float t=squall.x;
   vec3 delta=funnel.xyz-eye;
   float along=dot(ray.xz,delta.xz)/max(dot(ray.xz,ray.xz),.001);
   float off=length(ray.xz*along-delta.xz);
   if(along<.3||off>87.)return under;
   float y=eye.y+ray.y*along-funnel.y;
   float outer=min(86.,36.+max(y*1.29,-y*.891));
   float cap=(1.-smoothstep(outer*.662,outer,off))*smoothstep(19.,41.,along);
   if(y>72.||y< -76.||cap<.001)return under;
   vec2 bounds=vec2(max(3.,along-78.),along+62.);
   float trans=1.;
   vec3 result=vec3(0.);
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float steps=(bounds.y-bounds.x)/float(F_STEPS);
   vec2 light=normalize(vec2(-.651,-.809));
   vec2 spark=thunder.xz-funnel.xz;
   for(int j=0;j<F_STEPS;j++){
     float z=bounds.x+(float(j)+jitter)*steps;
     vec3 p=ray*z-delta;
     float h=p.y;
     if(trans<.018)break;
     if(h>86.||h< -78.)continue;
     float u=sat((h+27.)/72.);
     float apron=smoothstep(23.,56.,-h);
     float radius=5.4+6.47*u+7.125*u*u+16.4*u*u*u+18.25*smoothstep(26.,63.,h)+16.*apron;
     vec2 shift=vec2(6.67*sin(h*.054+t*.47+.644),3.773*cos(.92*t-h*.068))*(1.-.366*u);
     vec2 local=p.xz-shift+vec2(.112,.031)*h;
     float d=length(local);
     if(d>radius*1.71+5.16)continue;
     vec2 norm=local/max(.22,d);
     
     vec2 a=whirl(norm,t*1.814-h*.109);
     float whirlpool=.083*sin(h*.782-t*3.251+a.y*1.827)+.09*sin(h*.38-t*2.32+a.x*2.807);
     vec3 w=vec3(a.x*1.789,a.y*1.789,(h-t*5.)*.087);
     float rolling=cloudBody(w+vec3(.071,-.031,.028)*d);
     float ridge=d/radius+.841*(.5-rolling)+whirlpool*.667;
     float roll=cell(w*vec3(1.842,1.842,4.521)+vec3(.692*t,-.19*t,.02*d));
     float bands=.5+.276*sin(1.137*h-6.124*t+1.51*a.x+1.776*rolling)+.217*sin(h*.516-t*3.26+2.33*a.y);
     ridge+=.164*(.57-roll)-.133*bands;
     float belt=.103*smoothstep(.9,1.181,ridge)*(1.-smoothstep(1.181,1.62,ridge))*smoothstep(.351,.79,rolling);
     float density=.334*(1.-smoothstep(.583,1.168,ridge))+belt;
     if(density<.0001)continue;
     float face=dot(whirl(light,-.258),norm);
     float shadow=sat(.441+.367*face+.381*(rolling-.49)+.826*(roll-.56)+bands*.189);
     float silk=smoothstep(.694,1.173,ridge);
     float total=sat(shadow*shadow*.76+.313*silk+.214*bands*roll);
     vec3 col=mix(vec3(.012,.013,.048),mix(cloudHigh,vec3(.211,.372,.78),.66),total);
     col+=vec3(.142,.171,.263)*bands*rolling*(.722+silk);
     float arc=sat(dot(normalize(spark+vec2(.01,0.)),norm));
     col+=vec3(.187,.281,.62)*(.281+.719*arc)*(.15+silk+.17*bands)*(gale.w+.826*thunder.w);
     col+=vec3(.039,.121,.156)*apron*silk;
     float alpha=(1.-exp(-density*steps*.94))*(1.-smoothstep(47.,84.,h))*(1.-smoothstep(44.,76.,-h));
     result+=trans*alpha*col;trans*=1.-alpha;
   }
   float k=cap*funnel.w*(1.-smoothstep(149.,263.,along))*(1.-smoothstep(20.,58.,y))*(1.-smoothstep(34.,69.,-y));
   return mix(under,result+trans*under,k);
 }
`;
