const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const root=document.documentElement
function pause(value){
 root.classList.toggle('paused',value)
 $('#motion').setAttribute('aria-pressed',String(value))
 $('#motion').textContent=value?'▶':'Ⅱ'
 $('#motion').ariaLabel=value?'Activar animaciones':'Pausar animaciones'
 $('.opening').setAttribute('href',value?'#juego':'#casa')
}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>pause(event.matches))
$('#motion').onclick=()=>pause(!root.classList.contains('paused'))
const opening=$('.opening'),header=$('header')
const hero=opening.parentElement, intro=$('#inicio'), flag=$('#scene')
let filmProgress=0, target=0, velocity=0, lastTime=0, filmFrame=0
let travel=1
function compose(){
 function ease(start,end){
  const u=Math.min(1,Math.max(0,(filmProgress-start)/(end-start)))
  return u*u*(3-2*u)
 }
 flag.style.setProperty('--rig-opacity',1-ease(.08,.19))
 flag.style.opacity=1-ease(.26,.72)
 hero.style.setProperty('--sun-transfer',ease(.26,.72))
 hero.style.setProperty('--reveal',ease(.27,.64))
 hero.style.setProperty('--fade',ease(.075,.36))
 hero.style.setProperty('--signature',ease(.62,.88)*(1-ease(.98,1.18)))
 hero.style.setProperty('--blackout',ease(.96,1.23)*(1-ease(2.55,2.94)))
 hero.style.setProperty('--away',ease(1.12,1.26)*(1-ease(1.39,1.52)))
 hero.style.setProperty('--other',ease(1.19,1.34))
 for(const [key,start,end] of [['ny',1.49,1.72],['miami',1.70,1.91],['la',1.89,2.11]]){
  const fade=(end-start)*.37
  hero.style.setProperty('--'+key,ease(start,start+fade)*(1-ease(end-fade,end)))
  hero.style.setProperty('--'+key+'-drift',ease(start,end))
 }
 hero.style.setProperty('--home',ease(2.16,2.34)*(1-ease(2.57,2.78)))
 hero.style.setProperty('--back',ease(2.29,2.48))
 hero.style.setProperty('--arrival',ease(2.72,2.99))
 opening.inert=filmProgress>.42&&!root.classList.contains('paused')
 hero.dispatchEvent(new Event('filmframe'))
}
// Exact critically damped response, independent of display refresh rate.
function advanceFilm(now){
 const dt=Math.min(.05,Math.max(0,(now-lastTime)/1000))
 lastTime=now
 const rate=12, decay=Math.exp(-rate*dt)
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
 cancelAnimationFrame(filmFrame)
 velocity=filmFrame=0
 filmProgress=target=Math.max(0,Math.min(3,3*scrollY/travel))
 compose()
 scrollState()
}
function scrollState(){
 target=Math.max(0,Math.min(3,3*scrollY/travel))
 if(!filmFrame && target!==filmProgress && !root.classList.contains('paused')){
  lastTime=performance.now()
  filmFrame=requestAnimationFrame(advanceFilm)
 }
 header.classList.add('visible')
 const links=[...all('nav a')]
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.45).at(-1)||links[0]
 links.forEach(a=>{
 const active=a===current
 a.classList.toggle('active',active)
 if(active)a.setAttribute('aria-current','location')
 else a.removeAttribute('aria-current')
 })
}
addEventListener('scroll',scrollState,{passive:true})
addEventListener('resize',measureFilm)
new MutationObserver(measureFilm).observe(root,{attributeFilter:['class']})
measureFilm()
document.fonts?.ready.then(measureFilm)
