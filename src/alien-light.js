// Distinct horizons are carried all the way to the limb at re-entry.
export const skyScenes=`
 vec3 wildSky(vec3 col,vec3 d){
   float level=smoothstep(-.05,.1,d.y);
   float e=dot(d,orbDir);
   vec3 right=normalize(cross(orbDir,vec3(0.,1.,0.)));
   vec2 p=vec2(dot(d,right),dot(d,cross(right,orbDir)))/(orbData.x*max(.14,e));
   float len=length(p);
   if(biome==6.){
     // The little satellites have the same colouring as the marsh irises.
     col=planet(col,d,orbDir,orbData,planetA,planetB,.971,1.,now);
     col=planet(col,d,normalize(orbDir-right*.225+vec3(0.,.083,0.)),vec3(.058,-.53,0.),vec3(.721,.257,.271),vec3(1.,.78,.23),1.,0.,now);
     col=planet(col,d,normalize(orbDir-right*.368+vec3(0.,.132,0.)),vec3(.024,-.47,0.),planetA,planetB,.971,1.,now);
     float arc=abs(length((p+vec2(.14,.41))*vec2(.38,.44))-1.);
     col+=vec3(.4,.32,.11)*exp(-arc*207.);
   }else if(biome==7.){
     // A diffraction staircase cut into the setting sun.
     float diamond=abs(p.x)+abs(p.y);
     float line=abs(fract(1.8*diamond+.06*now)-.5);
     col=mix(col,vec3(1.,.93,.7),.493*exp(-line*32.)*smoothstep(1.35,1.6,diamond)*(1.-smoothstep(1.67,3.15,diamond)));
     float stripe=smoothstep(.013,.031,fract(7.13*p.y)-.486*max(0.,.3-p.y));
     vec3 amber=mix(planetA,planetB,smoothstep(-1.,.751,p.y));
     col=mix(col,amber,(1.-smoothstep(.991,1.,len))*stripe);
     col+=exp(-abs(len-1.061)*76.)*vec3(1.,.571,.261);
     float lat=abs(fract(19.*d.y-.14)-.5);
     col+=level*vec3(.43,.33,.24)*(1.-smoothstep(.03,.21,d.y))*exp(-lat*32.);
   }else if(biome==8.){
     // Sunbeams refracted through a moving ceiling of water.
     col=planet(col,d,orbDir,orbData,planetA,planetB,.56,1.,now);
     float k=max(.086,d.y+.112);
     vec2 roof=d.xz/k;
     vec4 a=texture2D(grain,roof*.052+vec2(.004,.003)*now);
     vec4 b=texture2D(grain,roof*.116-.007*now+.108*a.ra);
     float seam=abs(dot(a.ra+b.rb-.981,vec2(.53,.41)));
     col+=vec3(.13,.426,.51)*exp(-seam*27.)*smoothstep(.114,.61,d.y);
     float ang=d.x-.461*d.z-.348*d.y;
     float rays=texture2D(grain,vec2(ang*.86,now*.0027)).g;
     col+=vec3(.16,.325,.568)*smoothstep(.406,.714,rays)*smoothstep(-.09,.39,d.y)*(.152+.954*pow(max(0.,dot(sunDir,d)),4.));
   }else if(biome==9.){
     // Two moons are about to occult one another.
     col+=vec3(.74,.171,.036)*exp(-abs(len-1.)*2.281);
     col=planet(col,d,orbDir,orbData,planetA,planetB,1.,0.,now);
     vec2 delta=p-vec2(.56+.081*sin(now*.154),.418);
     float occult=length(delta);
     col=mix(vec3(.168,.029,.132)+vec3(.31,.084,.015)*pow(min(1.,occult/.713),7.),col,smoothstep(.705,.716,occult));
     col+=vec3(1.,.694,.288)*exp(-abs(len-1.)*44.)*smoothstep(.709,.741,occult);
     col+=vec3(1.,.248,.066)*exp(-abs(occult-.709)*76.);
     col=planet(col,d,normalize(orbDir+right*.413-vec3(0.,.07,0.)),vec3(.045,.285,0.),vec3(.47,.621,.917),vec3(.52,1.,1.),.889,1.,now);
   }else if(biome==10.){
     vec2 axis=normalize(vec2(-.373,-1.));
     float arc=length(d-normalize(vec3(axis.x,-.222,axis.y)));
     float v=(arc-.591)*9.631;
     vec3 band=.579+.424*cos(vec3(.17,2.42,4.232)+clamp(v,0.,1.)*4.97);
     col=mix(col,band*.572+.441,.778*level*(1.-smoothstep(.429,.573,abs(v-.5))));
     col+=vec3(.228,.218,.197)*exp(-abs(v-1.26)*31.);
     col=planet(col,d,orbDir,orbData,planetA,planetB,.953,0.,now);
   }else if(biome==13.){
     // Storm bands split around a pale ice halo high over the pass.
     vec2 skyPos=d.xz/max(.064,.103+d.y);
     vec4 sw=texture2D(grain,skyPos*vec2(.021,.05)+vec2(now*.005,.021));
     vec4 cloud=texture2D(grain,skyPos*vec2(.075,.158)+sw.ra*.14+vec2(.014*now,.049));
     float vapor=smoothstep(.12,.86,sw.r*.43+cloud.a*.29+cloud.r*.28);
     float arc=length(d-sunDir);
     vec3 cap=mix(zenith,cloudHigh,vapor*.84+.06);
     cap+=sun*(.33*exp(-arc*2.7)+.279*exp(-abs(arc-.32)*127.)*(1.-vapor));
     cap=mix(cap,sun*1.16,.67*(1.-smoothstep(.055,.084,arc)));
     cap=mix(cap,planetB,.163*smoothstep(.89,1.,e)*(1.-smoothstep(.97,1.,len)));
     float curtain=.18+.076*sin(7.*d.x+now*.41)+.05*sin(d.x*16.-now*.487);
     cap+=vec3(.082,.606,.393)*exp(-abs(d.y-curtain)*9.)*smoothstep(.51,1.,night)*cloud.g;
     col=mix(mix(haze,horizon,.25),cap,smoothstep(-.15,.42,d.y));
   }else if(biome==12.){
     // The towers disappear in a low, wind-blown lid of storm cloud.
     vec2 q=vec2(1.,1.4)*d.xz/max(.055,.082+d.y);
     vec4 bank=texture2D(grain,q*.048+vec2(now*.003,now*.0014));
     vec4 front=texture2D(grain,q*.101+bank.ra*.061-vec2(now*.003,0.));
     vec3 ceiling=mix(sky*.54,horizon,.146+.394*bank.r);
     ceiling+=vec3(.082,.124,.176)*smoothstep(.28,.74,front.a*.442+bank.a*.61);
     float disc=smoothstep(.81,1.,e)*(1.-smoothstep(.98,1.0,len));
     ceiling=mix(ceiling,mix(planetA,planetB,smoothstep(-.88,1.,p.y)),disc*(.9-.713*bank.r));
     ceiling+=planetA*.219*exp(-abs(len-.994)*2.);
     float flash=pow(max(0.,sin(now*.723-.64)),42.)*pow(max(0.,sin(now*4.32)),3.);
     ceiling+=vec3(.19,.235,.34)*flash*bank.a*(.69+.31*sin(d.x*4.));
     col=mix(haze,ceiling,smoothstep(-.18,.28,d.y));
   }else{
     float angle=d.x*4.21+d.z*.74;
     // Harmonics change on the same 0.3 s pulse as the bell sequence.
     float y0=.211+.108*sin(angle+now*.497)+.038*sin(3.1*angle-now*.67);
     float x=d.x+d.z*.67;
     float ray=texture2D(grain,vec2(x*.942+.026*now,.21+.031*d.y)).r;
     vec3 tint=mix(vec3(.016,.988,.891),vec3(.764,.451,.961),.5+.5*sin(3.29*x-now*.436));
     float height=d.y-y0;
     float band=exp(-abs(height)*9.67)*smoothstep(-.034,.034,height);
     float staff=exp(-abs(fract(54.71*height)-.5)*6.62)*(1.-smoothstep(.013,.058,abs(height)));
     col+=tint*level*(band*(.11+ray*1.01)+.271*staff);
     float gliss=abs(sin(angle*7.061+now*1.309));
     col+=vec3(.44,.612,.317)*exp(-gliss*18.)*exp(-abs(height-.027)*36.)*level;
     col=planet(col,d,orbDir,orbData,planetA,planetB,1.,0.,now);
   }
   return col;
 }
`;
export const remoteLand=`
   else if(port==6.){
     land=mix(vec3(.013,.274,.312),mix(vec3(.134,.581,.374),vec3(.761,.921,.197),ice),shore);
     land+=vec3(.635,.822,.123)*exp(-abs(v-.475)*104.);
     clouds=vec3(.806,1.,.764);cloud=.438;
   }else if(port==7.){
     vec2 cells=floor(st*48.);
     float tile=mod(cells.x+cells.y,2.);
     land=mix(vec3(.093,.051,.211),vec3(.697,.672,.804),tile*.751+.24*rock);
     land=mix(land,vec3(1.,.406,.029),smoothstep(.554,.643,v));
     cloud=.191;
   }else if(port==8.){
     land=mix(vec3(.023,.127,.473),vec3(.051,.926,1.),wave);
     land=mix(land,vec3(.979,.327,.387),smoothstep(.563,.683,v));
     land+=.412*exp(-abs(.492-v)*159.);
     clouds=vec3(.629,1.,1.);cloud=.671;
   }else if(port==9.){
     float dune=sin(rock*72.+6.*b.a+st.x*13.);
     land=mix(vec3(.261,.039,.14),vec3(.902,.203,.111),wave*.776+.139*dune+.153);
     land+=vec3(.694,.642,.462)*exp(-abs(v-.571)*109.);
     clouds=vec3(.956,.239,.104);cloud=.307;
   }else if(port==10.){
     land=mix(vec3(.448,.147,.544),vec3(1.,.591,.624),wave);
     land=mix(land,vec3(1.,.718,.164),smoothstep(.512,.574,v));cloud=.606;
   }else if(port==11.){
     land=mix(vec3(.004,.021,.109),vec3(.018,.472,.515),rock);
     land+=vec3(.04,.918,.769)*exp(-abs(v-.451)*131.);
     land+=vec3(1.,.53,.094)*exp(-abs(v-.516)*84.)*(.172+ice*1.153);
     clouds=vec3(.059,.371,.676);cloud=.231;
   }else if(port==12.){
     // Radiating rings of inhabited megacities on the night side.
     vec2 q=st*35.+.32*a.ra;
     vec2 d=fract(q)-.5;
     float ave=min(abs(d.x),abs(d.y));
     float lights=exp(-ave*51.)+.62*exp(-abs(length(d)-.309)*77.);
     land=mix(vec3(.018,.022,.119),vec3(.126,.209,.304),wave);
     land+=mix(vec3(.096,.694,.988),vec3(.988,.309,.174),smoothstep(.32,.68,rock))*lights*smoothstep(.28,.58,v);
     clouds=vec3(.193,.313,.528);cloud=.47;
   }else if(port==13.){
     float pack=smoothstep(.28,.68,v+.258*ice);
     land=mix(vec3(.035,.213,.542),mix(vec3(.238,.766,.919),vec3(.973,.989,1.),pack),shore);
     land+=vec3(.06,.18,.207)*exp(-abs(v-.551)*70.);
     clouds=vec3(.779,.946,1.);cloud=.799;
   }else if(port==41.){
     // A pale plateau cut by sinuous, terraced canyons.
     float channel=abs(v-.49+.017*sin(57.*st.x+13.*rock));
     float bench=.5+.5*cos(183.*channel+rock*2.);
     vec3 red=mix(vec3(.358,.139,.101),vec3(.868,.427,.226),wave*.41+.34*rock+.25*bench);
     vec3 rim=mix(vec3(.492,.336,.232),vec3(.96,.779,.541),ice);
     land=mix(red,rim,smoothstep(.041,.12,channel));
     land=mix(land,vec3(.065,.297,.331),1.-smoothstep(.002,.009,channel));
     clouds=vec3(.98,.944,.892);cloud=.548;
   }else if(port==40.){
     // Seen from orbit, the bright rims and coloured cores of colonies
     // foreshadow the individual cells on the slide.
     vec2 q=st*11.64+.63*a.ar+.43*b.ra;
     vec4 spot=texture2D(grain,(floor(q)+.5)/256.);
     float pick=texture2D(grain,(floor(q.yx)+19.5)/256.).b;
     vec2 p=fract(q)-.5+.356*(vec2(pick,spot.b)-.5);
     float radius=.116+.207*fract(6.32*spot.b);
     float edge=length(p)-radius+.067*(c.g-.5);
     float core=length(p-.081*(spot.rb-.5));
     vec3 stain=mix(vec3(.06,.976,.804),vec3(.837,.278,.749),smoothstep(.32,.736,pick));
     land=mix(ocean,arrival,.36+.45*wave)+stain*(.39*exp(-96.*abs(edge))+.23*(1.-smoothstep(-.08,.0,edge)));
     land+=vec3(1.,.462,.123)*(.42+.38*rock)*(1.-smoothstep(.08*radius,.43*radius,core));
     clouds=glint;cloud=.183;
   }else if(port==39.){
     // From orbit the desert is crossed by a narrow sea. Trails of
     // gold pick out the oases and the cities along its two shores.
     float coast=abs(v-.486)-.051;
     float dune=.5+.5*sin(v*81.+rock*4.7+st.x*15.);
     vec3 sand=mix(vec3(.151,.059,.213),vec3(.822,.396,.269),.72*wave+.23*dune);
     land=mix(mix(ocean,vec3(.051,.377,.543),ice),sand,smoothstep(-.018,.009,coast));
     vec2 cove=st*14.7+.11*b.ar;
     float lamps=texture2D(grain,cove).g;
     float towns=smoothstep(.42,.85,lamps)*(.54+.94*c.a);
     land+=vec3(1.,.631,.231)*exp(-abs(coast-.012)*99.)*(.21+1.87*towns);
     clouds=mix(arrival,glint,.42);cloud=.291;
   }
`;

