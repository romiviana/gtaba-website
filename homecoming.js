;(()=>{
 const pane=$('#raindrops'),g=pane.getContext('2d'),tour=$('#viaje')
 const drops=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),d:Math.random(),a:Math.random()*6.28}))
 let frame=0,last=0,time=0
 function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  frame=0
  const rain=baSky.rain*(1-Number(hero.style.getPropertyValue('--blackout')))
  if(!rain||tour.getBoundingClientRect().bottom<0||root.classList.contains('paused')){
   pane.hidden=true
   return
  }
  const dt=Math.min(80,now-last)
  if(dt<40){schedule();return}
  time+=dt*.001;last=now
  pane.hidden=false
  pane.style.opacity=.8*rain/baSky.rain
  const w=innerWidth,h=innerHeight
  if(pane.width!==w||pane.height!==h){pane.width=w;pane.height=h}
  g.clearRect(0,0,w,h)
  const wind=Math.min(1,(baSky.wind||0)/38)
  g.lineCap='round'
  for(const drop of drops){
   const {x,y,d,a}=drop
   if(d>baSky.rain)continue
   const speed=.13+.4*d
   const fall=time*speed
   const px=((x+fall*wind*.16)%1)*w
   const py=((y+fall)%1)*h
   g.strokeStyle='rgba(190,217,242,'+(.09+.19*d)+')'
   g.lineWidth=.5+d
   g.beginPath();g.moveTo(px,py);g.lineTo(px-4*wind,py-10-19*d);g.stroke()
   if(a>3.8){
    const r=1.6+5*d
    const u=x*w+2*Math.sin(a+time),v=((y+time*d*.016)%1)*h
    const lens=g.createRadialGradient(u,v,0,u,v,r)
    lens.addColorStop(0,'#baddff10');lens.addColorStop(.8,'#0a182c4a');lens.addColorStop(1,'#a8dcff03')
    g.fillStyle=lens;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill()
    g.strokeStyle='#dbefff7a';g.lineWidth=.9
    g.beginPath();g.arc(u,v,r*.72,3.52,4.96);g.stroke()
   }
  }
  schedule()
 }
 addEventListener('atmosphere',schedule)
 hero.addEventListener('filmframe',schedule)
 addEventListener('scroll',schedule,{passive:true})
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',schedule)
 schedule()
})()
