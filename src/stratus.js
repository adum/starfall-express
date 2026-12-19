export const stratusShader=`
 // A continuous shell, sampled by ray direction on both sides of the horizon.
 // Keep the last few dozen metres clear for the rocket coach and rails.
 vec3 reentryCloud(vec3 ray){
   float approach=(phase-1014.)*.0072;
   vec2 sheet=vec2(ray.x,ray.y*.748-ray.z*.664);
   sheet=sheet*(.267+.134*approach)+vec2(.346+.049*approach,.41+.005*approach);
   vec4 a=texture2D(grain,sheet);
   vec4 b=texture2D(grain,sheet*2.614+a.ra*.096);
   vec4 c=texture2D(grain,sheet*6.177+b.ar*.089);
   vec4 q=texture2D(grain,sheet*13.892+c.ra*.12);
   float w=smoothstep(.233,.773,dot(a.ra,vec2(.381,.166))+.221*b.r+.151*c.a+.081*q.r);
   vec3 rim=mix(cloudHigh,horizon,.514);
   return mix(mix(haze,cloudLow,.678),rim,.147+.67*w)+.092*(b.g-.43)+.072*(q.g-.4)+.093*max(0.,ray.y+.51);
 }
`;
