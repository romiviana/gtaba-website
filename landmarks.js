// Panorámica ilustrada. Coordenadas locales con el suelo en y=0.
function drawLandmarks(p,rand){
 const ink='#071328',stone='#203959',rim='#7893b4',lamp='#c5dcf2'
 function box(x,y,w,h,color=ink){
  p.fillStyle=color;p.fillRect(x,y,w,h)
 }
 function path(d,color=ink,stroke=undefined,width=1.5){
  const shape=new Path2D(d)
  if(color){p.fillStyle=color;p.fill(shape)}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(shape)}
 }
 function line(x,y,X,Y,color= rim,width=1.4){
  path('M'+x+' '+y+'L'+X+' '+Y,null,color,width)
 }
 function disc(x,y,r,color){
  p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
 }
 function arches(n,spacing,y,h,w){
  for(let i=0;i<n;i++){
   p.save();p.translate((i-(n-1)/2)*spacing,y);p.scale(w/10,h/20)
   path('M-5 0V-14Q-5 -20 0 -20Q5 -20 5 -14V0Z',rand()>.26?rim:ink)
   box(-4,-13,8,13,ink);box(-2,-12,1,11,lamp)
   p.restore()
  }
 }
 function at(x,fn){
  p.save();p.translate(x,248);fn();p.restore()
 }
 // Arboleda baja entre los monumentos.
 for(let layer=0;layer<2;layer++){
  for(let x=0;x<2048;x+=7){
   const r=6+rand()*10
   disc(x,248-r-layer*4,r+3,layer?ink:'#152a44')
  }
 }
 // Planetario Galileo Galilei
 at(286,()=>{
  path('M-56 0L-23 -54H23L56 0H34L0 -36L-34 0Z',stone,rim)
  path('M-55 -56A55 55 0 0 1 55 -56Z',stone,lamp,2)
  for(let j=-2;j<=2;j++)path('M0 -111 Q'+j*33+' -104 '+j*24+' -56',null,rim,1)
  path('M-82 -58Q0 -68 82 -58L64 -42Q0 -32 -64 -42Z',ink,rim,2)
  for(let i=-66;i<=66;i+=6)box(i,-54,3,6,lamp)
  line(-72,-45,72,-45,rim,2)
 })
 // Congreso Nacional
 at(561,()=>{
  path('M-39 -97Q-39 -155 0 -173Q39 -155 39 -97Z',stone,rim,2)
  for(let i=-2;i<=2;i++)path('M0 -172 Q'+i*18+' -149 '+i*14+' -97',null,rim)
  box(-7,-181,14,13,stone);box(-9,-183,18,3,rim)
  line(0,-181,0,-198,lamp,2);disc(0,-186,3,lamp)
  box(-43,-102,86,42,stone);arches(9,9,-72,23,5)
  box(-47,-104,94,4,rim);box(-46,-74,92,3,rim)
  box(-122,-58,244,58,stone);arches(21,11,-25,23,5)
  for(const side of [-1,1]){
   box(side*103-18,-69,36,12,ink);box(side*103-20,-71,40,3,rim)
  }
  path('M-68 -53L0 -85L68 -53Z',ink,lamp,2)
  path('M-44 -58L0 -77L44 -58Z',stone)
  box(-62,-51,124,51,ink)
  for(let i=-5;i<=5;i++){box(i*11-2,-49,4,39,rim);box(i*11-3,-49,6,3,lamp)}
  box(-68,-11,136,4,stone);box(-72,-6,144,2,rim)
 })
 // Palacio Barolo, mirador y faro
 at(822,()=>{
  for(let j=0;j<6;j++){
   const w=[156,122,90,63,45,31][j],y=[-68,-98,-119,-143,-165,-182][j]
   box(-w/2,y,w,j?32:68,stone);box(-w/2-2,y,w+4,3,rim)
   arches(Math.floor(w/10),10,y+21,15,5)
   if(!j)arches(15,10,-22,18,6)
  }
  for(const sign of [-1,1]){
   for(let j=0;j<3;j++){
    const x=sign*[65,49,33][j],y=[-68,-98,-119][j]
    disc(x,y,10,stone);box(x-10,y,20,5,rim)
   }
  }
  path('M-14 -182Q-12 -201 0 -208Q12 -201 14 -182Z',ink,rim)
  box(-6,-215,12,10,lamp);box(-9,-217,18,3,rim);line(0,-217,0,-229,lamp)
  const glow=p.createRadialGradient(0,-210,0,0,-210,28)
  glow.addColorStop(0,'#ffffffcf');glow.addColorStop(1,'#91bdff00')
  box(-28,-238,56,56,glow)
 })
 // Cabildo
 at(1066,()=>{
  box(-106,-67,212,67,stone)
  arches(11,19,-9,26,14);arches(11,19,-41,22,13)
  box(-111,-70,222,4,rim);box(-107,-40,214,3,lamp)
  box(-22,-121,44,55,stone);arches(3,12,-97,20,8)
  box(-25,-123,50,4,rim);box(-23,-95,46,3,rim)
  disc(0,-82,8,lamp);line(0,-82,0,-88,ink);line(0,-82,5,-80,ink)
  path('M-22 -124Q-20 -140 -8 -143L0 -157L8 -143Q20 -140 22 -124Z',ink,rim)
  line(0,-153,0,-171,lamp);line(-5,-166,5,-166,lamp)
 })
 // Obelisco
 at(1288,()=>{
  path('M-12 0L-6 -211L0 -232L6 -211L12 0Z','#b1c7e1')
  path('M0 -232L6 -211L12 0H0Z','#466387')
  line(-6,-211,6,-211,ink);box(-4,-204,3,5,ink);box(2,-204,2,5,ink)
  box(-21,-7,42,7,rim)
 })
 // Puente de la Mujer
 at(1592,()=>{
  box(-210,-31,420,35,'#061027')
  for(let i=0;i<17;i++)line(-101+i*5,-138+i*5,14+i*8,-30,'#8daacc',1.6)
  path('M-110 -148L-4 -30H11Z',lamp)
  path('M-190 -30Q0 -39 190 -30L190 -26Q0 -26 -190 -26Z',lamp)
  path('M-22 -28H24L11 -2H-11Z',rim)
  for(const x of [-156,149])box(x,-27,9,27,rim)
 })
 box(0,246,2048,10,'#050e1d')
}
