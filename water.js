function createWaterRenderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,source){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source)
  gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 compile(gl.VERTEX_SHADER,`attribute vec2 point;
 varying vec2 uv;
 void main(){uv=.5+.5*point;gl_Position=vec4(point,0.,1.);}`)
 compile(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform sampler2D field;
 uniform vec4 view;
 uniform vec2 positionOnRiver;
 uniform vec4 air;
 uniform vec2 storm;
 float noise(vec2 p){return texture2D(field,p/256.).r;}
 float cloud(vec2 p){
  return .55*noise(p)+.27*noise(p*2.13)+.13*noise(p*4.5)+.05*noise(p*9.2);
 }
 // Evaluate crossed wave trains in world space, before perspective projection.
 float cloudBank(vec2 p,float t){
  float sum=0.;
  for(int k=0;k<5;k++){
   float i=float(k);
   vec2 q=p+vec2(.25*i-t*.022,.06*i);
   float density=smoothstep(.29,.76,cloud(q+noise(q*.8+vec2(i,t*.04))));
   sum+=(1.-sum)*density*.46;
  }
  return sum;
 }
 float surface(vec2 p,float t){
  float swell=sin(p.y*.86+p.x*.37+t*.66+.7*sin(p.x*.74-t*.31));
  vec2 q=p+vec2(.35*swell,.31*sin(p.x*.6+t*.41));
  float a=noise(q*vec2(.62,1.4)+vec2(t*.12,t*.45));
  float b=noise(q*vec2(1.22,3.74)-vec2(t*.26,t*.63));
  float c=noise(q*vec2(3.55,8.3)+vec2(-t*.39,t*.84));
  return .19*swell+.51*a+.136*b+.042*c;
 }
 void main(){
  float t=view.x,aspect=view.y,level=view.z;
  float x=(uv.x-positionOnRiver.x)*aspect;
  float h=uv.y-level;
  float mist=exp(-2.9*x*x);
  vec3 blue=vec3(.12,.25,.46);
  vec3 silver=vec3(.78,.89,1.);
  float exposure=.65+.32*air.x+.12*air.y;
  vec3 horizon=(blue*.46+silver*(.08+.46*mist))*exposure;
  vec3 color;
  if(h>=0.){
   vec2 p=vec2(uv.x*aspect*2.8-t*.017,h*13.+view.w*.18);
   float vapor=cloud(p+1.46*cloud(p*.62+vec2(t*.023,0.)));
   float veil=smoothstep(.29,.75,vapor);
   float bank=cloudBank(vec2(p.x*.85,h*7.-.7),t);
   veil=mix(veil,bank,.54);
   vec3 sky=blue*(.105+.21*air.x)+silver*.14*mist;
   color=mix(horizon,sky*(.26+.88*veil)*exposure,1.-exp(-h*17.));
   color*=exp(-h*3.9);
   float halo=exp(-6.*abs(x-storm.y)-9.*abs(h-.16));
   color+=silver*halo*storm.x*(.22+.68*bank);
   if(h<.185 && storm.x>.01){
    float fork=x-storm.y+.16*h+.04*(noise(vec2(h*33.,storm.y*10.))-.5)+.014*(noise(vec2(h*174.,0.))-.5);
    color+=silver*storm.x*exp(-abs(fork)*630.)*smoothstep(0.,.065,h);
   }
   color+=silver*.04*mist*veil*exp(-h*4.);
  }else{
   float depth=-h/level;
   float z=1./(.095+depth);
   vec2 p=vec2(x*9.*z,14.*z+positionOnRiver.y*2.);
   float e=.052+.08*(1.-depth);
   float center=surface(p,t);
   vec2 slope=(vec2(surface(p+vec2(e,0.),t),surface(p+vec2(0.,e),t))-center)/e;
   vec3 n=normalize(vec3(-slope.x*.54,1.,-slope.y*.33));
   vec3 eye=normalize(vec3(-x,.075+depth*.34,1.));
   vec3 reflection=reflect(-eye,n);
   float fresnel=.035+.965*pow(1.-clamp(dot(n,eye),0.,1.),5.);
   float strip=exp(-abs(reflection.y)*7.);
   float path=exp(-abs(reflection.x)*5.4);
   float sparkle=exp(-abs(reflection.y-.085)*40.-abs(reflection.x)*12.);
   vec3 reflected=blue*(.14+.43*strip)+silver*path*(.14+strip*.91);
   color=vec3(.004,.014,.032)+exposure*(reflected*fresnel+silver*sparkle*.82);
   color=mix(color,horizon,exp(-depth*15.));
   color+=silver*storm.x*exp(-abs(reflection.x+storm.y)*9.)*(.16+.34*strip)*(1.-depth);
  }
  float thread=uv.y*112.+2.*sin(uv.x*12.-t*2.)+1.7*sin(uv.x*7.+t);
  float ripple=.5+.5*cos(6.28318*thread);
  color=mix(color,vec3(.045,.13,.26)+silver*.19*ripple,air.w);
  color+=vec3(.075,.064,.065)*air.y*exp(-abs(h)*13.);
  if(air.z>.01){
   vec2 rain=vec2(uv.x*aspect+uv.y*.125,uv.y+t*.85);
   float drops=smoothstep(.72,.97,noise(rain*vec2(370.,21.)));
   color+=silver*air.z*drops*.28;
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  color*=.62+.38*smoothstep(0.,.44,uv.x);
  color*=1.-.65*smoothstep(.62,1.1,length((uv-.5)*vec2(1.25,1.6)));
  gl_FragColor=vec4(color+.016*(grain-.5),1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const slot=gl.getAttribLocation(program,'point')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(slot)
 gl.vertexAttribPointer(slot,2,gl.FLOAT,false,0,0)
 let seed=8102
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function texture(unit,name){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.uniform1i(gl.getUniformLocation(program,name),unit)
 }
 texture(0,'field')
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rand()*256))
 gl.generateMipmap(gl.TEXTURE_2D)
 const storm=gl.getUniformLocation(program,'storm')
 const air=gl.getUniformLocation(program,'air')
 const view=gl.getUniformLocation(program,'view'),position=gl.getUniformLocation(program,'positionOnRiver')
 return (time,aspect,level,pointer,focus,enter)=>{
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniform4f(view,time,aspect,level,pointer-.5)
  gl.uniform2f(position,focus,enter)
  const cycle=(time+cinema.phase)%16
  const pulse=Math.exp(-(((cycle-6.3)/.46)**2))
  cinema.flash=root.classList.contains('paused')?0:pulse*(.32+.32*baSky.rain)
  gl.uniform2f(storm,cinema.flash,.14*Math.sin(cinema.phase+Math.floor((time+cinema.phase)/16)))
  gl.uniform4f(air,baSky.day,baSky.dusk,baSky.rain,Math.max(0,Math.min(1,(.74-filmProgress)/.19)))
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}

