(() => {
 const c=$('#scene'), host=$('.screen')
 let gl, frame, visible=false, ready=false, x=.5,y=.5,tx=x,ty=y
 const paused=()=>root.classList.contains('paused')
 function schedule(){
  if(!frame && visible && ready && !paused() && !document.hidden)
   frame=requestAnimationFrame(draw)
 }
 let previous=0, elapsed=cinema.phase
 function draw(now){
  frame=0
  if(!visible || paused() || !ready)return
  elapsed+=Math.min(50,now-previous)/1000
  previous=now
  x+=(tx-x)*.085
  y+=(ty-y)*.085
  if(filmProgress>=.735)return
  drawFlag(filmProgress)
  host.classList.remove('static');c.classList.add('ready')
  schedule()
 }
 let drawFlag
 function resize(){
  const scale=Math.min(Math.max(devicePixelRatio,1.6),1600/Math.max(c.clientWidth,c.clientHeight))
  c.width=Math.round(c.clientWidth*scale)
  c.height=Math.round(c.clientHeight*scale)
  gl.viewport(0,0,c.width,c.height)
  schedule()
 }
 async function init(){
  gl=c.getContext('webgl',{alpha:true,depth:true,antialias:true})
  if(!gl){host.classList.add('static');return}
  const program=gl.createProgram()
  function shader(type,src){
   const s=gl.createShader(type)
   gl.shaderSource(s,src)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
  }
   shader(gl.VERTEX_SHADER,`attribute vec2 pos;
    uniform vec4 camera;
    uniform float seconds;
    varying vec3 normal,eye;
    varying vec2 uv;
    varying float shade;
    vec3 surface(vec2 st){
     float u=st.x,y=st.y-.5;
     float gust=.5+.5*sin(seconds*1.19+.46*sin(seconds*.74));
     float t=seconds*3.07+.59*sin(seconds*1.19)+camera.x*.36;
     float wind=.78+.23*gust+.14*camera.z;
     float a=9.8*u-t+1.08*y+.38*sin(4.2*u-.61*t);
     float b=19.*u-1.73*t-2.5*y+.54*sin(a);
     float flutter=36.*u-2.7*t+4.1*y+sin(b);
     float amp=wind*u*(1.48-.48*u);
     // Diagonal tension folds originate at the two attachments.
     float tension=sin(30.*y+16.*u-1.6*u*sin(t))*exp(-4.6*u);
     float z=amp*(.29*sin(a)+.063*sin(b)+.016*u*sin(flutter));
     z+=.024*tension+camera.x*u*.23;
     float sag=(.19-.09*gust)*sin(3.14159*u);
     float lift=u*(.15+.15*gust+.105*sin(a-.8)+.035*sin(b)+camera.y*.12);
     float x=2.75*(u-.5)-amp*(.052*sin(2.*a)+.095);
     return vec3(x,1.82*y+lift-sag-.08,z);
    }
    void main(){
     uv=pos;
     vec3 p=surface(pos);
     normal=normalize(cross(surface(pos+vec2(.001,0.))-p,surface(pos+vec2(0.,.001))-p));
     // Trace toward the upper-left key light to shade folds behind crests.
     shade=0.;
     for(int i=1;i<=6;i++){
      float d=float(i)*.047;
      vec2 sampleUV=pos+vec2(-d,d*.76);
      if(sampleUV.x>=0. && sampleUV.y<=1.){
       vec3 blocker=surface(sampleUV);
       float clearance=blocker.z-p.z-(p.x-blocker.x)*.73;
       shade=max(shade,smoothstep(.005,.09+d*.34,clearance));
      }
     }
     float z=5.4-p.z;
     eye=vec3(-p.xy,z);
     gl_Position=vec4(p.xy*(3.05),z*1.01-.1,z);
    }`)
   shader(gl.FRAGMENT_SHADER,`precision highp float;
    varying vec3 normal,eye;
    varying vec2 uv;
    varying float shade;
    uniform sampler2D cloth;
    uniform vec4 camera;
    uniform float seconds;
    void main(){
     vec3 n=normalize(normal),v=normalize(eye);
     vec3 sun=normalize(vec3(-1.,.51,.73));
     float facing=dot(n,sun);
     float openSky=.5+.5*n.y;
     float visible=1.-.75*shade;
     float edge=1.-clamp(abs(dot(n,v)),0.,1.);
     float nap=pow(edge,2.3);
     float direct=max(facing,0.)*visible;
     float through=max(-facing,0.)*(1.-.6*shade);
     float glint=pow(max(dot(n,normalize(sun+v)),0.),9.)*visible;
     vec3 dye=texture2D(cloth,uv).rgb;
     float border=min(min(uv.x,1.-uv.x)*1.5,min(uv.y,1.-uv.y));
     float hem=1.-smoothstep(.009,.014,border);
     vec3 sky=mix(vec3(.15,.20,.29),vec3(.46,.57,.72),openSky);
     vec3 warm=vec3(1.,.946,.82);
     vec3 irradiance=sky*(1.-.51*shade)+warm*(1.02*direct+.52*through*(1.-hem));
     vec3 color=dye*irradiance+warm*(.115*glint+.24*nap*visible);
     color+=warm*.095*pow(uv.y,5.)*(1.-uv.x);
     color*=1.-.11*hem;
     // Roll off bright whites while preserving the threads in sunlit folds.
     vec3 excess=max(color-.82,vec3(0.));
     color=min(color,vec3(.82))+.18*(1.-exp(-excess*5.55));
     float nearCloth=smoothstep(.425,.62,camera.z);
     vec2 thread=uv*vec2(235.,148.);
     thread.y+=1.6*sin(uv.x*17.-seconds*2.)+1.3*sin(uv.x*8.+seconds);
     float warp=sin(thread.x*6.283);
     float weft=sin(thread.y*6.283);
     float weave=mix(warp,weft,.5+.5*sin(thread.x*3.14159)*sin(thread.y*3.14159));
     vec3 silk=mix(vec3(.01,.055,.14),vec3(.25,.5,.74),.43+.3*n.z+.22*weave);
     silk*=.65+.35*direct+.16*weft;
     color=mix(color,silk,nearCloth);
     gl_FragColor=vec4(color,1.);
    }`)
   gl.bindAttribLocation(program,0,'pos')
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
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
   ink.fillStyle='#f7b72d'
   ink.strokeStyle='#854419'
   ink.lineWidth=1.7
   function path(d,fill=false){
    const shape=new Path2D(d)
    if(fill)ink.fill(shape)
    ink.stroke(shape)
   }
   for(let i=0;i<32;i++){
    path(i%2?'M-7 -48 C-22 -84 12 -93 0 -136 C26 -98 -9 -78 7 -48Z':'M-7 -48 L0 -137 L7 -48Z',true)
    path(i%2?'M0 -51 C-14 -84 17 -95 0 -134':'M0 -50 V-134')
    ink.rotate(Math.PI/16)
   }
   function circle(x,y,r){
    ink.beginPath()
    ink.arc(x,y,r,0,2*Math.PI)
    ink.fill()
    ink.stroke()
   }
   circle(0,0,54)
   ink.fillStyle='#713819'
   for(const side of [-1,1]){
    ink.save()
    ink.scale(side,1)
    path('M3 -10 Q15 -26 39 -12 Q18 -20 7 -7 L6 7',true)
    path('M8 -6 Q20 -17 34 -6 Q21 1 8 -6Z')
    circle(20,-7,3.8)
    path('M10 6 Q14 13 4 11 L0 13 M12 0 Q20 5 30 0')
    ink.restore()
   }
   path('M-16 25 Q-6 20 0 22 Q6 20 16 25 Q0 34 -16 25Z',true)
   path('M-6 35 Q0 38 6 35')
   ink.resetTransform()
   // Double stitched hem and reinforced hoist.
   for(const inset of [5,12]){
    ink.setLineDash([6,4])
    ink.lineWidth=1.6
    ink.strokeStyle='rgba(15,42,74,.52)'
    ink.strokeRect(inset,inset,2048-2*inset,1024-2*inset)
    ink.strokeStyle='rgba(255,255,250,.85)'
    ink.strokeRect(inset+1,inset+1,2046-2*inset,1022-2*inset)
   }
   ink.fillStyle='rgba(245,248,252,.48)'
   ink.fillRect(0,0,24,1024)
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
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fabric)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
   gl.generateMipmap(gl.TEXTURE_2D)
   const vertices=[],indices=[],rows=192,cols=88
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
   const camera=gl.getUniformLocation(program,'camera'),time=gl.getUniformLocation(program,'seconds')
   drawFlag=progress=>{
    gl.enableVertexAttribArray(0)
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.uniform4f(camera,x-.5,y-.5,progress,c.clientWidth/c.clientHeight)
    gl.uniform1f(time,elapsed)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   }

  ready=true
  resize()
 }
 function start(){init().catch(err=>{host.classList.add('static');console.warn('Portada estática',err)})}
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;c.classList.remove('ready')})
 c.addEventListener('webglcontextrestored',start)
 host.addEventListener('pointermove',e=>{
  if(paused())return
  tx=e.clientX/host.clientWidth
  ty=1-(e.clientY-host.getBoundingClientRect().top)/host.clientHeight
  schedule()
 })
 host.addEventListener('pointerleave',()=>{tx=ty=.5;schedule()})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(host)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 host.addEventListener('filmframe',schedule)
 document.addEventListener('visibilitychange',schedule)
 new ResizeObserver(()=>{if(ready)resize()}).observe(c)
 start()
})()

