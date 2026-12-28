// La hora se calcula en Buenos Aires, con independencia de la zona del visitante.
const baSky={day:0,rain:0,dusk:0}
;(()=>{
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const badge=$('#conditions')
 let rise=7,set=19,lastWeather=0
 function localHours(date){
  const [h,m]=formatter.format(date).split(':').map(Number)
  return h+m/60
 }
 function update(){
  const now=new Date(),hour=localHours(now)
  if(Date.now()-lastWeather>1800000){
   const seasonal=Math.cos((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),11,21))/86400000*2*Math.PI/365)
   rise=7-1.18*seasonal;set=18.9+1.18*seasonal
   baSky.rain=0
   badge.hidden=true
  }
  const altitude=Math.min(hour-rise,set-hour)
  baSky.day=Math.min(1,Math.max(0,(altitude+.7)/2))
  baSky.dusk=Math.exp(-altitude*altitude/.7)
  root.style.setProperty('--day',baSky.day)
  root.style.setProperty('--rain',baSky.rain)
  window.dispatchEvent(new Event('atmosphere'))
 }
 async function refresh(){
  if(document.hidden)return
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500)
  try{
   const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=-34.604&longitude=-58.382&current=temperature_2m,rain,showers&daily=sunrise,sunset&timezone=America%2FArgentina%2FBuenos_Aires&timeformat=unixtime&forecast_days=1',{signal:controller.signal,referrerPolicy:'no-referrer'})
   if(!response.ok)return
   const {current,daily}=await response.json()
   const mm=current.rain+current.showers
   if(![daily.sunrise[0],daily.sunset[0],mm,current.temperature_2m,current.time].every(Number.isFinite)||Math.abs(Date.now()-current.time*1000)>3600000)return
   rise=localHours(new Date(daily.sunrise[0]*1000))
   set=localHours(new Date(daily.sunset[0]*1000))
   baSky.rain=mm>0?Math.min(1,.26+mm*.18):0
   lastWeather=Date.now()
   badge.textContent=Math.round(current.temperature_2m)+' °C'+(mm?' · Lluvia':'')+' · Open-Meteo ↗'
   badge.hidden=false
   update()
  }catch{}finally{clearTimeout(timer)}
 }
 update()
 refresh()
 setInterval(update,60000)
 setInterval(refresh,900000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();if(Date.now()-lastWeather>900000)refresh()}})
})()
