// Resolve from the live scene, including the glass, locomotive and jet
// trails. The two ends of the train define the still axis of the lens.
export const foldLens=`
 uniform sampler2D source;
 uniform vec2 resolution;
 uniform vec4 spine;
 uniform float passTime,amount;
 varying vec2 tc;

 // Rays falling outside the field of view meet the next mirrored image.
 vec2 repeatSky(vec2 uv){return 1.-abs(mod(uv,2.)-1.);}

 void main(){
   vec2 unit=resolution/min(resolution.x,resolution.y);
   vec2 head=spine.zw;
   vec2 p=(tc-head)*unit,rail=(spine.xy-head)*unit;
   float u=clamp(dot(p,rail)/max(.001,dot(rail,rail)),0.,1.);
   float free=smoothstep(.117,.434,length(p-rail*u));
   float t=passTime;

   // A dispersive wave radiates from the vanishing point. The second
   // wave returns the wavelengths in reverse order on the way out.
   float d=length(p)/length(max(head,1.-head)*unit);
   float front=d-(t+2.12)*.95;
   float back=d-(t-.67)*.88;
   float grey=(1.-smoothstep(-.139,.108,front))*smoothstep(-.118,.146,back);
   float wave=min(abs(front),abs(back));
   float fringe=exp(-wave*13.);
   float lip=exp(-wave*107.);
   vec2 normal=p/max(.02,length(p));
   vec2 tangent=vec2(-normal.y,normal.x);

   // Differential rotation and a pair of travelling folds. The slopes
   // reverse across each crease so a single star can appear three times.
   float bend=amount*free;
   float spin=.236*sin(t*1.61+d*4.6)+.066*cos(2.6*t-d*13.);
   float a=spin*bend;
   vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
   q-=normal*bend*(.069*sin(9.*d+2.28*t)+.032*sin(15.*d-3.2*t));
   vec2 axis=vec2(cos(t*.594+.39),sin(t*.594+.39));
   float side=dot(p,axis);
   float crease=abs(side)-.706-.09*sin(t*2.8+dot(p,axis.yx)*3.3);
   q-=axis*sign(side)*max(crease,0.)*1.18*bend;
   q+=normal*amount*fringe*(.008+.055*free);
   vec2 uv=head+q/unit;
   vec2 split=amount*((.002+.018*fringe)*normal+.005*sin(3.*t+d*4.)*free*tangent)/unit;
   vec3 image=texture2D(source,repeatSky(uv)).rgb;
   vec3 prism=vec3(texture2D(source,repeatSky(uv+split)).r,image.g,
                   texture2D(source,repeatSky(uv-split)).b);

   // Cool silvery mid-tones with genuine neutral blacks and highlights.
   float luma=dot(image,vec3(.28,.61,.11));
   float silver=clamp((luma-.051)*1.24+.08*sqrt(luma),.0,1.);
   vec3 color=mix(prism,vec3(silver),grey*amount);
   vec3 spectrum=.6+.4*cos((abs(front)<abs(back)?front:-back)*46.+vec3(0.,2.1,4.2));
   color+=amount*(fringe*.31*spectrum+lip*.37);
   color+=bend*exp(-abs(crease)*192.)*.139;
   gl_FragColor=vec4(color,1.);
 }
`;
