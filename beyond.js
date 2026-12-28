// Final editorial. Posiciones en longitud/latitud con proyección Mercator.
;(()=>{
 const section=$('#beyond'),canvas=$('#country'),ctx=canvas.getContext('2d')
 const title=$('.outro-text')
 const project=([lon,lat])=>[lon,-Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI]
 const capital=project([-58.38157,-34.60367])
 const motorway=[[-58.467,-34.536],[-58.478,-34.548],[-58.494,-34.554],[-58.501,-34.565],[-58.531,-34.594],[-58.529,-34.616],[-58.529,-34.639],[-58.51,-34.655],[-58.493,-34.671],[-58.463,-34.705]].map(project)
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
 // Contorno esquemático continental para la transición, sin depender de descargas.
 const outline=[[-67,-22],[-65,-22.1],[-64.4,-22.8],[-62.8,-22],[-58.2,-25.4],[-58.6,-27.3],[-56,-27.3],[-54.5,-25.6],[-53.7,-26.3],[-55.5,-28.3],[-57.8,-30.2],[-58.2,-33.9],[-58.5,-34.5],[-57.3,-35.2],[-57.4,-36.2],[-56.7,-36.4],[-57.6,-38],[-60,-38.9],[-62.3,-38.8],[-62.3,-40.7],[-65.1,-41.2],[-65,-42.2],[-63.7,-42.5],[-65,-43.3],[-65.7,-45],[-67.5,-46],[-65.8,-47.3],[-68.3,-49.7],[-68.9,-51.6],[-68.4,-52.3],[-71.8,-52],[-73.2,-50],[-72.4,-47],[-71.5,-44],[-71.8,-41],[-70.5,-38],[-70.3,-35],[-69.9,-32],[-70,-29],[-68.5,-27],[-68.3,-24],[-67,-22]].map(project)
 const island=[[-68.6,-52.6],[-67,-54.1],[-65.1,-54.7],[-68.6,-54.9],[-68.6,-52.6]].map(project)
 let seed=241
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const stars=cities.flatMap(([,point],i)=>Array.from({length:i===0?940:i<6?115:48},()=>{
  const a=rand()*6.283,r=rand()**2*(i===0?.13:i<6?.06:.21)
  return [point[0]+Math.cos(a)*r,point[1]+Math.sin(a)*r,rand()]
 }))
 // Textura de relieve ilustrada. Se genera una vez y se reutiliza durante el vuelo.
 const islands=[
  [[-61.4,-51.8],[-60.3,-51.35],[-59.35,-51.45],[-60.4,-52.25],[-61.4,-51.8]],
  [[-59.35,-51.75],[-58.5,-51.3],[-57.7,-51.55],[-58.5,-52.12],[-59.6,-52.32],[-59.35,-51.75]]
 ].map(ring=>ring.map(project))
 const dust=Array.from({length:520},()=>[rand(),rand(),rand()])
 const contours=[outline,island,...islands]
 let terrain,preparing=false
 function relief(){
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
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const u=x/W,v=y/H
   const ridge=.30-.24*v+.04*Math.sin(v*19)
   const west=Math.exp(-Math.abs(u-ridge)*7.3)
   const cordoba=Math.exp(-((u-.46)**2*270+(v-.29)**2*150))
   const warp=21*value(x*.019,y*.012)
   let terrainHeight=0
   for(let scale=1;scale<=32;scale*=2){
    const n=value((x+warp)*scale*.033,y*scale*.013)
    terrainHeight+=(1-Math.abs(2*n-1))/scale**.78
   }
   heights[y*W+x]=terrainHeight*(.14+west+.4*cordoba)+west*.5
  }
  for(let i=0;i<heights.length;i++){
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
 let frame=0,visible=false,last=0,p=0,position=0
 const clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=(a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
 function schedule(){if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight,mobile=w<=760&&h>570
  const paused=root.classList.contains('paused')
  const target=paused?1:clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-h))
  position=paused?0:position+(target-position)*(1-Math.exp(-Math.min(60,now-last)/140));last=now
  p=paused?1:clamp(position/.72)
  const ramp=(a,b)=>{const t=clamp((position-a)/(b-a));return t*t*(3-2*t)}
  const black=ramp(.75,.9),credit=ramp(.86,.98)
  cinema.orbit=black
  section.style.setProperty('--credit',credit)
  $('.film-title').inert=credit<.4
  canvas.style.setProperty('--edge',Math.round(32*(1-smooth(0,.22)))+'%')
  const ratio=Math.min(devicePixelRatio,1.6)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)
  const pull=smooth(.025,.84),pan=smooth(.52,.85),end=smooth(.66,.88)*(1-ramp(.74,.85))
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
   ctx.globalAlpha=(.05+.31*b)*atlas
   ctx.fillStyle='#b8dbff';ctx.fillRect(u*w,v*h,b+.45,b+.45)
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
   terrain??=relief()
   ctx.save()
   ctx.globalAlpha=atlas
   ctx.beginPath()
   for(const ring of contours){trace(ring);ctx.closePath()}
   ctx.shadowColor='#387fce';ctx.shadowBlur=26
   ctx.fillStyle='#0a2540';ctx.fill()
   ctx.shadowBlur=0
   ctx.save();ctx.clip()
   const [tx,ty]=screen([-74,21])
   ctx.drawImage(terrain,tx,ty,22*scale,48*scale)
   ctx.restore()
   ctx.strokeStyle='#98c5ed';ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.stroke()
   ctx.restore()
  }
  ctx.globalAlpha=dim
  if(p<.55){
   line(coast,.5,1)
   line(motorway,1-smooth(.25,.52),2)
   const [x,y]=screen(motorway[4])
   ctx.fillStyle='rgba(241,247,255,'+(1-smooth(.26,.48))+')'
   ctx.font='12px Arial';ctx.textAlign='left'
   ctx.fillText('AV. GENERAL PAZ',Math.max(14,x+10),y-9)
  }
  ctx.globalAlpha=1
  for(const s of stars){
   const [x,y]=screen(s)
   if(x<0||x>w||y<0||y>h)continue
   ctx.globalAlpha=dim*(.2+.65*s[2])
   ctx.fillStyle='#a2c7f7'
   ctx.fillRect(x,y,1.35,1.35)
  }
  // Los arcos se dibujan al avanzar y se repliegan al retroceder.
  const [bx,by]=screen(capital)
  const connections=[7,8,9,10,15,11,13,14]
  connections.forEach((id,j)=>{
   const f=smooth(.54+j*.031,.73+j*.031)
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
  })
  const labels=[]
  cities.forEach(([name,q],i)=>{
   const [x,y]=screen(q)
   if(x<0||x>w||y<0||y>h)return
   const brightness=i===0?1:i<6?smooth(.09,.25)*(1-smooth(.33,.49)):smooth(.50+i*.012,.65+i*.012)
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
  if(!paused&&Math.abs(target-position)>.0001)schedule()
 }
 new IntersectionObserver(([e],observer)=>{
  if(!e.isIntersecting||preparing)return
  preparing=true
  observer.disconnect()
  const prepare=()=>{terrain??=relief()}
  if('requestIdleCallback' in window)window.requestIdleCallback(prepare,{timeout:1000})
  else setTimeout(prepare,50)
 },{rootMargin:'1100px'}).observe(section)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(section)
 addEventListener('resize',schedule)
 addEventListener('scroll',schedule,{passive:true})
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',schedule)
})()
