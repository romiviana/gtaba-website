// Grabado radial. Las curvas se trazan una vez, la iluminación se mueve sobre ellas.
;(()=>{
 const canvas=$('#engraving'),ctx=canvas.getContext('2d')
 const game=$('#juego')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)}
 const plate=document.createElement('canvas')
 function engrave(size){
  plate.width=plate.height=size
  const g=plate.getContext('2d')
  g.translate(size/2,size/2)
  g.scale(size/280,size/280)
  drawMaySun(g,true)
 }
 let frame=0,last=0,time=0,x=0,y=0,tx=0,ty=0,lightTime=0
 function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  const paused=root.classList.contains('paused')
  const dt=Math.min(.06,(now-last)/1000)
  last=now
  const w=innerWidth,h=innerHeight,box=game.getBoundingClientRect()
  const progress=clamp(1-box.top/h)
  const enter=smooth((progress-.14)/.8)
  const arrival=paused?0:smooth((filmProgress-2.64)/.33)
  const reveal=smooth(progress/.52)
  const eclipse=arrival*(1-reveal)
  const presenting=!paused&&filmProgress>2.76&&progress<.54
  if(presenting!==hero.classList.contains('sunrise'))hero.classList.toggle('sunrise',presenting)
  lightTime=presenting?lightTime+dt:0
  const flare=eclipse*smooth(lightTime/.85)*(1-smooth((lightTime-.85)/1.45))
  hero.style.setProperty('--handoff',paused?0:smooth(progress/.54))
  const transfer=clamp(Number(hero.style.getPropertyValue('--sun-transfer'))||0)
  const opacity=(paused?1:transfer)*smooth((box.bottom/h+.35)/1.13)
  cinema.street=enter*opacity
  if(+canvas.style.opacity!==opacity)canvas.style.opacity=opacity
  if(!opacity&&!root.classList.contains("loading"))return
  if(!paused){
   time+=dt
   x+=(tx-x)*(1-Math.exp(-dt*3))
   y+=(ty-y)*(1-Math.exp(-dt*3))
  }
  const d=Math.min(devicePixelRatio,2880/Math.max(w,h),2)
  const W=Math.ceil(w*d),H=Math.ceil(h*d)
  const resolution=Math.min(2560,Math.max(1280,Math.ceil(Math.max(W,H)/256)*256))
  if(plate.width!==resolution)engrave(resolution)
  window.baReady?.('sun')
  if(!opacity)return
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const t=paused?0:time,px=paused?0:x,py=paused?0:y
  const portrait=w<=h
  // Start at the flag's sun, then bring its etched outline behind the signature.
  const opening=paused?0:1-smooth((filmProgress-.38)/.58)
  const radius=Math.min(w*.54,h*.53)*(1-opening)*(1-.14*eclipse+.065*flare+enter*.12+.033*Math.sin(t*.7))
    +opening*w*(portrait?.105:.061)
  const cx=w*(.5+opening*(portrait?.055:.275)+enter*(portrait?.35:.31)) + px*12
  const cy=h*(.5+opening*(portrait?-.17:.058)+enter*(portrait?.22:.035)) + py*10
  ctx.setTransform(d,0,0,d,0,0)
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(cx,cy)
  ctx.rotate((1-opening)*(.09*Math.sin(t*.29)+.07*px+.19*enter-.24*eclipse))
  ctx.globalAlpha=1
  ctx.drawImage(plate,-radius,-radius,radius*2,radius*2)
  ctx.restore()
  // Reflejo de luz rasante sobre el metal, sin iluminar el espacio entre líneas.
  ctx.globalCompositeOperation='source-atop'
  const a=.73+1.04*Math.sin(t*.39)+px*.65+enter*1.1-1.6*eclipse
  const dx=radius*Math.cos(a),dy=radius*Math.sin(a)
  const sheen=ctx.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy)
  for(const [stop,color] of [[0,'#13263d'],[.22,'#36536b'],[.38,'#94b7cc'],[.46,'#243b55'],[.65,'#0e2236'],[.8,'#809bb0'],[.84,'#e1f3ff'],[.92,'#284059'],[1,'#122439']])sheen.addColorStop(stop,color)
  ctx.fillStyle=sheen;ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='destination-over'
  const base=ctx.createRadialGradient(cx,cy,0,cx,cy,radius)
  base.addColorStop(0,'#020407');base.addColorStop(.47,'#09121e');base.addColorStop(1,'#010205')
  ctx.fillStyle=base;ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='source-over'
  const shade=ctx.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#010205');shade.addColorStop(portrait?.64:.36,'#010205dc');shade.addColorStop(1,'#01020500')
  ctx.globalAlpha=enter
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=(1-enter)*(1-opening)
  const mask=ctx.createLinearGradient(0,h*.34,0,h*.66)
  mask.addColorStop(0,'#02040700');mask.addColorStop(.5,'#020407ca');mask.addColorStop(1,'#02040700')
  ctx.fillStyle=mask;ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=1
  if(opening>0){
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.55)
   glow.addColorStop(0,'#f0f9ff')
   glow.addColorStop(.24,'#98d6ff88')
   glow.addColorStop(1,'#235ea900')
   ctx.globalAlpha=opening*.18
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
   ctx.globalAlpha=1
  }
  if(eclipse>0){
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   const rim=ctx.createRadialGradient(cx,cy,0,cx,cy,radius)
   rim.addColorStop(0,'#18467522')
   rim.addColorStop(.32,'#3476b444')
   rim.addColorStop(.385,'#89d6ff99')
   rim.addColorStop(.43,'#3a99ff55')
   rim.addColorStop(1,'#0a3c8a00')
   ctx.globalAlpha=eclipse*(.54+.08*Math.sin(t*1.6))+.35*flare
   ctx.fillStyle=rim;ctx.fillRect(0,0,w,h)
   ctx.globalAlpha=.38*eclipse+.52*flare
   ctx.translate(cx,cy)
   ctx.rotate(.09*Math.sin(t*.29)+.07*px+.19*enter-.24*eclipse)
   ctx.drawImage(plate,-radius,-radius,radius*2,radius*2)
   ctx.restore()
  }
  if(!paused)schedule()
 }
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true})
 for(const event of ['resize','scroll'])addEventListener(event,schedule,{passive:true})
 hero.addEventListener('filmframe',schedule)
 document.addEventListener('visibilitychange',schedule)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 schedule()
})()
