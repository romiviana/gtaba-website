const drawStreet=(()=>{
 let backdrop,ratio
 function draw(c,aspect,amount,time,pointer){
  const narrow=aspect<1.12
  const width=900*aspect,anchor=width*(narrow?.76:.755)
  const scale=c.canvas.height/900
  const paused=root.classList.contains('paused')
  const t=paused?0:time
  const unit=narrow?Math.min(.68,width/620):1
  const left=-anchor/unit,right=(width-anchor)/unit
  let g=c
  function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h,angle=0){
   g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fill()
  }
  function line(color,size,...pts){
   g.beginPath();g.strokeStyle=color;g.lineWidth=size
   for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   g.stroke()
  }
  function glow(x,y,r,tint){
   const light=g.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,tint);light.addColorStop(1,'rgba(255,174,79,0)')
   box(light,x-r,y-r,r*2,r*2)
  }
  c.save()
  c.setTransform(scale,0,0,scale,0,0)
  c.globalAlpha=amount
  if(!backdrop||ratio!==aspect||backdrop.width!==c.canvas.width){
   ratio=aspect
   backdrop=document.createElement('canvas')
   backdrop.width=c.canvas.width;backdrop.height=c.canvas.height
   g=backdrop.getContext('2d')
   g.setTransform(scale*unit,0,0,scale*unit,scale*anchor,scale*(900-900*unit))
   const top=900-900/unit
   box('#101d30',left-2,top-2,right-left+4,910-top)
   let seed=25
   const rand=()=> (seed=seed*16807%2147483647)/2147483647
   // Cornisas, balcones de hierro y persianas de los departamentos.
   for(let x=-310-390*Math.ceil(-left/390);x<right;x+=390){
    box(rand()>.5?'#293c52':'#213043',x,top,385,630-top)
    for(let y=266;y>top-200;y-=197){
     box('#0d1827',x,y-12,386,19)
     box('#4e6075',x,y-12,386,4)
     for(let k=0;k<3;k++){
      const a=x+24+120*k
      box('#45556a',a,y+19,94,147)
      box('#08131e',a+5,y+23,84,143)
      const lit=rand()<.28
      box(lit?'#dbac78':'#23354b',a+9,y+29,76,125)
      if(lit)glow(a+47,y+79,115,'#ffbe6955')
      for(let j=0;j<6;j++)box('#10192a44',a+10+j*13,y+29,rand()*9,125)
      box('#101722',a+44,y+24,5,135)
      box('#101722',a+6,y+53,82,5)
      const drop=rand()*90
      for(let j=0;j<drop;j+=5)box('#192331',a+4,y+24+j,86,4.5)
     }
     for(let j=10;j<380;j+=9)box('#09111d',x+j,y+111,3,55)
     for(const j of [110,120,161])box('#080f1a',x,y+j,386,5)
     box('#536379',x-3,y+166,392,6);box('#101c2b',x,y+172,386,10)
    }
    box('#111c2d',x,450,390,182)
    for(let j=0;j<25;j++)box('#243346',x+12,452+j*7,361,5)
   }
   // Kiosco, estantes y toldo a rayas.
   box('#080e18',-272,421,297,210)
   box('#b97e50',-251,474,248,145)
   for(let j=0;j<4;j++){
    for(let x=-248;x<-13;x+=10)box(['#833c2a','#374b55','#dbac62','#632f27'][Math.floor(rand()*4)],x,494+31*j,8,-9-rand()*14)
    box('#372620',-251,495+31*j,248,5)
   }
   box('#131920',-255,552,258,75)
   for(const x of [-252,-179,-116,-48,-7])box('#111822',x,473,5,94)
   for(let i=0;i<22;i++)box(i%2?'#77352f':'#b69978',-280+i*14,448,14,23)
   box('#1a2636',-280,402,308,46)
   g.font='bold 25px sans-serif';g.fillStyle='#ffe0ac'
   g.fillText('K I O S C O',-192,435)
   glow(-130,471,186,'#ffbc6044')
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(left,150+i*29);g.quadraticCurveTo(-210,375+i*25,right,126+i*39)
    g.strokeStyle='#080e18';g.lineWidth=3;g.stroke()
   }
   box('#273548',left,626,right-left,120)
   for(let x=left;x<right;x+=73)line('#131e2d',1,x,626,x*1.23,748)
   for(let y of [639,660,696,742])box('#0e1928',left,y,right-left,2)
   box('#69717a',left,745,right-left,4)
   box('#090f1a',left,753,right-left,150)
   for(let j=0;j<1600;j++)box('#98adca18',left+rand()*(right-left),630+rand()*267,rand()*14,1)
   for(let j=0;j<32;j++)oval('#a87840',rand()*62-110,704+rand()*14,4,1.8,rand()*3)
   g=c
  }
  c.drawImage(backdrop,0,145*(1-amount),width,900)
  c.translate(anchor,900-900*unit+145*(1-amount));c.scale(unit,unit)
  const offset=(pointer-.5)*9
  c.translate(offset,0)
  const phase=t%12.7
  const light=paused?1:1-.77*Math.exp(-(((phase-7.2)/.13)**2))-.45*Math.exp(-(((phase-7.65)/.09)**2))
  box('#080e16',117,288,12,421);box('#667184',117,310,2,384)
  box('#0a111b',110,649,26,62)
  line('#0b111c',9,123,304,119,265,92,247,35,247,23,264)
  line('#647285',2,122,277,95,244,36,244)
  oval('#080e16',24,269,32,10)
  c.save();c.globalAlpha*=light
  oval('#ffe5b0',24,274,24,5)
  glow(24,279,152,'#ffd992bb');glow(24,280,43,'#fff5d6')
  c.save();c.translate(13,706);c.scale(1,.25);glow(0,0,234,'#ffbf6c88');c.restore()
  const cone=c.createLinearGradient(0,276,0,710)
  cone.addColorStop(0,'#ffe7b434');cone.addColorStop(1,'#ffc47909')
  c.fillStyle=cone;c.beginPath();c.moveTo(2,277);c.lineTo(-178,710);c.lineTo(218,710);c.lineTo(45,277);c.fill()
  c.restore()
  // Barrendero. Las manos siguen el palo y las cerdas rozan las baldosas.
  c.translate(0,711)
  const cycle=t*2.45,stroke=Math.sin(cycle),lean=stroke*5
  const tip=-66+stroke*23,lift=Math.max(0,Math.cos(cycle))*7
  oval('#03081199',34,3,59,7)
  c.lineCap='round'
  for(const side of [-1,1]){
   const foot=28+side*19
   line('#111c2a',15,34,-64,25+side*10,-36,foot,-7)
   line('#adb39c',5,foot-side*3,-17,foot-side*2,-16)
   line('#08101a',10,foot,-4,foot-12,-3)
  }
  const shoulder=17+lean
  line('#b65324',34,34,-65,shoulder,-101)
  line('#ed8a36',17,22,-68,shoulder-8,-99)
  line('#e4e6a5',5,12+lean,-79,42+lean,-88)
  oval('#ab6945',shoulder-6,-120,11,14,-.33)
  oval('#172230',shoulder,-125,10,11)
  oval('#df7029',shoulder-6,-132,13,6,.16)
  line('#ffac55',3,shoulder-25,-132,shoulder+4,-128)
  const handle=28+lean
  line('#d4ac77',3,handle,-125,tip,-9-lift)
  for(let i=-13;i<=13;i+=2)line('#896343',2,tip+i,-9-lift,tip+i-4,-lift)
  line('#47362c',5,tip-15,-10-lift,tip+14,-10-lift)
  for(const f of [.32,.57]){
   const hx=handle+(tip-handle)*f,hy=-125+(116-lift)*f
   line('#d16b2d',11,shoulder,-101,hx+16,hy+9,hx,hy)
   oval('#182431',hx,hy,5,6)
  }
  c.restore()
  c.save();c.setTransform(scale,0,0,scale,0,0)
  const shade=c.createLinearGradient(0,0,narrow?0:width,narrow?900:0)
  shade.addColorStop(0,'#010713ef');shade.addColorStop(narrow?.63:.45,'#010713cc')
  shade.addColorStop(.79,'#01071325');shade.addColorStop(1,'#01071399')
  c.globalAlpha=amount;c.fillStyle=shade;c.fillRect(0,0,width,900);c.restore()
 }
 return draw
})()

;(()=>{
 const game=$('#juego'),map=$('#viaje')
 let time=cinema.phase,last=0,frame=0,aim=.5,pointer=.5
 const clamp=x=>Math.max(0,Math.min(1,x))
 function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 function paint(now){
  frame=0
  const paused=root.classList.contains('paused')
  const dt=Math.min(.06,(now-last)/1000)
  last=now
  if(!paused)time+=dt
  pointer=paused?.5:pointer+(aim-pointer)*(1-Math.exp(-dt*5))
  const box=game.getBoundingClientRect(),h=innerHeight
  map.style.setProperty('--emerge',paused?1:clamp((h-map.getBoundingClientRect().top)/Math.max(1,h-65)))
  const enter=clamp((1-box.top/h)/.82)
  const street=enter*enter*(3-2*enter)
  const opacity=(paused?1:clamp((filmProgress-.395)/.16))*clamp((box.bottom/h-.15)/.77)
  cinema.street=street*opacity
  drawSkyline(opacity,paused?1:clamp((filmProgress-.51)/.42),time,pointer,street)
  if(opacity&&!paused)schedule()
 }
 addEventListener('pointermove',e=>{aim=e.clientX/innerWidth},{passive:true})
 for(const event of ['resize','scroll'])addEventListener(event,schedule,{passive:true})
 hero.addEventListener('filmframe',schedule)
 document.addEventListener('visibilitychange',schedule)
 new MutationObserver(schedule).observe(root,{attributeFilter:['class']})
 schedule()
})()
