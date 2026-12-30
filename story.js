;(()=>{
 const panels=Array.from(all('.panel')),strip=$('.strip')
 const prev=$('#panel-prev'),next=$('#panel-next'),more=$('#continue-story')
 let current=0,start=null
 function openPanel(index){
  if(index<0||index>=panels.length||index===current)return
  current=index
  panels.forEach((panel,i)=>panel.setAttribute('aria-pressed',String(i===index)))
  prev.disabled=index===0
  next.disabled=index===panels.length-1
  more.textContent=next.disabled?'Volver al principio ↺':'Siguiente viñeta →'
  $('#panel-count').textContent='0'+(index+1)+' / 03'
  $('.story-live').textContent=panels[index].innerText
 }
 panels.forEach((panel,i)=>{
  panel.querySelector('.narration').id='caption-'+i
  panel.setAttribute('aria-label','Viñeta '+(i+1)+' de 3. '+panel.querySelector('img').alt)
  panel.setAttribute('aria-describedby','caption-'+i)
  panel.onclick=()=>openPanel(i)
  panel.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   openPanel(i+(e.key==='ArrowRight'?1:-1))
   panels[current].focus({preventScroll:true})
  }
 })
 prev.onclick=()=>openPanel(current-1)
 next.onclick=()=>openPanel(current+1)
 more.onclick=()=>openPanel((current+1)%panels.length)
 strip.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 strip.addEventListener('touchend',e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)openPanel(current-Math.sign(dx))
  start=null
 },{passive:true})
})()
