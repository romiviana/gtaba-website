(() => {
 const belt=$('.belt')
 const barrios=['San Telmo','Barracas','Constitución','Balvanera','Almagro','Caballito','Flores','Villa Crespo','Palermo','Recoleta','Retiro','La Boca']
 for(const barrio of barrios.concat(barrios)){
  const item=document.createElement('span')
  item.textContent=barrio
  belt.append(item)
 }
 const fine=matchMedia('(hover:hover) and (pointer:fine)')
 const paused=()=>root.classList.contains('paused')
 function track(el,move,reset){
  el.addEventListener('pointermove',event=>{
   if(paused()||!fine.matches||event.pointerType==='touch')return
   const box=el.getBoundingClientRect()
   move((event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height)
  })
  el.addEventListener('pointerleave',reset)
 }
 const logo=$('h1 strong')
 function tilt(x,y){
  logo.style.setProperty('--ry',(x-.5)*12+'deg')
  logo.style.setProperty('--rx',(.5-y)*10+'deg')
 }
 track(opening,tilt,()=>tilt(.5,.5))
 for(const row of all('.moments li')){
  track(row,x=>row.style.setProperty('--light',x*100+'%'),()=>row.style.removeProperty('--light'))
 }
})()

;(() => {
 if(!root.classList.contains('loading'))return
 const cover=$('#loader')
 let done=false,running=false,raf=0
 function finish(){
  if(done)return
  done=true
  watcher.disconnect()
  cancelAnimationFrame(raf)
  root.classList.remove('loading','opening-iris')
  cover.remove()
  removeEventListener('keydown',finish)
  removeEventListener('pointerdown',finish)
  removeEventListener('scroll',finish)
 }
 const watcher=new MutationObserver(check)
 function check(){
  if(done)return
  if(root.classList.contains('paused')||scrollY>0)return finish()
  if(running||(!flag.classList.contains('ready')&&!hero.classList.contains('static')))return
  running=true
  root.classList.add('opening-iris')
  const start=performance.now()
  function open(now){
   if(done)return
   const t=Math.max(0,Math.min(1,(now-start)/1390))
   const radius=(Math.hypot(innerWidth,innerHeight)/2+5)*t*t*(3-2*t)
   cover.style.setProperty('--iris',radius+'px')
   if(t===1)finish()
   else raf=requestAnimationFrame(open)
  }
  raf=requestAnimationFrame(open)
 }
 for(const el of [flag,hero,root])watcher.observe(el,{attributeFilter:['class']})
 addEventListener('keydown',finish)
 addEventListener('pointerdown',finish)
 addEventListener('scroll',finish,{passive:true})
 setTimeout(finish,3000)
 requestAnimationFrame(check)
})()
