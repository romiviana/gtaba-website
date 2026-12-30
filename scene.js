(() => {
 const rig=$('#scene'),host=$('.screen')
 let c=rig.querySelector('canvas')
 let gl, frame, visible=false, ready=false, x=.5,y=.5,tx=x,ty=y
 const paused=()=>root.classList.contains('paused')
 function schedule(){
  if(!frame && visible && ready && !paused() && !document.hidden)
   frame=requestAnimationFrame(draw)
 }
 let previous=0,elapsed=cinema.phase,windForce=1
 let openingShot=root.classList.contains('loading')&&!scrollY,shotTime=0,settled=false
 function draw(now){
  frame=0
  if(!visible || paused() || !ready)return
  const dt=Math.min(50,now-previous)/1000
  const localWind=baSky.live?Math.min(1.42,.53+baSky.wind/40+(baSky.gust-baSky.wind)*(.5+.5*Math.sin(now*.0011))/75):1
  windForce+=(localWind-windForce)*(1-Math.exp(-dt*1.8))
  elapsed+=dt*windForce
  previous=now
  const follow=1-Math.exp(-dt*5)
  x+=(tx-x)*follow
  y+=(ty-y)*follow
  const waiting=root.classList.contains('loading')&&!root.classList.contains('opening-iris')
  if(openingShot&&!waiting){
   shotTime+=dt*(1+Math.min(6,filmProgress*28))
   if(shotTime>=3.15||filmProgress>.53)openingShot=false
  }
  const u=openingShot?Math.min(1,shotTime/3.15):1
  const close=1-u*u*(3-2*u)
  const reveal=Math.min(1,Math.max(0,(u-.43)/.39))
  if(!settled){
   host.style.setProperty('--unveil',reveal*reveal*(3-2*reveal))
   settled=!openingShot
  }
  if(filmProgress>=.74)return
  drawFlag(filmProgress,close)
  host.classList.remove('static');rig.classList.add('ready')
  if(waiting)window.baReady?.('flag')
  else schedule()
 }
 let drawFlag,view
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  const left=rig.offsetLeft-rig.offsetWidth/2,top=rig.offsetTop-rig.offsetHeight/2
  Object.assign(c.style,{width:w+'px',height:h+'px',left:-left+'px',top:-top+'px'})
  // Size the fabric independently of the light. Keep the fixed edge outside the frame.
  const portrait=w<=h
  const extent=w*(portrait?1.55:.89)
  view=[extent/w,extent/h,portrait?.08:.52,portrait?.42:.04]
  const scale=Math.min(devicePixelRatio,2,(gl?2304:1620)/Math.max(1,w,h))
  const width=Math.round(w*scale),height=Math.round(h*scale)
  if(c.width!==width)c.width=width
  if(c.height!==height)c.height=height
  gl?.viewport(0,0,c.width,c.height)
  schedule()
 }
 function weaveFlag(){
   const fabric=document.createElement('canvas')
   fabric.width=2048
   fabric.height=1024
   const ink=fabric.getContext('2d')
   ink.fillStyle='#78b9ea'
   ink.fillRect(0,0,2048,1024)
   ink.fillStyle='#fffefa'
   ink.fillRect(0,1024/3,2048,1024/3)
   ink.translate(1024,512)
   ink.scale(1.25,1)
   drawMaySun(ink)
   ink.resetTransform()
   // Double stitched hem.
   for(const inset of [5,12]){
    ink.setLineDash([6,4])
    ink.lineWidth=1.6
    ink.strokeStyle='rgba(15,42,74,.52)'
    ink.strokeRect(inset,inset,2048-2*inset,1024-2*inset)
    ink.strokeStyle='rgba(255,255,250,.85)'
    ink.strokeRect(inset+1,inset+1,2046-2*inset,1022-2*inset)
   }
   // Bake alternating warp and weft into UV space so the fibres move with the cloth.
   const pixels=ink.getImageData(0,0,2048,1024),data=pixels.data
   let seed=131
   function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
   const threads=Float32Array.from({length:2048},()=>noise()*.052)
   for(let y=0;y<1024;y++){
    const row=noise()*.044
    for(let x=0;x<2048;x++){
     const i=4*(y*2048+x)
     const over=((x>>2)+(y>>2))%2
     const thread=(over?x:y)%4
     const light=1+row+threads[x]+noise()*.066+(thread===0?-.112:thread===1 ? .067:.014)
     for(let j=0;j<3;j++)data[i+j]*=light
    }
   }
   ink.putImageData(pixels,0,0)
   return fabric
 }
 function startCanvas(){
  if(gl){
   const fresh=c.cloneNode(false)
   c.replaceWith(fresh)
   c=fresh
   gl=null
  }
  const pen=c.getContext('2d')
  if(!pen)throw Error('Canvas 2D')
  const fabric=weaveFlag()
  // The wind travels from the right edge to the free edge on the left.
  drawFlag=(progress,close)=>{
   const w=c.width,h=c.height,unit=w*view[0]
   const near=close
   const span=.776*unit*(1-near)+Math.max(w*1.5,h*2.04)*near
   const cx=w*(.5+.5*view[2]*(1-near))
   const cy=h*(.5-.5*view[3]*(1-near))+.0226*unit*(1-near)
   const n=256,t=elapsed*2.5+x*.35
   pen.clearRect(0,0,w,h)
   const crest=windForce*(Math.sin(4.7-t)*.044+.01*Math.sin(9-t*1.65))
   for(let i=0;i<n;i++){
    const u=i/n,a=9.4*u-t,b=18*u-t*1.65
    const depth=windForce*u*(.088*Math.sin(a)+.02*Math.sin(b))
    const lift=depth-near*crest+.05*u*Math.sin(t*.63)*(1-near)
    const height=span*(.662+depth*.52)
    const left=cx+span*(.5-(i+1)/n),top=cy-height/2-span*lift
    const width=span/n+1
    if(left>w||left+width<0)continue
    pen.drawImage(fabric,(n-1-i)*8,0,8,1024,left,top,width,height)
    const slope=windForce*u*(.76*Math.cos(a)+.34*Math.cos(b))
    const facing=(.78+slope*.85)/Math.hypot(1,slope)
    const shadow=Math.min(.64,.12+.48*(1-facing)-.14*close-.09*Math.sin(a))
    pen.fillStyle=shadow>0?'rgba(3,15,36,'+shadow+')':'rgba(255,239,188,'+(-shadow)+')'
    pen.fillRect(left,top,width,height)
   }
  }
  ready=true
  resize()
 }
 async function init(){
  gl=c.getContext('webgl',{alpha:true,depth:true,antialias:true})
  if(!gl)return startCanvas()
  const program=gl.createProgram()
  function shader(type,src){
   const s=gl.createShader(type)
   gl.shaderSource(s,src)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
  }
   shader(gl.VERTEX_SHADER,`attribute vec2 pos;
    uniform vec4 camera,viewport,weather;
    uniform float seconds;
    varying vec3 normal,eye;
    varying vec2 uv;
    varying float shade;
    vec3 surface(vec2 st){
     float u=st.x,y=st.y-.5;
     float gust=.5+.32*sin(seconds*.94-1.8*u)+.18*sin(seconds*1.62-2.3*u);
     float t=seconds*2.32+.53*sin(seconds*.94)+camera.x*.36;
     float wind=(.71+.45*gust+.1*camera.z)*mix(.38,1.,weather.x);
     float a=8.6*u-t+1.28*y+.42*sin(4.2*u-.61*t);
     float b=19.*u-1.73*t-2.5*y+.54*sin(a);
     float flutter=36.*u-2.7*t+4.1*y+sin(b);
     float amp=wind*u*(1.48-.48*u);
     // Tension folds propagate from outside the frame.
     float tension=sin(30.*y+16.*u-1.6*u*sin(t))*exp(-4.6*u);
     float z=amp*(.325*sin(a)+.072*sin(b)+.021*u*sin(flutter));
     z+=smoothstep(0.,.09,u)*(.034*tension+.02*sin(24.*u+17.*abs(y)-t)*exp(-3.*u))+camera.x*u*.23;
     float sag=(.25-.14*gust)*sin(3.14159*u);
     float lift=u*(.015+.23*gust+.104*sin(a-.8)+.034*sin(b)+camera.y*.12)
                +u*u*(.055*sin(flutter*.72)+.071*sin(1.54*seconds-3.*u));
     float x=2.75*(u-.5)-amp*(.052*sin(2.*a)+.095);
     return vec3(x,1.82*y+lift-sag-.08,z);
    }
    void main(){
     uv=pos;
     vec3 p=surface(pos);
     normal=normalize(cross(surface(pos+vec2(.001,0.))-p,surface(pos+vec2(0.,.001))-p));
     // Follow the moving key. Nearby folds cast a tighter penumbra.
     float sweep=.5+.5*sin(seconds*.85);
     vec3 keyDir=vec3(-1.+.46*sweep,.51,.69+.27*camera.w);
     float slope=keyDir.z/(-keyDir.x);
     float horizon=-1.;
     for(int i=1;i<=8;i++){
      float k=float(i);
      float d=.012*k+.003*k*k;
      vec2 ray=vec2(-d,d*1.51*keyDir.y/(-keyDir.x));
      vec2 st=pos+ray;
      vec3 delta=surface(clamp(st,0.,1.))-p;
      float run=max(.001,-delta.x);
      float edgeWeight=smoothstep(0.,.035,min(st.x,1.-st.y));
      float gap=delta.z-run*slope;
      float softness=.018+.29*run;
      horizon=max(horizon,mix(-1.,gap/softness,edgeWeight));
     }
     shade=smoothstep(-.32,1.,horizon);
     float approach=camera.w;
     float size=min(viewport.x,viewport.y);
     float distanceToLens=5.4-3.68*approach;
     // Keep the embroidered sun on the optical axis during the opening pullback.
     if(approach>0.){
      vec3 emblem=surface(vec2(.5));
      p.xy-=emblem.xy*approach;
      float roll=.105*approach;
      p.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p.xy;
     }
     float drift=sin(seconds*.8)*.1+camera.x*.18;
     p.z+=drift*pos.x*(1.-approach);
     float z=max(.18,distanceToLens-p.z);
     eye=vec3(-p.xy,z);
     vec2 center=viewport.zw*(1.-approach);
     float focal=mix(3.05,2.65/size,approach);
     gl_Position=vec4(vec2(-p.x,p.y)*viewport.xy*focal+center*z,z*1.01-.1,z);
    }`)
   shader(gl.FRAGMENT_SHADER,`precision highp float;
    varying vec3 normal,eye;
    varying vec2 uv;
    varying float shade;
    uniform sampler2D cloth;
    uniform vec4 camera,weather;
    uniform float seconds;
    void main(){
     vec3 n=normalize(normal),v=normalize(eye);
     float sweep=.5+.5*sin(seconds*.85);
     vec3 sun=normalize(vec3(-1.+.46*sweep,.51,.69+.27*camera.w));
     float facing=dot(n,sun);
     float openSky=.5+.5*n.y;
     float visible=1.-.94*shade;
     vec2 key=mix(vec2(-.72+1.12*sweep+.34*camera.x,.31+.24*camera.y),vec2(0.),camera.w);
     vec2 offset=(-eye.xy-key)*vec2(.79,.93);
     float spot=exp(-dot(offset,offset)*1.24);
     float edge=1.-clamp(abs(dot(n,v)),0.,1.);
     float nap=pow(edge,2.3);
     float direct=smoothstep(-.12,.22,facing)*max(.0,facing*.94+.06)*visible;
     float through=max(-facing,0.)*(1.-.6*shade);
     float glint=pow(max(dot(n,normalize(sun+v)),0.),9.)*visible;
     vec3 dye=texture2D(cloth,vec2(1.-uv.x,uv.y)).rgb;
     float border=min(min(uv.x,1.-uv.x)*1.5,min(uv.y,1.-uv.y));
     float hem=1.-smoothstep(.009,.014,border);
     vec3 sky=mix(vec3(.15,.20,.29),vec3(.46,.57,.72),openSky);
     vec3 warm=vec3(1.,.946,.82);
     vec3 irradiance=sky*(.84-.39*shade)+warm*((.39+1.04*spot)*direct+.31*through*(1.-hem));
     irradiance+=vec3(.095,.12,.15)*(1.-.48*shade)*weather.y*(1.-.6*weather.w);
     irradiance+=vec3(.25,.09,.01)*weather.z*direct;
     vec3 color=dye*irradiance+warm*((.06+.16*spot)*glint+.24*nap*visible);
     color+=warm*.14*visible*pow(uv.y,12.)*(1.-uv.x);
     color*=.68+.32*smoothstep(.0,.05,uv.x);
     color*=1.-.11*hem;
     // Roll off bright whites while preserving the threads in sunlit folds.
     vec3 excess=max(color-.82,vec3(0.));
     color=min(color,vec3(.82))+.18*(1.-exp(-excess*5.55));
     // The spotlight narrows to the emblem while the rest of the fabric falls into shadow.
     float release=smoothstep(.1,.5,camera.z);
     float radius=length((uv-.5)*vec2(1.55,1.));
     float beam=1.-smoothstep(.08,.55-.36*release,radius);
     color*=mix(1.,.05+beam*1.15,release);
     gl_FragColor=vec4(color,1.);
    }`)
   gl.bindAttribLocation(program,0,'pos')
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   const fabric=weaveFlag()
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fabric)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
   gl.generateMipmap(gl.TEXTURE_2D)
   const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic')
   if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
   const vertices=[],indices=[],rows=240,cols=120
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    vertices.push(i/rows,j/cols)
    if(i===rows||j===cols)continue
    const a=i*(cols+1)+j,b=a+cols+1
    indices.push(a,b,a+1,b,b+1,a+1)
   }
   const mesh=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,mesh)
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
   const viewport=gl.getUniformLocation(program,'viewport')
   const weather=gl.getUniformLocation(program,'weather')
   const camera=gl.getUniformLocation(program,'camera'),time=gl.getUniformLocation(program,'seconds')
   drawFlag=(progress,close)=>{
    gl.enableVertexAttribArray(0)
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.uniform4f(camera,x-.5,y-.5,progress,close)
    gl.uniform4fv(viewport,view)
    gl.uniform4f(weather,windForce,baSky.day,baSky.dusk,baSky.cloud)
    gl.uniform1f(time,elapsed)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   }

  ready=true
  resize()
 }
 function fallback(){
  try{startCanvas()}catch(error){
   host.classList.add('static')
   window.baReady?.('flag')
   rig.classList.remove('ready')
   console.warn(error)
  }
 }
 function start(){init().catch(fallback)}
 c.addEventListener('webglcontextlost',fallback,{once:true})
 host.addEventListener('pointermove',e=>{
  if(paused())return
  tx=e.clientX/host.clientWidth
  ty=1-(e.clientY-host.getBoundingClientRect().top)/host.clientHeight
  schedule()
 })
 host.addEventListener('pointerleave',()=>{tx=ty=.5;schedule()})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(host)
 new MutationObserver(()=>{
  if(paused())openingShot=false
  schedule()
 }).observe(root,{attributeFilter:['class']})
 host.addEventListener('filmframe',schedule)
 document.addEventListener('visibilitychange',schedule)
 const observer=new ResizeObserver(()=>{if(ready)resize()})
 observer.observe(host)
 observer.observe(rig)
 start()
})()

