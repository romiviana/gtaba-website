const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const root=document.documentElement
function pause(value){
 root.classList.toggle('paused',value)
 $('#motion').setAttribute('aria-pressed',String(value))
 $('#motion').textContent=value?'▶':'Ⅱ'
 $('#motion').ariaLabel=value?'Activar animaciones':'Pausar animaciones'
}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
$('#motion').onclick=()=>pause(!root.classList.contains('paused'))
const opening=$('.opening'),header=$('header')
const hero=opening.parentElement, intro=$('#inicio'), flag=$('#scene')
let filmProgress=0, target=0, velocity=0, lastTime=0, filmFrame=0
let travel=1, zoom=1, shift=0, rise=0, width=0
function compose(){
 function ease(start,end){
  const u=Math.min(1,Math.max(0,(filmProgress-start)/(end-start)))
  return u*u*(3-2*u)
 }
 const approach=ease(.075,.55), sweep=ease(.46,.75)
 const scale=Math.pow(zoom,approach)*(1+.68*sweep)
 flag.style.opacity=1-ease(.53,.735)
 flag.style.transform='translate(-50%,-50%) translate3d('+
  (shift*approach-width*.065*sweep)+'px,'+(rise*approach+opening.offsetHeight*.18*sweep)+'px,0) scale('+scale+')'
 hero.style.setProperty('--reveal',ease(.66,.88))
 hero.style.setProperty('--fade',ease(.075,.36))
 hero.dispatchEvent(new Event('filmframe'))
}
// Exact critically damped response, independent of display refresh rate.
function advanceFilm(now){
 const dt=Math.min(.05,Math.max(0,(now-lastTime)/1000))
 lastTime=now
 const rate=11, decay=Math.exp(-rate*dt)
 const delta=filmProgress-target, slope=velocity+rate*delta
 filmProgress=target+(delta+slope*dt)*decay
 velocity=(velocity-rate*slope*dt)*decay
 if(Math.abs(filmProgress-target)<.00008 && Math.abs(velocity)<.001){
  filmProgress=target
  velocity=filmFrame=0
 }else filmFrame=requestAnimationFrame(advanceFilm)
 compose()
}
function measureFilm(){
 travel=Math.max(1,intro.offsetHeight-opening.offsetHeight)
 width=hero.clientWidth
 const portrait=matchMedia('(max-aspect-ratio:1/1)').matches
 shift=portrait?0:-.23*width
 rise=portrait ? .15*opening.offsetHeight : 0
 zoom=Math.max(1.35,width*1.26/Math.max(1,flag.offsetWidth))
 cancelAnimationFrame(filmFrame)
 velocity=filmFrame=0
 filmProgress=target=Math.max(0,Math.min(1,scrollY/travel))
 compose()
 scrollState()
}
function scrollState(){
 target=Math.max(0,Math.min(1,scrollY/travel))
 if(!filmFrame && target!==filmProgress && !root.classList.contains('paused')){
  lastTime=performance.now()
  filmFrame=requestAnimationFrame(advanceFilm)
 }
 header.classList.toggle('visible',scrollY>travel*.94)
 all('nav a').forEach(a=>{
 const rect=$(a.hash).getBoundingClientRect()
 if(a.hash==='#juego')rect.height=$('#viaje').getBoundingClientRect().top-rect.top
 if(a.hash==='#viaje')rect.height=$('#comunidad').getBoundingClientRect().top-rect.top
 const active=scrollY+innerHeight>=root.scrollHeight-2?a.hash==='#comunidad':rect.top<=innerHeight*.45&&rect.bottom>innerHeight*.45
 a.classList.toggle('active',active)
 if(active)a.setAttribute('aria-current','location')
 else a.removeAttribute('aria-current')
 })
}
addEventListener('scroll',scrollState,{passive:true})
addEventListener('resize',measureFilm)
new MutationObserver(measureFilm).observe(root,{attributeFilter:['class']})
measureFilm()
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.add('show');observer.unobserve(entry.target)}
}))
all('h2,.moments li,.follow,.tag,.intro-copy').forEach(el=>observer.observe(el))
