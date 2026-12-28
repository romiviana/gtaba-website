const cinema={phase:Math.random()*8,turn:Math.random()*14-7,water:0,orbit:0,flash:0}
;(()=>{
 const section=$('#memory'),stage=$('.memory-stage'),lines=Array.from(all('#memory p'))
 let frame=0,before=0,scroll=scrollY,speed=0,current=null
 function schedule(){
  if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)
 }
 function draw(now){
  frame=0
  const paused=root.classList.contains('paused')
  const dt=Math.max(1,Math.min(55,now-before))
  const progress=Math.max(0,Math.min(1,-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-stage.offsetHeight)))
  if(current===null||paused)current=progress
  current+=(progress-current)*(1-Math.exp(-dt/115))
  const velocity=Math.min(1,Math.abs(scrollY-scroll)/dt*.24)
  speed=paused?0:speed+(velocity-speed)*(1-Math.exp(-dt/85))
  if(speed<.008)speed=0
  root.style.setProperty('--defocus',speed.toFixed(3))
  scroll=scrollY;before=now
  lines.forEach((line,i)=>{
   const local=current*3-i
   const strength=Math.max(0,Math.min(1,(local+.13)*4,(.99-local)*4))
   line.style.setProperty('--clarity',strength)
   line.style.setProperty('--lift',Math.max(-1,Math.min(1,.5-local)))
  })
  if(speed||Math.abs(progress-current)>.0002)schedule()
 }
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',schedule)
 schedule()
})()
