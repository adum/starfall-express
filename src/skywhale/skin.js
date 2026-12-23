import {starNotes,starDelay,starStep} from './score.js';

// All pigments live in the animal's rest space. The lines on the throat
// follow the angle around the keel, so the grooves fan open at the jaw.
export const skin={
 uniforms:{melody:{value:starNotes.map(n=>7.95+.402*(n-74))}},
 vs:`
   attribute vec3 rest;
   attribute vec4 skin;
   uniform mat4 shadowMatrix;
   varying vec3 P,N,Q,uvShadow;
   varying vec4 mark;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     P=p.xyz;
     N=normalize(mat3(modelMatrix)*normal);
     uvShadow=(shadowMatrix*p).xyz;
     Q=rest;mark=skin;
     gl_Position=projectionMatrix*viewMatrix*p;
   }
 `,
 fs:`
   varying vec3 P,N,Q,uvShadow;
   varying vec4 mark;
   float edgeLine(float distance,float width){
     float f=max(.009,.61*fwidth(distance));
     return 1.-smoothstep(width-f,width+f,abs(distance));
   }
   // Seven notes of light, drawn across the flank between the belts.
   uniform float melody[${starNotes.length}];
   void starSong(float z,float h,float clock,inout vec3 base,inout vec3 emission){
     float u=(z+26.1)/8.58;
     float stepNo=clamp(floor(u),0.,5.);
     float i=clamp(floor(u+.5),0.,6.);
     float note=clock-${starStep}*i-${starDelay}+.27;
     float ink=smoothstep(0.,.264,note)*(1.-smoothstep(1.34,2.2,note));
     float next=clock-${starStep}*u-${starDelay}+.21;
     float played=smoothstep(.0,.212,next)*(1.-smoothstep(1.39,2.03,next));
     float height=mix(melody[int(stepNo)],melody[int(stepNo)+1],u-stepNo);
     float join=edgeLine(h-height,.137)*step(0.,u)*step(u,6.)*played;
     vec2 p=abs(vec2((u-i)*8.58,h-melody[int(i)]));
     float hit=exp(-5.23*abs(note-.27));
     p/=1.+.6*hit;
     float r=length(p);
     float core=1.-smoothstep(.193,.354,r);
     float f=.29*fwidth(h)+.147*fwidth(z);
     float crossRay=p.x*p.y+.219*r;
     float star=1.-smoothstep(.493-f,.528+f,crossRay);
     float thread=ink*star+.734*join;
     float glow=ink*exp(-.749*r)+join*.187;
     vec3 amber=vec3(1.,.581,.113);
     base=mix(base,amber,sat(thread)*.917);
     emission*=1.-.61*sat(thread);
     emission+=amber*(thread+glow*1.112)+ink*(core+.17*star);
   }
   vec4 flakes(vec2 st,float bias){
     vec2 cell=floor(st);
     vec4 tap=texture2D(grain,(cell+.5)/256.);
     vec2 u=fract(st)-.5-(tap.ag-.5)*.58;
     float l=length(u*vec2(.81,1.19));
     float r=.045+.122*tap.r*tap.r;
     float f=.46*length(fwidth(st));
     float mask=smoothstep(bias,1.,tap.b);
     float disc=1.-smoothstep(r-f,r+f,l);
     float star=1.-smoothstep(.003,.009+f*f,abs(u.x*u.y));
     star*=1.-smoothstep(.03,.304,l);
     return vec4(disc*mask,mask*star,mask*exp(-11.*l),tap.b);
   }
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N);
     if(dot(n,E)<0.)n=-n;
     vec3 q=vec3(abs(Q.x),Q.yz);
     float z=q.z,throat=mark.x,baby=mark.w;
     float a=mark.y;
     float day=1.-whale.z;
     float answer=smoothstep(0.,.25,whale.w)*(1.-smoothstep(1.09,3.17,whale.w));
     vec2 uv=vec2(z,mix((a-1.57)*19.,q.y+q.x*.48,step(.5,mark.z)));
     vec4 m=texture2D(grain,uv*.019);
     vec4 dapple=texture2D(grain,(uv+5.*m.ga)*.044);
     float fleck=m.r*.65+dapple.r*.35;
     float cloud=.45+.38*sin(.16*z+7.*m.a+1.9*a)+.22*cos(.092*q.x+.33*z);
     vec3 dark=mix(vec3(.038,.087,.22),vec3(.043,.153,.284),baby);
     vec3 turquoise=mix(vec3(.032,.522,.621),vec3(.108,.692,.739),baby);
     vec3 pearl=vec3(1.0,.893,.688);
     vec3 blue=vec3(.083,.257,.457);
     vec3 water=vec3(.368,.964,.951),gold=vec3(1.,.704,.219);
     vec3 base;
     vec3 emission=vec3(0.);
     float gloss=.75;
     if(mark.z<.5){
       float waveLine=4.5+3.07*sin(z*.093-.56)+.73*cos(z*.27);
       float ribbon=throat-waveLine;
       float scale=1.-smoothstep(22.,83.,z);
       float belly=throat+mix(.04,1.,smoothstep(-44.,-27.,z))*(fleck-.47)*6.;
       float wrap=smoothstep(-2.,.39,belly+.66);
       float back=smoothstep(3.,23.,throat);
       float shade=smoothstep(.34,.71,fleck);
       base=mix(blue,dark,.91*back);
       base=mix(base,turquoise,sat(.26*cloud+.44*shade+.51*(1.-back)));
       base=mix(base,dark,(1.-smoothstep(0.,8.,throat))*.461);
       base*=.91+.17*dapple.g;
       // Long, rounded ventral pleats. The upper few curl into a smile.
       float ribs=2.*3.14159265*(6.5*a+.25*sin(2.94*a+z*.046));
       float width=fwidth(ribs);
       float cut=(1.-smoothstep(-4.,-.5,throat))*(1.-smoothstep(5.,50.,z))*(1.-smoothstep(1.7,3.6,width));
       float crease=pow(.5+.5*cos(ribs),7.);
       vec3 pale=mix(vec3(.348,.804,.845),pearl,smoothstep(.27,1.,scale));
       pale=mix(pale,vec3(1.,.981,.847),smoothstep(-7.,-2.,throat)*.62);
       pale*=1.+(.12*sin(ribs)-.23*crease+.035*cos(2.*ribs))*cut;
       pale*=.94+.126*fleck;
       base=mix(pale,base,wrap);
       gloss*=.42+.58*wrap;
       float smile=1.-smoothstep(-45.5,-41.3,z);
       float lips=edgeLine(throat,.316)*smile;
       base=mix(base,vec3(.263,.181,.202),edgeLine(throat,.75)*smile*.67);
       base=mix(base,vec3(.027,.033,.088),lips);
       base+=vec3(.113,.173,.194)*edgeLine(throat-.921,.247)*smile;
       // Three waterways split round a dark eye. The small pearls stay
       // in their original positions while a wave of light runs past.
       float trail=smoothstep(-46.,-33.,z)*(1.-smoothstep(61.,80.,z));
       float path=ribbon+1.25*sin(.092*z-1.55);
       float lines=edgeLine(path,.28)+.47*edgeLine(path-1.24,.113);
       vec4 dots=flakes(vec2(z*.185,(throat+3.*sin(z*.12))*.201),.51);
       vec4 tiny=flakes(vec2(z*.417,(throat+q.x*.719)*.47),.26);
       float spots=dots.x+.35*tiny.x;
       float signal=.5+.5*cos(.109*z+whale.x*2.78);
       float run=pow(signal,6.)*(.39+.71*answer);
       float rim=exp(-.173*abs(path));
       spots*=.35+.56*rim+.22*cloud;
       spots*=smoothstep(.51,2.33,throat);
       base=mix(base,water,sat(.51*lines*trail+spots));
       float aurora=trail*(.63*lines+.16*rim+.26*dots.z)*(.62+run);
       emission+=water*(aurora+spots*.71+tiny.y*.22*wrap)*(.41+.44*whale.z+.63*answer);
       float tips=dots.y*wrap*smoothstep(.61,.98,dots.w)*smoothstep(1.,4.,throat);
       emission+=gold*tips*.62;
       if(answer>0.){
         float glow=exp(-.081*abs(z+49.-55.*whale.w))*answer;
         emission+=gold*glow*(2.64*tips+.483*rim*trail+.851*spots);
         if(baby<.5)starSong(z,throat,whale.w,base,emission);
       }
     }else{
       float tail=step(1.5,mark.z);
       float k=mark.x;
       float margin=a-.15*sin(k*14.+a*1.76)-.69+.26*(fleck-.5);
       base=mix(dark,turquoise,sat(.24*cloud+.35*fleck+.43*k+.41*a));
       vec4 dots=flakes(vec2(uv.x,q.x)*.33,.34);
       float lace=edgeLine(margin,.071);
       float cream=smoothstep(-.057,.227,margin)+smoothstep(.87,.991,k);
       cream+=.32*dots.x;
       cream+=.71*(1.-tail)*(1.-smoothstep(-.81,.14,n.y))*smoothstep(.03,.61,k);
       base=mix(base,pearl*vec3(.92,.953,.988),sat(cream));
       base*=.873+.25*fleck;
       float veins=edgeLine(a-.31*sin(k*4.1)-.06,.032)*smoothstep(.2,.47,k);
       emission+=water*(.34*dots.x+.46*lace+.67*veins)*(.62+.68*whale.z+.5*answer);
     }
     float nl=dot(n,lightDir);
     float diff=sat((nl+.31)*.78);
     float light=shadow(uvShadow,max(nl,0.),P);
     float facing=sat(dot(n,E));
     float rim=pow(1.-facing,2.65);
     vec3 h=normalize(lightDir+E);
     float spec=pow(sat(dot(h,n)),48.);
     vec3 soft=mix(vec3(.243,.453,.558),vec3(.591,.734,.829),.5+.5*n.y);
     vec3 diffuse=mix(vec3(.24,.337,.61),soft,day)+diff*direct*light*(.77+.06*day);
     vec3 color=diffuse*base+emission;
     color+=base*vec3(.33,.278,.211)*(.38+.62*day)*sat(.31-n.y);
     color+=mix(vec3(.199,.506,.84),vec3(.548,.86,.99),day)*rim*(.53+.11*gloss);
     color+=sun*light*(.093*gloss*spec+.204*pow(spec,4.)+.24*rim*diff);
     color+=vec3(.037,.095,.133)*smoothstep(.51,.88,reflect(-E,n).y)*gloss;
     gl_FragColor=vec4(fogged(color,P),1.);
   }
 `,
 options:{defines:{ON_LAND:'38.0'}}
};
