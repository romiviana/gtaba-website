// Interpretaciones arquitectónicas en metros locales (este, sur, altura).
// Las medidas documentadas se indican en las fichas. Los detalles son ilustrativos.
function buildMonument(index){
 const faces=[]
 const stone='#637e9e',light='#cad9e8',dark='#203855',glass='#aecff5'
 function face(points,color){faces.push({points,color})}
 function tier(x,y,z,w,d,h,color=stone,top=w,deep=d,n=4){
  function ring(a,b,c){
   if(n===4)return [[x-a/2,y-b/2,c],[x+a/2,y-b/2,c],[x+a/2,y+b/2,c],[x-a/2,y+b/2,c]]
   return Array.from({length:n},(_,i)=>[x+a*.5*Math.cos(i*2*Math.PI/n),y+b*.5*Math.sin(i*2*Math.PI/n),c])
  }
  const low=ring(w,d,z),high=ring(top,deep,z+h)
  for(let j=0;j<n;j++){const k=(j+1)%n;face([low[j],low[k],high[k],high[j]],color)}
  face(high,color)
 }
 if(index===1){
  tier(0,0,0,6.8,6.8,63.5,light,3.8,3.8)
  tier(0,0,63.5,3.8,3.8,4,'#f1f6ff',.02,.02)
  for(const side of [-1,1]){
   tier(0,side*2,60,1.3,.15,2,dark)
   tier(side*2,0,60,.15,1.3,2,dark)
  }
 }else if(index===2){
  for(let j=0;j<5;j++)tier(0,0,j*.35,10-j,10-j,.35,stone)
  tier(0,0,1.75,5,5,3.25,light,4,4)
  tier(0,0,5,4.7,4.7,.6,stone)
  tier(0,0,5.6,3.5,3.5,9.4,light,1.8,1.8)
  tier(0,0,15,2.3,2.3,.6,stone)
  tier(0,0,15.6,1.4,1.4,2.6,light,.8,.8,8)
  tier(0,0,18.2,.75,.75,.8,light,.45,.45,8)
 }else if(index===4){
  tier(0,0,3,170,6.2,1.3,light)
  for(const x of [-68,-18,64])tier(x,0,0,5,8,3,stone)
  face([[-66,0,34],[-22,-2,4],[-15,-2,4]],light)
  face([[-66,0,34],[-22,2,4],[-15,2,4]],stone)
  for(let j=0;j<18;j++){
   const x=-64+j*1.68,z=33-j*1.05,end=5+j*3.3
   face([[x,0,z],[x+.34,0,z],[end+.34,0,4],[end,0,4]],light)
  }
 }else{
  const palace=index===3,w=palace?83:65,d=palace?98:106
  const facade=palace?'#b58386':stone
  tier(0,0,0,w,d,19,facade)
  for(const s of [-1,1]){
   tier(0,s*(d/2-8),0,w+4,16,22,facade)
   tier(0,s*(d/2-8),22,w+5,17,1,light)
   for(let j=-4;j<=4;j++)tier(j*6,s*(d/2+.4),2,1.1,1.2,16,light)
   for(let j=-7;j<=7;j++)for(let k=0;k<3;k++){
    const z=2+k*5.7,y=j*d/17
    face([[s*(w/2+2.2),y,z],[s*(w/2+2.2),y+2,z],[s*(w/2+2.2),y+2,z+3],[s*(w/2+2.2),y,z+3]],(j+k)%3?dark:glass)
   }
  }
  tier(0,0,19,w+2,d+2,1,light)
  if(palace){
   tier(-w/2,0,0,7,19,25,facade)
   tier(-w/2-3.6,0,0,.3,10,12,dark)
   tier(-w/2,0,25,8,20,2,light)
   tier(0,0,20,39,44,1,dark)
  }else{
   tier(0,0,20,46,70,7,dark,30,63)
   tier(0,-20,27,31,28,9,stone)
   tier(0,12,27,24,24,5,stone,12,12,24)
  }
 }
 return faces
}
const monuments=Array.from({length:5},(_,i)=>buildMonument(i))
// Reuse one WebGL context and one batched geometry with MapLibre.
async function installModels(map,route){
 const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js')
 const anchors=route.map(p=>maplibregl.MercatorCoordinate.fromLngLat(p,0))
 const origin=anchors[1],unit=origin.meterInMercatorCoordinateUnits()
 const pos=[],colors=[]
 monuments.forEach((faces,i)=>{
  const anchor=anchors[i]
  for(const {points,color} of faces){
   const c=new THREE.Color(color)
   for(let j=1;j<points.length-1;j++)for(const [x,y,z] of [points[0],points[j],points[j+1]]){
    pos.push((anchor.x-origin.x)/unit+x,(anchor.y-origin.y)/unit+y,z)
    colors.push(c.r,c.g,c.b)
   }
  }
 })
 const geometry=new THREE.BufferGeometry()
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 const scene=new THREE.Scene(),camera=new THREE.Camera()
 const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true})
 const mesh=new THREE.Mesh(geometry,material)
 mesh.frustumCulled=false
 scene.add(mesh,new THREE.AmbientLight(0xc3d9ff,1.65))
 const key=new THREE.DirectionalLight(0xffffff,2.4)
 key.position.set(-2,1,3);scene.add(key)
 const local=new THREE.Matrix4().makeTranslation(origin.x,origin.y,0).scale(new THREE.Vector3(unit,unit,unit))
 let renderer
  // Derive window lights from the visible footprint edges, never random city blocks.
  let windows,windowTimer
  function refreshWindows(){
   clearTimeout(windowTimer)
   windowTimer=setTimeout(()=>{
    if(!renderer||map.getZoom()<15.4||!map.getLayer('building'))return
    const points=[]
    for(const feature of map.queryRenderedFeatures({layers:['building']})){
     const height=Number(feature.properties.render_height)||0
     if(height<9)continue
     const rings=feature.geometry.type==='Polygon'?[feature.geometry.coordinates[0]]:feature.geometry.type==='MultiPolygon'?feature.geometry.coordinates.map(poly=>poly[0]):[]
     for(const ring of rings){
      for(let i=1;i<ring.length;i++){
       const a=maplibregl.MercatorCoordinate.fromLngLat(ring[i-1])
       const b=maplibregl.MercatorCoordinate.fromLngLat(ring[i])
       const length=Math.hypot(b.x-a.x,b.y-a.y)/unit
       const count=Math.min(32,Math.floor(length/4))
       for(let j=0;j<count;j++){
        const f=(j+.5)/count
        const x=(a.x-origin.x+(b.x-a.x)*f)/unit,y=(a.y-origin.y+(b.y-a.y)*f)/unit
        for(let z=5;z<Math.min(140,height-1);z+=3.4){
         if(Math.sin(x*11.19+y*4.33+z*5.12)>.72)points.push(x,y,z)
        }
       }
      }
     }
     if(points.length>36000)break
    }
    if(windows){scene.remove(windows);windows.geometry.dispose();windows.material.dispose()}
    const dots=new THREE.BufferGeometry()
    dots.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    windows=new THREE.Points(dots,new THREE.PointsMaterial({size:1.65,color:0xbddaff,transparent:true,opacity:.74,sizeAttenuation:false,depthWrite:false}))
    windows.frustumCulled=false
    scene.add(windows)
    map.triggerRepaint()
   },180)
  }
 map.addLayer({id:'ba-monuments',type:'custom',renderingMode:'3d',
  onAdd(m,gl){
   renderer=new THREE.WebGLRenderer({canvas:m.getCanvas(),context:gl})
   renderer.autoClear=false
   map.on('moveend',refreshWindows)
   refreshWindows()
  },
  render(gl,args){
   const matrix=args.defaultProjectionData?.mainMatrix||args.modelViewProjectionMatrix
   if(!matrix||map.getZoom()<14)return
   camera.projectionMatrix.fromArray(matrix).multiply(local)
   if(windows){windows.visible=map.getZoom()>15.4;windows.material.opacity=.8-.58*baSky.day}
   renderer.resetState()
   renderer.render(scene,camera)
  },
  onRemove(){
   map.off('moveend',refreshWindows);clearTimeout(windowTimer)
   windows?.geometry.dispose();windows?.material.dispose()
   geometry.dispose();material.dispose();renderer?.dispose();renderer=null
  }
 })
}
