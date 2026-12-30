;(()=>{
 const tour=$('#viaje'),stage=$('.night-frame'),clock=$('.night-clock time')
 const question=$('.night-question'),community=$('#community-question'),communitySection=$('#comunidad')
 const captions=[...all('.night-copy>*')]
 let canvas=$('#windows')
 const local=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 let seed=1847
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const clamp=x=>Math.max(0,Math.min(1,x))
 function ramp(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 // Local low-resolution outline if the municipal dataset is unavailable.
 const localRing=[[-58.531,-34.615],[-58.529,-34.596],[-58.519,-34.584],[-58.502,-34.573],[-58.48,-34.549],[-58.467,-34.535],[-58.46,-34.527],[-58.451,-34.534],[-58.448,-34.542],[-58.438,-34.542],[-58.429,-34.55],[-58.423,-34.548],[-58.414,-34.554],[-58.404,-34.56],[-58.397,-34.568],[-58.391,-34.57],[-58.38,-34.576],[-58.376,-34.575],[-58.37,-34.581],[-58.366,-34.58],[-58.362,-34.589],[-58.358,-34.59],[-58.357,-34.598],[-58.348,-34.601],[-58.34,-34.611],[-58.345,-34.622],[-58.351,-34.626],[-58.338,-34.632],[-58.35,-34.635],[-58.354,-34.641],[-58.362,-34.639],[-58.366,-34.646],[-58.374,-34.646],[-58.38,-34.65],[-58.39,-34.657],[-58.397,-34.659],[-58.403,-34.664],[-58.411,-34.66],[-58.421,-34.66],[-58.429,-34.664],[-58.44,-34.679],[-58.449,-34.685],[-58.46,-34.701],[-58.465,-34.705],[-58.476,-34.69],[-58.499,-34.66],[-58.527,-34.627]]
 // Merge the boroughs on scan lines, avoiding seams inside the city.
 function arrange(rings){
  const N=500,rows=Array.from({length:N},()=>[])
  for(const ring of rings){
   const points=ring.map(([lon,lat])=>[N*(.5+(lon+58.435)*.823/.19),N*(.5-(lat+34.616)/.19)])
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x,y]=points[i],[a,b]=points[j]
    if(!(x>=0&&x<N&&y>=0&&y<N))throw Error('Outside CABA')
    for(let k=Math.ceil(Math.min(y,b));k<Math.max(y,b);k++)rows[k].push(x+(a-x)*(k-y)/(b-y))
   }
  }
  const mask=new Uint8Array(N*N),border=[],area=[]
  rows.forEach((row,y)=>{
   row.sort((a,b)=>a-b)
   for(let i=1;i<row.length;i+=2)mask.fill(1,y*N+Math.ceil(row[i-1]),y*N+Math.ceil(row[i]))
  })
  for(let i=N;i<mask.length-N;i++){
   if(!mask[i])continue
   if(!mask[i-1]||!mask[i+1]||!mask[i-N]||!mask[i+N])border.push(i)
   else area.push(i)
  }
  if(area.length<90000||area.length>150000||border.length<1000)throw Error('Incomplete CABA')
  let seed=533
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const count=lights.length-1,outline=Math.floor(count*.29)
  for(let i=0;i<count;i++){
   const l=lights[i],rim=i<outline
   const pixel=rim?border[Math.floor(i*border.length/outline)]:area[Math.floor((i-outline+rand())*area.length/(count-outline))]
   l.x=(pixel%N)/N-.5
   l.y=Math.floor(pixel/N)/N-.5
   l.rim=rim
  }
 }
 const lights=[],buildings=[]
 for(let layer=0;layer<5;layer++){
  for(let block=-4;block<=4;block++){
   const base=block*8.6+(layer?random()*6:0)
   const floors=layer?4+Math.floor(random()*11):10
   const hue=random()
   buildings.push({base,floors,layer,hue})
   for(let row=0;row<floors;row++)for(let col=-3;col<=3;col++){
    const focus=!layer&&!block&&row===4&&!col
    lights.push({u:base+col,v:layer?5-row:row-4,z:layer,focus,
     x:0,y:0,warm:focus||random()<.26+hue*.41,
     power:random(),phase:random()*6.28,delay:random()*.08})
   }
  }
 }
 const anchor=lights.find(l=>l.focus)
 lights.splice(lights.indexOf(anchor),1);lights.push(anchor)
 arrange([localRing])
 // Buenos Aires Data, Barrios. Keep the local outline if offline.
 const source='https://cdn.buenosaires.gob.ar/datosabiertos/datasets/innovacion-transformacion-digital/barrios/barrios.geojson'
 fetch(source).then(r=>r.json()).then(({features})=>{
  if(features.length!==48||visible&&p>.34)return
  const rings=features.flatMap(({geometry:g})=>g.type==='Polygon'?[g.coordinates[0]]:g.coordinates.map(poly=>poly[0]))
  arrange(rings)
  composeQuestion()
  schedule()
 }).catch(error=>console.warn('CABA: using local outline',error))
 // Sample the lettering once. Match lights by horizontal position so the
 // coastline opens into letters without thousands of crossing trajectories.
 let wordAspect=0
 function composeQuestion(){
  const mask=document.createElement('canvas')
  mask.width=1200;mask.height=360
  const ink=mask.getContext('2d')
  ink.font='900 250px Arial,sans-serif'
  ink.textAlign='center'
  ink.fillText('BARRIO',600,244,1140)
  const rgba=ink.getImageData(0,0,1200,360).data
  const pixels=[]
  let left=1200,right=0,top=360,bottom=0
  for(let x=0;x<1200;x++)for(let y=0;y<360;y++){
   if(rgba[(y*1200+x)*4+3]<128)continue
   pixels.push(y*1200+x)
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  if(right<=left)throw Error('Empty text mask')
  const width=right-left
  wordAspect=(bottom-top)/width
  const ordered=lights.slice().sort((a,b)=>a.x-b.x)
  ordered.forEach((l,i)=>{
   const pixel=pixels[Math.floor((i+.2+.6*random())*pixels.length/ordered.length)]
   l.qx=(pixel%1200-(left+right)/2)/width
   l.qy=(Math.floor(pixel/1200)-(top+bottom)/2)/width
  })
 }
 const badge=$('.night-clock')
 let hasType=true
 try{composeQuestion()}catch(error){hasType=false;console.warn(error)}
 stage.classList.toggle('word-ready',hasType)
 const data=new Float32Array(lights.length*6)
 // Cache the interiors at high resolution, independently of GPU point-size limits.
 const facade=document.createElement('canvas')
 facade.id='interiors'
 facade.setAttribute('aria-hidden','true')
 stage.insertBefore(facade,canvas)
 const wall=facade.getContext('2d')
 // Architectural surfaces are painted once; the camera projects them alongside
 // the rooms, so the windows belong to buildings rather than floating in space.
 function buildingTexture(hue){
  const tile=document.createElement('canvas')
  tile.width=640;tile.height=1024
  const g=tile.getContext('2d')
  const face=g.createLinearGradient(0,0,640,180)
  face.addColorStop(0,'#080f1a');face.addColorStop(.18,'#263242')
  face.addColorStop(.72,hue>.5?'#192534':'#292c35');face.addColorStop(1,'#0a121e')
  g.fillStyle=face;g.fillRect(0,0,640,1024)
  for(let floor=0;floor<14;floor++){
   const y=floor*74
   g.fillStyle='#02071080';g.fillRect(0,y,640,5)
   g.fillStyle='#a6b6c31b';g.fillRect(0,y+5,640,1)
   for(let col=0;col<7;col++){
    const x=col*88+28
    g.fillStyle='#030913';g.fillRect(x,y+17,48,49)
    g.fillStyle='#8da8c026';g.fillRect(x,y+17,1,49)
    g.fillStyle='#02050bc0';g.fillRect(x+2,y+67,49,4)
   }
  }
  // Cornices, vertical joints and a fine deterministic stone grain.
  for(let x=10;x<640;x+=88){
   g.fillStyle='#b2c3d616';g.fillRect(x,0,2,1024)
   g.fillStyle='#02071166';g.fillRect(x+3,0,3,1024)
  }
  for(let i=0;i<6500;i++){
   g.fillStyle=i%2?'#d2d9e008':'#00000020'
   g.fillRect((i*173)%640,(i*379)%1024,1,2)
  }
  g.fillStyle='#8797aa55';g.fillRect(0,0,640,3)
  g.fillStyle='#01050b';g.fillRect(0,3,640,7)
  return tile
 }
 const masonry=[buildingTexture(.2),buildingTexture(.8)]
 function room(warm,variant){
  const tile=document.createElement('canvas')
  tile.width=tile.height=1024
  const g=tile.getContext('2d')
  g.scale(2,2)
  const color=warm?'255,165,77':'105,181,255'
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function glow(x,y,r,a){
   const b=g.createRadialGradient(x,y,0,x,y,r)
   for(const [stop,k] of [[0,1],[.25,.44],[.6,.11],[1,0]])b.addColorStop(stop,'rgba('+color+','+a*k+')')
   rect(x-r,y-r,2*r,2*r,b)
  }
  glow(256,255,254,.16)
  rect(104,92,304,335,'#172132')
  rect(106,95,300,330,'#030711')
  const light=g.createLinearGradient(0,110,0,409)
  const colors=warm?['#935437','#fec277','#ed9952','#723c30']:['#334662','#abdcff','#658fbc','#223352']
  colors.forEach((c,i)=>light.addColorStop([0,.35,.72,1][i],c))
  rect(122,111,268,295,light)
  const lamp=variant===1?183:315
  glow(lamp,228,143,.48)
  rect(lamp-1,111,2,87,'#362537')
  g.fillStyle=warm?'#fff6cf':'#effaff'
  g.beginPath();g.moveTo(lamp-14,197);g.lineTo(lamp+14,197)
  g.lineTo(lamp+27,224);g.lineTo(lamp-27,224);g.fill()
  rect(122,374,268,32,'#14121fbb')
  rect(130,342,105,38,'#191725c9')
  rect(322,309,68,97,'#171628aa')
  for(let i=0;i<4;i++)rect(330+i*10,284-i%3*7,8,25+i%3*7,'#271f2cb0')
  // Translucent pleats, a partially lowered shutter and reflected sky.
  for(let i=0;i<268;i++){
   const fold=.5+.5*Math.sin(i*.32+variant)
   if(i<38+variant*16||i>218-variant*7)rect(122+i,111,1,295,'rgba(40,29,45,'+(.2+.56*fold)+')')
  }
  for(let i=0;i<[3,10,18,6][variant];i++){
   rect(122,111+i*7,268,6,'#111828de')
   rect(122,111+i*7,268,1,'#a4bdd580')
  }
  const sky=g.createLinearGradient(122,111,390,290)
  for(const [s,c] of [[0,'#cbeaff55'],[.4,'#b7dfff05'],[.42,'#e4faff42'],[.54,'#d2eaff08'],[1,'#00224633']])sky.addColorStop(s,c)
  rect(122,111,268,295,sky)
  rect(250,110,12,298,'#100f18');rect(250,110,2,298,'#cfdded77')
  rect(120,180,272,9,'#161722')
  // Recessed masonry, metal frames and individual panes give the facade depth.
  g.strokeStyle='#65758a';g.lineWidth=2
  g.strokeRect(103,93,306,334)
  g.strokeStyle='#0a101b';g.lineWidth=8
  g.strokeRect(115,104,282,309)
  rect(120,110,3,296,'#bccbd85c')
  rect(122,403,268,3,'#a7b8c750')
  if(variant===2){
   rect(144,340,25,62,'#202b28')
   g.fillStyle='#233a30'
   for(let i=0;i<7;i++){
    g.beginPath();g.ellipse(154+Math.sin(i*2)*19,329-i*6,7,19,i*.7,0,Math.PI*2);g.fill()
   }
  }
  rect(93,413,326,5,'#586077');rect(93,418,326,14,'#060913')
  glow(lamp,224,80,.12)
  return tile
 }
 const rooms=Array.from({length:8},(_,i)=>room(i>=4,i%4))
 // Downsample once so distant windows do not rescale full interiors each frame.
 const levels=[rooms]
 for(const size of [512,256,128,64,32]){
  levels.push(levels[levels.length-1].map(source=>{
   const tile=document.createElement('canvas')
   tile.width=tile.height=size
   tile.getContext('2d').drawImage(source,0,0,size,size)
   return tile
  }))
 }
 function spark(warm){
  const tile=document.createElement('canvas')
  tile.width=tile.height=64
  const g=tile.getContext('2d'),b=g.createRadialGradient(32,32,0,32,32,32)
  b.addColorStop(0,'#ffffff');b.addColorStop(.14,warm?'#ffe6c5':'#c7eaff')
  b.addColorStop(.3,warm?'#ffac5855':'#59aaff55');b.addColorStop(1,'transparent')
  g.fillStyle=b;g.fillRect(0,0,64,64)
  return tile
 }
 const sparks=[spark(false),spark(true)]
 // One draw call for all windows. Use the same projection on 2D-only devices.
 function renderer(){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false})
  if(gl){
   try{
    const program=gl.createProgram()
    function shader(type,source){
     const s=gl.createShader(type)
     gl.shaderSource(s,source);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(program,s);gl.deleteShader(s)
    }
    shader(gl.VERTEX_SHADER,`
     attribute vec3 position, light;
     varying mediump vec3 v;
     void main(){gl_Position=vec4(position.xy,0.,1.);gl_PointSize=position.z;v=light;}`)
    shader(gl.FRAGMENT_SHADER,`
     precision mediump float;
     varying mediump vec3 v;
     void main(){
      vec2 p=gl_PointCoord-.5;
      float d=length(p);
      float core=exp(-135.*d*d);
      float halo=exp(-8.5*d)*(1.-smoothstep(.3,.5,d));
      float flare=exp(-55.*abs(p.y)-7.*abs(p.x))*(1.-smoothstep(.2,.5,d));
      vec3 tint=mix(vec3(.22,.54,1.),vec3(1.,.51,.18),v.y);
      vec3 c=(tint*.35+.65)*core+tint*(halo*.73+flare*v.z*.42);
      gl_FragColor=vec4(c,core+halo+flare*v.z*.42)*v.x;
     }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    for(const [key,offset] of [['position',0],['light',12]]){
     const i=gl.getAttribLocation(program,key)
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset)
    }
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
    return count=>{
     gl.viewport(0,0,canvas.width,canvas.height)
     gl.clear(gl.COLOR_BUFFER_BIT)
     gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count),gl.DYNAMIC_DRAW)
     gl.drawArrays(gl.POINTS,0,count/6)
    }
   }catch(error){console.warn(error)}
  }
  const next=canvas.cloneNode(false)
  canvas.replaceWith(next);canvas=next
  const g=canvas.getContext('2d')
  return count=>{
   const w=canvas.width,h=canvas.height
   g.clearRect(0,0,w,h)
   for(let i=0;i<count;i+=6){
    const x=(1+data[i])*w/2,y=(1-data[i+1])*h/2,r=data[i+2]/2
    g.globalAlpha=clamp(data[i+3])
    g.drawImage(sparks[Number(data[i+4]>.5)],x-r,y-r,2*r,2*r)
   }
  }
 }
 let paint=renderer(),visible=false,frame=0,last=0,p=null,time=0,prepared=false
 function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  if(!visible&&prepared)return
  const still=root.classList.contains('paused'),dt=Math.min(.08,(now-last)/1000)
  last=now
  const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(2,devicePixelRatio,3200/Math.max(w,h))
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  const box=tour.getBoundingClientRect(),goal=still?.705:clamp(-box.top/Math.max(1,box.height-h))
  p=p===null||still||Math.abs(goal-p)>.6?goal:p+(goal-p)*(1-Math.exp(-dt*10))
  const exit=still?0:ramp(.035,.55,(h-box.bottom)/h)
  const cbox=community.getBoundingClientRect()
  const arrive=still?0:ramp(.82,.98,(h-cbox.top)/h)
  const story=still?.88:Math.min(1,p*1.12)
  const wordWidth=Math.min(w*.81,h*1.47,1220)
  const lettering=hasType&&!still
  // Keep the caption aligned to the measured top edge of the particle mask.
  const wordCenter=Math.max(h*.53,116+wordWidth*wordAspect/2)
  const gap=Math.min(32,Math.max(14,wordWidth*.027))
  // La subida comparte el intervalo completo de formación de las letras.
  const wordStart=.76,wordEnd=.94
  const lift=ramp(wordStart,wordEnd,p)
  const lineHeight=captions[3].offsetHeight||0
  const restingY=wordCenter-wordWidth*wordAspect/2-gap-lineHeight/2
  const captionY=lettering?.835+(restingY/h-.835)*lift:.835
  if(lettering){
   const offset=captions[3].parentElement?.offsetTop??0
   captions[3].style.top=(captionY*h-offset)+'px'
  }else captions[3].style.top=''
  badge.style.opacity=1-ramp(.74,.84,p)
  question.style.opacity=0
  if(hasType){
   const qscale=1-.34*arrive
   question.style.transform='translateY('+(-h*.18*arrive)+'px) scale('+qscale+')'
   question.style.filter='none'
  }
  community.style.setProperty('--question-reveal',arrive)
  communitySection.style.setProperty('--night-arrive',arrive)
  if(!still)time+=dt
  if(facade.width!==canvas.width||facade.height!==canvas.height){
   facade.width=canvas.width;facade.height=canvas.height
  }
  wall.setTransform(d,0,0,d,0,0)
  wall.clearRect(0,0,w,h)
  wall.imageSmoothingQuality='high'
  const stamp=local.format(new Date())
  if(clock.textContent!==stamp)clock.textContent=stamp
  const late=parseInt(stamp,10)<6
  const density=.36+.36*(1-baSky.day)-(late?.27:0)
  const rise=ramp(-.18,.09,story),pull=ramp(.025,.68,story)
  const span=Math.min(w*.84,h*.535),scale=Math.min(w,h)
  const architecture=(1-ramp(.34,.57,story))*rise*(1-exit)
  if(architecture>.005){
   for(let index=buildings.length-1;index>=0;index--){
    const b=buildings[index],depth=1+pull*16+b.layer*4.4
    const step=scale*.48/depth
    const sway=Math.sin(time*.31+b.layer)*.038
    const bx=w*.5+(b.base+sway+pull*(1-pull)*(b.layer-1)*3-3.65)*step
    const by=h*.43+((b.layer?5-b.floors+1:-4)-.48)*step*1.36
    const bw=step*7.3,bh=step*(b.floors+.05)*1.36
    if(bx+bw<0||bx>w||by>h||by+bh<0)continue
    wall.globalAlpha=architecture*(b.layer?.30:.65)
    wall.drawImage(masonry[Number(b.hue>.5)],bx,by,bw,bh)
    // Balconies catch a restrained rim light along the street-facing edge.
    if(!b.layer&&step>30){
     wall.fillStyle='#01050ac9';wall.strokeStyle='#91adc42e'
     wall.lineWidth=Math.max(.5,step*.012)
     for(let floor=0;floor<b.floors;floor++){
      const fy=by+(floor+.94)*step*1.36
      wall.fillRect(bx,fy,bw,step*.055)
      wall.strokeRect(bx,fy-step*.16,bw,step*.16)
      for(let rail=0;rail<22;rail++){
       const rx=bx+bw*rail/21
       wall.beginPath();wall.moveTo(rx,fy-step*.16);wall.lineTo(rx,fy);wall.stroke()
      }
     }
    }
   }
  }
  let n=0
  for(const l of lights){
   const m=ramp(.46+l.delay,.68+l.delay,story)
   const depth=1+pull*16+l.z*4.4
   const step=scale*.48/depth
   const sway=Math.sin(time*.31+l.z)*.038
   const x=(l.u+sway+pull*(1-pull)*(l.z-1)*3)*step
   const y=(l.v+.025*Math.cos(time*.4))*step*1.36
   const arc=Math.sin(m*Math.PI)*scale*.18
   const q=hasType?lift+(.08-2*l.delay)*4*lift*(1-lift):0
   const scatter=hasType?Math.max(exit,arrive):0
   const deorbit=scatter*scatter*.29
   const wave=q*(1-q)*4
   const drift=wave*.12+exit*exit*.19
   const X=(x*(1-m)+l.x*span*m+arc*l.y)*(1-q)
    +q*(l.qx||0)*wordWidth+drift*scale*Math.cos(l.phase)+deorbit*scale*Math.cos(l.phase*2.3)
   const Y=(y*(1-m)+l.y*span*m-arc*l.x)*(1-q)
    +q*((l.qy||0)*wordWidth+wordCenter-h*.43)+drift*scale*Math.sin(l.phase)+deorbit*scale*Math.sin(l.phase*1.7)
   const dot=Math.max(4,wordWidth*.012)*(.78+l.power*.42)
   const size=((step*1.42*(1-m)+(l.focus?38:l.rim?12+span*.013:6+9*l.power*l.power)*m)*(1-q)
    +dot*q+wave*4)*(1+baSky.rain*.12)
   if(Math.abs(X)>w*.5+size*.5||Math.abs(Y)>h*.62+size*.5)continue
   const pulse=.96+.04*Math.sin(time*(.22+l.power*.3)+l.phase)
  const on=ramp(l.power-.035,l.power+.035,density+.012*Math.sin(time*.16+l.phase))
   let alpha=(.055+on*.76)*pulse*(1-.15*l.z)*(1-m)+m*(l.rim?1.04:.37+l.power*.55)*pulse
   alpha*=rise*(l.z?ramp(.04,.36,story):1)
   if(l.focus)alpha=1.25+.18*Math.sin(time*2)
   alpha=(alpha*(1-q)+q*(.64+.46*l.power)*pulse)*(1-exit)*(hasType?1-arrive:1)

   if(alpha<.015)continue
   const blend=ramp(.32,.63,story)
   if(blend<1){
    wall.globalAlpha=clamp(alpha*(1-blend))
    const pixels=size*d
    const tiles=levels[pixels>512?0:pixels>256?1:pixels>128?2:pixels>64?3:pixels>32?4:5]
    const tile=tiles[(l.warm?4:0)+(l.focus?0:Math.floor(l.phase*.63))]
    wall.drawImage(tile,w*.5+X-size*.5,h*.43+Y-size*.5,size,size)
   }
   if(!blend)continue
   data[n++]=2*X/w;data[n++]=.14-2*Y/h;data[n++]=Math.min(360,size*d)
   data[n++]=alpha*blend;data[n++]=(l.rim?.12*m+(1-m)*(l.warm?.87:.12):l.warm?.82+l.power*.18:l.power*.2)*(1-q*.76)+q*(l.power>.94?.72:.09);data[n++]=l.focus?1:l.power**8
  }
  paint(n)
  captions.forEach((el,i)=>{
   const start=[-.08,.215,.405,.68][i],end=[.215,.405,.635,.98][i]
   const finalLine=i===3&&lettering
   const a=finalLine?ramp(.59,.64,p)*(1-ramp(0,.19,exit)):
    still?1:ramp(start,start+.045,story)*(i===3?1-exit:1-ramp(end-.045,end,story))
   el.setAttribute('aria-hidden',String(!still&&a<.1))
   el.style.opacity=a
   el.style.transform=finalLine?'translate(-50%,-50%)':'translateY('+((1-a)*(story>start+.075?-12:12))+'px)'
   el.style.filter='none'
  })
  if(!prepared){prepared=true;window.baReady?.('windows')}
  if(visible&&!still)schedule()
 }
 canvas.addEventListener('webglcontextrestored',()=>{paint=renderer();schedule()})
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){p=null;schedule()}}).observe(tour)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 addEventListener('resize',schedule)
 document.fonts?.ready.then(schedule)
 document.addEventListener('visibilitychange',schedule)
 schedule()
})()


