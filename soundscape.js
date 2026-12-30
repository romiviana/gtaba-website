// Mezcla interactiva de ambientes. No se inicia ningún nodo antes de la acción del visitante.
;(()=>{
 const button=$('#listen'),AudioEngine=window.AudioContext||window.webkitAudioContext
 if(!AudioEngine){button.hidden=true;return}
 let ac,master,wind,street,engine,traffic,pass,engineTone,weather,horn,score,brake,radio
 let lastPosition=0,impactTime=-10
 let enabled=false,tick=0,last=0,duration=0,lastHorn=-50
 const clamp=x=>Math.max(0,Math.min(1,x))
 function gain(parent){
  const node=ac.createGain()
  node.gain.value=0;node.connect(parent);return node
 }
 function level(node,value,fade=.22){
  node.gain.setTargetAtTime(value,ac.currentTime,fade)
 }
 function init(){
  ac=new AudioEngine()
  const protect=ac.createDynamicsCompressor()
  protect.threshold.value=-12
  protect.connect(ac.destination)
  master=gain(protect)
  const buffer=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
  function air(freq,q,parent=master){
   const source=ac.createBufferSource(),tone=ac.createBiquadFilter()
   source.buffer=buffer;source.loop=true
   tone.type='bandpass';tone.frequency.value=freq;tone.Q.value=q
   const out=gain(parent)
   source.connect(tone);tone.connect(out);source.start(0,Math.random()*5)
   return {out,tone}
  }
  wind=air(290,.8);street=air(390,.7);weather=air(3100,.55)
  pass=ac.createStereoPanner?ac.createStereoPanner():ac.createGain()
  pass.connect(master)
  traffic=air(650,1.6,pass)
  brake=air(2450,2.5,pass)
  radio=air(980,7,pass)
  engine=gain(pass)
  engineTone=ac.createOscillator();engineTone.type='triangle'
  engineTone.frequency.value=64;engineTone.connect(engine);engineTone.start()
  horn=()=>{
   const now=ac.currentTime
   const pulse=gain(pass)
   pulse.gain.setValueAtTime(0,now)
   pulse.gain.linearRampToValueAtTime(.016,now+.05)
   pulse.gain.exponentialRampToValueAtTime(.0001,now+.39)
   for(const hz of [354,449]){
    const osc=ac.createOscillator()
    osc.frequency.value=hz;osc.connect(pulse);osc.start(now);osc.stop(now+.4)
   }
  }
  const music=$('#score')
  if(music?.getAttribute('src')){
   score=gain(master)
   ac.createMediaElementSource(music).connect(score)
  }
 }
 function mix(now){
  tick=0
  if(!enabled||document.hidden)return
  if(now-last<50){tick=requestAnimationFrame(mix);return}
  duration+=Math.min(.1,(now-last)/1000);last=now
  const time=duration+cinema.phase,view=innerHeight
  const map=$('#viaje').getBoundingClientRect(),memory=$('#memory').getBoundingClientRect()
  const town=Math.max(cinema.street*clamp((filmProgress-1.5)*1.8),clamp(1-map.top/view)*clamp(map.bottom/view))
  const intro=clamp(1-filmProgress*1.6)
  const dark=clamp(1-memory.top/view)*clamp(memory.bottom/view)
  const end=clamp(1-$('#beyond').getBoundingClientRect().top/view)
  const gust=.5+.5*Math.sin(time*1.19+.46*Math.sin(time*.74))
  const transit=(duration%16)/16
  const approach=Math.exp(-(((transit-.5)*6)**2))*town
  const hush=clamp((filmProgress-2.025)/.05)*(1-clamp((filmProgress-2.39)/.13))
  const quiet=(1-.65*dark)*(1-cinema.orbit)*(1-hush)
  if(filmProgress-lastPosition<.27&&[1.52,1.74,1.93].some(cue=>lastPosition<cue&&filmProgress>=cue))impactTime=duration
  lastPosition=filmProgress
  const impact=Math.exp(-12*(duration-impactTime))
  const strength=baSky.live?Math.min(1.6,.35+baSky.wind/24):1
  const activity=.55+.45*baSky.day
  level(wind.out,quiet*(.08+.31*intro)*(.46+.54*gust)*strength)
  wind.tone.frequency.setTargetAtTime(150+strength*gust*215,ac.currentTime,.18)
  level(street.out,(.04+.13*town)*quiet*activity)
  level(weather.out,baSky.rain*(.05+.05*cinema.street)*quiet)
  const hiss=Math.exp(-(((duration%16-3.7)/.38)**2))
  level(brake.out,hiss*(intro+.46*town)*quiet*.105,.085)
  brake.tone.frequency.setTargetAtTime(1950+1100*hiss,ac.currentTime,.09)
  const chatter=.54+.21*Math.sin(time*12)+.18*Math.sin(time*19.2)
  level(radio.out,quiet*chatter*(intro*.08+.024*town),.045)
  radio.tone.frequency.setTargetAtTime(730+310*chatter,ac.currentTime,.035)
  level(traffic.out,approach*.24*quiet*activity)
  level(engine,(approach*.062*activity+.016*hiss*intro+.12*impact)*quiet,.04)
  engineTone.frequency.setTargetAtTime(82-transit*25+Math.sin(time*5)*.68,ac.currentTime,.08)
  if(pass.pan)pass.pan.setTargetAtTime(transit*1.8-.9,ac.currentTime,.09)
  if(approach>.55&&quiet>.8&&duration-lastHorn>28){lastHorn=duration;horn()}
  if(score)level(score,(.19+.08*town+.24*end)*(1-.65*dark)*(1-cinema.orbit**8),.6)
  tick=requestAnimationFrame(mix)
 }
 async function sync(){
  cancelAnimationFrame(tick)
  const audible=enabled&&!document.hidden
  if(!ac&&!audible)return
  if(!ac)init()
  if(audible){
   await ac.resume()
   if(!enabled||document.hidden)return
   if(score)$('#score').play().catch(()=>{})
   level(master,.64,.16)
   tick=requestAnimationFrame(mix)
  }else{
   level(master,0,.034)
   if(score)$('#score').pause()
   setTimeout(()=>{if(!enabled||document.hidden)ac.suspend()},180)
  }
 }
 function update(){
  const label=enabled?'Silenciar ambiente':'Activar sonido'
  button.setAttribute('aria-pressed',String(enabled))
  button.setAttribute('aria-label',label);button.title=label
 }
 button.onclick=()=>{
  enabled=!enabled;update()
  sync().catch(()=>{enabled=false;update();button.title='Sonido no disponible'})
 }
 document.addEventListener('visibilitychange',()=>sync().catch(()=>{
  enabled=false;update();button.title='Sonido no disponible'
 }))
})()
