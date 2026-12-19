import {fluxTime} from './sun-clouds.js';

export const strandV=`
 uniform vec2 resolution;
 ${fluxTime}
 attribute vec3 along,rise,tilt;
 varying vec4 sampleUV;
 varying vec2 flux;
 void main(){
   float t=solar.x;
   float life=(t-cycle.x)/cycle.y;
   float kind=cycle.z;
   vec2 pulse=eruption(life,kind);
   float expansion=pulse.x;
   vec3 p=position+rise*expansion;
   vec3 axis=along+tilt*expansion;
   float q=uv.y*17.13+t*1.83+ink.w;
   float flutter=.33*sin(2.15*q)+.68*sin(q*.39+ink.w);
   p.xyz+=vec3(.666*flutter,.54*cos(q)+.37*sin(q*.67),.495*sin(q*.61));
   vec4 h=viewMatrix*vec4(p,1.);
   vec3 f=mat3(viewMatrix)*axis;
   vec2 tangent=f.xy+h.xy*f.z/max(.3,-h.z);
   vec2 side=normalize(vec2(tangent.y,-tangent.x)+.000001);
   float r=ink.x*(1.+.23*flutter)*(1.+.31*solar.y+.76*solar.z);
   if(kind>.5)r*=.65+.96*expansion;
   else r*=1.+.94*smoothstep(121.,362.,-h.z);
   float width=max(r,-h.z*1.97/resolution.y);
   h.xy+=side*uv.x*width;
   gl_Position=pulse.y<.001?vec4(2.,2.,2.,1.):projectionMatrix*h;
   flux=vec2(pulse.y*falloff(length(h.xyz))*ink.y*min(1.,1.32*r/width),kind);
   sampleUV=vec4(uv,ink.z,ink.w);
 }
`;
export const strandF=`
 uniform sampler2D grain;
 uniform vec4 solar;
 varying vec4 sampleUV;
 varying vec2 flux;
 void main(){
   vec2 uv=sampleUV.xy;
   float t=solar.x,phase=sampleUV.w;
   float stream=uv.y*2.4-t*sampleUV.z*.251;
   vec2 p=vec2(stream,uv.x*.063+phase);
   vec4 cloud=texture2D(grain,p*.74);
   vec4 gas=texture2D(grain,p*vec2(3.65,1.29)+cloud.ra*.21);
   float knot=.43*cloud.r+.38*gas.a+.19*gas.g;
   float roll=.5+.5*sin(11.*stream+phase+cloud.r*5.);
   float x=abs(uv.x+.31*(gas.r-.5));
   float center=exp(-5.71*x);
   float edge=1.-smoothstep(.0,1.,x);
   float flow=.13+1.49*smoothstep(.229,.823,knot)+.26*roll;
   float power=flux.x*flow*(.711*edge*edge+.574*center);
   if(flux.y<-.5)power*=1.-smoothstep(.23,1.,uv.y);
   if(flux.y>1.5)power*=smoothstep(0.,.12,uv.y)*(1.-smoothstep(.88,1.,uv.y));
   vec3 color=mix(vec3(1.,.032,.003),vec3(1.,.474,.056),smoothstep(.28,.862,knot+.123*center));
   color+=vec3(.57,.68,.43)*center*roll*.465;
   gl_FragColor=vec4(color,power);
 }
`;
