;(()=>{
 const html=document.documentElement
 if(!html.classList.contains('loading'))return
 const cover=document.querySelector('#loader')
 const counter=cover.querySelector('span')
 const pending=new Map(Object.entries({
  page:15,fonts:10,flag:25,sun:15,terrain:15,windows:20
 }))
 let target=0,value=0,last=performance.now()
 window.baReady=key=>{
  if(!pending.has(key))return
  target+=pending.get(key)
  pending.delete(key)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  window.baReady('page')
  document.fonts.ready.then(()=>window.baReady('fonts'))
 },{once:true})
 // Slow remote assets can finish in the background.
 const deadline=setTimeout(()=>pending.forEach((_,key)=>window.baReady(key)),8000)
 function tick(now){
  if(!html.classList.contains('loading'))return
  const dt=Math.max(0,Math.min(60,now-last))
  last=now
  value=Math.min(target,value+dt*Math.min(.095,.025+(target-value)*.003))
  const percent=Math.floor(value)
  if(counter.textContent!==String(percent)){
   counter.textContent=String(percent)
   cover.style.setProperty('--progress',percent+'%')
  }
  if(percent<100)return requestAnimationFrame(tick)
  clearTimeout(deadline)
  setTimeout(()=>{
   html.classList.add('opening-iris')
   setTimeout(()=>{
    html.classList.remove('loading','opening-iris')
    cover.remove()
   },680)
  },240)
 }
 requestAnimationFrame(tick)
})()
