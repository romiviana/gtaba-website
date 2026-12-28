(() => {
 const canvas=$('#model'),ctx=canvas.getContext('2d'),slider=$('#travel'),tour=$('#viaje')
 const stops=[
  ['Teatro Colón','Colón',[-58.383083,-34.601083],'Sala en herradura · 29,25 × 32,65 m · 28 m de alto'],
  ['Obelisco','Obelisco',[-58.38157,-34.60367],'67,5 m de alto · Base de 6,8 × 6,8 m'],
  ['Plaza de Mayo','Plaza',[-58.37249,-34.60833],'Pirámide de Mayo · 19 m de alto'],
  ['Casa Rosada','Rosada',[-58.37027,-34.60817],'Balcarce 50 · Frente a la Plaza de Mayo'],
  ['Puente de la Mujer','Puente',[-58.365307,-34.607964],'170 m de largo · 6,20 m de ancho · Pilono de 34 m']
 ]
 const route=stops.map(s=>s[2]),rad=Math.PI/180
 // WGS84 local radii of curvature in metres.
 const phi=-34.605*rad,e2=.00669437999,k=1-e2*Math.sin(phi)**2
 const east=6378137*rad*Math.cos(phi)/Math.sqrt(k),north=6378137*rad*(1-e2)/k**1.5
 const delta=(a,b)=>[(a[0]-b[0])*east,(b[1]-a[1])*north]
 const metres=[0]
 route.slice(1).forEach((p,i)=>metres.push(metres[i]+Math.hypot(...delta(p,route[i]))))
 const total=metres.at(-1)
 let w,h,angle=0,drag=null,frame=0,map,loaded=false,progress=0,target=0,last=0
 const paused=()=>root.classList.contains('paused')
 const buttons=stops.map(([name,label],i)=>{
  const button=document.createElement('button')
  button.textContent=label
  button.ariaLabel=name
  button.onclick=()=>seek(i/(stops.length-1))
  $('#stops').append(button)
  return button
 })
 const stage=$('.stage'),back=$('#resumeTour')
 let mode='tour',place=null,visible=false,arrival=0
 let roads=[],roadTimer=0
 const lights=$('#lights'),fx=lights.getContext('2d')
 let fxFrame=0,previousFx=0
 const pointOf=d=>d.slice(1)
 function modeTo(next){
  mode=next
  startFx()
  stage.dataset.mode=next
  back.hidden=next==='tour'
  $('.tour-bottom').classList.toggle('compact',next!=='tour')
  $('#stopIndex').dataset.stop=''
  $('#distance').hidden=next!=='tour'
  $('#mapNote').textContent=loaded?'Cartografía real · Alturas y modelos aproximados':next==='place'?'Ubicación aproximada · Referencias de CABA':'Paradas a escala · Vista sin cartografía'
  if(loaded){
   map.stop()
   map.resize()
  }
  requestDraw()
 }
 function visit(d){
  place=d
  arrival=performance.now()
  modeTo('place')
  $('#stopIndex').textContent='Tu barrio · Exploración'
  $('#locationName').textContent=d[0]
  $('#landmark').textContent='¿Te imaginás arrancar una partida acá?'
  if(loaded)map.flyTo({center:pointOf(d),zoom:15.7,pitch:53,bearing:-18,duration:paused()?0:2250})
  back.focus({preventScroll:true})
 }
 setupFinder(visit)
 function resume(){
  place=null;modeTo('tour')
 }
 back.onclick=resume
 function seek(p){
  if(mode!=='tour')resume()
  target=p
  if(!paused())window.scrollTo({top:scrollY+tour.getBoundingClientRect().top-65+p*(tour.offsetHeight-h),behavior:'instant'})
  requestDraw()
 }
 function draw(now){
  frame=0
  const dt=Math.min(64,now-last)
  last=now
  ctx.clearRect(0,0,w,h)
  if(mode==='place'){
    const k=paused()?1:Math.max(0,Math.min(1,(now-arrival)/1400))
    let x=w/2,y=h/2
    if(!loaded){
     const scale=Math.min(w/.24,h/.35)
     for(const d of districts){
      const px=w/2+(d[1]+58.444)*scale,py=h/2-(d[2]+34.616)*scale*1.2
      ctx.fillStyle='#6b90bf';ctx.beginPath();ctx.arc(px,py,2.3,0,7);ctx.fill()
      if(d===place){x=px;y=py}
     }
    }
    if(!loaded){
     ctx.textAlign=x>w*.6?'right':'left'
     ctx.fillStyle='white';ctx.font='bold 14px Arial'
     ctx.fillText(place[0],x,y-21)
    }
    ctx.strokeStyle='white';ctx.lineWidth=1.5
    ctx.beginPath();ctx.arc(x,y,12+40*(1-k)**3,0,7);ctx.stroke()
    if(k<1)requestDraw()
   return
  }
  progress+=(target-progress)*(paused()?1:1-Math.exp(-dt/145))
  if(Math.abs(progress-target)<.00005)progress=target
  else requestDraw()
  const step=progress*(route.length-1),i=Math.min(route.length-2,Math.floor(step))
  const u=step-i,t=u*u*(3-2*u),active=Math.round(step)
  const center=route[i].map((a,j)=>a+(route[i+1][j]-a)*t)
  const distance=metres[i]+(metres[i+1]-metres[i])*t
  const bearing=angle-16+progress*36+cinema.turn*Math.sin(progress*Math.PI)
  if(loaded){
   const descent=paused()?1:Math.max(0,Math.min(1,(innerHeight-tour.getBoundingClientRect().top)/(innerHeight-65)))
   const fly=Math.sin(Math.PI*u)**2
   const zoom=12.4+descent*((w<700?4.35:5.05)-fly*1.22)
   map.jumpTo({center,bearing,pitch:descent*(57-fly*24),zoom})

  }
  const yaw=-bearing*rad,scale=Math.min(w*.76/1750,h*(w>790 ? .42:.22)/1180)
  const originX=w*.5,originY=h*.49
  function project(p){
   if(loaded){const q=map.project(p);return [q.x,q.y]}
   const [x,y]=delta(p,route[0]),a=x-815,b=y-405
   return [originX+scale*(a*Math.cos(yaw)-b*Math.sin(yaw)),originY+scale*(a*Math.sin(yaw)+b*Math.cos(yaw))]
  }
  function line(points,color,width){
   ctx.beginPath()
   points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y))
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  if(!loaded){
   const m=scale*200
   line([[w*.1,h*.66],[w*.1+m,h*.66]],'#ffffff',2)
   ctx.fillStyle='#ffffff';ctx.font='12px Arial';ctx.fillText('200 m',w*.1,h*.66+16)
  }
  const points=route.map(project),point=project(center)
  if(!loaded){
   const [x,y]=point
   ctx.textAlign=x>w*.65?'right':x<w*.35?'left':'center'
   ctx.font='bold 13px Arial'
   ctx.fillStyle='#ffffff'
   ctx.fillText(stops[active][0],x,y-24)
  }
  line(points,'#000000',5);line(points,'#6e83a0',2)
  line([...points.slice(0,i+1),point],'#ffffff',3)
  points.forEach(([x,y],j)=>{
   ctx.beginPath();ctx.arc(x,y,10,0,2*Math.PI);ctx.fillStyle='#000000';ctx.fill()
   ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.stroke()
   ctx.fillStyle='white';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(j+1,x,y+4)
  })
  ctx.beginPath();ctx.arc(...point,14,0,2*Math.PI);ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
  const [name,,,info]=stops[active]
  if($('#stopIndex').dataset.stop!==name){
   $('#stopIndex').dataset.stop=name
   $('#stopIndex').textContent='02 · La ciudad   /   Parada '+(active+1)+' de '+stops.length
   $('#locationName').textContent=name
   if(!paused())$('#locationName').animate?.([
    {opacity:.15,transform:'translateY(10px)',filter:'blur(4px)'},
    {opacity:1,transform:'none',filter:'none'}
   ],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'})
   $('#landmark').textContent=info
   buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===active)))
  }
  $('#distance').textContent=Math.round(distance)+' / '+Math.round(total)+' m · En línea recta por tramos'
  slider.value=Math.round(target*1000)
  slider.setAttribute('aria-valuetext',name+', '+Math.round(distance)+' metros')
 }
 function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function scroll(){
  if(paused())return
  const box=tour.getBoundingClientRect()
  target=Math.max(0,Math.min(1,(65-box.top)/Math.max(1,tour.offsetHeight-h)))
  if(mode!=='tour'&&(box.top>innerHeight*.5||box.bottom<innerHeight*.5))resume()
  if(mode==='tour'&&(progress!==target||visible))requestDraw()
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const ratio=Math.min(devicePixelRatio||1,2)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  lights.width=w;lights.height=h
  map?.resize()
  scroll();requestDraw()
 }
 slider.oninput=()=>seek(Number(slider.value)/1000)
 canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){angle=drag[1]+(e.clientX-drag[0])*160/w;requestDraw()}}
 canvas.onlostpointercapture=()=>drag=null
 function rotate(step){angle+=step;requestDraw()}
 $('#leftCam').onclick=()=>rotate(-18)
 $('#rightCam').onclick=()=>rotate(18)
 $('#resetCam').onclick=()=>{angle=0;requestDraw()}
 canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowLeft'?-18:18)}
 }
 addEventListener('scroll',scroll,{passive:true})
 new ResizeObserver(resize).observe(canvas)
 resize()
 $('#mapNote').textContent='Paradas a escala · Vista sin cartografía'
 const palette={ground:'#080f1c',land:'#102038',park:'#142b40',water:'#020e22',road:'#54647c',building:'#374c6b',light:'#ffffff'}

 function collectRoads(){
  clearTimeout(roadTimer)
  roadTimer=setTimeout(()=>{
   if(!loaded||!visible)return
   roads=[]
   for(const f of map.queryRenderedFeatures({layers:['transportation']})){
    if(!['primary','secondary','tertiary','trunk','motorway','minor'].includes(f.properties.class))continue
    const paths=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.type==='MultiLineString'?f.geometry.coordinates:[]
    for(const path of paths){
     if(path.length<2)continue
     const d=[0]
     for(let j=1;j<path.length;j++)d.push(d[j-1]+Math.hypot(...delta(path[j-1],path[j])))
     if(d.at(-1)>35)roads.push({path,d})
    }
    if(roads.length>90)break
   }
   startFx()
  },130)
 }
 function startFx(){
  if(!fxFrame&&visible&&loaded&&!paused())fxFrame=requestAnimationFrame(traffic)
 }
 function traffic(now){
  fxFrame=0
  if(!visible||paused()){fx.clearRect(0,0,w,h);return}
  if(now-previousFx<32){startFx();return}
  previousFx=now
  fx.clearRect(0,0,w,h)
  fx.shadowBlur=6
  for(const [i,{path,d}] of roads.entries()){
   const s=(now*.009+i*47)%d.at(-1)
   let j=1
   while(j<d.length-1&&s>=d[j])j++
   const f=(s-d[j-1])/Math.max(.001,d[j]-d[j-1])
   const point=map.project(path[j].map((a,k)=>a*f+path[j-1][k]*(1-f)))
   if(point.x<0||point.y<0||point.x>w||point.y>h)continue
   fx.fillStyle=fx.shadowColor=i%3?'#e9f6ff':'#9cbbff'
   fx.fillRect(point.x,point.y,2.3,1.4)
   if(baSky.rain)fx.fillRect(point.x,point.y+3,1,5)
  }
  startFx()
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){requestDraw();collectRoads();startFx()}}).observe(stage)
 new MutationObserver(()=>{startFx();requestDraw()}).observe(root,{attributeFilter:['class']})
 function loadMap(){
  const script=document.createElement('script')
  script.src='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.js'
  script.onload=()=>{
   const layer=(id,type,paint)=>({id,type,source:'city','source-layer':id,paint})
   try{
    map=new maplibregl.Map({container:'streetMap',interactive:false,attributionControl:false,
     center:route[0],zoom:13.3,pitch:0,maxPitch:72,antialias:true,style:{version:8,light:{anchor:'map',position:[1.4,220,69],color:palette.light,intensity:.65},
      sources:{city:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
      layers:[
       {id:'ground',type:'background',paint:{'background-color':palette.ground}},
       layer('landuse','fill',{'fill-color':palette.land}),
       layer('park','fill',{'fill-color':palette.park}),
       layer('water','fill',{'fill-color':palette.water}),
       layer('transportation','line',{'line-color':palette.road,'line-width':['interpolate',['linear'],['zoom'],13,1,17,8,19,26]}),
       layer('building','fill-extrusion',{'fill-extrusion-color':palette.building,'fill-extrusion-opacity':.84,
        'fill-extrusion-height':['interpolate',['linear'],['zoom'],13,0,16,['to-number',['get','render_height'],0]],
        'fill-extrusion-base':['to-number',['get','render_min_height'],0]})
      ]}})
    map.on('render',()=>{
     if(loaded||!map.getLayer('building')||!map.queryRenderedFeatures({layers:['building','transportation']}).length)return
     loaded=true
     function applyLight(){
      map.setLight({anchor:'map',position:[1.4,220,70-baSky.day*37],color:baSky.day>.5?'#ffffff':'#abcaff',intensity:.35+baSky.day*.37})
      map.setPaintProperty('transportation','line-color',baSky.rain?'#809bbb':baSky.day>.4?'#647b99':'#819cc0')
     }
     applyLight()
     addEventListener('atmosphere',applyLight)

     $('#streetMap').classList.add('loaded')
     $('#creditsMap').hidden=false
     installModels(map,route).catch(error=>console.warn('No se pudieron cargar los monumentos 3D',error))
     if(mode==='place')visit(place)
     else modeTo(mode)
     map.on('moveend',collectRoads)
     collectRoads()
     requestDraw()
    })
   }catch(error){console.warn(error)}
  }
  document.head.append(script)
 }
 new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){observer.disconnect();loadMap()}
 },{rootMargin:'900px'}).observe(tour)
})()
