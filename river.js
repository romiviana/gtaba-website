(() => {
 const game=$('#juego')
 let canvas=$('.river'),ctx,water,initialized=false
 function prepare(){
  initialized=true
  const surface=canvas.cloneNode(false)
  try{water=createWaterRenderer(surface)}catch(error){console.warn(error)}
  if(!water){ctx=canvas.getContext('2d');return}
  canvas.replaceWith(surface)
  canvas=surface
  surface.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   canvas=surface.cloneNode(false)
   surface.replaceWith(canvas)
   ctx=canvas.getContext('2d')
   water=null
   schedule()
  },{once:true})
 }
 let time=cinema.phase,previous=0,frame=0,aim=.5,pointer=.5
 const paused=()=>root.classList.contains('paused')
 const clamp=n=>Math.max(0,Math.min(1,n))
 function mix(a,b,f){return a.map((c,i)=>Math.round(c+(b[i]-c)*f))}
 const rgb=(color,opacity=1)=>'rgba('+color.join(',')+','+opacity+')'
 // Precompute seamless cloud density once, then drift two layers at different speeds.
 function clouds(){
  const tile=document.createElement('canvas')
  tile.width=768;tile.height=256
  const pen=tile.getContext('2d'),image=pen.createImageData(768,256)
  const field=new Float32Array(768*256)
  let seed=773
  for(let cells=4;cells<=128;cells*=2){
   const noise=Float32Array.from({length:cells*cells},()=>((seed=seed*16807%2147483647)/2147483647)-.5)
   const sample=(i,j)=>noise[(j%cells)*cells+(i%cells)]
   const smooth=f=>f*f*(3-2*f)
   for(let y=0;y<256;y++){
    const v=y*cells/256,j=Math.floor(v),b=smooth(v-j)
    for(let x=0;x<768;x++){
     const u=x*cells/768,i=Math.floor(u),a=smooth(u-i)
     const top=sample(i,j)*(1-a)+sample(i+1,j)*a
     const bottom=sample(i,j+1)*(1-a)+sample(i+1,j+1)*a
     field[y*768+x]+=(top*(1-b)+bottom*b)*(4/cells)**.72
    }
   }
  }
  field.forEach((value,i)=>{
   const alpha=clamp(.38+value*1.6)*Math.sin(Math.PI*Math.floor(i/768)/256)**2
   image.data.set([255,255,255,255*alpha],i*4)
  })
  pen.putImageData(image,0,0)
  const shadow=document.createElement('canvas')
  shadow.width=768;shadow.height=256
  const dark=shadow.getContext('2d')
  dark.drawImage(tile,0,0)
  dark.globalCompositeOperation='source-in'
  dark.fillStyle='#060e1e'
  dark.fillRect(0,0,768,256)
  return [shadow,tile]
 }
 let texture
 // All ripples stay in the same coordinate system across both sections.
 const ripples=Array.from({length:960},(_,i)=>{
  const depth=((i+.5)/960)**1.65
  return {depth,phase:i*2.39996,x:Math.sin(i*733.21),speed:.7+(i%17)/19}
 })
 function schedule(){
  if(!frame&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0
  const dt=Math.min(.06,(now-previous)*.001)
  previous=now
  if(!paused())time+=dt
  const ease=paused()?1:1-Math.exp(-dt*6)
  pointer+=(aim-pointer)*ease
  const box=game.getBoundingClientRect(),height=innerHeight,width=innerWidth
  const mapTop=$('#viaje').getBoundingClientRect().top
  const emergence=paused()?1:clamp((height-mapTop)/Math.max(1,height-65))
  $('#viaje').style.setProperty('--emerge',emergence)
  const enter=clamp(1-box.top/height)
  const glow=mix([79,106,144],[152,183,211],baSky.day),sky=mix([8,16,31],[21,44,78],baSky.day)
  const x=width*(.5+enter*.25+(pointer-.5)*.085)
  const horizon=height*(.69-.13*enter*enter*(3-2*enter))
  const r=Math.min(width,height)*(.052+.035*enter)
  const fade=paused()?1:clamp((box.bottom-height*.15)/(height*.77))
  const reveal=(paused()?enter:clamp((filmProgress-.395)/.16))*fade
  const blend=clamp(enter/.66)
  const transition=blend*blend*(3-2*blend)
  const cityOpacity=(paused()?1:reveal)*(1-transition)
  drawSkyline(cityOpacity,paused()?1:clamp((filmProgress-.51)/.42),time,pointer)
  cinema.water=reveal*transition
  if(!initialized && mapTop>60 && enter>0)prepare()
  // La ciudad se desvanece sobre el río sin dejar ver el fondo negro entre ambos.
  canvas.style.opacity=transition>0?reveal:0
  if(!cinema.water||mapTop<=60){
   if(cityOpacity&&!paused())schedule()
   return
  }
  const density=Math.min(1.5,devicePixelRatio,1800/Math.max(width,height))
  const w=Math.ceil(width*density),h=Math.ceil(height*density)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(water){
   water(time,width/height,1-horizon/height,pointer,x/width,enter)
   if(!paused())schedule()
   return
  }
  ctx.setTransform(w/width,0,0,h/height,0,0)
  const g=ctx.createLinearGradient(0,0,0,height)
  g.addColorStop(0,'#000000')
  g.addColorStop(horizon*.69/height,rgb(sky))
  g.addColorStop(horizon/height,rgb(mix(sky,glow,.34)))
  g.addColorStop(horizon/height+.045,rgb(mix(sky,[2,10,24],.46)))
  g.addColorStop(1,'#000000')
  ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
  texture??=clouds()
  for(let i=0;i<2;i++){
   const cw=Math.max(850,width*1.33),ch=horizon*(i ? .63:.97)
   const offset=((time*(i?6:2.4)+pointer*42+i*310)%cw)-cw
   const top=horizon-ch*(i ? .97:1.06)
   ctx.globalAlpha=i ? .36:.53
   ctx.globalCompositeOperation=i?'soft-light':'multiply'
   for(let j=0;j<2;j++)ctx.drawImage(texture[i],offset+j*cw,top,cw,ch)
  }
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=1
  const haze=ctx.createLinearGradient(0,0,width,0)
  haze.addColorStop(0,'#00000099')
  haze.addColorStop(x/width,rgb(glow,.09))
  haze.addColorStop(1,'#00000055')
  ctx.fillStyle=haze;ctx.fillRect(0,0,width,height)
  ctx.fillStyle=rgb(glow)
   for(const wave of ripples){
    const {depth,phase,speed}=wave
    const pulse=Math.sin(time*speed+phase)
    const px=x+wave.x*width*.88+pulse*(2+depth*13)
    if(px<0||px>width)continue
    const reflection=Math.exp(-Math.abs(px-x)/(r*(1.42+depth)))
    ctx.globalAlpha=(.055+reflection*(.32+.27*pulse))*(1-depth)
    ctx.fillRect(px,horizon+depth*(height-horizon),3+depth*32+6*speed,.55+depth*1.7)
   }
   ctx.globalAlpha=1
  if(!paused())schedule()
 }
 addEventListener('pointermove',e=>{if(!paused())aim=e.clientX/innerWidth},{passive:true})
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 document.addEventListener('visibilitychange',schedule)
 hero.addEventListener('filmframe',schedule)
 addEventListener('atmosphere',schedule)
 schedule()
})()

