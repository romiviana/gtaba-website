(() => {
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
})()
