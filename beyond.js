// Final editorial. Posiciones en longitud/latitud con proyección Mercator.
;(()=>{
 const section=$('#beyond'),canvas=$('#country'),ctx=canvas.getContext('2d')
 const title=$('.outro-text')
 const project=([lon,lat])=>[lon,-Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI]
 const capital=project([-58.38157,-34.60367])
 const coast=[[-58.468,-34.536],[-58.438,-34.552],[-58.414,-34.559],[-58.382,-34.58],[-58.36,-34.592],[-58.343,-34.605],[-58.352,-34.63],[-58.373,-34.64],[-58.396,-34.664],[-58.424,-34.66],[-58.463,-34.705]].map(project)
 const cities=[
  ['Buenos Aires',-58.38,-34.604],['San Isidro',-58.52,-34.47],['Morón',-58.62,-34.65],
  ['Quilmes',-58.25,-34.72],['Tigre',-58.58,-34.43],['Lanús',-58.39,-34.7],
  ['La Plata',-57.95,-34.92],['Rosario',-60.65,-32.95],['Córdoba',-64.19,-31.42],
  ['Mendoza',-68.85,-32.89],['Salta',-65.41,-24.79],['Mar del Plata',-57.55,-38],
  ['Neuquén',-68.06,-38.95],['Bariloche',-71.31,-41.13],['Ushuaia',-68.3,-54.8],
  ['Posadas',-55.89,-27.36],['Tucumán',-65.22,-26.83],['San Juan',-68.52,-31.54],
  ['Bahía Blanca',-62.27,-38.72],['Santa Fe',-60.7,-31.63],['Comodoro Rivadavia',-67.49,-45.86],
  ['Río Gallegos',-69.22,-51.62],['Puerto Madryn',-65.04,-42.77],['Resistencia',-58.99,-27.45]
 ].map(([name,x,y])=>[name,project([x,y])])
 let seed=241
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const order=[8,7,9,14,10,15,11,13]
 const stars=cities.flatMap(([,point],i)=>Array.from({length:i===0?940:i<6?115:48},()=>{
  const a=rand()*6.283,r=rand()**2*(i===0?.13:i<6?.06:.21)
  return [point[0]+Math.cos(a)*r,point[1]+Math.sin(a)*r,rand(),i]
 }))
 // Textura de relieve ilustrada. Se genera una vez y se reutiliza durante el vuelo.
 const dust=Array.from({length:520},()=>[rand(),rand(),rand()])
 function outlinePath(rings){
  const path=new Path2D()
  for(const ring of rings){
   const points=ring.map(project)
   const first=[(points.at(-1)[0]+points[0][0])/2,(points.at(-1)[1]+points[0][1])/2]
   path.moveTo(...first)
   points.forEach((point,i)=>{
    const next=points[(i+1)%points.length]
    path.quadraticCurveTo(...point,(point[0]+next[0])/2,(point[1]+next[1])/2)
   })
   path.closePath()
  }
  return path
 }
 const mainland=outlinePath(argentinaRings),archipelago=outlinePath(malvinasRings)
 const islandsCenter=project([-59.35,-51.8])
 let terrain,preparing=false
 function* relief(){
  const tile=document.createElement('canvas')
  const unit=28,W=tile.width=22*unit,H=tile.height=48*unit
  const pen=tile.getContext('2d')
  const pixels=pen.createImageData(W,H),heights=new Float32Array(W*H)
  const noise=Float32Array.from({length:65536},rand)
  function value(x,y){
   const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
   const a=u*u*(3-2*u),b=v*v*(3-2*v),k=(i+j*256)&65535
   return (noise[k]*(1-a)+noise[(k+1)&65535]*a)*(1-b)+(noise[(k+256)&65535]*(1-a)+noise[(k+257)&65535]*a)*b
  }
  const weights=[1,2,4,8,16,32].map(scale=>1/scale**.78)
  for(let y=0;y<H;y++){
   if(y%4===0)yield
   for(let x=0;x<W;x++){
   const u=x/W,v=y/H
   const ridge=.30-.24*v+.04*Math.sin(v*19)
   const west=Math.exp(-Math.abs(u-ridge)*7.3)
   const cordoba=Math.exp(-((u-.46)**2*270+(v-.29)**2*150))
   const warp=21*value(x*.019,y*.012)
   let terrainHeight=0
   for(let scale=1,j=0;scale<=32;scale*=2,j++){
    const n=value((x+warp)*scale*.033,y*scale*.013)
    terrainHeight+=(1-Math.abs(2*n-1))*weights[j]
   }
   heights[y*W+x]=terrainHeight*(.14+west+.4*cordoba)+west*.5
   }
  }
  for(let i=0;i<heights.length;i++){
   if(i%16384===0)yield
   const z=heights[i],slope=z-(heights[i-W-1]??z)
   const contour=Math.max(0,1-Math.abs((z*10)%1-.5)*12)
   const l=Math.max(0,.15+z*.29+slope*3.4+contour*.08)
   pixels.data[i*4]=3+75*l
   pixels.data[i*4+1]=14+116*l
   pixels.data[i*4+2]=33+167*l
   pixels.data[i*4+3]=255
  }
  pen.putImageData(pixels,0,0)
  return tile
 }
 let frame=0,visible=false,last=0,p=0,position=0,clock=0
 const clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=(a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
 function schedule(){if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight,mobile=w<=760&&h>570
  const paused=root.classList.contains('paused')
  const target=paused?1:clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-h))
  const dt=Math.min(60,now-last)
  if(!paused&&dt<32&&Math.abs(target-position)<.0001){schedule();return}
  if(!paused)clock+=dt*.001
  const t=paused?0:clock
  position=paused?0:position+(target-position)*(1-Math.exp(-dt/110));last=now
  p=paused?1:clamp(position/.72)
  const ramp=(a,b)=>{const t=clamp((position-a)/(b-a));return t*t*(3-2*t)}
  const black=ramp(.75,.9),credit=ramp(.86,.98)
  cinema.orbit=black
  section.style.setProperty('--credit',credit)
  $('.film-title').inert=credit<.4
  canvas.style.setProperty('--edge',Math.round(32*(1-smooth(0,.22)))+'%')
  const ratio=Math.min(devicePixelRatio,2,2200/Math.max(w,h))
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)
  const pull=smooth(.025,.69),pan=smooth(.41,.7),end=smooth(.8,.98)*(1-ramp(.74,.85))
  section.style.setProperty('--end',end)
  title.inert=end<.2
  const initial=Math.min(w,h)*6.4,final=Math.min((mobile?h*.47:h*.79)/44,w*(mobile ? .78 : .47)/22)
  const scale=initial*Math.pow(final/initial,pull)
  const cx=capital[0]+(-64-capital[0])*pan,cy=capital[1]+(44.7-capital[1])*pan
  const screen=([x,y])=>[w*(.5+(mobile?0:.235)*pan)+(x-cx)*scale,h*(.5+(mobile?-.155:.035)*pan)+(y-cy)*scale]
  const dim=1-.50*smooth(.38,.52)+.5*smooth(.52,.76)
  const atlas=smooth(.36,.66)
  const [mx,my]=screen([-64,44.7])
  const fog=ctx.createRadialGradient(mx,my,0,mx,my,Math.max(w*.54,h*.76))
  fog.addColorStop(0,'#102e52');fog.addColorStop(.52,'#061426');fog.addColorStop(1,'#000')
  ctx.fillStyle=fog;ctx.fillRect(0,0,w,h)
  for(const [u,v,b] of dust){
   ctx.globalAlpha=(.05+.31*b)*atlas*(.78+.22*Math.cos(t*1.5+v*50))
   ctx.fillStyle='#b8dbff';ctx.fillRect(u*w+9*b*Math.sin(t*.32),v*h+5*b*Math.sin(t*.44),b+.45,b+.45)
  }
  ctx.globalAlpha=1
  function trace(points){
   points.forEach((q,i)=>{const [x,y]=screen(q);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)})
  }
  function line(points,alpha,width){
   ctx.beginPath();trace(points)
   ctx.strokeStyle='rgba(148,192,246,'+alpha+')';ctx.lineWidth=width;ctx.stroke()
  }
  if(atlas>0){
   ctx.save()
   ctx.globalAlpha=atlas
   const [ox,oy]=screen([0,0])
   ctx.translate(ox,oy)
   ctx.scale(scale,scale)
   ctx.shadowColor='#387fce';ctx.shadowBlur=18
   ctx.fillStyle='#0a2540';ctx.fill(mainland)
   ctx.shadowBlur=0
   ctx.save();ctx.clip(mainland)
   if(terrain)ctx.drawImage(terrain,-74,21,22,48)
   ctx.restore()
   ctx.strokeStyle='#98c5ed';ctx.lineWidth=1.05/scale;ctx.lineJoin='round';ctx.stroke(mainland)
   ctx.fillStyle='#5387b9';ctx.fill(archipelago)
   ctx.lineWidth=.72/scale;ctx.strokeStyle='#c2e4ff';ctx.stroke(archipelago)
   ctx.restore()
  }
  ctx.globalAlpha=dim
  if(p<.55){
   line(coast,.5,1)
  }
  ctx.globalAlpha=1
  function lit(i){
   if(i===0)return 1
   if(i<6)return smooth(.09,.25)*(1-smooth(.29,.44))
   const index=order.indexOf(i)
   const at=index<0?.84+i*.003:.52+index*.045
   return smooth(at,at+.055)
  }
  for(const s of stars){
   const [x,y]=screen(s)
   if(x<0||x>w||y<0||y>h)continue
   ctx.globalAlpha=dim*lit(s[3])*(.2+.65*s[2])*(.8+.2*Math.sin(t*2.4+s[2]*42))
   ctx.fillStyle='#a2c7f7'
   ctx.fillRect(x,y,1.35,1.35)
  }
  // Los arcos se dibujan al avanzar y se repliegan al retroceder.
  const [bx,by]=screen(capital)
  const connections=order
  connections.forEach((id,j)=>{
   const f=smooth(.47+j*.045,.57+j*.045)
   if(!f)return
   const [dx,dy]=screen(cities[id][1])
   const bendX=(bx+dx)*.5+(dy-by)*.23,bendY=(by+dy)*.5+(bx-dx)*.15
   const ex=bx*(1-f)**2+2*bendX*f*(1-f)+dx*f*f
   const ey=by*(1-f)**2+2*bendY*f*(1-f)+dy*f*f
   ctx.globalAlpha=.27*f
   ctx.beginPath();ctx.moveTo(bx,by)
   ctx.quadraticCurveTo(bx+(bendX-bx)*f,by+(bendY-by)*f,ex,ey)
   ctx.strokeStyle='#bfdeff';ctx.lineWidth=.95;ctx.stroke()
   ctx.globalAlpha=Math.sin(f*Math.PI)
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,2.1,0,Math.PI*2);ctx.fill()
   if(f===1&&!paused){
    const phase=(t*.29+j*.382)%1
    const inv=1-phase
    const x=inv*inv*bx+2*inv*phase*bendX+phase*phase*dx
    const y=inv*inv*by+2*inv*phase*bendY+phase*phase*dy
    ctx.globalAlpha=.94*Math.sin(phase*Math.PI)
    ctx.shadowColor='#80caff';ctx.shadowBlur=8
    ctx.beginPath();ctx.arc(x,y,1.65,0,Math.PI*2);ctx.fill()
    ctx.shadowBlur=0
   }
  })
  if(p>.84){
   const [x,y]=screen(islandsCenter)
   ctx.save()
   ctx.globalAlpha=smooth(.84,.96)
   const halo=ctx.createRadialGradient(x,y,0,x,y,scale*1.85)
   halo.addColorStop(0,'#ffe6a7bb');halo.addColorStop(1,'#7fbaff00')
   ctx.fillStyle=halo;ctx.fillRect(x-2*scale,y-2*scale,4*scale,4*scale)
   ctx.fillStyle='#fff4d3';ctx.beginPath();ctx.arc(x,y,1.7,0,2*Math.PI);ctx.fill()
   ctx.font=(mobile?9:10)+'px Arial'
   const label='Islas Malvinas'
   const half=ctx.measureText(label).width/2
   const lx=Math.min(w-half-10,x+half+scale*1.2)
   const ly=y+scale*1.25+13
   ctx.strokeStyle='#a6d6ffad';ctx.lineWidth=1
   ctx.beginPath();ctx.moveTo(x,y+scale+2)
   ctx.lineTo(x,ly-9);ctx.lineTo(lx,ly-9);ctx.stroke()
   ctx.textAlign='center';ctx.fillStyle='#c1d6eb'
   ctx.fillText(label,lx,ly+4)
   ctx.restore()
  }
  const labels=[]
  cities.forEach(([name,q],i)=>{
   const [x,y]=screen(q)
   if(x<0||x>w||y<0||y>h)return
   const brightness=lit(i)
   ctx.globalAlpha=brightness*dim
   const r=i===0?32:12
   const glow=ctx.createRadialGradient(x,y,0,x,y,r)
   glow.addColorStop(0,'#f2fbff');glow.addColorStop(.17,'#75beff88');glow.addColorStop(1,'#2877ff00')
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2)
   ctx.fillStyle='white';ctx.beginPath();ctx.arc(x,y,i===0?3:1.55,0,7);ctx.fill()
   if(i===0){
    ctx.strokeStyle='#cce5ff99';ctx.lineWidth=1
    ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.stroke()
   }
   if(i===0||i<5&&p<.36||[8,10,13,14].includes(i)&&p>.72){
    ctx.font=(i===0?'600 13px ':'12px ')+'Arial'
    const length=ctx.measureText(name).width
    const left=x+length+18>w||[8,10,13,14].includes(i)
    const start=x+(left?-length-13:14)
    if(start<4||y<20||labels.some(([a,b,c])=>Math.abs(y-b)<19&&start<c&&start+length>a))return
    labels.push([start,y,start+length])
    ctx.textAlign='left';ctx.fillStyle=i===0?'#fff':'#d0e6ff'
    ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.fillText(name,start,y+4);ctx.shadowBlur=0
   }
  })
  ctx.globalAlpha=1
  if(black>0){
   ctx.fillStyle='rgba(0,0,0,'+black+')'
   ctx.fillRect(0,0,w,h)
  }
  if(!paused&&(black<1||Math.abs(target-position)>.0001))schedule()
 }
 new IntersectionObserver(([e],observer)=>{
  if(preparing||(!e.isIntersecting&&!root.classList.contains('loading')))return
  preparing=true
  observer.disconnect()
  const work=relief()
  function prepare(){
   const stop=performance.now()+4
   do{
    const part=work.next()
    if(part.done){
     terrain=part.value
     window.baReady?.('terrain')
     schedule()
     return
    }
   }while(performance.now()<stop)
   queue()
  }
  function queue(){
   if('requestIdleCallback' in window)window.requestIdleCallback(prepare,{timeout:80})
   else setTimeout(prepare,12)
  }
  queue()
 },{rootMargin:'2400px'}).observe(section)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(section)
 addEventListener('resize',schedule)
 addEventListener('scroll',schedule,{passive:true})
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',schedule)
})()
