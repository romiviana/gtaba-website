 // The two elevations share a corner. Roofs follow the same projection.
const drawSkyline=(()=>{
 const screen=$('#skyline'),pen=screen.getContext('2d')
 const clamp=x=>Math.min(1,Math.max(0,x))
 let seed,blocks=[],aspect=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function building(style,floors,scale){
  const classic=style===0,glass=style===2
  const W=152,D=78,H=floors*32
  const sprite=document.createElement('canvas')
  const res=Math.min(1.6,scale*1.7)
  sprite.width=Math.ceil(250*res);sprite.height=Math.ceil((H+140)*res)
  const c=sprite.getContext('2d')
  c.scale(res,res);c.translate(9,110)
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function poly(color,...points){
   c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fillStyle=color;c.fill()
  }
  function shade(a,b,w){
   const g=c.createLinearGradient(0,0,w,0)
   g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  const stone=['#354963','#263950','#425670','#2b4057'][Math.floor(rand()*4)]
  for(const side of [0,1]){
   const w=side?D:W,n=side?3:6
   c.save()
   if(side)c.translate(W,0)
   c.transform(1,side?-.38:.18,0,1,0,side?0:-27.36)
   rect(glass?'#213047':stone,0,0,w,H+24)
   for(let j=0;j<floors;j++){
    const y=j*32
    rect('#14162488',0,y,w,classic?4:9)
    for(let k=0;k<n;k++){
     const x=k*w/n,b=w/n
     const lit=rand()<.21
     const light=lit?shade('#fff4c3',rand()<.5?'#d19760':'#bddaff',w):'#172437'
     if(glass){
      rect(lit?light:['#46647a','#304b68','#577388','#32445d'][k%4],x+1,y+2,b-2,26)
      rect('#10192977',x+1,y+16,b-2,12)
      rect('#adc4ce88',x,y,1,32)
      rect('#0a1829',x+b/2,y,1,32)
     }else{
      if(classic){
       rect('#192638',x+4,y+6,18,24)
       rect('#8198ab',x+3,y+4,19,2)
       rect('#506981',x+5,y+7,15,22)
       rect('#93b4ce55',x,y+4,2,25)
      }
      const inset=classic?6:2
      rect('#101829',x+inset,y+7,b-2*inset,23)
      rect(light,x+inset+1,y+9,b-2*inset-2,19)
      rect('#1e1b24',x+b/2,y+8,1.3,21)
      rect('#171923',x+inset,y+13,b-2*inset,1)
      rect('#ede1ce55',x+inset,y+7,b-2*inset,rand()*9)
      if(!classic||j%3===1){
       const left=classic?x+3:x,len=classic?19:b
       rect('#0c1422aa',left,y+22,len,8)
       for(let l=0;l<len;l+=3)rect('#0b1220',left+l,y+21,1,9)
       rect('#141520',left,y+20,len,1.7)
       rect('#708da8',left-1,y+29,len+2,2)
      }
     }
     if(lit){
      const glow=c.createRadialGradient(x+12,y+17,0,x+12,y+17,19)
      glow.addColorStop(0,'#ffbd6755');glow.addColorStop(1,'#ffaa4400')
      rect(glow,x-7,y-2,38,38)
     }
    }
    if(classic&&j%3===0)rect('#889fb4',-2,y,w+4,2)
   }
   rect('#151723',-3,-3,w+6,6);rect('#97b8d2',-3,-5,w+6,2)
   rect(side?'#04102699':shade('#14142644','#07132511',w),0,0,w,H+20)
   c.restore()
  }
  if(classic){
   poly('#263143',0,-32,W,-5,141,-52,20,-73)
   poly('#121e30',W,-5,230,-35,208,-82,141,-52)
   poly('#48627d',20,-73,141,-52,208,-82,87,-100)
   for(let i=12;i<150;i+=9)rect('#afbac044',i,-64+i*.18,1,32)
   for(let x=23;x<146;x+=34){
    const y=-50+x*.18
    poly('#637d95',x-9,y,x,y-10,x+9,y)
    rect('#49637b',x-7,y,14,15);rect('#122235',x-5,y,10,14)
    rect('#9db7cb',x,y,1,14)
   }
  }else{
   poly('#394e67',0,-5-27.36,W,-5,230,-35,78,-62)
   poly('#2c3040',42,-37,108,-25,108,-57,42,-69)
   poly('#161e2d',108,-25,153,-44,153,-76,108,-57)
   poly('#6885a2',42,-69,108,-57,153,-76,87,-88)
   for(let i=0;i<6;i++)rect('#111828',54,-56+i*3,33,1)
   rect('#151d2c',91,-106,1.6,44)
   rect('#ff6542',90,-106,3,3)
   if(!glass){
    rect('#1e2230',160,-54,27,30)
    for(let i=0;i<4;i++)rect('#444350',160,-52+i*7,27,1)
    poly('#101927',158,-54,174,-63,189,-54)
   }
  }
  return {sprite,H}
 }
 function layout(){
  seed=1989;blocks=[]
  for(const [layer,s,base] of [[0,.26,524],[1,.48,688],[2,.83,885],[3,1.34,1140]]){
   for(const dir of [-1,1]){
    let offset=layer*24
    while(offset<aspect*500+230){
     const style=layer===3?(dir<0?0:1):Math.floor(rand()*3)
     const floors=(style===2?13:style===0?7:10)+Math.floor(rand()*6)
     const {sprite,H}=building(style,floors,s)
     blocks.push({sprite,H,s,dir,offset,base:base+rand()*65,delay:layer*.095+rand()*.19})
     offset+=s*(188+rand()*44)
    }
   }
  }
 }
 return (opacity,progress,time,pointer,street)=>{
  screen.style.opacity=opacity
  if(!opacity)return
  const density=Math.min(devicePixelRatio,1850/Math.max(innerWidth,innerHeight))
  const w=Math.ceil(innerWidth*density),h=Math.ceil(innerHeight*density)
  if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
  if(aspect!==w/h){aspect=w/h;layout()}
  if(street===1){drawStreet(pen,aspect,street,time,pointer);return}
  const half=450*aspect
  pen.setTransform(h/900,0,0,h/900,w/2,0)
  const sky=pen.createLinearGradient(0,0,0,900)
  ;['#010409','#081222','#142b49','#345276','#0b182a','#010308'].forEach((color,i)=>sky.addColorStop([0,.2,.34,.42,.6,1][i],color))
  pen.fillStyle=sky;pen.fillRect(-half,0,half*2,900)
  const t=root.classList.contains('paused')?0:time
  // Avenida al fondo del corredor entre las dos hileras de fachadas.
  pen.save()
  pen.globalAlpha=progress
  pen.fillStyle='#111727'
  pen.fillRect(-half,520,half*2,380)
  for(const lane of [-1,1]){
   pen.strokeStyle='#789dbc55'
   pen.beginPath();pen.moveTo(0,520);pen.lineTo(lane*73,900);pen.stroke()
   for(let i=0;i<46;i++){
    const depth=((i*0.618+10+lane*(t*.046%1))%1)**2
    const x=lane*(14+13*(i%3))*depth
    pen.fillStyle=lane===1?'#d7eaff':'#f65939'
    pen.fillRect(x,520+380*depth,1+depth,1+depth*9)
   }
  }
  pen.restore()
  for(const {sprite,H,s,dir,offset,base,delay} of blocks){
   const f=clamp((progress-delay)/.48),built=f*f*(3-2*f)
   const zoom=s*(1+.09*progress+.012*Math.sin(t*.19)*s)
   pen.save()
   pen.translate(dir*offset*zoom/s+s*(22*Math.sin(t*.13)+32*(pointer-.5)),base+45*s*(1-progress))
   pen.scale(dir*zoom,zoom)
   pen.translate(0,-H-110)
   if(built<1){
    pen.strokeStyle='#b5dcff88';pen.lineWidth=1/s
    pen.beginPath()
    for(let y=110;y<=H+110;y+=32){
     pen.moveTo(9,y-27);pen.lineTo(161,y);pen.lineTo(239,y-30)
    }
    for(const x of [9,85,161,239]){
     const y=x>161?80:110+(x-161)*.18
     pen.moveTo(x,y);pen.lineTo(x,y+H)
    }
    pen.stroke()
    const edge=(H+140)*(1-built)
    pen.beginPath();pen.rect(0,edge,250,H+140);pen.clip()
    pen.fillStyle='#c2e4ff';pen.fillRect(0,edge,250,2)
   }
   pen.drawImage(sprite,0,0,250,H+140)
   pen.restore()
  }
  const veil=pen.createLinearGradient(0,0,0,900)
  veil.addColorStop(0,'#02112822');veil.addColorStop(.5,'#020916aa')
  veil.addColorStop(.75,'#08162655');veil.addColorStop(1,'#020612dd')
  pen.fillStyle=veil;pen.fillRect(-half,0,half*2,900)
  if(street>0)drawStreet(pen,aspect,street,time,pointer)
 }
})()

