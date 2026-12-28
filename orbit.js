// Vista nocturna ilustrada del hemisferio sur en proyección ortográfica.
const drawOrbit=(()=>{
 const rad=Math.PI/180
 const mainland=[[-81,8],[-77,9],[-75,11],[-71,12],[-69,10],[-63,10],[-60,8],[-56,6],[-51,4],[-50,0],[-48,-1],[-44,-2],[-40,-3],[-35,-6],[-35,-9],[-38,-13],[-39,-17],[-41,-22],[-44,-23],[-48,-25],[-49,-29],[-52,-32],[-55,-35],[-57,-34.5],[-58.4,-34.6],[-57.4,-35.2],[-56.7,-36.4],[-57.6,-38],[-60,-39],[-62.4,-39],[-62.4,-40.9],[-65,-41],[-65.2,-42.3],[-63.7,-42.5],[-65.2,-43.2],[-65.7,-45],[-67.6,-46],[-65.9,-47.4],[-69,-51.5],[-68.7,-52.9],[-65.3,-54.8],[-69,-55.2],[-72,-54.6],[-75,-51.5],[-75.5,-49],[-74.3,-46],[-74,-42],[-73.5,-38],[-71.5,-33],[-71.5,-29],[-70.4,-25],[-70.3,-18.5],[-76,-14],[-81,-5],[-80,-2],[-79,2],[-77,5],[-81,8]]
 const extra=[[-46.63,-23.55],[-43.17,-22.9],[-51.2,-30],[-56.16,-34.9],[-70.67,-33.45],[-57.6,-25.3],[-68.15,-16.5],[-77,-12],[-74,4.65],[-47.9,-15.8]]
 let seed=97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const lights=Array.from({length:1980},()=>[rand()**2,rand()*Math.PI*2,rand()])
 const lonlat=([x,y])=>[x,-Math.atan(Math.sinh(y*rad))/rad]
 return function render(ctx,w,h,t,cities,dust,contours){
  const size=Math.min(w,h)
  const cx=w*(.5+.215*(1-t)),cy=h*.52
  const radius=size*(.414+.65*(1-t)**2)
  const lon=(-64+8*t)*rad,lat=(-39+12*t)*rad
  const sin=Math.sin(lat),cos=Math.cos(lat)
  function project([longitude,latitude]){
   const dl=longitude*rad-lon,b=latitude*rad
   const x=Math.cos(b)*Math.sin(dl),y=cos*Math.sin(b)-sin*Math.cos(b)*Math.cos(dl)
   const a=-.2*t
   return [cx+radius*(x*Math.cos(a)-y*Math.sin(a)),cy-radius*(x*Math.sin(a)+y*Math.cos(a))]
  }
  function path(points){
   ctx.beginPath()
   points.forEach((q,i)=>{const [x,y]=project(q);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)})
   ctx.closePath()
  }
  function halo(x,y,r,color,opacity){
   const g=ctx.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,'#2255bb00')
   ctx.fillStyle=g;ctx.globalAlpha=opacity;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  ctx.save()
  const fade=Math.min(1,t*4)
  ctx.globalAlpha=fade
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)
  for(const [u,v,b] of dust){
   ctx.fillStyle='#dcefff';ctx.globalAlpha=fade*b*.62
   ctx.fillRect(u*w,v*h,.4+b,.4+b)
  }
  ctx.globalAlpha=fade
  ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2)
  ctx.fillStyle='#030a16'
  ctx.shadowColor='#367dd9';ctx.shadowBlur=Math.min(55,radius*.12);ctx.fill()
  ctx.shadowBlur=0
  ctx.clip()
  const ocean=ctx.createRadialGradient(cx+radius*.32,cy+radius*.38,0,cx,cy,radius)
  ocean.addColorStop(0,'#01040b');ocean.addColorStop(.72,'#061324');ocean.addColorStop(1,'#153664')
  ctx.fillStyle=ocean;ctx.fillRect(0,0,w,h)
  path(mainland)
  ctx.fillStyle='#102137';ctx.fill()
  ctx.lineWidth=1;ctx.strokeStyle='#6da1dd66';ctx.stroke()
  ctx.save();ctx.clip()
  for(const [u,v,b] of dust){
   const [x,y]=project([-81+47*u,-56+68*v])
   const width=radius*(.012+.032*b)
   ctx.globalAlpha=fade*.11*b
   ctx.fillStyle='#647b9e'
   ctx.beginPath();ctx.ellipse(x,y,width*.44,width,-.18,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
  for(const ring of contours){
   path(ring.map(lonlat))
   ctx.fillStyle='#193556';ctx.fill()
   ctx.strokeStyle='rgba(165,212,255,'+(.73-.58*t)+')';ctx.stroke()
  }
  const places=cities.map(c=>lonlat(c[1])).concat(extra)
  const pixels=places.map(project)
  for(const [i,[x,y]] of pixels.entries()){
   const power=i===0?1:i<cities.length?.52:.26
   halo(x,y,Math.max(4,radius*.072*power),'#a4ceff',power*fade)
  }
  ctx.fillStyle='#e2f1ff'
  for(let i=0;i<lights.length;i++){
   const [r,a,b]=lights[i]
   const j=i%pixels.length,[x,y]=pixels[j],d=r*radius*(j===0?.038:.019)
   ctx.globalAlpha=fade*b*(j<cities.length?.86:.44)
   ctx.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d*.72,1.15,1.15)
  }
  ctx.globalAlpha=fade
  const shade=ctx.createLinearGradient(cx-radius,cy-radius,cx+radius,cy+radius)
  shade.addColorStop(0,'#191f3200');shade.addColorStop(.56,'#02081111');shade.addColorStop(.9,'#000d')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  const air=ctx.createRadialGradient(cx,cy,0,cx,cy,radius)
  air.addColorStop(.75,'#34579300');air.addColorStop(.963,'#4187da36')
  air.addColorStop(.994,'#6cb4f5a0');air.addColorStop(1,'#dcefff')
  ctx.fillStyle=air;ctx.fillRect(0,0,w,h)
  halo(cx-radius*.58,cy-radius*.8,radius*.42,'#b4dcff',.58*fade)
  ctx.restore()
 }
})()
