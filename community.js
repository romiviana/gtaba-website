const menu=$('#menu')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Cerrar ×':'Menú +'
 $('nav').classList.toggle('open',open)
}
menu.onclick=()=>{
 const open=!$('nav').classList.contains('open')
 toggleMenu(open)
 if(open)$('nav a').focus()
}
document.addEventListener('click',e=>{if(e.target!==menu)toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){toggleMenu(false);menu.focus()}})
function updateProgress(){
 $('#progress').style.scale=scrollY/Math.max(1,root.scrollHeight-innerHeight)+' 1'
}
addEventListener('scroll',updateProgress)
addEventListener('resize',updateProgress)
updateProgress()
function prepareReminder(){
 const now=new Date(),date=new Date(now)
 date.setDate(date.getDate()+30)
 date.setHours(19,0,0,0)
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.000Z/,'Z')
 const url=/^https?:$/.test(location.protocol)?location.href.split('#')[0]+'#comunidad':''
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Buenos Aires//Juego//ES','BEGIN:VEVENT',
 'UID:ba-'+now.getTime()+'@buenosaires.local','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(date),
 'DURATION:PT15M','SUMMARY:Revisar novedades del juego Buenos Aires',
 'DESCRIPTION:Ver novedades de Sebastian Viana en https://www.instagram.com/sebaviana1',
 ...(url?['URL:'+url]:[]),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',
 'DESCRIPTION:Revisar novedades del juego','END:VALARM','END:VEVENT','END:VCALENDAR','']
 $('#reminder').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.join('\r\n'))
 $('#calendarNote').textContent='Abrí el archivo en tu calendario para agendar una visita el '+date.toLocaleDateString('es-AR')+' a las 19 h.'
}
prepareReminder()
$('#reminder').onclick=prepareReminder

const cityClock=new Intl.DateTimeFormat('es-AR',{
 timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
})
function updateCityClock(){
 const now=new Date()
 const time=$('#ba-time')
 time.dateTime=now.toISOString()
 time.textContent=cityClock.format(now)+' ART'
 setTimeout(updateCityClock,60000-now.getTime()%60000)
}
updateCityClock()


// Los seis canales desembocan en el punto de partida del mapa.
;(()=>{
 const section=$('#comunidad'),canvas=$('#signals'),ctx=canvas.getContext('2d')
 const links=[...all('#socials a,#connections a')]
 const country=$('#country')
 const reduced=()=>root.classList.contains('paused')
 let visible=false,frame=0,previous=0,clock=0,selected=-1,w,h,tail,split,join
 const points=[],levels=links.map(()=>0)
 const sky=Array.from({length:146},(_,j)=>[(j*.618034)%1,(j*.3173)%1,(j*.7286)%1])
 const enter=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(!e.isIntersecting)continue
   const link=e.target
   link.style.setProperty('--delay',(links.indexOf(link)%4)*.085+'s')
   link.classList.add('introduce')
   link.addEventListener('animationend',()=>link.classList.remove('introduce'),{once:true})
   enter.unobserve(link)
  }
 },{threshold:.15})
 function schedule(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
 }
 function measure(){
  const rect=section.getBoundingClientRect()
  w=rect.width
  join=rect.height-24
  h=rect.height+country.clientHeight/2+3
  canvas.style.height=h+'px'
  const density=Math.min(devicePixelRatio,1.6,2100/Math.max(w,h))
  canvas.width=Math.round(w*density);canvas.height=Math.round(h*density)
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  const group=$('#connections').getBoundingClientRect()
  split=group.top-rect.top
  tail=group.bottom-rect.top
  links.forEach((link,i)=>{
   const b=link.getBoundingClientRect()
   points[i]={x:b.left-rect.left,y:b.top-rect.top,width:b.width,height:b.height}
  })
  schedule()
 }
 links.forEach((link,i)=>{
  enter.observe(link)
  function activate(e){
   if(reduced())return
   selected=i
   if(e.clientX!=null){
    const r=link.getBoundingClientRect()
    link.style.setProperty('--light',100*(e.clientX-r.left)/r.width+'%')
    link.style.setProperty('--ly',100*(e.clientY-r.top)/r.height+'%')
   }
   schedule()
  }
  function leave(){
   if(selected===i)selected=-1
   link.style.removeProperty('--light');link.style.removeProperty('--ly')
   schedule()
  }
  for(const type of ['pointermove','pointerdown','focus'])link.addEventListener(type,activate)
  for(const type of ['pointerleave','pointercancel','blur'])link.addEventListener(type,leave)
  link.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()})
 })
 function glow(x,y,r,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#e2f3ff');g.addColorStop(.12,'#89c4ffcc');g.addColorStop(1,'#357eff00')
  ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function draw(now){
  frame=0
  const still=reduced()
  const dt=Math.min(65,now-previous)
  if(!still&&dt<32){schedule();return}
  previous=now
  if(!still)clock+=dt*.001
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle='#b9d9ff'
  for(const [u,v,z] of sky){
   ctx.globalAlpha=(.12+.16*z)*Math.sin(v*Math.PI)**2
   ctx.fillRect(u*w,v*h+5*Math.sin(clock*.5+z*9),1.35,1.35)
  }
  ctx.lineCap='round'
  const center=w/2
  const edge=section.getBoundingClientRect().bottom
  const fade=still?0:Math.max(0,Math.min(1,1+edge/(country.clientHeight*.32)))
  const endY=country.getBoundingClientRect().top-section.getBoundingClientRect().top+country.clientHeight/2
  points.forEach(({x,y,width,height},i)=>{
   levels[i]=still?0:levels[i]+((selected===i?1:0)-levels[i])*(1-Math.exp(-dt/170))
   const power=levels[i]
   if(i<4){
    const phase=(clock*.165+i*.245)%1
    const edge=y+height
    const pos=x+width*phase
    const g=ctx.createLinearGradient(pos-width*.35,0,pos+4,0)
    g.addColorStop(0,'#75bfff00');g.addColorStop(1,'#c9eaff')
    ctx.globalAlpha=(.55+.45*power)*Math.sin(phase*Math.PI)
    ctx.fillStyle=g;ctx.fillRect(Math.max(x,pos-width*.35),edge-1,Math.min(width*.35,width*phase),1)
    glow(pos,edge,7+power*12,ctx.globalAlpha*.64)
    return
   }
   const sign=i===4?-1:1
   const stacked=points[4].y+points[4].height<=points[5].y
   const source=stacked?center+sign*width*.32:x+width*.5
   const base=stacked?tail:y+height
   const span=join-base
   const phase=(clock*.26+i*.5)%1
   for(let strand=0;strand<12;strand++){
    const u=strand/11
    const ax=source+sign*(u-.5)*width*.66
    const bx=ax+sign*(Math.sin(clock*.65+u*2)*9+power*12)
    const by=base+span*(.12+.42*u)
    const cy=join-span*(.08+.48*u)
    ctx.beginPath();ctx.moveTo(ax,base)
    ctx.bezierCurveTo(bx,by,center,cy,center,join)
    ctx.globalAlpha=(.055+.12*Math.sin(Math.PI*u)+.15*power)
    ctx.lineWidth=.85;ctx.strokeStyle='#83c4ff';ctx.stroke()
    if(strand===5){
     const t=phase,v=1-t
     const lx=v**3*ax+3*v*v*t*bx+(3*v*t*t+t**3)*center
     const ly=v**3*base+3*v*v*t*by+3*v*t*t*cy+t**3*join
     glow(lx,ly,12+10*power,Math.sin(t*Math.PI)*(.6+.4*power))
    }
   }
  })
  // Un haz de líneas suaves acompaña el ingreso desde las historias.
  for(let j=0;j<20;j++){
   const f=j/19
   const amp=14*Math.sin(clock*.48+f*2)+levels[4]*12-levels[5]*12
   ctx.beginPath()
   ctx.moveTo(-4,split-56+f*110)
   ctx.bezierCurveTo(w*.42,split+100+amp,w*.68,split-135+f*180,w+4,split-65+amp)
   ctx.lineWidth=.85;ctx.strokeStyle='#8fc7ff';ctx.globalAlpha=.035+.09*Math.sin(Math.PI*f);ctx.stroke()
  }
  if(fade>0){
   // One stroke crosses the section boundary and lands at Buenos Aires.
   ctx.globalAlpha=fade
   const beam=ctx.createLinearGradient(0,join,0,endY)
   beam.addColorStop(0,'#badeffdc')
   beam.addColorStop(.5,'#80bfff66')
   beam.addColorStop(1,'#e1f4ff')
   ctx.strokeStyle=beam;ctx.lineWidth=1.25
   ctx.beginPath();ctx.moveTo(center,join);ctx.lineTo(center,endY);ctx.stroke()
   glow(center,join,39,.45*fade)
   const phase=(clock*.26+.5)%1
   glow(center,join+(endY-join)*phase,14,fade*Math.sin(phase*Math.PI)*.8)
  }
  ctx.globalAlpha=1
  if(!still)schedule()
 }
 const resize=new ResizeObserver(measure)
 resize.observe(country);resize.observe(section);resize.observe($('#socials'));resize.observe($('#connections'))
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',schedule)
 document.fonts?.ready.then(measure)
 measure()
})()
