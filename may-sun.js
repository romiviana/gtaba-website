function drawMaySun(ink,etched=false){
   ink.save()
   ink.fillStyle=etched?'rgba(255,255,255,.12)':'#f7b72d'
   ink.strokeStyle=etched?'rgba(255,255,255,.66)':'#854419'
   ink.lineWidth=etched?.52:1.7
   function path(d,fill=false){
    const shape=new Path2D(d)
    if(fill)ink.fill(shape)
    ink.stroke(shape)
   }
   for(let i=0;i<32;i++){
    path(i%2?'M-7 -48 C-22 -84 12 -93 0 -136 C26 -98 -9 -78 7 -48Z':'M-7 -48 L0 -137 L7 -48Z',true)
    path(i%2?'M0 -51 C-14 -84 17 -95 0 -134':'M0 -50 V-134')
    ink.rotate(Math.PI/16)
   }
   function circle(x,y,r){
    ink.beginPath()
    ink.arc(x,y,r,0,2*Math.PI)
    ink.fill()
    ink.stroke()
   }
   if(etched){
    ink.globalCompositeOperation='destination-out'
    ink.fillStyle='#000'
    ink.beginPath()
    ink.arc(0,0,54,0,Math.PI*2)
    ink.fill()
    ink.restore()
    return
   }
   circle(0,0,54)
   ink.fillStyle='#713819'
   for(const side of [-1,1]){
    ink.save()
    ink.scale(side,1)
    path('M3 -10 Q15 -26 39 -12 Q18 -20 7 -7 L6 7',true)
    path('M8 -6 Q20 -17 34 -6 Q21 1 8 -6Z')
    circle(20,-7,3.8)
    path('M10 6 Q14 13 4 11 L0 13 M12 0 Q20 5 30 0')
    ink.restore()
   }
   path('M-16 25 Q-6 20 0 22 Q6 20 16 25 Q0 34 -16 25Z',true)
   path('M-6 35 Q0 38 6 35')
   ink.restore()
}
